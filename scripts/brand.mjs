#!/usr/bin/env node
/* Generate manifest, favicon and OG/icon PNGs from brand.json. */

import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const brand = JSON.parse(await readFile(new URL("brand.json", root), "utf8"));
const check = process.argv.includes("--check");

const required = ["name", "subtitle", "version", "accent", "startUrl"];
const missing = required.filter((key) => !brand[key]);
if (missing.length) {
  console.error("brand.json is missing: " + missing.join(", "));
  process.exitCode = 1;
  process.exit();
}

if (check) {
  console.log("brand: ok (" + brand.name + " " + brand.version + ")");
  process.exit();
}

function escape(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

function ogHTML() {
  const initial = escape(brand.name.slice(0, 1));
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    *{box-sizing:border-box}html,body{margin:0;width:1200px;height:630px;overflow:hidden}
    body{background:#08090a;color:#f2efe3;font-family:Arial,Helvetica,sans-serif;position:relative}
    .grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:46px 46px;opacity:.5}
    .glow{position:absolute;width:760px;height:760px;right:-190px;top:-250px;background:radial-gradient(circle,${brand.accent}33,transparent 65%)}
    .stripe{position:absolute;left:0;right:0;height:10px;background-image:repeating-linear-gradient(-45deg,${brand.accent} 0 12px,transparent 12px 26px)}
    .top{top:0}.bottom{bottom:0}
    .wrap{position:relative;z-index:2;padding:62px 70px;height:100%;display:flex;flex-direction:column}
    .brand{display:flex;align-items:center;gap:18px}
    .mark{width:58px;height:58px;border:2px solid ${brand.accent};display:grid;place-items:center;color:${brand.accent};font-size:28px;font-weight:700;transform:rotate(45deg)}
    .mark span{transform:rotate(-45deg)}
    .name{font-size:34px;letter-spacing:.18em;font-weight:700;line-height:1}
    .sub{margin-top:6px;font-size:12px;letter-spacing:.32em;color:#8a8b83}
    h1{margin:74px 0 0;font-size:96px;line-height:.92;letter-spacing:.01em;max-width:900px}
    h1 em{font-style:normal;color:${brand.accent}}
    p{margin:24px 0 0;font-size:18px;letter-spacing:.14em;color:#a8a9a0;text-transform:uppercase}
    .chips{display:flex;gap:12px;margin-top:auto}
    .chip{padding:10px 18px;border:1px solid #34353b;background:rgba(255,255,255,.03);font-size:13px;letter-spacing:.16em;text-transform:uppercase}
    .foot{position:absolute;right:70px;bottom:64px;font-size:12px;letter-spacing:.18em;color:#64655d}
  </style></head><body>
    <div class="grid"></div><div class="glow"></div><div class="stripe top"></div><div class="stripe bottom"></div>
    <div class="wrap">
      <div class="brand"><div class="mark"><span>${initial}</span></div><div><div class="name">${escape(brand.name)}</div><div class="sub">${escape(brand.subtitle)}</div></div></div>
      <h1>INDUSTRIAL<br><em>ADMIN</em> INTERFACE</h1>
      <p>Zero-build HTML / CSS / JS · cyberpunk admin kit</p>
      <div class="chips"><span class="chip"><b>12</b> PAGES</span><span class="chip"><b>WCAG AA</b></span><span class="chip"><b>NO</b> FRAMEWORKS</span></div>
    </div>
    <div class="foot">${escape(brand.name)} // V${escape(brand.version)}</div>
  </body></html>`;
}

function iconHTML(size) {
  const initial = escape(brand.name.slice(0, 1));
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    html,body{margin:0;width:${size}px;height:${size}px;background:#08090a;overflow:hidden}
    body{display:grid;place-items:center;position:relative}
    body::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 42%,${brand.accent}33,transparent 62%)}
    .mark{position:relative;z-index:1;width:${Math.round(size * .58)}px;height:${Math.round(size * .58)}px;border:3px solid ${brand.accent};display:grid;place-items:center;color:${brand.accent};font-family:Arial,sans-serif;font-size:${Math.round(size * .28)}px;font-weight:700;transform:rotate(45deg);box-shadow:0 0 40px ${brand.accent}55}
    .mark span{transform:rotate(-45deg)}
  </style></head><body><div class="mark"><span>${initial}</span></div></body></html>`;
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.setContent(ogHTML(), { waitUntil: "load" });
  await page.screenshot({ path: new URL("assets/img/og-cover.png", root).pathname });

  for (const [size, file] of [[512, "icon-512.png"], [512, "icon-maskable-512.png"], [192, "icon-192.png"], [180, "apple-touch-icon.png"]]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(iconHTML(size), { waitUntil: "load" });
    await page.screenshot({ path: new URL(`assets/img/${file}`, root).pathname });
  }
} finally {
  await browser.close();
}

const manifest = {
  name: `${brand.name} — ${brand.subtitle}`,
  short_name: brand.name,
  description: `${brand.name} industrial admin interface.`,
  start_url: brand.startUrl,
  scope: "./",
  display: "standalone",
  background_color: "#08090a",
  theme_color: brand.accent,
  icons: [
    { src: "assets/img/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "assets/img/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "assets/img/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
  ]
};
await writeFile(new URL("manifest.webmanifest", root), JSON.stringify(manifest, null, 2) + "\n");

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#08090a"/><path d="M20 4 33 12v16L20 36 7 28V12L20 4Z" fill="none" stroke="${brand.accent}" stroke-width="2"/><path d="M26 15H17v5h7v5H15" fill="none" stroke="${brand.accent}" stroke-width="3"/></svg>\n`;
await writeFile(new URL("assets/img/favicon.svg", root), favicon);

console.log("brand: generated manifest, favicon, OG and icons for " + brand.name);
