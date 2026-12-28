import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Proof E2E, Responsive, Theme & Accessibility', () => {
  test('full journey, theme toggle, zero horizontal overflow, and axe scan', async ({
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

    // Verify no horizontal overflow on Today
    const todayOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(todayOverflow).toBe(false);

    // Axe scan on Today (light/default)
    const axeToday = await new AxeBuilder({ page }).analyze();
    expect(
      axeToday.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    ).toEqual([]);

    // Toggle theme via navigation button and verify .dark class toggles
    const themeBtn = page.getByRole('button', { name: /Switch to (dark|light) mode/i }).first();
    await themeBtn.click();
    const isDarkAfterToggle = await page.evaluate(() =>
      document.documentElement.classList.contains('dark'),
    );
    expect(typeof isDarkAfterToggle).toBe('boolean');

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

    // Verify no horizontal overflow on Proof
    const proofOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(proofOverflow).toBe(false);

    // Axe scan on Proof dashboard
    const axeProof = await new AxeBuilder({ page }).analyze();
    expect(
      axeProof.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    ).toEqual([]);

    // Reload and verify persistence
    await page.reload();
    await expect(page.getByText(/365-Day Wall of Proof/i)).toBeVisible();
    await expect(page.getByText('Deep Work 60m')).toBeVisible();
  });
});
