import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const entry = (username: string, timestamp = 1_600_000_000) => ({
  title: username,
  string_list_data: [{ href: `https://www.instagram.com/_u/${username}`, timestamp }],
})
const followingJson = (names: string[]) =>
  JSON.stringify({ relationships_following: names.map((n) => entry(n)) })
const followersJson = (names: string[]) => JSON.stringify(names.map((n) => entry(n)))

async function loadLooseFiles(page: Page, files: Record<string, string>) {
  await page.getByTestId('export-input').setInputFiles(
    Object.entries(files).map(([name, text]) => ({
      name,
      mimeType: 'application/json',
      buffer: Buffer.from(text),
    })),
  )
}

test.beforeEach(async ({ page }) => {
  await page.goto('/app/')
})

test('an export missing the followers list is refused with a clear reason', async ({ page }) => {
  await loadLooseFiles(page, { 'following.json': followingJson(['gym_cat']) })
  await expect(page.getByRole('alert')).toContainText('not your followers')
  await expect(page.getByTestId('leak-heading')).toHaveCount(0)
})

test('an unzipped export folder can be picked', async ({ page }) => {
  const root = await mkdtemp(join(tmpdir(), 'clout-export-'))
  const dir = join(root, 'instagram-made_up-2026', 'connections', 'followers_and_following')
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, 'following.json'), followingJson(['mutual_mo', 'ghost_gary']))
  await writeFile(join(dir, 'followers_1.json'), followersJson(['mutual_mo']))
  await writeFile(join(root, 'instagram-made_up-2026', 'unrelated.txt'), 'ignored')

  await page.getByTestId('export-folder-input').setInputFiles(join(root, 'instagram-made_up-2026'))

  await expect(page.getByTestId('leak-heading')).toHaveText('1 clout leak detected')
})

test('settings: export, import, remove one past export, and delete everything', async ({ page }) => {
  await loadLooseFiles(page, {
    'following.json': followingJson(['mutual_mo', 'ghost_gary']),
    'followers_1.json': followersJson(['mutual_mo']),
  })
  await expect(page.getByTestId('leak-heading')).toHaveText('1 clout leak detected')
  await page.getByRole('button', { name: 'Keep @ghost_gary' }).click()

  await page.getByRole('button', { name: 'Settings' }).click()
  const settings = page.getByRole('dialog', { name: 'Settings' })

  // Export my data writes a file that names the app and carries the keep list.
  const downloading = page.waitForEvent('download')
  await settings.getByRole('button', { name: 'Export my data' }).click()
  const saved = JSON.parse(await readFile(await (await downloading).path(), 'utf8'))
  expect(saved).toMatchObject({ app: 'clout-protector', keep: ['ghost_gary'] })

  // Importing a file that isn't ours is refused.
  await settings.getByLabel('Clout Protector data file').setInputFiles({
    name: 'other.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"hello": true}'),
  })
  await expect(page.getByText("This isn't a Clout Protector data file")).toBeVisible()

  // Importing our own file back works.
  await settings.getByLabel('Clout Protector data file').setInputFiles({
    name: 'mine.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ ...saved, keep: [] })),
  })
  await expect(page.getByText('Data imported.')).toBeVisible()

  // The history lists the export on screen, and removing it leaves nothing to show.
  const history = settings.getByRole('list', { name: 'Saved exports' })
  await expect(history.getByRole('listitem')).toHaveCount(1)
  await expect(history).toContainText('On screen')
  await history.getByRole('button', { name: /^Remove the export from/ }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Remove' }).click()
  await expect(settings.getByText('No exports saved yet.')).toBeVisible()

  await settings.getByRole('button', { name: 'Delete all my data' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete everything' }).click()
  await expect(page.getByRole('heading', { name: "Who's ghosting your follow?" })).toBeVisible()
})

test('keyboard users can tab through a long list beyond the rows first drawn', async ({ page }) => {
  await page.getByRole('button', { name: 'Try it with demo data' }).click()
  const list = page.getByRole('list', { name: "Accounts that don't follow you back" })
  await list
    .getByRole('button', { name: /as done$/ })
    .first()
    .focus()
  for (let i = 0; i < 70; i++) await page.keyboard.press('Tab')

  const position = await page.evaluate(() =>
    Number(document.activeElement?.closest('li')?.getAttribute('aria-posinset') ?? 0),
  )
  expect(position).toBeGreaterThan(30)
  await expect(list.getByRole('listitem').first()).toHaveAttribute('aria-setsize', '64')
})

test('no serious accessibility problems on the main screens', async ({ page }) => {
  const check = async () => {
    const { violations } = await new AxeBuilder({ page }).analyze()
    return violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)
  }
  // Checked once animations finish: mid-fade colours would give false contrast failures.
  const settle = () =>
    page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'))

  await settle()
  expect(await check()).toEqual([])

  await page.getByRole('button', { name: 'Try it with demo data' }).click()
  await page.getByTestId('leak-heading').waitFor()
  await settle()
  expect(await check()).toEqual([])

  await page.getByRole('button', { name: 'Settings' }).click()
  await settle()
  expect(await check()).toEqual([])
})

test('the app opens offline once it has been visited', async ({ page, context }) => {
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { name: "Who's ghosting your follow?" })).toBeVisible()
  await context.setOffline(false)
})
