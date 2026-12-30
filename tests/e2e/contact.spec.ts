import { expect, test, type Page } from '@playwright/test';

const CONFIGURED = 'http://localhost:3201/';

// Each test is its own visitor, so the per-address limit does not couple them.
const visit = async (page: Page, url: string, client: string) => {
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': client });
  await page.goto(url);
};
const fill = async (page: Page, message = 'Hello, this is a test message.') => {
  await page.getByLabel('Full name').fill('Ada Lovelace');
  await page.getByLabel('Email address').fill('ada@example.com');
  await page.getByLabel(/^Subject/).fill('An idea');
  await page.getByRole('textbox', { name: 'Message' }).fill(message);
};

test('sends, shows progress, confirms, and can start again', async ({ page }, info) => {
  await visit(page, CONFIGURED, `sent-${info.project.name}-${info.repeatEachIndex}`);
  await fill(page);
  const width = (await page.locator('.submit').boundingBox())?.width;
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('button', { name: 'Sending' })).toBeVisible();
  expect((await page.locator('.submit').boundingBox())?.width).toBe(width);
  await expect(page.getByRole('heading', { name: 'Message sent' })).toBeFocused();
  await expect(page.getByLabel('Full name')).toBeHidden();
  await page.getByRole('button', { name: 'Send another message' }).click();
  await expect(page.getByLabel('Full name')).toHaveValue('');
});

test('marks invalid fields, focuses the first, keeps the rest', async ({ page }, info) => {
  await visit(page, CONFIGURED, `invalid-${info.project.name}-${info.repeatEachIndex}`);
  await page.getByLabel('Full name').fill('Ada');
  await page.getByLabel('Email address').fill('nope');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByLabel('Email address')).toBeFocused();
  await expect(page.getByLabel('Email address')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByLabel('Full name')).toHaveValue('Ada');
  await expect(page.getByLabel(/^Subject/)).not.toHaveAttribute('aria-invalid', 'true');
});

for (const [name, url, message] of [
  ['the provider fails', CONFIGURED, 'PROVIDER_DOWN, please keep this text.'],
  ['nothing is configured', '/', 'Please keep this text.'],
] as const) {
  test(`keeps the message and says it was not sent when ${name}`, async ({ page }, info) => {
    await visit(page, url, `fail-${info.project.name}-${info.repeatEachIndex}`);
    await fill(page, message);
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.locator('#contact form').getByRole('status')).toContainText('was not sent');
    await expect(page.getByRole('textbox', { name: 'Message' })).toHaveValue(message);
    await expect(page.getByLabel(/^Subject/)).toHaveValue('An idea');
    await expect(page.getByRole('heading', { name: 'Message sent' })).toHaveCount(0);
  });
}

test('keeps the message when the connection drops', async ({ page, context }, info) => {
  await visit(page, CONFIGURED, `offline-${info.project.name}-${info.repeatEachIndex}`);
  await fill(page);
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.locator('#contact form').getByRole('status')).toContainText('connection failed');
  await expect(page.getByLabel('Full name')).toHaveValue('Ada Lovelace');
});

test('sends without JavaScript', async ({ browser }, info) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await visit(page, CONFIGURED, `nojs-${info.project.name}-${info.repeatEachIndex}`);
  await fill(page);
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('heading', { name: 'Message sent' })).toBeVisible();
  await context.close();
});

test('never asks for an email app', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#contact form')).not.toHaveAttribute('action', /mailto/);
});
