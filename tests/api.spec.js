import { test, expect } from "@playwright/test";

test.describe("Sector namespace", () => {
  test("exposes the public modules", async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });

    const api = await page.evaluate(() => {
      const s = window.Sector;
      return {
        keys: Object.keys(s).sort(),
        icons: typeof s.icons.render,
        charts: typeof s.charts.render,
        data: typeof s.data.renderAll,
        dom: typeof s.dom.formatMoney,
        ui: typeof s.ui.openSettings,
        toast: typeof s.toast,
        prefs: typeof s.prefs.get,
        shell: typeof s.shell.version
      };
    });

    expect(api.icons).toBe("function");
    expect(api.charts).toBe("function");
    expect(api.data).toBe("function");
    expect(api.dom).toBe("function");
    expect(api.ui).toBe("function");
    expect(api.toast).toBe("function");
    expect(api.prefs).toBe("function");
    expect(api.shell).toBe("string");
    expect(api.keys).toEqual(expect.arrayContaining(["charts", "data", "dom", "icons", "prefs", "shell", "toast", "ui"]));
  });

  test("DOM helpers format values and preserve aliases", async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });

    const result = await page.evaluate(() => ({
      money: window.Sector.dom.formatMoney(1500),
      date: window.Sector.dom.formatDate("2026-12-05"),
      iconAlias: typeof window.SectorIcons.render,
      chartAlias: typeof window.SectorCharts.render,
      dataAlias: typeof window.SectorData.renderAll,
      toastAlias: typeof window.sectorToast
    }));

    expect(result.money).toBe("$1,500");
    expect(result.date).toContain("2026");
    expect(result.iconAlias).toBe("function");
    expect(result.chartAlias).toBe("function");
    expect(result.dataAlias).toBe("function");
    expect(result.toastAlias).toBe("function");
  });
});
