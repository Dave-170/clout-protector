import type { Account, DatedExport } from './types'

interface StringListItem {
  href?: string
  value?: string
  timestamp?: number
}
interface RelationshipEntry {
  title?: string
  string_list_data?: StringListItem[]
}

const PROFILE_URL = /instagram\.com\/(?:_u\/)?([a-z0-9._]+)\/?(?:[?#].*)?$/i

function usernameFromHref(href: string | undefined): string | undefined {
  return href ? PROFILE_URL.exec(href)?.[1] : undefined
}

function entryToAccount(entry: RelationshipEntry): Account | undefined {
  const item = entry.string_list_data?.[0]
  const raw = item?.value || entry.title || usernameFromHref(item?.href)
  if (!raw) return undefined
  const account: Account = { username: raw.trim().toLowerCase() }
  if (typeof item?.timestamp === 'number') account.followedAt = item.timestamp * 1000
  return account
}

/** Instagram wraps some lists in an object (`relationships_following`) and leaves others bare. */
function entriesFromJson(value: unknown): RelationshipEntry[] {
  if (Array.isArray(value)) return value as RelationshipEntry[]
  if (value && typeof value === 'object') {
    for (const inner of Object.values(value)) {
      if (Array.isArray(inner)) return inner as RelationshipEntry[]
    }
  }
  return []
}

function accountsFromJson(text: string): Account[] {
  return entriesFromJson(JSON.parse(text)).flatMap((entry) => entryToAccount(entry) ?? [])
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const HTML_DATE = /([a-z]{3})[a-z]* (\d{1,2}),? (\d{4}),? (\d{1,2}):(\d{2}) ?([ap]m)?/i

/** HTML exports print dates like "Mar 14, 2021 10:00 am" in the viewer's local time. */
function parseHtmlDate(text: string): number | undefined {
  const m = HTML_DATE.exec(text)
  if (!m) return undefined
  const [, mon = '', day = '', year = '', hour = '', minute = '', ampm] = m
  const month = MONTHS.indexOf(mon.toLowerCase())
  if (month < 0) return undefined
  let h = Number(hour)
  if (ampm) h = (h % 12) + (ampm.toLowerCase() === 'pm' ? 12 : 0)
  return new Date(Number(year), month, Number(day), h, Number(minute)).getTime()
}

function accountsFromHtml(text: string): Account[] {
  const doc = new DOMParser().parseFromString(text, 'text/html')
  return [...doc.querySelectorAll('a[href]')].flatMap((link) => {
    const username = usernameFromHref(link.getAttribute('href') ?? undefined)
    if (!username) return []
    const account: Account = { username: username.toLowerCase() }
    const dateText = link.parentElement?.nextElementSibling?.textContent ?? ''
    const followedAt = parseHtmlDate(dateText)
    if (followedAt !== undefined) account.followedAt = followedAt
    return [account]
  })
}

function accountsFrom(name: string, text: string): Account[] {
  return /\.html?$/i.test(name) ? accountsFromHtml(text) : accountsFromJson(text)
}

const FOLLOWERS_FILE = /(^|\/)followers(_\d+)?\.(json|html?)$/i
const FOLLOWING_FILE = /(^|\/)following\.(json|html?)$/i

/** A file from the export, whether picked directly or found inside the zip. */
interface Source {
  name: string
  /** When the file was made: the zip entry's date, or the file's last-modified time. */
  date: number
  text: () => Promise<string>
}

async function expand(files: File[]): Promise<Source[]> {
  const sources: Source[] = []
  for (const file of files) {
    if (/\.zip$/i.test(file.name)) {
      const { default: JSZip } = await import('jszip')
      const zip = await JSZip.loadAsync(await file.arrayBuffer()).catch(() => {
        throw new ExportError(`${file.name} couldn't be opened as a zip. Try downloading it again.`)
      })
      zip.forEach((path, entry) => {
        if (!entry.dir)
          sources.push({ name: path, date: entry.date.getTime(), text: () => entry.async('string') })
      })
    } else {
      sources.push({
        name: file.webkitRelativePath || file.name,
        date: file.lastModified,
        text: () => file.text(),
      })
    }
  }
  // followers_1 before followers_2, whatever order the zip or picker gave.
  return sources.sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }))
}

function dedupe(accounts: Account[]): Account[] {
  const seen = new Set<string>()
  return accounts.filter((a) => !seen.has(a.username) && seen.add(a.username))
}

/** A problem with the files the user gave us, worded so it can be shown to them as is. */
export class ExportError extends Error {
  override name = 'ExportError'
}

async function read(source: Source): Promise<Account[]> {
  try {
    return accountsFrom(source.name, await source.text())
  } catch {
    const file = source.name.split('/').pop()
    throw new ExportError(`${file} looks damaged. Try downloading your export again.`)
  }
}

/**
 * Reads an Instagram "Download your information" export: the zip as sent, or the
 * followers and following files picked by hand, in JSON or HTML.
 */
export async function readExport(files: File[]): Promise<DatedExport> {
  const followers: Account[] = []
  const following: Account[] = []
  let exportedAt = 0
  for (const source of await expand(files)) {
    if (FOLLOWERS_FILE.test(source.name)) followers.push(...(await read(source)))
    else if (FOLLOWING_FILE.test(source.name)) following.push(...(await read(source)))
    else continue
    exportedAt = Math.max(exportedAt, source.date)
  }
  if (!exportedAt) {
    throw new ExportError(
      'No follower lists in these files. Request a new export that includes "Followers and following".',
    )
  }
  return { followers: dedupe(followers), following: dedupe(following), exportedAt }
}
