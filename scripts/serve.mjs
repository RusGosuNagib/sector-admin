import { createServer } from "node:http";
import { gzipSync } from "node:zlib";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const port = Number(process.env.PORT || 4173);

const securityHeaders = {
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'"
  ].join("; "),
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "X-Frame-Options": "DENY",
  "Cross-Origin-Opener-Policy": "same-origin"
};

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".webmanifest": "application/manifest+json"
};

const server = createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  let pathname = decodeURIComponent(url.pathname);

  if (pathname === "/") pathname = "/index.html";

  const file = normalize(join(root, pathname));
  if (!file.startsWith(root)) {
    response.writeHead(403, {
      ...securityHeaders,
      "Content-Type": "text/plain; charset=utf-8"
    });
    response.end("Forbidden");
    return;
  }

  try {
    const body = await readFile(file);
    const type = types[extname(file)] || "application/octet-stream";
    const compressible = /^(text\/|application\/(javascript|json|xml|manifest\+json)|image\/svg)/.test(type);
    const encoding = String(request.headers["accept-encoding"] || "");
    const useGzip = compressible && encoding.includes("gzip");
    const payload = useGzip ? gzipSync(body) : body;

    response.writeHead(200, {
      ...securityHeaders,
      "Content-Type": type,
      "Cache-Control": "no-store",
      "Vary": "Accept-Encoding",
      ...(useGzip ? { "Content-Encoding": "gzip" } : {})
    });
    response.end(payload);
  } catch {
    response.writeHead(404, {
      ...securityHeaders,
      "Content-Type": "text/plain; charset=utf-8"
    });
    response.end("Not found");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Sector UI preview: http://127.0.0.1:${port}`);
});
