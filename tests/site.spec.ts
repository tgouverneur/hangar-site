// Site in local preview (R-I-32, R-I-33): every page shows, nothing is requested outside 127.0.0.1, light and dark themes,
// animations still with prefers-reduced-motion, Copy buttons, the guide for assistants and llms.txt.
import fs from 'node:fs';
import path from 'node:path';
import { test, expect, type Page } from '@playwright/test';

const PAGES = [
  '/',
  '/install/kubernetes',
  '/install/vm',
  '/install/upgrade',
  '/install/uninstall',
  '/install/troubleshooting',
  '/docs',
  '/releases',
];

// Network cut except the preview server: every other request is refused and recorded.
async function couperReseau(page: Page) {
  const dehors: string[] = [];
  await page.context().route('**/*', (route) => {
    const u = new URL(route.request().url());
    if (u.hostname === '127.0.0.1' || u.hostname === 'localhost') return route.continue();
    dehors.push(route.request().url());
    return route.abort();
  });
  return dehors;
}

for (const adresse of PAGES) {
  test(`page ${adresse} shows, offline, without errors`, async ({ page }) => {
    const dehors = await couperReseau(page);
    const erreurs: string[] = [];
    page.on('pageerror', (e) => erreurs.push(e.message));
    page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
    const reponse = await page.goto(adresse);
    expect(reponse?.status()).toBe(200);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.site-header')).toBeVisible();
    const largeur = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(largeur, 'no horizontal scroll').toBeLessThanOrEqual(0);
    // Fonts of the design system are served by the site.
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.fonts.check('16px "IBM Plex Sans Variable"'))).toBe(true);
    expect(dehors, 'requests outside 127.0.0.1').toEqual([]);
    expect(erreurs).toEqual([]);
  });
}

test('the old documentation address of a guide leads to the guide', async ({ page }) => {
  await page.goto('/docs/install/vm');
  await expect(page).toHaveURL(/\/install\/vm\/?$/);
  await expect(page.locator('h1')).toHaveText('Install on a VM');
});

test('the /docs address of the upgrade guide keeps the section named by the installer', async ({ page }) => {
  for (const section of ['postgresql', 'rollback-failed', 'rollback']) {
    await page.goto(`/docs/install/upgrade#${section}`);
    await expect(page).toHaveURL(new RegExp(`/install/upgrade/?#${section}$`));
    await expect(page.locator(`[id="${section}"]`)).toHaveCount(1);
  }
});

