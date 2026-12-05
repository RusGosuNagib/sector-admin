/* ============================================================
   Sector UI :: API client
   Versioned JSON envelope, retries, abort, auth and error events.
   ============================================================ */

(function () {
  "use strict";

  var Sector = window.Sector = window.Sector || {};
  var config = window.SECTOR_CONFIG || {};

  var state = {
    baseUrl: config.apiBase || "",
    timeout: Number(config.apiTimeout) || 15000,
    retries: Number.isInteger(config.apiRetries) ? config.apiRetries : 2,
    headers: { Accept: "application/json" },
    token: null,
    credentials: "same-origin",
    onUnauthorized: null
  };

  class ApiError extends Error {
    constructor(message, options) {
      super(message);
      this.name = "ApiError";
      this.status = options.status || 0;
      this.code = options.code || "API_ERROR";
      this.details = options.details || null;
      this.requestId = options.requestId || "";
      this.cause = options.cause;
    }
  }

  function uid() {
    if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
    return "req-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
  }

  function emit(name, detail) {
    document.dispatchEvent(new CustomEvent(name, { detail: detail }));
  }

  function buildUrl(path, query) {
    var base = state.baseUrl || window.location.origin;
    if (!/^https?:\/\//i.test(base)) {
      base = new URL(base, window.location.origin).toString();
    }
    var url = new URL(path, base.endsWith("/") ? base : base + "/");

    Object.keys(query || {}).forEach(function (key) {
      var value = query[key];
      if (value == null || value === "") return;
      if (Array.isArray(value)) {
        value.forEach(function (entry) { url.searchParams.append(key, entry); });
      } else {
        url.searchParams.set(key, value);
      }
    });

    return url.toString();
  }

  async function parse(response) {
    var text = await response.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }

  function envelope(payload, fallbackId) {
    if (payload && typeof payload === "object" && Object.prototype.hasOwnProperty.call(payload, "data")) {
      return {
        data: payload.data,
        meta: payload.meta || null,
        requestId: payload.requestId || fallbackId,
        raw: payload
      };
    }

    return { data: payload, meta: null, requestId: fallbackId, raw: payload };
  }

  function shouldRetry(error, attempt, maxRetries) {
    if (attempt >= maxRetries) return false;
    if (error.code === "TIMEOUT" || error.code === "NETWORK") return true;
    return [408, 429, 500, 502, 503, 504].indexOf(error.status) !== -1;
  }

  function delay(ms) {
    return new Promise(function (resolve) { window.setTimeout(resolve, ms); });
  }

  /**
   * Perform an API request and unwrap the `{ data, meta, requestId }` envelope.
   * @param {string} path
   * @param {object} [options]
   * @returns {Promise<{data:*, meta:object|null, requestId:string, raw:*}>}
   */
  async function request(path, options) {
    options = options || {};

    var method = String(options.method || "GET").toUpperCase();
    var maxRetries = options.retries != null
      ? options.retries
      : (["GET", "HEAD"].indexOf(method) !== -1 || options.retry === true ? state.retries : 0);
    var requestId = options.requestId || uid();
    var url = buildUrl(path, options.query);
    var attempt = 0;

    while (true) {
      var controller = new AbortController();
      var timeout = options.timeout || state.timeout;
      var timer = window.setTimeout(function () { controller.abort("timeout"); }, timeout);
      var external = options.signal;
      var onAbort = function () { controller.abort(external && external.reason); };

      if (external) {
        if (external.aborted) controller.abort(external.reason);
        else external.addEventListener("abort", onAbort, { once: true });
      }

      try {
        var headers = Object.assign({}, state.headers, options.headers || {});
        if (state.token) headers.Authorization = "Bearer " + state.token;
        headers["X-Request-Id"] = requestId;

        var csrf = window.Sector.auth && window.Sector.auth.csrfToken
          ? window.Sector.auth.csrfToken()
          : "";
        if (csrf && method !== "GET" && method !== "HEAD" && !headers["X-CSRF-Token"]) {
          headers["X-CSRF-Token"] = csrf;
        }

        var body = options.body;
        if (body != null && typeof body !== "string" && !(body instanceof FormData) && !(body instanceof Blob)) {
          headers["Content-Type"] = "application/json";
          body = JSON.stringify(body);
        }

        var response = await fetch(url, {
          method: method,
          headers: headers,
          body: body,
          signal: controller.signal,
          credentials: state.credentials,
          cache: options.cache || "no-store"
        });

        var payload = await parse(response);

        if (!response.ok) {
          var errorBody = payload && payload.error ? payload.error : {};
          throw new ApiError(errorBody.message || ("Request failed with " + response.status), {
            status: response.status,
            code: errorBody.code || "HTTP_" + response.status,
            details: errorBody.details || null,
            requestId: response.headers.get("x-request-id") || errorBody.requestId || requestId,
            cause: payload
          });
        }

        return envelope(payload, response.headers.get("x-request-id") || requestId);
      } catch (error) {
        var apiError = error instanceof ApiError
          ? error
          : new ApiError(
            error && error.name === "AbortError" ? "Request timed out" : "Network request failed",
            {
              status: 0,
              code: error && error.name === "AbortError" ? "TIMEOUT" : "NETWORK",
              requestId: requestId,
              cause: error
            }
          );

        if (!external || !external.aborted) {
          if (shouldRetry(apiError, attempt, maxRetries)) {
            attempt += 1;
            await delay(Math.min(2000, 300 * Math.pow(2, attempt)) + Math.random() * 100);
            continue;
          }
        }

        if (apiError.status === 401) {
          emit("sector:api-unauthorized", { error: apiError });
          if (typeof state.onUnauthorized === "function") state.onUnauthorized(apiError);
        } else if (apiError.status === 403) {
          emit("sector:api-forbidden", { error: apiError });
        } else if (apiError.status === 429) {
          emit("sector:api-rate-limited", { error: apiError });
        } else {
          emit("sector:api-error", { error: apiError });
        }

        throw apiError;
      } finally {
        window.clearTimeout(timer);
        if (external) external.removeEventListener("abort", onAbort);
      }
    }
  }

  /**
   * Upload FormData with progress/cancel support (uses XMLHttpRequest).
   * @param {string} path
   * @param {FormData} formData
   * @param {object} [options]
   * @returns {Promise<{data:*, meta:object|null, requestId:string, raw:*}>}
   */
  function upload(path, formData, options) {
    options = options || {};
    var requestId = options.requestId || uid();
    var url = buildUrl(path, options.query);

    return new Promise(function (resolve, reject) {
      var xhr = new XMLHttpRequest();
      xhr.open(options.method || "POST", url, true);
      xhr.withCredentials = state.credentials === "include";

      var headers = Object.assign({}, state.headers, options.headers || {});
      if (state.token) headers.Authorization = "Bearer " + state.token;
      headers["X-Request-Id"] = requestId;
      headers["Idempotency-Key"] = options.idempotencyKey || requestId;
      var csrf = window.Sector.auth && window.Sector.auth.csrfToken ? window.Sector.auth.csrfToken() : "";
      if (csrf) headers["X-CSRF-Token"] = csrf;

      Object.keys(headers).forEach(function (key) { xhr.setRequestHeader(key, headers[key]); });

      if (xhr.upload && typeof options.onProgress === "function") {
        xhr.upload.onprogress = function (event) {
          if (!event.lengthComputable) return;
          options.onProgress({
            loaded: event.loaded,
            total: event.total,
            percent: Math.round((event.loaded / event.total) * 100)
          });
        };
      }

      function fail(status, payload) {
        var body = payload && payload.error ? payload.error : {};
        var error = new ApiError(body.message || ("Upload failed with " + status), {
          status: status,
          code: body.code || "HTTP_" + status,
          details: body.details || null,
          requestId: xhr.getResponseHeader("x-request-id") || body.requestId || requestId,
          cause: payload
        });
        if (status === 401) emit("sector:api-unauthorized", { error: error });
        else if (status === 403) emit("sector:api-forbidden", { error: error });
        reject(error);
      }

      xhr.onload = function () {
        var payload = null;
        try { payload = xhr.responseText ? JSON.parse(xhr.responseText) : null; } catch { payload = xhr.responseText; }
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(envelope(payload, xhr.getResponseHeader("x-request-id") || requestId));
        } else {
          fail(xhr.status, payload);
        }
      };
      xhr.onerror = function () {
        fail(0, null);
      };
      xhr.onabort = function () {
        var error = new ApiError("Upload cancelled", { status: 0, code: "ABORTED", requestId: requestId });
        reject(error);
      };

      if (options.signal) {
        if (options.signal.aborted) {
          xhr.abort();
          return;
        }
        options.signal.addEventListener("abort", function () { xhr.abort(); }, { once: true });
      }

      xhr.send(formData);
    });
  }

  function get(path, query, options) {
    return request(path, Object.assign({}, options, { method: "GET", query: query }));
  }

  function send(method) {
    return function (path, body, options) {
      return request(path, Object.assign({}, options, { method: method, body: body }));
    };
  }

  function configure(options) {
    options = options || {};
    if (options.baseUrl != null) state.baseUrl = options.baseUrl;
    if (options.timeout != null) state.timeout = Number(options.timeout);
    if (options.retries != null) state.retries = Number(options.retries);
    if (options.credentials) state.credentials = options.credentials;
    if (options.headers) state.headers = Object.assign({}, state.headers, options.headers);
    if (options.token != null) state.token = options.token;
    if (options.onUnauthorized !== undefined) state.onUnauthorized = options.onUnauthorized;
    return api;
  }

  function setToken(token) {
    state.token = token || null;
    return api;
  }

  var api = {
    request: request,
    upload: upload,
    get: get,
    post: send("POST"),
    put: send("PUT"),
    patch: send("PATCH"),
    del: send("DELETE"),
    configure: configure,
    setToken: setToken,
    ApiError: ApiError,
    state: function () {
      return {
        baseUrl: state.baseUrl,
        timeout: state.timeout,
        retries: state.retries,
        token: !!state.token,
        credentials: state.credentials
      };
    }
  };

  Sector.api = api;
  window.SectorApi = api;
})();
