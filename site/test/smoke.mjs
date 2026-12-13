import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';

const url = process.env.URL;
const b = await chromium.launch({ channel: 'msedge' });
let fail = 0;
for (const w of [390, 1280]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 800 } });
  const p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'load', timeout: 30000 });
  await p.evaluate(() => Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(r, 10000))])); await p.waitForTimeout(2000);
  await p.reload({ waitUntil: 'load', timeout: 30000 });
  const fb = await p.evaluate(() => performance.getEntriesByType('resource').some((r) => /index\.esm|auth\./.test(r.name)));
  const ax = await new AxeBuilder({ page: p }).analyze();
  console.log(w, 'h1:', await p.textContent('h1'), 'firebaseLoaded:', fb, 'axe:', ax.violations.map((v) => v.id));
  if (fb || ax.violations.length) fail = 1;
  await p.screenshot({ path: `C:/ws/.playwright-cli/wave2-app-${w}.png`, fullPage: true });
  await ctx.setOffline(true);
  await p.reload();
  const t = await p.textContent('h1');
  const s = await p.textContent('[data-testid=status]');
  console.log(w, 'offline h1:', t, 'status:', s);
  if (t !== 'Dashboard') fail = 1;
  await ctx.close();
}
await b.close();
console.log(fail ? 'FAIL' : 'PASS');
process.exit(fail);
