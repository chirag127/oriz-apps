import { chromium } from "playwright"; import AxeBuilder from "@axe-core/playwright";
const url = process.env.URL; const b = await chromium.launch({ channel: "msedge" }); let fail = 0;
for (const w of [390, 1280]) { const ctx = await b.newContext({ viewport: { width: w, height: 800 } }); const p = await ctx.newPage();
  await p.goto(url, { waitUntil: "networkidle" }); await p.waitForFunction(() => navigator.serviceWorker.controller || navigator.serviceWorker.ready);
  const fb = await p.evaluate(() => performance.getEntriesByType("resource").some(r => r.name.includes("firebase")));
  const ax = await new AxeBuilder({ page: p }).analyze(); console.log(w, "h1:", await p.textContent("h1"), "firebaseLoaded:", fb, "axe violations:", ax.violations.map(v => v.id));
  if (fb || ax.violations.length) fail = 1;
  await p.screenshot({ path: `C:/ws/.playwright-cli/preview-app-${w}.png`, fullPage: true });
  await p.reload(); await ctx.setOffline(true); await p.reload(); const t = await p.textContent("h1"); console.log(w, "offline h1:", t); if (t !== "App shell") fail = 1; await ctx.close(); }
await b.close(); console.log(fail ? "FAIL" : "PASS"); process.exit(fail);
