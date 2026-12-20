import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';

const url = process.env.URL ?? 'http://localhost:4341/apps/';
const b = await chromium.launch({ channel: 'msedge' });
let fail = 0;
for (const w of [390, 1280]) {
  const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage();
  await p.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
  const h1 = await p.textContent('h1');
  const ax = await new AxeBuilder({ page: p }).analyze();
  const sections = await p.locator('main section[id]').count();
  console.log(
    w,
    'h1:',
    h1,
    'sections:',
    sections,
    'axe:',
    ax.violations.map((v) => v.id).join(',') || 'none',
  );
  if (ax.violations.length || sections !== 4) fail = 1;
  await p.screenshot({ path: `${process.env.TEMP}/apps-hub-${w}.png`, fullPage: true });
}
await b.close();
console.log(fail ? 'FAIL' : 'PASS');
process.exit(fail);