test('theme: follows the system, and the switch forces light or dark', async ({ browser }) => {
  for (const [schema, fond] of [
    ['light', 'rgb(244, 246, 248)'],
    ['dark', 'rgb(18, 21, 27)'],
  ] as const) {
    const contexte = await browser.newContext({ colorScheme: schema });
    const page = await contexte.newPage();
    await page.goto('/install/kubernetes');
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(fond);
    await contexte.close();
  }
  const contexte = await browser.newContext({ colorScheme: 'light' });
  const page = await contexte.newPage();
  await page.goto('/');
  await page.getByRole('button', { name: 'Dark' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(18, 21, 27)');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'System' }).click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', /.*/);
  await contexte.close();
});

test('animations play, and stand still with prefers-reduced-motion', async ({ browser }) => {
  const animees = async (reducedMotion: 'reduce' | 'no-preference', adresse: string) => {
    const contexte = await browser.newContext({ reducedMotion });
    const page = await contexte.newPage();
    await page.goto(adresse);
    const n = await page.evaluate(
      () =>
        [...document.querySelectorAll('.hds-animation svg *, svg.hero-art *')].filter(
          (e) => getComputedStyle(e).animationName !== 'none',
        ).length,
    );
    await contexte.close();
    return n;
  };
  for (const adresse of ['/', '/install/kubernetes', '/install/vm', '/install/upgrade']) {
    expect(await animees('no-preference', adresse), `${adresse} plays`).toBeGreaterThan(0);
    expect(await animees('reduce', adresse), `${adresse} stands still`).toBe(0);
  }
});

test('every animation has a caption and an accessible name', async ({ page }) => {
  for (const adresse of ['/install/kubernetes', '/install/vm', '/install/upgrade']) {
    await page.goto(adresse);
    const figures = page.locator('figure.hds-animation');
    expect(await figures.count()).toBeGreaterThan(0);
    for (const f of await figures.all()) {
      await expect(f.locator('figcaption')).not.toBeEmpty();
      expect(await f.locator('svg').getAttribute('aria-label')).toBeTruthy();
      expect(await f.locator('svg').getAttribute('role')).toBe('img');
    }
  }
});

test('guides are numbered steps, each command with a Copy button', async ({ page, browserName, context }) => {
  await page.goto('/install/kubernetes');
  expect(await page.locator('.prose h2[data-step]').count()).toBeGreaterThanOrEqual(7);
  const blocs = page.locator('.prose pre');
  expect(await page.locator('.prose .code-block .copy-button').count()).toBe(await blocs.count());
  test.skip(browserName !== 'chromium', 'clipboard read is checked in Chromium');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const premier = page.locator('.prose .code-block').first();
  await premier.locator('.copy-button').click();
  await expect(premier.locator('.copy-button')).toHaveText('Copied');
  const copie = await page.evaluate(() => navigator.clipboard.readText());
  expect(copie).toBe((await premier.locator('code').innerText()).replace(/\n$/, ''));
  expect(copie).toContain('kubectl create namespace hangar');
});

test('the Kubernetes guide shows the values file of the chart, as the chart has it', async ({ page }) => {
  await page.goto('/install/kubernetes');
  await page.getByText('The complete values file of the chart').click();
  const affiche = await page.locator('details pre code').innerText();
  const valeurs = fs.readFileSync(path.resolve('vendor/deploiement/values.yaml'), 'utf8');
  expect(affiche.trim()).toBe(valeurs.trim());
});

test('keyboard: the first Tab reaches "Skip to content"', async ({ page }) => {
  await page.goto('/install/vm');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#content')).toBeFocused();
});

test('/install-hangar.md: Markdown, every section, no placeholder left (R-I-33)', async ({ request }) => {
  const r = await request.get('/install-hangar.md');
  expect(r.status()).toBe(200);
  expect(r.headers()['content-type']).toContain('text/markdown');
  const t = await r.text();
  for (const s of [
    '## What Hangar is',
    '## Rules you must follow',
    '## 1. Get the answers',
    '### 1.2 Without a person (answers given in advance)',
    '## 2. Release files and registry',
    '### Private certificate authority',
    '## 3. Path A: install on a VM',
    '### When the time limit is reached (exit code 5)',
    '## 4. Path B: install on Kubernetes',
    '### Check through the Ingress',
    '## 5. Hand over to the person',
    '## 6. Known problems',
    '## 7. Later: upgrade and uninstall',
  ]) {
    expect(t).toContain(s);
  }
  // Essai X-013 : rien d'interne au projet (exigences, décisions, règles, questions) dans ce que lit l'utilisateur.
  expect(t).not.toMatch(/\b(X|D|RG-[A-Z]+|Q-[A-Z]+|F-[A-Z]+|E-[A-Z]+|R-I)-\d{2,3}\b/);
  expect(t).toContain('install.sh token');
  expect(t).toContain('kubectl -n hangar create secret tls hangar-tls');
  expect(t).toContain('/var/log/hangar/installer.log');
  expect(t).toMatch(/This guide describes Hangar \d+\.\d+\.\d+/);
  expect(t).not.toMatch(/\{\{[A-Z_]+\}\}|<!-- \/?generated:/);
  expect(t).toContain('helm install hangar');
  expect(t).toContain('install.sh install --hostname');
});

test('/llms.txt: first link of "Install" is the guide for assistants (R-I-33)', async ({ request, baseURL }) => {
  const r = await request.get('/llms.txt');
  expect(r.status()).toBe(200);
  const t = await r.text();
  expect(t.startsWith('# Hangar\n\n> ')).toBe(true);
  const install = t.split('## Install\n')[1].split('\n## ')[0];
  expect(install.match(/\]\(([^)]+)\)/)?.[1]).toBe(`${baseURL}/install-hangar.md`);
  expect(t).toContain('\n## Docs\n');
  for (const lien of t.matchAll(/\]\(([^)]+)\)/g)) {
    expect(lien[1].startsWith(`${baseURL}/`), lien[1]).toBe(true);
    expect((await request.get(lien[1])).status(), lien[1]).toBe(200);
  }
});

test('home page links to the five published repositories (D-040)', async ({ page }) => {
  await page.goto('/');
  const liens = page.locator('section[aria-labelledby="source"] a');
  await expect(liens).toHaveCount(5);
  const adresses = await liens.evaluateAll((a) => a.map((e) => (e as HTMLAnchorElement).getAttribute('href')));
  for (const nom of ['hangar-backend', 'hangar-frontend', 'hangar-contrats', 'hangar-deploiement', 'hangar-site']) {
    expect(adresses).toContain(`https://github.com/tgouverneur/${nom}`);
  }
  await page.locator('.site-header a', { hasText: 'Source' }).click();
  await expect(page.locator('#source')).toBeInViewport();
});
