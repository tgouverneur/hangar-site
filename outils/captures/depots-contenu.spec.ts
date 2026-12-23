import { Locator, Page, expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Screenshots of the documentation pages of DEPOTS and CONTENU (AIDE, RG-AIDE-017), lot doc-3.
 * One image per screen section, named after the anchor of its section: docs/images/<section>/<page>/<anchor>.png.
 * Against a local stack loaded with the demo data ([demo], fictitious range only). Changing values (dates,
 * digests, versions of Hangar, ports) are masked; no password is ever typed into a visible field.
 *
 *   BASE_URL       address of the stack (load balancer)
 *   DOCS_IMAGES    folder docs/images of hangar-site
 *   HANGAR_UTILISATEUR / HANGAR_MOT_DE_PASSE   the demo administrator (.env of the stack)
 */
const IMAGES = process.env['DOCS_IMAGES'] ?? 'images';
const USER = process.env['HANGAR_UTILISATEUR'] ?? 'admin';
const PASSWORD = process.env['HANGAR_MOT_DE_PASSE'] ?? '';

function changing(page: Page): Locator[] {
  return [
    page.getByText(/\b\d{4}-\d{2}-\d{2}\b/),
    page.getByText(/\b\d{1,2} [A-Z][a-z]{2,8},? \d{4}\b/),
    page.getByText(/\b[A-Z][a-z]{2,8} \d{1,2}, \d{4}\b/),
    page.getByText(/\b[0-9a-f]{40,}\b/i),
    page.getByText(/sha256:[0-9a-f]{8,}/i),
  ];
}

async function ready(page: Page) {
  await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => undefined);
  await expect(page.getByText('Loading…')).toHaveCount(0, { timeout: 15_000 }).catch(() => undefined);
  await expect(page.locator('hds-spinner, .hds-spinner')).toHaveCount(0, { timeout: 15_000 }).catch(() => undefined);
  await page.waitForTimeout(600);
}

async function shot(page: Page, file: string) {
  await ready(page);
  const out = path.join(IMAGES, `${file}.png`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await page.screenshot({ path: out, animations: 'disabled', caret: 'hide', mask: changing(page), maskColor: '#9aa7b4' });
}

function field(page: Page, name: string): Locator {
  return page.locator(`hds-text-field[name="${name}"] input, hds-text-field[name="${name}"] textarea`).first();
}

async function signIn(page: Page) {
  await page.goto('/signin');
  await page.getByLabel('Username').fill(USER);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('banner').getByRole('link', { name: `My account: ${USER}` })).toBeVisible();
}

async function open(page: Page, route: string) {
  await page.goto(route);
  await expect(page.locator('main h1, h1').first()).toBeVisible({ timeout: 20_000 });
}

/** Opens the folders of a tree one by one (labels as shown), then chooses the last one. */
async function walk(page: Page, labels: string[]) {
  for (const [i, label] of labels.entries()) {
    const item = page.getByRole('treeitem', { name: label, exact: true }).first();
    await expect(item).toBeVisible({ timeout: 15_000 });
    await item.click();
    if (i < labels.length - 1) await page.waitForTimeout(400);
  }
  await ready(page);
}

