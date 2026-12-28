import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Proof E2E & Accessibility', () => {
  test('register, add habit, mark done, verify proof, reload, and pass axe scan', async ({
    page,
  }, testInfo) => {
    const email = `e2e-${testInfo.project.name}-${Date.now()}@example.com`;

    await page.goto('/login');
    await page.getByRole('button', { name: /Need an account\? Register once/i }).click();

    await page.getByLabel(/^Name$/i).fill('E2E User');
    await page.getByLabel(/^Email$/i).fill(email);
    await page.getByLabel(/^Password$/i).fill('StrongPass123!');
    await page.getByRole('button', { name: /Create account/i }).click();

    await expect(page.getByRole('heading', { name: /^Today$/i })).toBeVisible();

    // Axe scan on Today (empty state)
    const axeToday = await new AxeBuilder({ page }).analyze();
    const seriousToday = axeToday.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    );
    expect(seriousToday).toEqual([]);

    // Add habit
    await page.getByLabel(/Habit name/i).fill('Deep Work 60m');
    await page.getByRole('button', { name: /^Add$/i }).click();
    await expect(page.getByText('Deep Work 60m')).toBeVisible();

    // Duplicate habit rejected
    await page.getByLabel(/Habit name/i).fill('deep work 60m');
    await page.getByRole('button', { name: /^Add$/i }).click();
    await expect(page.getByRole('alert')).toContainText(/already exists/i);

    // Mark Done
    await page.getByRole('button', { name: /Mark Deep Work 60m done/i }).click();
    await expect(page.getByText(/1 of 1 done today/i)).toBeVisible();

    // Navigate to Proof dashboard
    await page.getByRole('link', { name: /^Proof$/i }).click();
    await expect(page.getByText(/365-Day Wall of Proof/i)).toBeVisible();
    await expect(page.getByText('100%').first()).toBeVisible();

    // Axe scan on Proof dashboard
    const axeProof = await new AxeBuilder({ page }).analyze();
    const seriousProof = axeProof.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    );
    expect(seriousProof).toEqual([]);

    // Reload and verify persistence
    await page.reload();
    await expect(page.getByText(/365-Day Wall of Proof/i)).toBeVisible();
    await expect(page.getByText('Deep Work 60m')).toBeVisible();
  });
});
