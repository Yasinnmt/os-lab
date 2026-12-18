import { expect, test } from '@playwright/test';

test.describe('OS Lab V2 Multi-Module Critical User Journeys (T-49)', () => {
  test('Memory Management: Page Replacement, Belady Anomaly, and Contiguous Allocation SVG', async ({
    page,
  }) => {
    await page.goto('/memory');
    await expect(page.getByRole('heading', { name: 'Memory Management Lab' })).toBeVisible();

    // Load Belady's Anomaly preset and verify callout
    await page.getByRole('button', { name: /Load Classic Belady Sequence/i }).click();
    await expect(page.getByText(/Belady's Anomaly observed in FIFO!/i)).toBeVisible();

    // Switch to Contiguous Allocation tab and verify SVG Map
    await page.getByRole('tab', { name: /Contiguous Allocation/i }).click();
    await expect(
      page.getByRole('img', { name: /Contiguous Memory Map spanning 0 to 256 KB/i })
    ).toBeVisible();
  });

  test('Deadlock: Banker Safety & Request, RAG Safe Cycle, and Coffman Prevention', async ({
    page,
  }) => {
    await page.goto('/deadlock');
    await expect(page.getByRole('heading', { name: 'Deadlock Lab' })).toBeVisible();
    await expect(page.getByText('SAFE STATE')).toBeVisible();

    // Evaluate Resource Request
    await page.getByRole('button', { name: /Evaluate Request/i }).click();
    await expect(page.getByText(/Verdict: GRANTED/i)).toBeVisible();

    // RAG & Multi-Instance Safe Cycle
    await page.getByRole('tab', { name: /RAG & Detection/i }).click();
    await expect(page.getByRole('img', { name: 'Resource Allocation Graph' })).toBeVisible();
    await page.getByRole('button', { name: /Multi-Instance Safe Cycle/i }).click();
    await expect(
      page.getByText('Cycle Without Deadlock (Safe Cycle)', { exact: true })
    ).toBeVisible();

    // 4 Coffman Conditions
    await page.getByRole('tab', { name: /4 Coffman Conditions/i }).click();
    await page.getByRole('button', { name: /Break Circular Wait/i }).click();
    await expect(page.getByText(/Deadlock-Free — Necessary Condition Broken/i)).toBeVisible();
  });

  test('Process Synchronization: Manual Interleaving, Mutex Blocking, and SVG Diagrams', async ({
    page,
  }) => {
    await page.goto('/synchronization');
    await expect(
      page.getByRole('heading', { name: 'Process Synchronization Lab' })
    ).toBeVisible();

    // Manual thread interleaving + Undo
    await page.getByRole('button', { name: /Step T1/i }).click();
    await expect(page.getByText('Step 1')).toBeVisible();
    await page.getByRole('button', { name: 'Previous Step' }).click();
    await expect(page.getByText('Step 0')).toBeVisible();

    // Producer-Consumer Circular Buffer SVG
    await page.getByRole('tab', { name: 'Producer-Consumer' }).click();
    await expect(
      page.getByRole('img', { name: /Producer-Consumer Circular Buffer/i })
    ).toBeVisible();

    // Dining Philosophers Table SVG
    await page.getByRole('tab', { name: 'Dining Philosophers' }).click();
    await expect(
      page.getByRole('img', { name: /Dining Philosophers Circular Table/i })
    ).toBeVisible();
  });

  test('Unified Scenarios & Reference filtering across all 4 modules', async ({ page }) => {
    await page.goto('/scenarios');
    await page.getByRole('tab', { name: 'Synchronization' }).click();
    await expect(page.getByText('Lost Update Race Condition')).toBeVisible();

    await page.goto('/reference');
    await page.getByRole('tab', { name: 'Deadlock' }).click();
    await expect(page.getByText(/Dijkstra’s Deadlock Avoidance Algorithm/i)).toBeVisible();
  });
});