test.describe('administrator', () => {
  test.describe.configure({ timeout: 300_000 });
  test.beforeEach(async ({ page }) => {
    await signIn(page);
  });

  // ---- DEPOTS
  test('repository settings', async ({ page }) => {
    await open(page, '/admin');
    await shot(page, 'repositories/index/admin');
  });
  test('repositories', async ({ page }) => {
    await open(page, '/admin/repositories');
    await shot(page, 'repositories/repositories/admin-repositories');
  });
  test('choose a format and kind', async ({ page }) => {
    await open(page, '/admin/repositories/new');
    await shot(page, 'repositories/repositories/admin-repositories-new');
  });
  test('new maven2 proxy', async ({ page }) => {
    await open(page, '/admin/repositories/new/maven2/proxy');
    await field(page, 'name').fill('maven-example');
    await field(page, 'remoteUrl').fill('https://repo1.maven.org/maven2/');
    await shot(page, 'repositories/repositories/admin-repository-new');
  });
  test('existing group', async ({ page }) => {
    await open(page, '/admin/repositories/maven-public-ex');
    await shot(page, 'repositories/repositories/admin-repository');
  });
  test('content selectors', async ({ page }) => {
    await open(page, '/admin/content-selectors');
    await shot(page, 'repositories/content-selectors/admin-content-selectors');
    await open(page, '/admin/content-selectors/new');
    await field(page, 'name').fill('public-docs');
    await field(page, 'expression').fill('format == "raw" and path =^ "/docs/"');
    await shot(page, 'repositories/content-selectors/admin-content-selectors-new');
    await open(page, '/admin/content-selectors/demo-docs');
    const repo = page.getByLabel('Repository', { exact: true });
    if (await repo.count()) {
      await repo.first().click().catch(() => undefined);
      const opt = page.getByRole('option', { name: 'demo-docs', exact: true });
      if (await opt.count()) await opt.first().click();
      else await repo.first().selectOption({ label: 'demo-docs' }).catch(() => undefined);
      await page.getByRole('button', { name: 'Try', exact: true }).click().catch(() => undefined);
    }
    await shot(page, 'repositories/content-selectors/admin-content-selector');
  });
  test('cleanup policies', async ({ page }) => {
    await open(page, '/admin/cleanup-policies');
    await shot(page, 'repositories/cleanup-policies/admin-cleanup-policies');
    await open(page, '/admin/cleanup-policies/new');
    await shot(page, 'repositories/cleanup-policies/admin-cleanup-policies-new');
    await open(page, '/admin/cleanup-policies/demo-90-jours');
    await shot(page, 'repositories/cleanup-policies/admin-cleanup-policy');
  });
  test('routing rules', async ({ page }) => {
    await open(page, '/admin/routing-rules');
    await shot(page, 'repositories/routing-rules/admin-routing-rules');
    await open(page, '/admin/routing-rules/new');
    await shot(page, 'repositories/routing-rules/admin-routing-rules-new');
    await open(page, '/admin/routing-rules/demo-bloque');
    await field(page, 'path').fill('/interne/secret.txt');
    await page.getByRole('button', { name: 'Test', exact: true }).click();
    await shot(page, 'repositories/routing-rules/admin-routing-rule');
    await open(page, '/admin/routing-preview');
    await field(page, 'path').fill('/interne/secret.txt');
    await page.getByRole('button', { name: 'Test', exact: true }).click();
    await shot(page, 'repositories/routing-rules/admin-routing-preview');
  });
  test('outbound http', async ({ page }) => {
    await open(page, '/settings/http');
    await shot(page, 'repositories/outbound-http/settings-http');
  });

  // ---- CONTENU
  test('browse', async ({ page }) => {
    await open(page, '/browse');
    await shot(page, 'using/browse/browse');
  });
  test('browse a maven repository: component, file, folder', async ({ page }) => {
    await open(page, '/browse/demo-maven');
    await walk(page, ['com', 'example', 'lib-demo']);
    await shot(page, 'using/component-details/browse-folder');
    const version = page.getByRole('treeitem').filter({ hasText: /^\s*1\.0\s*$/ }).first();
    if (await version.count()) await version.click();
    await ready(page);
    await shot(page, 'using/browse/browse-repository');
    await shot(page, 'using/component-details/browse-component');
    const jar = page.getByRole('treeitem').filter({ hasText: /\.jar\s*$/ }).first();
    if (await jar.count()) {
      await jar.click();
      await ready(page);
    }
    await shot(page, 'using/component-details/browse-file');
  });
  test('search', async ({ page }) => {
    await open(page, '/search?q=lib-demo');
    await shot(page, 'using/search/search');
    await open(page, '/search/advanced');
    await shot(page, 'using/search/search-advanced');
    await open(page, '/search/maven2');
    await shot(page, 'using/search/search-format');
    await open(page, '/search?q=lib-demo');
    const first = page.getByRole('link', { name: 'lib-demo' }).first();
    if (await first.count()) {
      await first.click();
    } else {
      await page.getByRole('row').nth(1).click();
    }
    await expect(page).toHaveURL(/\/components\//, { timeout: 15_000 });
    await shot(page, 'using/component-details/component');
  });
  test('upload', async ({ page }) => {
    await open(page, '/upload');
    await shot(page, 'using/upload/upload');
    await open(page, '/upload/demo-maven');
    await shot(page, 'using/upload/upload-repository');
  });
  test('tags', async ({ page }) => {
    await open(page, '/tags');
    await shot(page, 'using/tags/tags');
    await open(page, '/tags/build-demo-142');
    await shot(page, 'using/tags/tag');
  });
});
