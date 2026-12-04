import { expect, test } from '@playwright/test'
import JSZip from 'jszip'

test.beforeEach(async ({ page }) => {
  await page.goto('/app/')
})

test('demo data: keep one person, tick one off', async ({ page }) => {
  await page.getByRole('button', { name: 'Try it with demo data' }).click()

  const heading = page.getByTestId('leak-heading')
  await expect(heading).toHaveText('64 clout leaks detected')
  await expect(page.getByText('Demo mode.')).toBeVisible()

  const list = page.getByRole('list', { name: "Accounts that don't follow you back" })
  const first = list.getByRole('listitem').first()
  const firstName = await first.getAttribute('data-username')

  await first.getByRole('button', { name: /^Keep @/ }).click()
  await expect(heading).toHaveText('63 clout leaks detected')
  await expect(list.locator(`[data-username="${firstName}"]`)).toHaveCount(0)

  const next = list.getByRole('listitem').first()
  const nextName = await next.getAttribute('data-username')
  await next.getByRole('button', { name: /as done$/ }).click()
  await expect(page.getByText('62 accounts to deal with, 1 done.')).toBeVisible()
  // Ticked-off accounts stay in the list, moved to the bottom.
  await expect(list.locator(`[data-username="${nextName}"]`)).toHaveCount(0)
  await page.getByRole('combobox', { name: 'Show' }).click()
  await page.getByRole('option', { name: 'Done' }).click()
  await expect(list.locator(`[data-username="${nextName}"]`)).toHaveAttribute('data-done', 'true')

  await page.getByRole('tab', { name: /Kept/ }).click()
  await expect(page.getByRole('list', { name: 'Kept accounts' }).getByText(`@${firstName}`)).toBeVisible()
})

test('loading a real-shaped export zip shows who does not follow back', async ({ page }) => {
  const entry = (username: string) => ({
    title: username,
    string_list_data: [{ href: `https://www.instagram.com/_u/${username}`, timestamp: 1_600_000_000 }],
  })
  const zip = new JSZip()
  zip.file(
    'connections/followers_and_following/following.json',
    JSON.stringify({ relationships_following: [entry('mutual_mo'), entry('ghost_gary')] }),
  )
  zip.file('connections/followers_and_following/followers_1.json', JSON.stringify([entry('mutual_mo')]))
  const buffer = Buffer.from(await zip.generateAsync({ type: 'arraybuffer' }))

  await page
    .getByTestId('export-input')
    .setInputFiles({ name: 'export.zip', mimeType: 'application/zip', buffer })

  await expect(page.getByTestId('leak-heading')).toHaveText('1 clout leak detected')
  await expect(page.getByText('@ghost_gary')).toBeVisible()

  // It is remembered on the next visit.
  await page.reload()
  await expect(page.getByTestId('leak-heading')).toHaveText('1 clout leak detected')
})
