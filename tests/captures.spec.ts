// Screenshots of every page, light and dark, desktop and phone, for review (not compared): npm run captures.
import { test } from '@playwright/test';

const PAGES = ['/', '/install/kubernetes', '/install/vm', '/install/upgrade', '/install/troubleshooting', '/docs'];
test.skip(!process.env.HANGAR_SITE_CAPTURES, 'screenshots only on demand (HANGAR_SITE_CAPTURES=1)');
for (const schema of ['light', 'dark'] as const) {
  for (const adresse of PAGES) {
    test(`capture ${schema} ${adresse}`, async ({ browser }, info) => {
      const contexte = await browser.newContext({ ...info.project.use, colorScheme: schema, reducedMotion: 'reduce' });
      const page = await contexte.newPage();
      await page.goto(adresse);
      const nom = (adresse === '/' ? 'home' : adresse.slice(1).replace(/\//g, '-')) + `-${schema}-${info.project.name}.png`;
      await page.screenshot({ path: `test-results/captures/${nom}`, fullPage: true });
      await contexte.close();
    });
  }
}
