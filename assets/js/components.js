/* ============================================================
   Sector UI :: optional data Web Components (prototype)
   <sector-chart> and <sector-table>.
   Core pages keep using canvas[data-chart] and table[data-table].
   ============================================================ */

(function () {
  "use strict";

  var Sector = window.Sector = window.Sector || {};

  function formatMoney(value) {
    return Sector.dom && Sector.dom.formatMoney ? Sector.dom.formatMoney(value) : String(value);
  }

  function formatDate(value) {
    return Sector.dom && Sector.dom.formatDateTime ? Sector.dom.formatDateTime(value) : String(value);
  }

  class SectorChart extends HTMLElement {
    connectedCallback() {
      if (this.__ready) return;
      this.__ready = true;

      var canvas = document.createElement("canvas");
      canvas.setAttribute("data-chart", this.getAttribute("type") || "line");
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", this.getAttribute("label") || "Chart");
      if (this.getAttribute("set")) canvas.setAttribute("data-set", this.getAttribute("set"));
      if (this.getAttribute("values")) canvas.setAttribute("data-values", this.getAttribute("values"));
      if (this.getAttribute("color")) canvas.setAttribute("data-color", this.getAttribute("color"));

      var box = document.createElement("div");
      box.className = this.getAttribute("box-class") || "chart-box";
      box.appendChild(canvas);
      this.appendChild(box);

      if (window.SectorCharts) window.SectorCharts.render(canvas, false);
    }
  }

  class SectorTable extends HTMLElement {
    connectedCallback() {
      if (this.__ready) return;
      this.__ready = true;

      var source = this.getAttribute("set") || "transactions";
      var rows = (window.SectorData && window.SectorData[source]) || [];
      if (!Array.isArray(rows)) rows = [];

      var wrap = document.createElement("div");
      wrap.className = "table-wrap";

      var table = document.createElement("table");
      table.className = "table";
      table.setAttribute("aria-label", this.getAttribute("label") || "Data table");

      var head = document.createElement("thead");
      var headRow = document.createElement("tr");
      ["ID", "Operator / Device", "Sector", "Amount", "Timestamp"].forEach(function (title) {
        var th = document.createElement("th");
        th.textContent = title;
        headRow.appendChild(th);
      });
      head.appendChild(headRow);

      var body = document.createElement("tbody");
      rows.slice(0, Number(this.getAttribute("limit") || 8)).forEach(function (item) {
        var tr = document.createElement("tr");
        var values = [
          item.id || "-",
          item.operator || item.device || "-",
          item.sector || item.location || "-",
          typeof item.amount === "number" ? formatMoney(item.amount) : (item.status || "-"),
          formatDate(item.date || item.at)
        ];

        values.forEach(function (value) {
          var td = document.createElement("td");
          td.textContent = value;
          tr.appendChild(td);
        });
        body.appendChild(tr);
      });

      table.appendChild(head);
      table.appendChild(body);
      wrap.appendChild(table);
      this.appendChild(wrap);
    }
  }

  if (window.customElements) {
    if (!customElements.get("sector-chart")) customElements.define("sector-chart", SectorChart);
    if (!customElements.get("sector-table")) customElements.define("sector-table", SectorTable);
  }

  Sector.components = { SectorChart: SectorChart, SectorTable: SectorTable };
})();
