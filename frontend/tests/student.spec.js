import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('guardian approval and withdrawal', async ({page}, info) => {
  const platform = info.project.name;
  await page.addInitScript(() => localStorage.setItem('careerpilot_privacy_consent', 'essential'));
  await page.goto('/signup');
  await page.getByLabel(/Enter your student code/).fill(platform.padEnd(43, 's'));
  await page.getByText('Check student code').click();
  await expect(page.getByText(/Consent verified/)).toBeVisible();
  await page.getByPlaceholder('Enter your full name').fill('Test minor');
  await page.locator('input[type=email]').fill(platform + '-minor@example.invalid');
  await page.locator('input[type=password]').fill('Test-only password 123');
  await page.getByText('Create Account', { exact: true }).click();
  await page.waitForURL('**/dashboard', {timeout:10000});
  await completeAssessment(page);
  expect(await page.evaluate(() => JSON.stringify(sessionStorage))).not.toContain('Develop software');
  await page.goto('/guardian');
  await page.getByLabel('Guardian withdrawal key').fill(platform.padEnd(43, 'g'));
  await page.getByLabel(/Cancel the invitation/).check();
  await page.getByRole('button', {name:'Withdraw consent'}).click();
  await expect(page.getByText(/Consent withdrawn/)).toBeVisible();
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/auth|login|session-expired/);
});

test('student journey with disposable data', async ({ page }, info) => {
  const errors = [];
  page.on('pageerror', err => { errors.push(err.message); console.log(err.message); });
  await page.route('**/*', route => new URL(route.request().url()).hostname === '127.0.0.1'
    ? route.continue() : route.abort());
  await page.addInitScript(() => localStorage.setItem('careerpilot_privacy_consent', 'essential'));
  page.setDefaultTimeout(12000);
  page.on('response', res => { if (res.status() >= 400) console.log(res.status(), res.url().split('?')[0]); });
  const email = info.project.name + '@example.invalid';
  const password = 'Browser test credential 123';
  const click = text => page.getByText(text, { exact: true }).first().click();
  await page.goto('/auth');
  await click('Register');
  await expect(page.locator('input[type=email]')).toHaveCount(0);
  await page.getByLabel(/I am 18 or older/).check();
  await page.getByPlaceholder('Enter your full name').fill('Synthetic Student');
  await page.locator('input[type=email]').fill(email);
  await page.locator('input[type=password]').fill(password);
  await click('Create Account');
  await page.waitForURL('**/dashboard');
  await expect(page.getByText('Latest direction')).toBeVisible();
  await completeAssessment(page);
  const reportUrl = page.url();
  await page.getByLabel('Open Report guide').click();
  await page.getByLabel('Save new messages to my account').check();
  await click('Why did this field fit?');
  await expect(page.getByText(/preference overlap/)).toBeVisible();
  await page.getByLabel('Open Report guide').click();
  await page.getByLabel('Activity completed').first().click();
  await expect(page.getByLabel('Activity completed').first()).toBeChecked();
  await page.reload();
  await expect(page.getByLabel('Activity completed').first()).toBeChecked();
  for (const [name, value] of Object.entries({ budget: 100000, tuition: 90000, other: 20000 })) {
    await page.locator('input[name=' + name + ']').fill(String(value));
  }
  await click('Calculate');
  await expect(page.getByText(/10,000 over budget/)).toBeVisible();
  await page.goto('/profile');
  await click('Academic Profile');
  await page.locator('main select').nth(0).selectOption('cbse');
  await page.locator('main select').nth(1).selectOption('pcm');
  await page.locator('main input[type=number]').fill('87');
  await click('Update Academic Profile');
  await expect(page.getByText('Academic profile saved.')).toBeVisible();
  await page.reload();
  await click('Academic Profile');
  await expect(page.locator('main input[type=number]')).toHaveValue('87');
  await page.getByRole('button', { name: 'Notifications', exact: true }).last().click();
  await page.getByLabel('Exam portals').uncheck();
  await click('Save preferences');
  await expect(page.getByText('Notification preferences saved.')).toBeVisible();
  await page.goto('/notifications');
  await expect(page.getByText(/Assessment Dossier Finalized/)).toBeVisible();
  await expect(page.getByText('CUET-UG reference link')).toHaveCount(0);
  await page.goto('/settings');
  await click('Privacy & Data');
  const download = page.waitForEvent('download');
  await click('Download JSON');
  const exported = JSON.parse(await readFile(await (await download).path(), 'utf8'));
  expect(exported.profile.email).toBe(email);
  expect(exported.reports).toHaveLength(1);
  expect(exported.mentor_history).toHaveLength(2);
  await page.goto(reportUrl);
  await click('Delete this report');
  await click('Confirm report deletion');
  await page.waitForURL('**/dashboard');
  await page.goto('/settings');
  await click('Security & Password');
  const fields = page.locator('main input[type=password]');
  await fields.nth(0).fill(password);
  await fields.nth(1).fill(password + ' new');
  await fields.nth(2).fill(password + ' new');
  await page.locator('main button[type=submit]').click();
  await page.waitForURL('**/login');
  await page.locator('input[type=email]').fill(email);
  await page.locator('input[type=password]').fill(password + ' new');
  await click('Access Dossier');
  await page.waitForURL('**/dashboard');
  await expect(page.getByText('Latest direction')).toBeVisible();
  await page.goto('/settings');
  await click('Privacy & Data');
  await click('Delete Account');
  await page.getByRole('dialog').locator('input[name=password]').fill(password + ' new');
  await page.getByLabel('Type DELETE').fill('DELETE');
  await click('Confirm Delete');
  await page.waitForURL('http://127.0.0.1:18931/');
  expect(errors).toEqual([]);
});

