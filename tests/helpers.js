export const pages = [
  "index.html",
  "tables.html",
  "charts.html",
  "activity.html",
  "notifications.html",
  "forms.html",
  "components.html",
  "components-2.html",
  "components-3.html",
  "elements.html",
  "profile.html",
  "users.html",
  "user.html?id=USR-0001",
  "invoices.html",
  "invoice.html?id=INV-2402",
  "calendar.html",
  "mail.html",
  "board.html",
  "files.html",
  "register.html",
  "forgot.html",
  "reset.html",
  "lock.html",
  "500.html",
  "blank.html",
  "offline.html",
  "pages.html",
  "settings.html",
  "login.html",
  "404.html"
];

export const viewports = [320, 390, 768, 1024, 1600];

export function trackErrors(page) {
  const errors = [];

  page.on("pageerror", (error) => {
    errors.push(`pageerror: ${error.message}`);
  });

  page.on("console", (message) => {
    if (message.type() !== "error") return;

    const text = message.text();
    if (/fonts\.(googleapis|gstatic)\.com/.test(text)) return;

    errors.push(`console: ${text}`);
  });

  return errors;
}

export async function expectNoOverflow(page) {
  const dimensions = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth
  }));

  if (dimensions.scrollWidth > dimensions.clientWidth + 1) {
    throw new Error(`horizontal overflow: ${dimensions.scrollWidth}px > ${dimensions.clientWidth}px`);
  }
}
