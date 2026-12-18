import { test, expect } from '@playwright/test';

test.describe('OS Lab Critical User Journeys (T-33)', () => {
  test('navigates Dashboard -> Scheduling Lab -> runs FCFS & SRTF step-by-step -> Comparison -> Scenarios -> Reference', async ({
    page,
  }) => {
    // 1. Dashboard
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'OS Lab Dashboard' })).toBeVisible();

    // 2. Open CPU Scheduling Lab
    await page.getByRole('link', { name: /Open CPU Scheduling Lab/i }).click();
    await expect(page.getByRole('heading', { name: 'CPU Scheduling Lab' })).toBeVisible();

    // 3. Add a custom process and run FCFS
    await page.getByLabel('Process ID').fill('P5');
    await page.getByLabel('Arrival Time').fill('6');
    await page.getByLabel('Burst Time').fill('3');
    await page.getByRole('button', { name: /Add Process/i }).click();
    await expect(page.getByText('P5')).toBeVisible();

    await page.getByRole('button', { name: /Run Full Simulation/i }).click();
    await expect(page.getByRole('img', { name: /CPU Scheduling Gantt Chart/i })).toBeVisible();
    await expect(page.getByText('Process Performance Metrics')).toBeVisible();

    // 4. Switch to SRTF Step-by-Step and navigate forward & backward
    await page.getByRole('radio', { name: /SRTF/i }).click();
    await page.getByRole('button', { name: /Step-by-Step/i }).click();
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.getByRole('button', { name: 'Next Step' }).click();
    await expect(page.getByText(/Step 2 \//)).toBeVisible();
    await page.getByRole('button', { name: 'Previous Step' }).click();
    await expect(page.getByText(/Step 1 \//)).toBeVisible();

    // 5. Algorithm Comparison
    await page.getByRole('link', { name: 'Algorithm Comparison' }).click();
    await expect(page.getByRole('heading', { name: 'Algorithm Comparison' })).toBeVisible();
    await expect(page.getByText('System Metrics Comparison')).toBeVisible();

    // 6. Learning Scenarios
    await page.getByRole('link', { name: 'Learning Scenarios' }).click();
    await expect(page.getByRole('heading', { name: 'Learning Scenarios' })).toBeVisible();
    await page.getByRole('button', { name: /Load Scenario/i }).first().click();
    await expect(page.getByRole('heading', { name: 'CPU Scheduling Lab' })).toBeVisible();

    // 7. Algorithm Reference
    await page.getByRole('link', { name: 'Algorithm Reference' }).click();
    await expect(page.getByRole('heading', { name: 'Algorithm Reference' })).toBeVisible();
  });
});
