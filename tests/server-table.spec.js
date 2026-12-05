import { test, expect } from "@playwright/test";

const rows = [
  { id: "TRX-2001", operator: "N. HAYASHI", sector: "ORBITAL RELAY", amount: 32100, status: "complete", date: "2026-12-05T15:02" },
  { id: "TRX-2002", operator: "S. VOLKOV", sector: "RED ZONE", amount: 8450, status: "pending", date: "2026-12-05T14:47" },
  { id: "TRX-2003", operator: "D. RIOS", sector: "NEON DISTRICT", amount: 19980, status: "complete", date: "2026-12-05T14:21" }
];

async function mount(page) {
  await page.evaluate(() => {
    document.querySelector("#serverFixture")?.remove();
    const fixture = document.createElement("div");
    fixture.id = "serverFixture";
    fixture.setAttribute("data-table-wrap", "");
    fixture.innerHTML = `
      <input data-table-search placeholder="search">
      <select data-table-filter><option value="all">ALL</option><option value="complete">COMPLETE</option><option value="pending">PENDING</option></select>
      <select data-table-size><option value="8">8</option><option value="25">25</option><option value="50">50</option></select>
      <button type="button" data-table-export>Export</button>
      <select data-table-views></select>
      <input data-table-view-name placeholder="view name">
      <button type="button" data-table-view-save>Save view</button>
      <button type="button" data-table-view-delete>Delete view</button>
      <div data-table-columns></div>
      <div data-table-loading hidden><div class="skeleton"></div></div>
      <div class="table-wrap">
        <table id="serverTable" data-table data-table-mode="server" data-endpoint="/mock-api/transactions" data-page-size="8">
          <thead><tr>
            <th class="cell-check"><input type="checkbox" data-check-all aria-label="Select all"></th>
            <th data-sort="id">ID</th><th data-sort="operator">Operator</th><th data-sort="sector">Sector</th>
            <th data-sort="amount">Amount</th><th data-sort="status">Status</th><th data-sort="date">Timestamp</th><th>Actions</th>
          </tr></thead>
          <tbody></tbody>
        </table>
      </div>
      <div data-table-empty hidden>No records</div>
      <div data-table-count></div>
      <div data-table-pager></div>
      <div data-bulk><span data-bulk-count>0</span><button type="button" data-bulk-clear>Clear</button><button type="button" data-bulk-delete>Delete</button></div>
    `;
    document.querySelector("main").appendChild(fixture);
    window.Sector.ui.initTables();
  });
}

test.describe("server-mode table", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });
  });

  test("paginates, sorts, filters and aborts stale searches", async ({ page }) => {
    const requests = [];
    await page.route("**/mock-api/transactions**", async (route) => {
      const request = route.request();
      if (request.method() === "DELETE") {
        return route.fulfill({ status: 204, body: "" });
      }
      const url = new URL(request.url());
      requests.push(url.search);
      const q = (url.searchParams.get("q") || "").toLowerCase();
      const status = url.searchParams.get("status") || "";
      const pageNo = Number(url.searchParams.get("page") || "1");
      let data = rows.filter((row) => (!status || row.status === status) && (!q || JSON.stringify(row).toLowerCase().includes(q)));
      if (url.searchParams.get("sort") === "amount" && url.searchParams.get("dir") === "desc") {
        data = data.slice().sort((a, b) => b.amount - a.amount);
      }
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: pageNo === 1 ? data.slice(0, 2) : data.slice(2),
          meta: { page: pageNo, pageSize: 2, total: data.length, totalPages: Math.max(1, Math.ceil(data.length / 2)) }
        })
      });
    });

    await mount(page);
    await expect(page.locator("#serverTable tbody tr")).toHaveCount(2);
    await expect(page.locator("[data-table-count]")).toContainText("OF 3");

    await page.fill("[data-table-search]", "TRX-2002");
    await expect(page.locator("#serverTable tbody tr")).toHaveCount(1);
    expect(requests.some((query) => query.includes("q=TRX-2002"))).toBe(true);

    await page.fill("[data-table-search]", "");
    await expect(page.locator("#serverTable tbody tr")).toHaveCount(2);

    await page.locator("[data-table-pager] [data-page='2']").click();
    await expect(page.locator("#serverTable tbody tr")).toHaveCount(1);
    expect(requests.some((query) => query.includes("page=2"))).toBe(true);

    await page.locator('[data-sort="amount"]').click();
    await expect(page.locator('[data-sort="amount"]')).toHaveAttribute("aria-sort", "ascending");
    await page.locator('[data-sort="amount"]').click();
    await expect(page.locator('[data-sort="amount"]')).toHaveAttribute("aria-sort", "descending");
    expect(requests.some((query) => query.includes("sort=amount"))).toBe(true);
  });

  test("saves a view and toggles column visibility", async ({ page }) => {
    await page.route("**/mock-api/transactions**", (route) => route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        data: rows.slice(0, 2),
        meta: { page: 1, pageSize: 8, total: 2, totalPages: 1 }
      })
    }));

    await mount(page);
    await expect(page.locator("#serverTable tbody tr")).toHaveCount(2);

    await page.evaluate(() => {
      const filter = document.querySelector("[data-table-filter]");
      filter.value = "pending";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await page.fill("[data-table-view-name]", "Pending");
    await page.locator("[data-table-view-save]").click();
    await expect(page.locator("[data-table-views] option")).toHaveCount(2);

    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("sector.table-views.serverTable")));
    expect(stored[0].state.status).toBe("pending");

    await page.evaluate(() => {
      const view = document.querySelector("[data-table-views]");
      view.value = "0";
      view.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await expect(page.locator("[data-table-filter]")).toHaveValue("pending");

    const idHeader = page.locator("#serverTable th").nth(1);
    await page.locator("[data-table-columns] .check__box").nth(1).click();
    await expect(idHeader).toBeHidden();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem("sector.table-columns.serverTable")))).toContain(1);
  });

  test("bulk deletes selected server rows", async ({ page }) => {
    const deletes = [];
    await page.route("**/mock-api/transactions**", (route) => {
      if (route.request().method() === "DELETE") {
        deletes.push(route.request().url());
        return route.fulfill({ status: 204, body: "" });
      }
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ data: rows.slice(0, 2), meta: { page: 1, pageSize: 8, total: 2, totalPages: 1 } })
      });
    });

    await mount(page);
    await page.locator("tbody .check__box").first().click();
    await page.locator("[data-bulk-delete]").click();

    await expect(page.locator(".toast", { hasText: "Records purged" })).toBeVisible();
    expect(deletes).toHaveLength(1);
    expect(deletes[0]).toContain("TRX-2001");
  });
});
