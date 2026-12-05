/* ============================================================
   Sector UI :: charts (dependency-free canvas renderer)
   data-chart="line|bar|donut|spark"
   data-set="<key>" or data-values="1,2,3"
   ============================================================ */

(function () {
  "use strict";

  var FONT = '8px "Share Tech Mono", ui-monospace, monospace';

  var SETS = (window.SectorData && window.SectorData.charts) || {};

  var registry = new Map();
  var visible = new Set();
  var observer = null;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function palette() {
    return {
      accent: cssVar("--accent") || "#ffc400",
      accent2: cssVar("--accent-2") || "#ffe066",
      dim: cssVar("--dim") || "#64655d",
      line: cssVar("--line-2") || "#34353b",
      panel: cssVar("--panel") || "#0f1013",
      ink: cssVar("--ink") || "#f2efe3",
      ok: cssVar("--ok") || "#c6f55a",
      info: cssVar("--info") || "#59d6ff",
      warn: cssVar("--warn") || "#ff9f0a",
      danger: cssVar("--danger") || "#ff4438"
    };
  }

  function resolveColor(key, p) {
    if (!key) return p.accent;
    if (key === "accent") return p.accent;
    if (key === "muted") return "#5c5d66";
    if (key === "ok") return p.ok;
    if (key === "info") return p.info;
    if (key === "warn") return p.warn;
    if (key === "danger") return p.danger;
    return key;
  }

  function toRGBA(hex, alpha) {
    var h = String(hex).replace("#", "").trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length !== 6) return "rgba(255,196,0," + alpha + ")";
    var n = parseInt(h, 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + alpha + ")";
  }

  function easeOut(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function prepare(canvas) {
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: rect.width, h: rect.height };
  }

  function niceMax(value) {
    var padded = value * 1.08;
    var step = Math.pow(10, Math.floor(Math.log10(padded || 1)));
    var norm = padded / step;
    var stems = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];

    for (var i = 0; i < stems.length; i++) {
      if (norm <= stems[i]) return stems[i] * step;
    }

    return 10 * step;
  }

  /* ----------------------------------------------------------
     geometry
     ---------------------------------------------------------- */

  function lineLayout(w, h) {
    var pad = { t: 12, r: 14, b: 24, l: 38 };
    if (w < 420) { pad.l = 30; pad.r = 8; pad.b = 20; }
    return { pad: pad, iw: Math.max(10, w - pad.l - pad.r), ih: Math.max(10, h - pad.t - pad.b) };
  }

  function barLayout(w, h) {
    var pad = { t: 12, r: 12, b: 26, l: 34 };
    if (w < 420) { pad.l = 28; pad.b = 22; }
    return { pad: pad, iw: Math.max(10, w - pad.l - pad.r), ih: Math.max(10, h - pad.t - pad.b) };
  }

  /* ----------------------------------------------------------
     line
     ---------------------------------------------------------- */

  function drawLine(ctx, w, h, set, progress, p, hidden) {
    var lay = lineLayout(w, h);
    var pad = lay.pad;
    var iw = lay.iw;
    var ih = lay.ih;

    var all = [];
    set.series.forEach(function (s, idx) { if (!hidden.has(idx)) all = all.concat(s.data); });
    if (!all.length) all = [0];
    var max = niceMax(Math.max.apply(null, all) || 10);

    ctx.clearRect(0, 0, w, h);
    ctx.font = FONT;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    for (var i = 0; i <= 4; i++) {
      var y = pad.t + (ih / 4) * i;
      ctx.beginPath();
      ctx.strokeStyle = "rgba(255,255,255,.055)";
      ctx.lineWidth = 1;
      ctx.moveTo(pad.l, Math.round(y) + .5);
      ctx.lineTo(w - pad.r, Math.round(y) + .5);
      ctx.stroke();

      ctx.fillStyle = p.dim;
      ctx.fillText(String(Math.round(max - (max / 4) * i)), pad.l - 8, y);
    }

    var count = set.labels.length;
    var step = Math.ceil(count / (w < 480 ? 4 : 7));
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    for (var j = 0; j < count; j++) {
      if (j % step !== 0 && j !== count - 1) continue;
      var lx = pad.l + (iw * j) / Math.max(1, count - 1);
      ctx.fillStyle = p.dim;
      ctx.fillText(set.labels[j], lx, h - pad.b + 7);
    }

    set.series.forEach(function (series, sIdx) {
      if (hidden.has(sIdx)) return;
      var color = resolveColor(series.color, p);
      var points = [];
      var n = series.data.length;

      for (var k = 0; k < n; k++) {
        var v = series.data[k] * progress;
        var x = pad.l + (iw * k) / Math.max(1, n - 1);
        var yy = pad.t + ih - (v / max) * ih;
        points.push([x, yy]);
      }

      if (!points.length) return;

      if (series.fill) {
        var grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + ih);
        grad.addColorStop(0, toRGBA(color, .24));
        grad.addColorStop(1, toRGBA(color, 0));

        ctx.beginPath();
        ctx.moveTo(points[0][0], pad.t + ih);
        points.forEach(function (pt, idx) {
          if (idx === 0) ctx.lineTo(pt[0], pt[1]);
          else ctx.lineTo(pt[0], pt[1]);
        });
        ctx.lineTo(points[points.length - 1][0], pad.t + ih);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      }

      ctx.beginPath();
      points.forEach(function (pt, idx) {
        if (idx === 0) ctx.moveTo(pt[0], pt[1]);
        else ctx.lineTo(pt[0], pt[1]);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = series.dash ? 1 : 1.8;
      ctx.lineJoin = "round";
      ctx.setLineDash(series.dash ? [4, 4] : []);
      ctx.stroke();
      ctx.setLineDash([]);

      if (!series.dash) {
        ctx.fillStyle = color;
        points.forEach(function (pt, idx) {
          if (idx === points.length - 1 || count <= 8) {
            ctx.beginPath();
            ctx.arc(pt[0], pt[1], idx === points.length - 1 ? 3 : 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        var last = points[points.length - 1];
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(last[0], last[1], 3.4, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.restore();
      }
    });
  }

  /* ----------------------------------------------------------
     bars
     ---------------------------------------------------------- */

  function drawBar(ctx, w, h, set, progress, p, hidden) {
    var lay = barLayout(w, h);
    var pad = lay.pad;
    var iw = lay.iw;
    var ih = lay.ih;

    var all = [];
    set.series.forEach(function (s, idx) { if (!hidden.has(idx)) all = all.concat(s.data); });
    if (!all.length) all = [0];
    var max = niceMax(Math.max.apply(null, all) || 10);

    ctx.clearRect(0, 0, w, h);
    ctx.font = FONT;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    for (var i = 0; i <= 4; i++) {
      var gy = pad.t + (ih / 4) * i;
      ctx.beginPath();
      ctx.strokeStyle = "rgba(255,255,255,.055)";
      ctx.lineWidth = 1;
      ctx.moveTo(pad.l, Math.round(gy) + .5);
      ctx.lineTo(w - pad.r, Math.round(gy) + .5);
      ctx.stroke();

      ctx.fillStyle = p.dim;
      ctx.fillText(String(Math.round(max - (max / 4) * i)), pad.l - 7, gy);
    }

    var n = set.labels.length;
    var slot = iw / n;
    var seriesCount = set.series.length;
    var groupWidth = Math.min(slot * .62, 54);
    var barWidth = Math.max(3, (groupWidth - (seriesCount - 1) * 3) / seriesCount);

    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    set.labels.forEach(function (label, idx) {
      var center = pad.l + slot * idx + slot / 2;

      ctx.fillStyle = p.dim;
      if (n <= 8 || idx % Math.ceil(n / (w < 480 ? 4 : 7)) === 0) {
        ctx.fillText(label, center, h - pad.b + 7);
      }

      set.series.forEach(function (series, sIdx) {
        if (hidden.has(sIdx)) return;
        var value = series.data[idx] * progress;
        var bh = Math.max(0, (value / max) * ih);
        var x = center - groupWidth / 2 + sIdx * (barWidth + 3);
        var color = resolveColor(series.color, p);

        ctx.fillStyle = "rgba(255,255,255,.035)";
        ctx.fillRect(x, pad.t, barWidth, ih);

        var barGrad = ctx.createLinearGradient(0, pad.t + ih - bh, 0, pad.t + ih);
        barGrad.addColorStop(0, color);
        barGrad.addColorStop(1, toRGBA(color, .35));
        ctx.fillStyle = barGrad;
        ctx.fillRect(x, pad.t + ih - bh, barWidth, bh);

        if (bh > 4) {
          ctx.fillStyle = color;
          ctx.fillRect(x, pad.t + ih - bh, barWidth, 2);
        }
      });
    });
  }

  /* ----------------------------------------------------------
     donut
     ---------------------------------------------------------- */

  function drawDonut(ctx, w, h, set, progress, p) {
    var cx = w / 2;
    var cy = h / 2;
    var radius = Math.min(w, h) / 2 - 18;
    var thickness = Math.max(10, Math.min(20, radius * .22));

    ctx.clearRect(0, 0, w, h);

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,.055)";
    ctx.lineWidth = thickness;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, radius + thickness / 2 + 5, 0, Math.PI * 2);
    ctx.setLineDash([2, 5]);
    ctx.strokeStyle = "rgba(255,255,255,.10)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);

    var total = set.values.reduce(function (a, b) { return a + b; }, 0) || 1;
    var angle = -Math.PI / 2;

    set.values.forEach(function (value, idx) {
      var sweep = (value / total) * Math.PI * 2 * progress;
      var color = resolveColor(set.colors[idx], p);

      ctx.beginPath();
      ctx.arc(cx, cy, radius, angle, angle + Math.max(0, sweep - .035));
      ctx.strokeStyle = color;
      ctx.lineWidth = thickness;
      ctx.stroke();

      angle += sweep;
    });
  }

  /* ----------------------------------------------------------
     sparkline
     ---------------------------------------------------------- */

  function drawSpark(ctx, w, h, set, progress, p) {
    var values = set.values;
    var color = set.color || p.accent;
    var max = Math.max.apply(null, values);
    var min = Math.min.apply(null, values);
    var span = (max - min) || 1;
    var pad = 3;

    ctx.clearRect(0, 0, w, h);

    var pts = values.map(function (v, i) {
      var x = pad + ((w - pad * 2) * i) / Math.max(1, values.length - 1);
      var norm = (v - min) / span;
      var y = h - pad - norm * (h - pad * 2) * progress;
      return [x, y];
    });

    var grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, toRGBA(color, .22));
    grad.addColorStop(1, toRGBA(color, 0));

    ctx.beginPath();
    ctx.moveTo(pts[0][0], h);
    pts.forEach(function (pt) { ctx.lineTo(pt[0], pt[1]); });
    ctx.lineTo(pts[pts.length - 1][0], h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    pts.forEach(function (pt, idx) {
      if (idx === 0) ctx.moveTo(pt[0], pt[1]);
      else ctx.lineTo(pt[0], pt[1]);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.lineJoin = "round";
    ctx.stroke();

    var last = pts[pts.length - 1];
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(last[0], last[1], 2, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  /* ----------------------------------------------------------
     heatmap
     ---------------------------------------------------------- */

  function heatValue(r, c, progress) {
    var seed = Math.abs(Math.sin(r * 12.9898 + c * 78.233) * 43758.5453);
    var v = (seed - Math.floor(seed)) * .82 + .06;
    return Math.min(1, v * (0.55 + progress * .45));
  }

  function drawHeat(ctx, w, h, set, progress, p) {
    var rows = set.rows;
    var cols = set.cols;
    var labelW = 30;
    var top = 16;
    var gap = 3;
    var cw = (w - labelW) / cols.length;
    var ch = (h - top) / rows.length;

    ctx.clearRect(0, 0, w, h);
    ctx.font = FONT;
    ctx.textBaseline = "middle";
    ctx.textAlign = "right";

    rows.forEach(function (label, r) {
      ctx.fillStyle = p.dim;
      ctx.fillText(label, labelW - 7, top + ch * r + ch / 2);
    });

    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    cols.forEach(function (label, c) {
      if (c % 2 !== 0 && c !== cols.length - 1) return;
      ctx.fillStyle = p.dim;
      ctx.fillText(label, labelW + cw * c + cw / 2, 2);
    });

    for (var r = 0; r < rows.length; r++) {
      for (var c = 0; c < cols.length; c++) {
        var v = heatValue(r, c, progress);

        ctx.fillStyle = toRGBA(p.accent, .06 + v * .78);
        ctx.fillRect(
          labelW + cw * c + .5,
          top + ch * r + .5,
          Math.max(1, cw - gap),
          Math.max(1, ch - gap)
        );
      }
    }
  }

  /* ----------------------------------------------------------
     resolver + loop
     ---------------------------------------------------------- */

  function parseValues(str) {
    return String(str || "")
      .split(",")
      .map(function (v) { return parseFloat(v.trim()); })
      .filter(function (v) { return !isNaN(v); });
  }

  function resolveSet(canvas) {
    var type = canvas.getAttribute("data-chart");

    if (type === "spark") {
      return {
        type: "spark",
        values: parseValues(canvas.getAttribute("data-values")) || [],
        color: canvas.getAttribute("data-color") || null
      };
    }

    var key = canvas.getAttribute("data-set");
    var source = (window.SectorData && window.SectorData.charts) || SETS;
    var set = source[key];
    if (!set) return null;

    return set;
  }

  function draw(canvas, dims, set, progress, hidden) {
    var p = palette();
    var off = hidden || new Set();

    if (set.type === "line") drawLine(dims.ctx, dims.w, dims.h, set, progress, p, off);
    else if (set.type === "bar") drawBar(dims.ctx, dims.w, dims.h, set, progress, p, off);
    else if (set.type === "donut") drawDonut(dims.ctx, dims.w, dims.h, set, progress, p);
    else if (set.type === "spark") drawSpark(dims.ctx, dims.w, dims.h, set, progress, p);
    else if (set.type === "heat") drawHeat(dims.ctx, dims.w, dims.h, set, progress, p);
  }

  /* ----------------------------------------------------------
     interaction helpers
     ---------------------------------------------------------- */

  var tableSeq = 0;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function hiddenOf(canvas) {
    if (!canvas.__cpHidden) canvas.__cpHidden = new Set();
    return canvas.__cpHidden;
  }

  function seriesName(set, index) {
    var series = set.series && set.series[index];
    return (series && series.name) || "Series " + (index + 1);
  }

  function lineMax(set, hidden) {
    var all = [];
    set.series.forEach(function (series, index) {
      if (!hidden.has(index)) all = all.concat(series.data);
    });
    if (!all.length) all = [0];
    return niceMax(Math.max.apply(null, all) || 10);
  }

  function formatNumber(value) {
    var number = Math.round(Number(value) * 100) / 100;
    if (isNaN(number)) return "0";
    return Number.isInteger(number) ? String(number) : String(number);
  }

  function withUnit(value, unit) {
    var text = formatNumber(value);
    if (!unit) return text;
    return unit === "%" ? text + "%" : text + " " + unit;
  }

  function chartLabel(canvas) {
    return canvas.getAttribute("aria-label") || "Chart";
  }

  function chartCount(set) {
    if (set.type === "line" || set.type === "bar") return set.labels.length;
    if (set.type === "donut") return set.values.length;
    if (set.type === "heat") return set.rows.length * set.cols.length;
    return 0;
  }

  function seriesRows(set, index, hidden) {
    var p = palette();
    var rows = [];
    set.series.forEach(function (series, sIdx) {
      if (hidden.has(sIdx)) return;
      rows.push({
        name: seriesName(set, sIdx),
        value: series.data[index],
        color: resolveColor(series.color, p),
        unit: set.unit || ""
      });
    });
    return rows;
  }

  function makeHit(canvas, set, index, w, h, hidden) {
    var p = palette();
    var count = chartCount(set);
    if (!count) return null;
    index = clamp(index, 0, count - 1);

    if (set.type === "line") {
      var line = lineLayout(w, h);
      var lx = line.pad.l + (line.iw * index) / Math.max(1, set.labels.length - 1);
      return {
        type: "line", index: index, label: set.labels[index], x: lx, y: h / 2,
        rows: seriesRows(set, index, hidden)
      };
    }

    if (set.type === "bar") {
      var bar = barLayout(w, h);
      var slot = bar.iw / Math.max(1, set.labels.length);
      var bx = bar.pad.l + slot * index + slot / 2;
      return {
        type: "bar", index: index, label: set.labels[index], x: bx, y: h / 2,
        rows: seriesRows(set, index, hidden)
      };
    }

    if (set.type === "donut") {
      var total = set.values.reduce(function (a, b) { return a + b; }, 0) || 1;
      var angle = -Math.PI / 2;
      for (var i = 0; i < index; i += 1) angle += (set.values[i] / total) * Math.PI * 2;
      var sweep = (set.values[index] / total) * Math.PI * 2;
      var radius = Math.min(w, h) / 2 - 30;
      var mid = angle + sweep / 2;
      return {
        type: "donut", index: index,
        label: chartLabel(canvas),
        x: w / 2 + Math.cos(mid) * radius,
        y: h / 2 + Math.sin(mid) * radius,
        rows: [{
          name: (set.labels && set.labels[index]) || "Segment " + (index + 1),
          value: set.values[index],
          color: resolveColor(set.colors && set.colors[index], p),
          unit: set.unit || ""
        }]
      };
    }

    if (set.type === "heat") {
      var cols = set.cols.length;
      var row = Math.floor(index / cols);
      var col = index % cols;
      var labelW = 30;
      var top = 16;
      var cw = (w - labelW) / cols;
      var ch = (h - top) / set.rows.length;
      var value = Math.round(heatValue(row, col, 1) * 100);

      return {
        type: "heat", index: index, row: row, col: col,
        label: set.rows[row] + " · " + set.cols[col],
        x: labelW + cw * col + cw / 2,
        y: top + ch * row + ch / 2,
        rows: [{ name: "Events", value: value, color: p.accent, unit: "%" }]
      };
    }

    return null;
  }

  function hitTest(canvas, set, x, y) {
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;

    var hidden = hiddenOf(canvas);
    var w = rect.width;
    var h = rect.height;

    if (set.type === "line") {
      var line = lineLayout(w, h);
      var ratio = (x - line.pad.l) / Math.max(1, line.iw);
      var lIndex = Math.round(ratio * Math.max(0, set.labels.length - 1));
      return makeHit(canvas, set, lIndex, w, h, hidden);
    }

    if (set.type === "bar") {
      var bar = barLayout(w, h);
      var slot = bar.iw / Math.max(1, set.labels.length);
      return makeHit(canvas, set, Math.floor((x - bar.pad.l) / slot), w, h, hidden);
    }

    if (set.type === "donut") {
      var total = set.values.reduce(function (a, b) { return a + b; }, 0) || 1;
      var angle = Math.atan2(y - h / 2, x - w / 2) + Math.PI / 2;
      if (angle < 0) angle += Math.PI * 2;
      var acc = 0;
      var index = set.values.length - 1;
      for (var i = 0; i < set.values.length; i += 1) {
        var sweep = (set.values[i] / total) * Math.PI * 2;
        if (angle <= acc + sweep) { index = i; break; }
        acc += sweep;
      }
      return makeHit(canvas, set, index, w, h, hidden);
    }

    if (set.type === "heat") {
      var labelW = 30;
      var top = 16;
      var cols = set.cols.length;
      var cw = (w - labelW) / cols;
      var ch = (h - top) / set.rows.length;
      var col = clamp(Math.floor((x - labelW) / cw), 0, cols - 1);
      var row = clamp(Math.floor((y - top) / ch), 0, set.rows.length - 1);
      return makeHit(canvas, set, row * cols + col, w, h, hidden);
    }

    return null;
  }

  /* ----------------------------------------------------------
     overlays + tooltip
     ---------------------------------------------------------- */

  function drawOverlay(dims, set, hit, hidden) {
    var ctx = dims.ctx;
    var w = dims.w;
    var h = dims.h;
    var p = palette();

    ctx.save();

    if (hit.type === "line") {
      var line = lineLayout(w, h);
      var max = lineMax(set, hidden);
      var x = line.pad.l + (line.iw * hit.index) / Math.max(1, set.labels.length - 1);

      ctx.strokeStyle = toRGBA(p.accent, .45);
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(Math.round(x) + .5, line.pad.t);
      ctx.lineTo(Math.round(x) + .5, line.pad.t + line.ih);
      ctx.stroke();
      ctx.setLineDash([]);

      set.series.forEach(function (series, index) {
        if (hidden.has(index)) return;
        var py = line.pad.t + line.ih - (series.data[hit.index] / max) * line.ih;
        ctx.beginPath();
        ctx.arc(x, py, 4, 0, Math.PI * 2);
        ctx.fillStyle = resolveColor(series.color, p);
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = p.panel;
        ctx.stroke();
      });
    } else if (hit.type === "bar") {
      var bar = barLayout(w, h);
      var slot = bar.iw / Math.max(1, set.labels.length);
      ctx.fillStyle = toRGBA(p.accent, .07);
      ctx.fillRect(bar.pad.l + slot * hit.index, bar.pad.t, slot, bar.ih);
      ctx.strokeStyle = toRGBA(p.accent, .45);
      ctx.lineWidth = 1;
      ctx.strokeRect(bar.pad.l + slot * hit.index + .5, bar.pad.t + .5, slot - 1, bar.ih - 1);
    } else if (hit.type === "donut") {
      var total = set.values.reduce(function (a, b) { return a + b; }, 0) || 1;
      var start = -Math.PI / 2;
      for (var i = 0; i < hit.index; i += 1) start += (set.values[i] / total) * Math.PI * 2;
      var sweep = (set.values[hit.index] / total) * Math.PI * 2;
      var radius = Math.min(w, h) / 2 - 18;
      var thickness = Math.max(10, Math.min(20, radius * .22));

      ctx.globalAlpha = .35;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, radius, start, start + Math.max(0, sweep - .035));
      ctx.strokeStyle = resolveColor(set.colors && set.colors[hit.index], p);
      ctx.lineWidth = thickness + 8;
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (hit.type === "heat") {
      var labelW = 30;
      var top = 16;
      var gap = 3;
      var cw = (w - labelW) / set.cols.length;
      var ch = (h - top) / set.rows.length;

      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(labelW + cw * hit.col + .5, top + ch * hit.row + .5, cw - gap, ch - gap);
    }

    ctx.restore();
  }

  function tooltipFor(canvas) {
    if (canvas.__cpTip) return canvas.__cpTip;

    var host = canvas.parentElement;
    if (!host) return null;

    var tip = document.createElement("div");
    tip.className = "chart-tip";
    tip.setAttribute("aria-hidden", "true");
    host.appendChild(tip);
    canvas.__cpTip = tip;
    return tip;
  }

  function showTip(canvas, hit) {
    var tip = tooltipFor(canvas);
    if (!tip) return;

    tip.textContent = "";

    var label = document.createElement("div");
    label.className = "chart-tip__label";
    label.textContent = hit.label;
    tip.appendChild(label);

    hit.rows.forEach(function (row) {
      var line = document.createElement("div");
      line.className = "chart-tip__row";

      var dot = document.createElement("i");
      dot.className = "chart-tip__dot";
      dot.style.background = row.color;

      var name = document.createElement("span");
      name.textContent = row.name;

      var value = document.createElement("b");
      value.className = "chart-tip__val";
      value.textContent = withUnit(row.value, row.unit);

      line.appendChild(dot);
      line.appendChild(name);
      line.appendChild(value);
      tip.appendChild(line);
    });

    tip.classList.add("is-visible");

    var host = canvas.parentElement;
    var tw = tip.offsetWidth;
    var th = tip.offsetHeight;
    var left = hit.x + 12;
    var top = hit.y + 12;

    if (left + tw > host.clientWidth - 4) left = hit.x - tw - 12;
    if (top + th > host.clientHeight - 4) top = hit.y - th - 12;

    tip.style.left = Math.max(4, left) + "px";
    tip.style.top = Math.max(4, top) + "px";
  }

  function hideTip(canvas) {
    if (canvas.__cpTip) canvas.__cpTip.classList.remove("is-visible");
  }

  function statusFor(canvas) {
    if (canvas.__cpStatus) return canvas.__cpStatus;

    var host = canvas.parentElement;
    if (!host) return null;

    var status = document.createElement("span");
    status.className = "sr-only";
    status.setAttribute("aria-live", "polite");
    host.appendChild(status);
    canvas.__cpStatus = status;
    return status;
  }

  function announceHit(canvas, hit) {
    var status = statusFor(canvas);
    if (!status) return;

    var values = hit.rows.map(function (row) {
      return row.name + " " + withUnit(row.value, row.unit);
    });

    status.textContent = hit.label + ". " + values.join(", ") + ".";
  }

  function repaint(canvas, hit) {
    var set = resolveSet(canvas);
    if (!set) return;

    if (canvas.__cpRaf) {
      cancelAnimationFrame(canvas.__cpRaf);
      canvas.__cpRaf = null;
    }

    var dims = prepare(canvas);
    if (!dims) return;

    draw(canvas, dims, set, 1, hiddenOf(canvas));
    if (hit) drawOverlay(dims, set, hit, hiddenOf(canvas));

    canvas.__cpW = dims.w;
    canvas.__cpH = dims.h;
  }

  function navigate(canvas, set, index, announce) {
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    var hit = makeHit(canvas, set, index, rect.width, rect.height, hiddenOf(canvas));
    if (!hit) return;

    canvas.__cpIndex = hit.index;
    repaint(canvas, hit);
    showTip(canvas, hit);
    if (announce) announceHit(canvas, hit);
  }

  function hideHover(canvas) {
    canvas.__cpIndex = null;
    hideTip(canvas);
    render(canvas, false);
  }

  function bindInteraction(canvas) {
    var set = resolveSet(canvas);
    if (!set) return;

    if (set.type === "spark") {
      canvas.setAttribute("aria-hidden", "true");
      return;
    }

    if (canvas.__cpInteractive) return;
    canvas.__cpInteractive = true;
    canvas.tabIndex = 0;
    if (!canvas.hasAttribute("role")) canvas.setAttribute("role", "img");

    canvas.addEventListener("pointermove", function (event) {
      var rect = canvas.getBoundingClientRect();
      canvas.__cpPointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };

      if (canvas.__cpPointerRaf) return;
      canvas.__cpPointerRaf = requestAnimationFrame(function () {
        canvas.__cpPointerRaf = null;
        var point = canvas.__cpPointer;
        var current = resolveSet(canvas);
        if (!point || !current) return;

        var hit = hitTest(canvas, current, point.x, point.y);
        if (!hit) { hideHover(canvas); return; }

        canvas.__cpIndex = hit.index;
        repaint(canvas, hit);
        showTip(canvas, hit);
      });
    });

    canvas.addEventListener("pointerleave", function () { hideHover(canvas); });
    canvas.addEventListener("blur", function () { hideHover(canvas); });

    canvas.addEventListener("focus", function () {
      var current = resolveSet(canvas);
      if (!current) return;
      navigate(canvas, current, canvas.__cpIndex == null ? 0 : canvas.__cpIndex, true);
    });

    canvas.addEventListener("keydown", function (event) {
      var current = resolveSet(canvas);
      if (!current) return;

      var count = chartCount(current);
      if (!count) return;

      var index = canvas.__cpIndex == null ? 0 : canvas.__cpIndex;
      var next = null;

      if (event.key === "ArrowRight" || event.key === "ArrowUp") next = index + 1;
      else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = index - 1;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = count - 1;
      else if (event.key === "Escape") { hideHover(canvas); return; }
      else return;

      event.preventDefault();
      navigate(canvas, current, clamp(next, 0, count - 1), true);
    });
  }

  /* ----------------------------------------------------------
     legend, table, export
     ---------------------------------------------------------- */

  function bindLegend(canvas, set) {
    if (canvas.__cpLegendInit || !set.series) return;

    var panel = canvas.closest(".panel") || canvas.parentElement;
    if (!panel) return;

    var legend = panel.querySelector(".legend");
    if (!legend) return;

    var items = Array.prototype.slice.call(legend.querySelectorAll(".legend__item"));
    if (items.length < set.series.length) return;

    items.slice(0, set.series.length).forEach(function (item, index) {
      item.setAttribute("role", "button");
      item.tabIndex = 0;
      item.setAttribute("aria-pressed", "true");
      item.setAttribute("aria-label", "Toggle " + seriesName(set, index) + " series");

      function toggle() {
        var hidden = hiddenOf(canvas);
        if (hidden.has(index)) hidden.delete(index);
        else hidden.add(index);

        var off = hidden.has(index);
        item.setAttribute("aria-pressed", off ? "false" : "true");
        item.classList.toggle("is-off", off);
        canvas.__cpSetKey = null;
        render(canvas, false);
      }

      item.addEventListener("click", toggle);
      item.addEventListener("keydown", function (event) {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        toggle();
      });
    });

    canvas.__cpLegendInit = true;
  }

  function addCell(row, tag, text) {
    var cell = document.createElement(tag);
    cell.textContent = text;
    row.appendChild(cell);
  }

  function buildTable(canvas, set) {
    var host = canvas.parentElement;
    if (!host) return;

    if (canvas.__cpTable && canvas.__cpTable.parentNode) {
      canvas.__cpTable.parentNode.removeChild(canvas.__cpTable);
    }

    var id = "chart-data-" + (++tableSeq);
    var table = document.createElement("table");
    table.id = id;
    table.className = "sr-only";

    var caption = document.createElement("caption");
    caption.textContent = chartLabel(canvas) + " data";
    table.appendChild(caption);

    var thead = document.createElement("thead");
    var headRow = document.createElement("tr");
    var tbody = document.createElement("tbody");
    var unit = set.unit ? " (" + set.unit + ")" : "";

    if (set.type === "line" || set.type === "bar") {
      addCell(headRow, "th", "Label");
      set.series.forEach(function (series, index) {
        addCell(headRow, "th", seriesName(set, index) + unit);
      });

      set.labels.forEach(function (label, index) {
        var row = document.createElement("tr");
        addCell(row, "th", label);
        set.series.forEach(function (series) {
          addCell(row, "td", formatNumber(series.data[index]));
        });
        tbody.appendChild(row);
      });
    } else if (set.type === "donut") {
      addCell(headRow, "th", "Segment");
      addCell(headRow, "th", "Value" + unit);
      set.values.forEach(function (value, index) {
        var row = document.createElement("tr");
        addCell(row, "th", (set.labels && set.labels[index]) || "Segment " + (index + 1));
        addCell(row, "td", formatNumber(value));
        tbody.appendChild(row);
      });
    } else if (set.type === "heat") {
      addCell(headRow, "th", "Row");
      set.cols.forEach(function (col) { addCell(headRow, "th", col); });
      set.rows.forEach(function (name, row) {
        var tr = document.createElement("tr");
        addCell(tr, "th", name);
        set.cols.forEach(function (_, col) {
          addCell(tr, "td", formatNumber(Math.round(heatValue(row, col, 1) * 100)));
        });
        tbody.appendChild(tr);
      });
    } else {
      return;
    }

    thead.appendChild(headRow);
    table.appendChild(thead);
    table.appendChild(tbody);
    canvas.insertAdjacentElement("afterend", table);

    canvas.setAttribute("aria-describedby", id);
    canvas.setAttribute("aria-description", summarize(canvas, set));
    canvas.__cpTable = table;
  }

  function summarize(canvas, set) {
    var label = chartLabel(canvas);

    if (set.type === "line" || set.type === "bar") {
      var names = set.series.map(function (series, index) { return seriesName(set, index); }).join(", ");
      return label + ". " + set.type + " chart, series: " + names + "." +
        (set.unit ? " Units: " + set.unit + "." : "") + " " +
        set.labels.length + " points, ending " + set.labels[set.labels.length - 1] + ". Hidden data table follows.";
    }

    if (set.type === "donut") {
      return label + ". Donut chart with " + set.values.length + " segments. Hidden data table follows.";
    }

    if (set.type === "heat") {
      return label + ". Heatmap with " + set.rows.length + " rows and " + set.cols.length + " columns. Hidden data table follows.";
    }

    return label;
  }

  function syncTable(canvas, set) {
    var key = canvas.getAttribute("data-set") + "|" + canvas.getAttribute("data-values") + "|" + canvas.getAttribute("data-color");
    if (canvas.__cpSetKey === key) return;
    canvas.__cpSetKey = key;
    buildTable(canvas, set);
  }

  function slugFor(canvas, set) {
    var label = canvas.getAttribute("aria-label") || canvas.getAttribute("data-set") || set.type;
    return "sector-" + String(label).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 0);
  }

  function csvCell(value) {
    var text = String(value == null ? "" : value);
    return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }

  function exportCsv(canvas, set) {
    if (!canvas.__cpW) render(canvas, false);

    var lines = [];
    var unit = set.unit || "";

    if (set.type === "line" || set.type === "bar") {
      lines.push(["Label"].concat(set.series.map(function (series, index) {
        return seriesName(set, index) + (unit ? " (" + unit + ")" : "");
      })));
      set.labels.forEach(function (label, index) {
        lines.push([label].concat(set.series.map(function (series) { return series.data[index]; })));
      });
    } else if (set.type === "donut") {
      lines.push(["Segment", "Value" + (unit ? " (" + unit + ")" : "")]);
      set.values.forEach(function (value, index) {
        lines.push([(set.labels && set.labels[index]) || "Segment " + (index + 1), value]);
      });
    } else if (set.type === "heat") {
      lines.push(["Row"].concat(set.cols));
      set.rows.forEach(function (name, row) {
        lines.push([name].concat(set.cols.map(function (_, col) {
          return Math.round(heatValue(row, col, 1) * 100);
        })));
      });
    } else {
      return;
    }

    var csv = "\uFEFF" + lines.map(function (row) {
      return row.map(csvCell).join(",");
    }).join("\r\n");

    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), slugFor(canvas, set) + ".csv");
  }

  function exportPng(canvas, set) {
    if (!canvas.__cpW) render(canvas, false);

    var out = document.createElement("canvas");
    out.width = canvas.width;
    out.height = canvas.height;

    var ctx = out.getContext("2d");
    ctx.fillStyle = palette().panel;
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(canvas, 0, 0);

    out.toBlob(function (blob) {
      if (blob) downloadBlob(blob, slugFor(canvas, set) + ".png");
    }, "image/png");
  }

  function addTools(canvas, set) {
    if (canvas.__cpTools || set.type === "spark") return;

    var host = canvas.parentElement;
    if (!host) return;

    var tools = document.createElement("div");
    tools.className = "chart-tools";

    var png = document.createElement("button");
    png.type = "button";
    png.className = "chart-tools__btn";
    png.textContent = "PNG";
    png.setAttribute("aria-label", "Download " + chartLabel(canvas) + " as PNG");
    png.addEventListener("click", function () { exportPng(canvas, resolveSet(canvas)); });

    var csv = document.createElement("button");
    csv.type = "button";
    csv.className = "chart-tools__btn";
    csv.textContent = "CSV";
    csv.setAttribute("aria-label", "Download " + chartLabel(canvas) + " data as CSV");
    csv.addEventListener("click", function () { exportCsv(canvas, resolveSet(canvas)); });

    tools.appendChild(png);
    tools.appendChild(csv);
    host.appendChild(tools);
    canvas.__cpTools = tools;
  }

  /* ----------------------------------------------------------
     render loop + visibility
     ---------------------------------------------------------- */

  function stopAnimation(canvas) {
    if (!canvas.__cpRaf) return;
    cancelAnimationFrame(canvas.__cpRaf);
    canvas.__cpRaf = null;
  }

  /**
   * Render or redraw a chart canvas.
   * @param {HTMLCanvasElement} canvas
   * @param {boolean} [animate]
   * @returns {void}
   */
  function render(canvas, animate) {
    var set = resolveSet(canvas);
    if (!set) return;
    if (set.type !== "heat" && !set.values && !set.series) return;

    syncTable(canvas, set);

    var dims = prepare(canvas);
    if (!dims) return;

    hideTip(canvas);
    stopAnimation(canvas);

    var hidden = hiddenOf(canvas);
    var still = reduced || document.documentElement.classList.contains("fx-motion-off");
    var duration = animate && !still ? 850 : 0;
    var start = performance.now();

    function frame(now) {
      if (document.hidden) {
        canvas.__cpRaf = null;
        return;
      }

      var t = duration ? Math.min(1, (now - start) / duration) : 1;
      draw(canvas, dims, set, easeOut(t), hidden);

      if (t < 1) {
        canvas.__cpRaf = requestAnimationFrame(frame);
      } else {
        canvas.__cpRaf = null;
        canvas.__cpDrawn = true;
      }
    }

    if (duration) {
      canvas.__cpRaf = requestAnimationFrame(frame);
    } else {
      draw(canvas, dims, set, 1, hidden);
      canvas.__cpW = dims.w;
      canvas.__cpH = dims.h;
      canvas.__cpDrawn = true;
    }
  }

  function observe(canvas) {
    if (!("ResizeObserver" in window)) return;

    var ro = new ResizeObserver(function () {
      if (observer && !canvas.__cpVisible) return;
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      if (Math.round(rect.width) === canvas.__cpW && Math.round(rect.height) === canvas.__cpH) return;
      render(canvas, false);
    });

    ro.observe(canvas);
    canvas.__cpRO = ro;
  }

  function setupObserver() {
    if (observer || !("IntersectionObserver" in window)) return;

    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var canvas = entry.target;
        canvas.__cpVisible = entry.isIntersecting;

        if (entry.isIntersecting) {
          visible.add(canvas);
          render(canvas, !canvas.__cpDrawn);
        } else {
          visible.delete(canvas);
          stopAnimation(canvas);
        }
      });
    }, { threshold: .08 });
  }

  function destroy(canvas) {
    if (!canvas) return;
    stopAnimation(canvas);
    if (canvas.__cpRO) canvas.__cpRO.disconnect();
    if (observer) observer.unobserve(canvas);
    visible.delete(canvas);

    [canvas.__cpTip, canvas.__cpTable, canvas.__cpTools, canvas.__cpStatus].forEach(function (node) {
      if (node && node.parentNode) node.parentNode.removeChild(node);
    });

    canvas.__cpTip = null;
    canvas.__cpTable = null;
    canvas.__cpTools = null;
    canvas.__cpStatus = null;
    canvas.__cpSetKey = null;
    canvas.__cpInit = false;
    canvas.__cpVisible = false;
    canvas.__cpDrawn = false;
  }

  function initCharts(root) {
    setupObserver();

    (root || document).querySelectorAll("canvas[data-chart]").forEach(function (canvas) {
      if (canvas.__cpInit) return;
      canvas.__cpInit = true;
      registry.set(canvas, true);

      var set = resolveSet(canvas);
      if (!set) return;

      addTools(canvas, set);
      syncTable(canvas, set);
      bindLegend(canvas, set);
      bindInteraction(canvas);
      observe(canvas);

      if (observer) {
        observer.observe(canvas);
      } else {
        canvas.__cpVisible = true;
        visible.add(canvas);
        render(canvas, true);
      }
    });
  }

  document.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-range]");
    if (!btn) return;

    var group = btn.closest("[data-chart-tabs]");
    if (!group) return;

    var canvas = document.querySelector(group.getAttribute("data-chart-tabs"));
    if (!canvas) return;

    Array.prototype.forEach.call(group.querySelectorAll("[data-range]"), function (b) {
      b.classList.toggle("is-active", b === btn);
    });

    canvas.setAttribute("data-set", "throughput-" + btn.getAttribute("data-range"));
    canvas.__cpSetKey = null;
    render(canvas, true);
  });

  document.addEventListener("sector:accent", function () {
    registry.forEach(function (_, canvas) {
      if (observer && !canvas.__cpVisible) return;
      render(canvas, false);
    });
  });

  document.addEventListener("sector:data-loaded", function () {
    registry.forEach(function (_, canvas) {
      canvas.__cpSetKey = null;
      if (observer && !canvas.__cpVisible) return;
      render(canvas, false);
    });
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      registry.forEach(function (_, canvas) { stopAnimation(canvas); });
      return;
    }

    visible.forEach(function (canvas) { render(canvas, false); });
  });

  var Sector = window.Sector = window.Sector || {};
  var api = { render: render, destroy: destroy, init: initCharts, sets: SETS };
  Sector.charts = api;
  window.SectorCharts = api;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { initCharts(); });
  } else {
    initCharts();
  }

  window.addEventListener("load", function () {
    registry.forEach(function (_, canvas) {
      if (observer && !canvas.__cpVisible) return;
      render(canvas, false);
    });
  });
})();
