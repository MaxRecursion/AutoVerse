import { expect, test, type Page } from '@playwright/test'
import { open } from './helpers'

/** Largest difference between two screenshots in any colour channel (0–255). */
const pixelDifference = (page: Page, a: Buffer, b: Buffer) =>
  page.evaluate(
    async (shots) => {
      const [x, y] = await Promise.all(
        shots.map(async (shot) => {
          const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${shot}`)).blob())
          const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')!
          context.drawImage(bitmap, 0, 0)
          return context.getImageData(0, 0, bitmap.width, bitmap.height).data
        }),
      )
      if (x!.length !== y!.length) return 255
      return x!.reduce((most, value, i) => Math.max(most, Math.abs(value - y![i]!)), 0)
    },
    [a.toString('base64'), b.toString('base64')],
  )

/** The GPU may round a redrawn pixel by a step or two; a moved part changes pixels far more than this. */
const ROUNDING = 2

test('restores the same paused cutaway pose after a crankpin experiment', async ({ page }) => {
  test.setTimeout(90_000)
  await page.addInitScript(() => localStorage.setItem('autoverse.preferences', JSON.stringify({ state: { level: 'beginner', tourStatus: 'declined' }, version: 0 })))
  await open(page, '/sound-lab?engine=v6-90-odd')
  const view = page.getByTestId('engine-cutaway')
  await expect(view.locator('canvas')).toBeVisible()
  await expect(view.getByTestId('scene-loading')).toHaveCount(0, { timeout: 20_000 })
  await page.getByRole('button', { name: 'Inspect cylinder 6', exact: true }).click()
  const start = page.getByTestId('sound-lab-start')
  await start.click()
  await expect.poll(async () => Number((await page.getByTestId('sound-lab-tach').innerText()).replace(/\D/g, ''))).toBeGreaterThan(800)
  await start.click()
  await expect(page.getByTestId('sound-lab-tach')).toHaveText('0')

  const canvas = view.locator('canvas')
  const capture = async () => {
    // Centred, so the sticky page header never covers part of the scene.
    await canvas.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const box = (await canvas.boundingBox())!
    // Exclude the border: fractional page scroll can include an adjacent row of pixels.
    return page.screenshot({ scale: 'css', clip: { x: Math.ceil(box.x) + 2, y: Math.ceil(box.y) + 2, width: Math.floor(box.width) - 4, height: Math.floor(box.height) - 4 } })
  }
  const before = await capture()
  // The crank remains frozen at its current position while cylinder phases change.
  await page.getByRole('button', { name: 'Make it fire evenly', exact: true }).click()
  await expect(page.getByTestId('sound-lab-intervals')).toContainText('120°')
  expect(await pixelDifference(page, await capture(), before)).toBeGreaterThan(50)
  await page.getByRole('button', { name: 'Back to production', exact: true }).click()
  await expect.poll(async () => pixelDifference(page, await capture(), before)).toBeLessThanOrEqual(ROUNDING)
})
