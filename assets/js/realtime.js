/* ============================================================
   Sector UI :: realtime transport
   SSE, WebSocket and polling with reconnect/dedupe/pause.
   ============================================================ */

(function () {
  "use strict";

  var Sector = window.Sector = window.Sector || {};
  var config = (window.SECTOR_CONFIG && window.SECTOR_CONFIG.realtime) || {};

  var state = {
    transport: null,
    connected: false,
    paused: false,
    sequence: 0,
    timer: 0,
    backoff: 1000,
    seen: new Set(),
    lastEventId: null,
    options: null
  };

  function emit(name, detail) {
    document.dispatchEvent(new CustomEvent(name, { detail: detail }));
  }

  function onData(data, event) {
    state.sequence += 1;
    if (event && event.id) {
      if (state.seen.has(event.id)) return;
      state.seen.add(event.id);
      state.lastEventId = event.id;
    }
    var detail = { sequence: state.sequence, data: data, event: event || null };
    emit("sector:realtime", detail);
    if (state.options && typeof state.options.onData === "function") state.options.onData(detail);
  }

  function stopTransport() {
    if (state.transport && state.transport.close) {
      try { state.transport.close(); } catch { /* ignore */ }
    }
    state.transport = null;
    if (state.timer) window.clearTimeout(state.timer);
    state.timer = 0;
    state.connected = false;
  }

  function reconnect(reason) {
    if (!state.options || state.paused) return;
    state.connected = false;
    emit("sector:realtime:disconnected", { reason: reason || "closed", backoff: state.backoff });
    var delay = state.backoff;
    state.backoff = Math.min(30000, state.backoff * 2);
    state.timer = window.setTimeout(function () { start(state.options); }, delay);
  }

  function startSSE(options) {
    if (!("EventSource" in window)) {
      startPolling(options);
      return;
    }
    var source = new EventSource(options.endpoint, { withCredentials: !!options.withCredentials });
    state.transport = source;
    source.onopen = function () {
      state.connected = true;
      state.backoff = 1000;
      emit("sector:realtime:connected", { transport: "sse" });
    };
    source.onmessage = function (event) {
      var data = event.data;
      try { data = JSON.parse(event.data); } catch { /* keep string */ }
      onData(data, event);
    };
    source.onerror = function () {
      source.close();
      reconnect("sse-error");
    };
  }

  function startWebSocket(options) {
    if (!("WebSocket" in window)) {
      startPolling(options);
      return;
    }
    var socket = new WebSocket(options.endpoint);
    state.transport = socket;
    socket.onopen = function () {
      state.connected = true;
      state.backoff = 1000;
      emit("sector:realtime:connected", { transport: "websocket" });
    };
    socket.onmessage = function (event) {
      var data = event.data;
      try { data = JSON.parse(event.data); } catch { /* keep string */ }
      onData(data, event);
    };
    socket.onclose = function () { reconnect("websocket-close"); };
    socket.onerror = function () { try { socket.close(); } catch { /* ignore */ } };
  }

  function startPolling(options) {
    state.connected = true;
    state.backoff = 1000;
    emit("sector:realtime:connected", { transport: "poll" });

    function tick() {
      if (state.paused) return;
      var query = options.query || {};
      if (state.lastEventId) query.since = state.lastEventId;
      var request = window.Sector.api
        ? window.Sector.api.get(options.endpoint, query)
        : Promise.reject(new Error("Sector.api is not loaded"));
      request.then(function (result) {
        onData(result.data, { id: result.requestId });
      }).catch(function (error) {
        emit("sector:realtime:error", { error: error });
      }).finally(function () {
        if (!state.paused) state.timer = window.setTimeout(tick, options.interval || 5000);
      });
    }

    tick();
  }

  function start(options) {
    stopTransport();
    state.options = options || {};
    state.paused = false;
    var transport = state.options.transport || config.transport || "poll";
    if (transport === "sse") startSSE(state.options);
    else if (transport === "websocket") startWebSocket(state.options);
    else startPolling(state.options);
  }

  function pause() {
    state.paused = true;
    stopTransport();
    emit("sector:realtime:paused", {});
  }

  function resume() {
    if (!state.options) return;
    state.paused = false;
    start(state.options);
  }

  function stop() {
    state.options = null;
    state.paused = false;
    stopTransport();
    emit("sector:realtime:stopped", {});
  }

  document.addEventListener("visibilitychange", function () {
    if (!state.options) return;
    if (document.hidden) pause();
    else if (!state.paused) resume();
  });

  var api = {
    connect: start,
    start: start,
    stop: stop,
    pause: pause,
    resume: resume,
    isConnected: function () { return state.connected; },
    isPaused: function () { return state.paused; },
    sequence: function () { return state.sequence; }
  };

  Sector.realtime = api;
  window.SectorRealtime = api;
})();
