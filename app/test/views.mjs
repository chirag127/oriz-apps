import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';

const base = process.env.URL;
const b = await chromium.launch({ channel: 'msedge' });
let fail = 0;
const check = (name, ok) => {
  console.log(ok ? 'ok  ' : 'FAIL', name);
  if (!ok) fail = 1;
};
for (const w of [390, 1280]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 800 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(base, { waitUntil: 'load' });
  await p.waitForSelector('h1');
  // favorite a tool on Dashboard, then see it under Favorites
  await p.getByRole('button', { name: /Add Merge PDF to favorites/ }).first().click();
  for (const [hash, h1] of [
    ['favorites', 'Favorites'],
    ['history', 'History'],
    ['scenarios', 'Scenarios'],
    ['ai-keys', 'AI keys'],
    ['settings', 'Settings'],
    ['account', 'Account'],
  ]) {
    await p.evaluate((h) => { location.hash = `#/${h}`; }, hash);
    await p.waitForFunction((t) => document.querySelector('h1')?.textContent === t, h1);
    const ax = await new AxeBuilder({ page: p }).analyze();
    check(`${w} ${hash} h1 + axe ${ax.violations.map((v) => v.id)}`, ax.violations.length === 0);
    if (hash === 'favorites') check(`${w} favorite listed`, (await p.locator('main, article').first().textContent()).includes('Merge PDF'));
    if (hash === 'scenarios') {
      await p.fill('#sc-name', 'Home loan');
      await p.getByRole('button', { name: 'Save scenario' }).click();
      check(`${w} scenario saved`, await p.getByRole('heading', { name: 'Home loan' }).isVisible());
    }
    if (hash === 'ai-keys') {
      await p.fill('#k-gemini', 'test-key');
      check(`${w} key stored`, (await p.evaluate(() => localStorage.getItem('oriz-ai-keys'))).includes('test-key'));
    }
    if (hash === 'account') {
      for (const n of [/Continue with Google/, /Continue with GitHub/, /^Sign in$/, /Create account/]) {
        check(`${w} account button ${n}`, await p.getByRole('button', { name: n }).isVisible());
      }
    }
  }
  const fb = await p.evaluate(() => performance.getEntriesByType('resource').some((r) => /firebase|index\.esm|auth\./.test(r.name)));
  check(`${w} firebase not loaded signed out`, !fb);
  // reload keeps data
  await p.reload();
  await p.evaluate(() => { location.hash = '#/favorites'; });
  await p.waitForFunction(() => document.querySelector('h1')?.textContent === 'Favorites');
  check(`${w} favorite survives reload`, (await p.locator('article').textContent()).includes('Merge PDF'));
  await p.evaluate(() => { location.hash = '#/account'; });
  await p.screenshot({ path: `C:/ws/.playwright-cli/wave5-app-account-${w}.png`, fullPage: true });
  check(`${w} no page errors ${errs}`, errs.length === 0);
  await ctx.close();
}
await b.close();
console.log(fail ? 'FAIL' : 'PASS');
process.exit(fail);
