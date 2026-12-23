import { Locator, Page, expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Screenshots of the documentation pages of SOCLE, SECURITE and COQUILLE (AIDE, RG-AIDE-017).
 * One image per screen section, named after the anchor of its section: docs/images/<page>/<anchor>.png.
 * Against a local stack loaded with the demo data ([demo], fictitious range only). Changing values (dates,
 * fingerprints, versions, serial numbers) are masked; no password is ever typed into a visible field.
 *
 *   BASE_URL       address of the stack (load balancer)
 *   DOCS_IMAGES    folder docs/images of hangar-site
 *   HANGAR_UTILISATEUR / HANGAR_MOT_DE_PASSE   the demo administrator (.env of the stack)
 */
const IMAGES = process.env['DOCS_IMAGES'] ?? 'images';
const USER = process.env['HANGAR_UTILISATEUR'] ?? 'admin';
const PASSWORD = process.env['HANGAR_MOT_DE_PASSE'] ?? '';
const ALICE_PASSWORD = process.env['HANGAR_ALICE_MOT_DE_PASSE'] ?? '';

/** Values that change from one run to the next. */
function changing(page: Page): Locator[] {
  return [
    page.getByText(/\b\d{4}-\d{2}-\d{2}\b/),
    page.getByText(/\b\d{1,2} [A-Z][a-z]{2,8},? \d{4}\b/),
    page.getByText(/\b[A-Z][a-z]{2,8} \d{1,2}, \d{4}\b/),
    page.getByText(/\b([0-9A-F]{2}:){7,}[0-9A-F]{2}\b/i),
    page.getByText(/\b[0-9a-f]{40}\b/i),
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
  // Notifications (RG-COQUILLE-073) are never part of a screenshot.
  await page.evaluate(() => document.querySelectorAll('hds-alert.app-notice--text').forEach((e) => ((e as HTMLElement).style.visibility = 'hidden')));
  // The demo data adds a test page banner (capability "Page banners"): not part of the screens being documented.
  await page.evaluate(() => document.querySelectorAll('.app-banner').forEach((e) => ((e as HTMLElement).style.display = 'none')));
  await page.waitForTimeout(150);
  const out = path.join(IMAGES, `${file}.png`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await page.screenshot({
    path: out,
    animations: 'disabled',
    caret: 'hide',
    mask: [...changing(page), ...extraMasks],
    maskColor: '#9aa7b4',
  });
}

async function signIn(page: Page, who = USER, password = PASSWORD) {
  await page.goto('/signin');
  await page.getByLabel('Username').fill(who);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('banner').getByRole('link', { name: `My account: ${who}` })).toBeVisible();
}

async function open(page: Page, route: string) {
  await page.goto(route);
  await expect(page.locator('main h1, main .hds-h2, h1').first()).toBeVisible();
}

test.describe('signed out', () => {
  test('sign-in page', async ({ page }) => {
    await page.goto('/signin');
    await expect(page.getByRole('heading', { name: 'Sign in to Hangar' })).toBeVisible();
    await shot(page, 'using/sign-in/signin');
  });
});

test.describe('administrator', () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page);
  });

  test('shell and home', async ({ page }) => {
    await open(page, '/');
    await shot(page, 'using/home-and-navigation/home');
    const connect = page.getByRole('button', { name: /Connect a client/ }).or(page.getByRole('link', { name: /Connect a client/ }));
    if (await connect.count()) {
      // Opening it hides the action in this browser afterwards (RG-COQUILLE-102): last of this test.
      await connect.first().click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await shot(page, 'using/home-and-navigation/home-connect');
      await page.keyboard.press('Escape');
    }
    await open(page, '/about');
    await shot(page, 'using/home-and-navigation/about');
    await page.goto('/nowhere-in-hangar');
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
    await shot(page, 'using/home-and-navigation/not-found');
  });

  test('my account', async ({ page }) => {
    await open(page, '/account');
    await shot(page, 'using/my-account/account');
  });

  test('access', async ({ page }) => {
    await open(page, '/access');
    await shot(page, 'security/index/access');
    await open(page, '/access/users');
    await shot(page, 'security/users/access-users');
    await open(page, '/access/users/new');
    await shot(page, 'security/users/access-users-new');
    await open(page, '/access/users/local/alice');
    await shot(page, 'security/users/access-user');
    await open(page, '/access/roles');
    await shot(page, 'security/roles/access-roles');
    await open(page, '/access/roles/new');
    await shot(page, 'security/roles/access-roles-new');
    await open(page, '/access/roles/demo-dev');
    await shot(page, 'security/roles/access-role');
    await open(page, '/access/privileges');
    await shot(page, 'security/privileges/access-privileges');
    await open(page, '/access/privileges/new');
    await shot(page, 'security/privileges/access-privileges-new');
    await open(page, '/access/privileges/demo-deploy');
    await shot(page, 'security/privileges/access-privilege');
    await open(page, '/access/realms');
    await shot(page, 'security/realms/access-realms');
    await open(page, '/access/anonymous');
    await shot(page, 'security/anonymous-access/access-anonymous');
    await open(page, '/access/user-tokens');
    await shot(page, 'security/user-tokens/access-user-tokens');
    await open(page, '/access/saml');
    await shot(page, 'security/saml/access-saml');
    await open(page, '/access/oauth2');
    await shot(page, 'security/oidc/access-oauth2');
  });

  test('directories', async ({ page }) => {
    await open(page, '/access/ldap');
    await shot(page, 'security/ldap/access-ldap');
    await open(page, '/access/ldap/new');
    await shot(page, 'security/ldap/access-ldap-new');
    await open(page, '/access/ldap');
    const first = page.locator('main a[href^="/access/ldap/"]').filter({ hasNotText: /Add directory/ }).first();
    if (await first.count()) {
      await first.click();
      await expect(page.getByText('Directory connection').first()).toBeVisible();
      await shot(page, 'security/ldap/access-ldap-server');
      const users = page.getByRole('tab', { name: 'Users and groups' });
      if (await users.count()) {
        await users.click();
        await shot(page, 'security/ldap/access-ldap-server-users-and-groups');
      }
    }
  });

  test('certificates', async ({ page }) => {
    await open(page, '/access/ssl');
    await shot(page, 'security/certificates/access-ssl');
    await open(page, '/access/ssl/add');
    await shot(page, 'security/certificates/access-ssl-add');
    await open(page, '/access/ssl');
    const first = page.locator('main a[href^="/access/ssl/"]').filter({ hasNotText: /Add certificate/ }).first();
    if (await first.count()) {
      await first.click();
      await expect(page.getByText('SHA-1 fingerprint').first()).toBeVisible();
      await shot(page, 'security/certificates/access-ssl-certificate', [page.locator('main dd, main .hds-mono')]);
    }
  });

  test('permitted remote hosts', async ({ page }) => {
    await open(page, '/settings/http/remote-hosts');
    await shot(page, 'system/remote-hosts/settings-http-remote-hosts');
  });
});

test.describe('user without administration rights', () => {
  test.skip(!ALICE_PASSWORD, 'no password for alice');
  test('denied page', async ({ page }) => {
    await signIn(page, 'alice', ALICE_PASSWORD);
    await page.goto('/access/users');
    await expect(page.getByRole('heading', { name: 'You cannot open this page' })).toBeVisible();
    await shot(page, 'using/home-and-navigation/denied');
  });
});
