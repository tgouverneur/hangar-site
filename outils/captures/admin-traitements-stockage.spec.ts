import { Locator, Page, expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Screenshots of the documentation pages of ADMIN, TRAITEMENTS and STOCKAGE (AIDE, RG-AIDE-017), lot doc-2.
 * One image per screen section, named after the anchor of its section: docs/images/<section>/<page>/<anchor>.png.
 * Against a local stack loaded with the demo data ([demo], fictitious range only). Changing values (dates, sizes,
 * identifiers, versions) are masked; no password is ever typed into a visible field.
 */
const IMAGES = process.env['DOCS_IMAGES'] ?? 'images';
const USER = process.env['HANGAR_UTILISATEUR'] ?? 'admin';
const PASSWORD = process.env['HANGAR_MOT_DE_PASSE'] ?? '';

function changing(page: Page): Locator[] {
  return [
    page.getByText(/\b\d{4}-\d{2}-\d{2}\b/),
    page.getByText(/\b\d{1,2} [A-Z][a-z]{2,8},? \d{4}\b/),
    page.getByText(/\b[A-Z][a-z]{2,8} \d{1,2}, \d{4}\b/),
    page.getByText(/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/),
    page.getByText(/\b\d{1,2}:\d{2}(:\d{2})?\b/),
    page.getByText(/\b[0-9a-f]{12,}\b/i),
    page.getByText(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i),
    page.getByText(/\b\d+\.\d+\.\d+(-[A-Za-z0-9.]+)?\b/),
  ];
}

async function ready(page: Page) {
  await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => undefined);
  await expect(page.locator('hds-loading')).toHaveCount(0, { timeout: 10_000 }).catch(() => undefined);
  await page.waitForTimeout(400);
}

async function shot(page: Page, file: string, extraMasks: Locator[] = []) {
  await ready(page);
  await page.evaluate(() => document.querySelectorAll('hds-alert.app-notice--text').forEach((e) => ((e as HTMLElement).style.visibility = 'hidden')));
  await page.evaluate(() => document.querySelectorAll('.app-banner').forEach((e) => ((e as HTMLElement).style.display = 'none')));
  await page.waitForTimeout(150);
  const out = path.join(IMAGES, `${file}.png`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await page.screenshot({ path: out, animations: 'disabled', caret: 'hide', mask: [...changing(page), ...extraMasks], maskColor: '#9aa7b4' });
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
  await expect(page.locator('main h1, main .hds-h2, h1').first()).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await signIn(page);
});

test('status and nodes', async ({ page }) => {
  await open(page, '/operations/status');
  const first = page.locator('.adm-cards button.adm-link').first();
  if (await first.count()) await first.click();
  await shot(page, 'support/status/status', [page.locator('.hds-mono')]);
  await open(page, '/operations/nodes');
  await shot(page, 'system/nodes/nodes', [page.locator('dd.hds-mono'), page.locator('.adm-cards h2')]);
});

test('logs', async ({ page }) => {
  await open(page, '/operations/logs');
  await shot(page, 'support/logs/log-files');
  await page.getByRole('link', { name: 'hangar.log', exact: true }).first().click();
  await expect(page.getByRole('heading', { name: /Log file hangar\.log/ })).toBeVisible();
  await shot(page, 'support/logs/log-file', [page.locator('pre')]);
  await open(page, '/operations/logging');
  await shot(page, 'support/logs/log-levels');
});

test('support', async ({ page }) => {
  await open(page, '/operations/support-zip');
  await shot(page, 'support/support-bundle/support-zip', [page.locator('.adm-cards h2'), page.locator('dd')]);
  await open(page, '/operations/system-information');
  await shot(page, 'support/support-bundle/system-information', [page.locator('dd'), page.locator('select, hds-select')]);
});

test('server settings', async ({ page }) => {
  await open(page, '/settings/email');
  await shot(page, 'system/email/email-server');
  await open(page, '/settings/capabilities');
  await shot(page, 'system/capabilities/capabilities');
  await open(page, '/settings/capabilities/new');
  await shot(page, 'system/capabilities/capability-new');
  await open(page, '/settings/capabilities');
  await page.getByText('Audit trail', { exact: true }).first().click();
  await expect(page.getByRole('heading', { name: /Audit trail/ })).toBeVisible();
  await shot(page, 'system/capabilities/capability');
  await open(page, '/settings/api');
  await shot(page, 'reference/api/api');
});

test('tasks', async ({ page }) => {
  await open(page, '/operations/tasks');
  await shot(page, 'system/tasks/tasks');
  await open(page, '/operations/tasks/new');
  await shot(page, 'system/tasks/task-kinds');
  await page.getByText('Storage - purge deleted files', { exact: true }).first().click();
  await expect(page.getByRole('heading', { name: /New task/ })).toBeVisible();
  await shot(page, 'system/tasks/task-new');
  await open(page, '/operations/tasks');
  await page.getByText('Weekly demo', { exact: true }).first().click();
  await expect(page.getByRole('heading', { name: /Weekly demo|Task/ }).first()).toBeVisible();
  await shot(page, 'system/tasks/task', [page.locator('dd.hds-mono')]);
});

test('storage', async ({ page }) => {
  await open(page, '/admin/blob-stores');
  await shot(page, 'storage/blob-stores/blob-stores', [page.locator('td:nth-child(6), td:nth-child(7), td:nth-child(5)')]);
  await open(page, '/admin/blob-stores/new');
  await shot(page, 'storage/blob-stores/blob-store-new');
  await open(page, '/admin/blob-stores/demo-group');
  await shot(page, 'storage/blob-stores/blob-store-edit');
  await open(page, '/admin/data-store');
  await shot(page, 'storage/database/data-store');
});
