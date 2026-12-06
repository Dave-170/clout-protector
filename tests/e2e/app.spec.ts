import { expect, test } from '@playwright/test'
import JSZip from 'jszip'

test.beforeEach(async ({ page }) => {
  await page.goto('/app/')
})

test("the welcome screen links straight to Instagram's export page", async ({ page }) => {
  const link = page.getByRole('link', { name: "Open Instagram's export page" })
  await expect(link).toHaveAttribute('href', 'https://accountscenter.instagram.com/info_and_permissions/dyi/')
  await expect(link).toHaveAttribute('target', '_blank')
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

  // Demo usernames are made up but could belong to real strangers, so nothing links to Instagram.
  await expect(page.locator('a[href*="instagram.com"]')).toHaveCount(0)
})

test('an older export loaded later is compared the right way round', async ({ page }) => {
  const entry = (username: string) => ({
    title: username,
    string_list_data: [{ href: `https://www.instagram.com/_u/${username}`, timestamp: 1_600_000_000 }],
  })
  async function exportZip(made: string, followers: string[]) {
    const zip = new JSZip()
    const date = new Date(made)
    const dir = 'connections/followers_and_following/'
    zip.file(`${dir}following.json`, JSON.stringify({ relationships_following: [entry('mutual_mo')] }), {
      date,
    })
    zip.file(`${dir}followers_1.json`, JSON.stringify(followers.map(entry)), { date })
    return Buffer.from(await zip.generateAsync({ type: 'arraybuffer' }))
  }
  const input = page.getByTestId('export-input')

  await input.setInputFiles({
    name: 'june.zip',
    mimeType: 'application/zip',
    buffer: await exportZip('2026-06-01T12:00:00Z', ['mutual_mo']),
  })
  await expect(page.getByTestId('leak-heading')).toHaveText('Zero clout leaks')

  await page.getByRole('tab', { name: 'Changes' }).click()
  await page.getByTestId('export-input').setInputFiles({
    name: 'march.zip',
    mimeType: 'application/zip',
    buffer: await exportZip('2026-03-01T12:00:00Z', ['mutual_mo', 'flaky_fay']),
  })

  await expect(page.getByText(/Since your export from March 1, 2026/)).toBeVisible()
  await expect(page.getByRole('link', { name: '@flaky_fay' })).toBeVisible()
  await expect(page.getByText('Nobody. Your clout is holding.')).toHaveCount(0)
  await expect(page.getByText('Older export added. Changes now compares against it.')).toBeVisible()

  // An even older export joins the history, but Changes keeps comparing against March, and says so.
  await page.getByTestId('export-input').setInputFiles({
    name: 'january.zip',
    mimeType: 'application/zip',
    buffer: await exportZip('2026-01-15T12:00:00Z', ['mutual_mo', 'flaky_fay', 'old_only']),
  })
  await expect(
    page.getByText(/added to your history\. Changes still compares against March 1, 2026/),
  ).toBeVisible()
  await expect(page.getByText(/Since your export from March 1, 2026/)).toBeVisible()

  // Loading March again changes nothing, and says that too.
  await page.getByTestId('export-input').setInputFiles({
    name: 'march-again.zip',
    mimeType: 'application/zip',
    buffer: await exportZip('2026-03-01T12:00:00Z', ['mutual_mo', 'flaky_fay']),
  })
  await expect(page.getByText(/already in your history/)).toBeVisible()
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