test('public pages and signed-out routes', async ({ page }) => {
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.route('**/*', route => new URL(route.request().url()).hostname === '127.0.0.1'
    ? route.continue() : route.abort());
  for (const route of ['/', '/signup', '/support', '/contact', '/privacy', '/terms', '/cookies',
    '/verify-email', '/reset-password', '/403', '/maintenance', '/session-expired', '/account-locked',
    '/offline', '/unknown', '/profile']) {
    await page.goto(route);
    await expect(page.locator('#main-content')).not.toBeEmpty();
    await expect(page.locator('body')).not.toContainText('Application Error');
    expect(errors, route).toEqual([]);
  }
  await expect(page).toHaveURL(/auth\?redirect=/);
  await page.goto('/demo');
  await expect(page.getByText('Software development', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Activity completed')).toHaveCount(0);
});

test('private choices and costs work offline after catalogue load', async ({page, context}) => {
  await page.addInitScript(() => localStorage.setItem('careerpilot_privacy_consent', 'essential'));
  await page.goto('/explore');
  const goal = page.getByLabel(/Which field/);
  await expect(goal).toBeVisible();
  const requests = [];
  page.on('request', req => requests.push(req.url() + (req.postData() || '')));
  await context.setOffline(true);
  await goal.selectOption('Software development');
  await page.getByLabel(/Which activity/).selectOption('Software development');
  await page.getByLabel(/A subject/).selectOption('computer science');
  await expect(page.getByRole('heading', {name:/9 \/ 9/})).toBeVisible();
  for (const [key, value] of Object.entries({budget: '123456', fees: '124456', extras: '500'}))
    await page.locator('input[name=' + key + ']').fill(value);
  await page.getByText('Calculate privately').click();
  await expect(page.getByText(/1,500 over budget/)).toBeVisible();
  const storage = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
  expect(storage + requests.join('')).not.toMatch(/123456|software.?(%20)?development/i);
  await page.getByText('Clear answers').click();
  await expect(goal).toHaveValue('');
  await expect(page.locator('input[name=budget]')).toHaveValue('');
  await expect(page.getByText(/1,500 over budget/)).toHaveCount(0);
});

async function completeAssessment(page) {
  const click = text => page.getByText(text, { exact: true }).first().click();
  const next = () => click('Continue');
  await page.goto('/assessment');
  await page.getByPlaceholder('Enter your full name').fill('Synthetic Student');
  await next();
  await click('PCM');
  await next();
  await page.getByPlaceholder(/88%/).fill('87%');
  await next();
  await click('Computer Science');
  await next();
  await page.locator('main textarea').fill('programming');
  await next();
  await page.getByText(/Under .*1 Lakh/).first().click();
  await next();
  await page.getByPlaceholder(/Chandigarh/).fill('Kochi');
  await next();
  await page.locator('main textarea').fill('Develop software');
  await page.getByLabel(/agree to save/).check();
  await click('Generate Career Dossier');
  await expect(page.getByText('Directions to explore')).toBeVisible({timeout: 12000});
  await expect(page.getByText('9 / 9')).toBeVisible();
}
