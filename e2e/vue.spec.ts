import { test, expect } from '@playwright/test'

test.describe('Horse Racing App E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should load welcome page with horse list', async ({ page }) => {
    // Check if page loads
    await expect(page).toHaveTitle(/Horses/)
    
    // Check if horses are displayed
    const horseCards = page.locator('.glass-card')
    await expect(horseCards.first()).toBeVisible()
    await expect(horseCards).toHaveCount(20) // TOTAL_HORSES
  })

  test('should navigate to racing page when program is generated', async ({ page }) => {
    // Click "Program Oluştur" button
    const generateButton = page.getByRole('button', { name: /Program Oluştur/i })
    await expect(generateButton).toBeVisible()
    await generateButton.click()

    // Should navigate to racing page
    await expect(page).toHaveURL(/.*\/racing/)
    
    // Check if racing track is visible
    const racingTrack = page.locator('[class*="RacingTrack"]').first()
    await expect(racingTrack).toBeVisible({ timeout: 5000 })
  })

  test('should start race when play button is clicked', async ({ page }) => {
    // Generate program first
    await page.getByRole('button', { name: /Program Oluştur/i }).click()
    await expect(page).toHaveURL(/.*\/racing/)

    // Wait for play button to be visible
    const playButton = page.locator('button').filter({ has: page.locator('svg') }).first()
    await expect(playButton).toBeVisible({ timeout: 5000 })

    // Click play button
    await playButton.click()

    // Race should start (status changes to running)
    // We can check if pause button appears or race status changes
    await page.waitForTimeout(1000) // Wait for race to start
  })

  test('should display horse list on desktop', async ({ page, viewport }) => {
    // Set desktop viewport
    await page.setViewportSize({ width: 1280, height: 720 })

    // Generate program
    await page.getByRole('button', { name: /Program Oluştur/i }).click()
    await expect(page).toHaveURL(/.*\/racing/)

    // Horse list should be visible on desktop
    const horseList = page.locator('[class*="HorseList"]').first()
    await expect(horseList).toBeVisible({ timeout: 5000 })
  })

  test('should open horse list modal on mobile', async ({ page, viewport }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })

    // Generate program
    await page.getByRole('button', { name: /Program Oluştur/i }).click()
    await expect(page).toHaveURL(/.*\/racing/)

    // Click on horse list indicator (mobile)
    const horseListIndicator = page.locator('text=Seçili at yok').or(page.locator('[class*="glass-panel-no-shadow"]').first())
    await horseListIndicator.click({ timeout: 5000 })

    // Modal should open
    const modal = page.locator('text=At Listesi')
    await expect(modal).toBeVisible({ timeout: 3000 })
  })

  test('should highlight horse when clicked', async ({ page, viewport }) => {
    await page.setViewportSize({ width: 1280, height: 720 })

    // Generate program
    await page.getByRole('button', { name: /Program Oluştur/i }).click()
    await expect(page).toHaveURL(/.*\/racing/)

    // Wait for horse list to load
    await page.waitForTimeout(2000)

    // Find first clickable horse (condition > 10)
    const horseItems = page.locator('[class*="glass-item"]').filter({ hasNot: page.locator('[class*="opacity-50"]') })
    const firstHorse = horseItems.first()
    
    if (await firstHorse.count() > 0) {
      await firstHorse.click()
      
      // Horse should be highlighted
      const highlightedHorse = page.locator('[class*="glass-item-highlighted"]')
      await expect(highlightedHorse).toBeVisible({ timeout: 2000 })
    }
  })

  test('should display race statistics', async ({ page, viewport }) => {
    await page.setViewportSize({ width: 1280, height: 720 })

    // Generate program
    await page.getByRole('button', { name: /Program Oluştur/i }).click()
    await expect(page).toHaveURL(/.*\/racing/)

    // Statistics panel should be visible on desktop
    const statistics = page.locator('[class*="RaceStatistics"]').first()
    await expect(statistics).toBeVisible({ timeout: 5000 })
  })

  test('should navigate back to home from racing page', async ({ page }) => {
    // Generate program and navigate to racing
    await page.getByRole('button', { name: /Program Oluştur/i }).click()
    await expect(page).toHaveURL(/.*\/racing/)

    // Click home button
    const homeButton = page.locator('button').filter({ has: page.locator('svg[viewBox="0 0 24 24"]') }).first()
    await homeButton.click()

    // Should navigate back to home
    await expect(page).toHaveURL(/.*\/$/)
  })

  test('should display current lap information', async ({ page, viewport }) => {
    await page.setViewportSize({ width: 1280, height: 720 })

    // Generate program
    await page.getByRole('button', { name: /Program Oluştur/i }).click()
    await expect(page).toHaveURL(/.*\/racing/)

    // Wait for content to load
    await page.waitForTimeout(2000)

    // Check if lap information is displayed
    const lapInfo = page.locator('text=/Lap \\d+/i').first()
    await expect(lapInfo).toBeVisible({ timeout: 5000 })
  })
})
