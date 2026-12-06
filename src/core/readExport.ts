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

/** Strips accents and case, so "März", "marz" and "MÄRZ" all match. */
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

// Instagram prints HTML dates in the account's language. Month names for the languages it offers,
// long and short, taken from the browser's own date formatting.
const LOCALES = [
  'en',
  'fr',
  'de',
  'es',
  'it',
  'pt',
  'nl',
  'sv',
  'da',
  'nb',
  'fi',
  'pl',
  'cs',
  'sk',
  'hu',
  'ro',
  'hr',
  'tr',
  'id',
  'ms',
  'tl',
  'vi',
  'el',
  'ru',
  'uk',
]
let monthNames: Map<string, number> | undefined
function monthIndex(word: string): number | undefined {
  if (!monthNames) {
    monthNames = new Map()
    for (const locale of LOCALES) {
      for (const style of ['long', 'short'] as const) {
        const format = new Intl.DateTimeFormat(locale, { month: style, timeZone: 'UTC' })
        // Both the standalone form and the one used inside a full date ("de marzo", "14. März").
        const inDate = new Intl.DateTimeFormat(locale, { day: 'numeric', month: style, timeZone: 'UTC' })
        for (let month = 0; month < 12; month++) {
          const date = new Date(Date.UTC(2021, month, 14))
          for (const text of [format.format(date), inDate.format(date)]) {
            for (const name of fold(text).split(/[^\p{L}]+/u)) {
              if (name.length >= 3 && !monthNames.has(name)) monthNames.set(name, month)
            }
          }
        }
      }
    }
  }
  return monthNames.get(word)
}

/**
 * HTML exports print dates like "Mar 14, 2021 10:00 am", "14 mars 2021, 10:00" or "2. Juli 2023 08:30",
 * in the viewer's local time and language.
 */
function parseHtmlDate(raw: string): number | undefined {
  const text = fold(raw)
  const time = /(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap])\.?\s?m\b/.exec(text) ?? /(\d{1,2}):(\d{2})/.exec(text)
  let hour = Number(time?.[1] ?? 0)
  const minute = Number(time?.[2] ?? 0)
  if (time?.[3]) hour = (hour % 12) + (time[3] === 'p' ? 12 : 0)
  const rest = time ? text.replace(time[0], ' ') : text

  const cjk = /(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})/.exec(rest)
  if (cjk) return new Date(Number(cjk[1]), Number(cjk[2]) - 1, Number(cjk[3]), hour, minute).getTime()

  const year = /\b(\d{4})\b/.exec(rest)?.[1]
  const day = /\b(\d{1,2})\b/.exec(rest.replace(year ?? '', ' '))?.[1]
  const month = rest
    .split(/[^\p{L}]+/u)
    .map(monthIndex)
    .find((m) => m !== undefined)
  if (!year || !day || month === undefined) return undefined
  return new Date(Number(year), month, Number(day), hour, minute).getTime()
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

/** Whether a path names a followers or following file, in JSON or HTML. */
export const isFollowFile = (name: string) => FOLLOWERS_FILE.test(name) || FOLLOWING_FILE.test(name)

async function expand(files: File[]): Promise<Source[]> {
  const sources: Source[] = []
  for (const file of files) {
    if (/\.zip$/i.test(file.name)) {
      // zip.js reads only the zip's index and the few files needed, straight from disk. A full export
      // with photos and videos can run to gigabytes, far too much to load into memory whole.
      const { BlobReader, TextWriter, ZipReader, configure } = await import('@zip.js/zip.js/index-native.js')
      configure({ useWebWorkers: false })
      const entries = await new ZipReader(new BlobReader(file)).getEntries().catch(() => {
        throw new ExportError(`${file.name} couldn't be opened as a zip. Try downloading it again.`)
      })
      for (const entry of entries) {
        if (entry.directory || !isFollowFile(entry.filename)) continue
        sources.push({
          name: entry.filename,
          date: entry.lastModDate.getTime(),
          text: () => entry.getData(new TextWriter()),
        })
      }
    } else if (isFollowFile(file.webkitRelativePath || file.name)) {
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
  const sources = await expand(files)
  const followerFiles = sources.filter((s) => FOLLOWERS_FILE.test(s.name))
  const followingFiles = sources.filter((s) => FOLLOWING_FILE.test(s.name))

  if (!followerFiles.length && !followingFiles.length) {
    throw new ExportError(
      "Couldn't find your followers and following lists in these files. Drop the zip as Instagram sent " +
        'it, or the whole folder if you unzipped it. If you did, request a new export that includes ' +
        '"Followers and following".',
    )
  }
  // Each export has exactly one following file, so two means two exports. Merging them would give
  // a list that was never true at any one time.
  if (followingFiles.length > 1) {
    throw new ExportError('These files come from more than one export. Load one export at a time.')
  }
  if (!followerFiles.length) {
    throw new ExportError(
      "These files have who you follow but not your followers, so there's nothing to check them against. " +
        'Drop the whole zip or folder, not single files.',
    )
  }
  if (!followingFiles.length) {
    throw new ExportError(
      'These files have your followers but not your following list. Drop the whole zip or folder, not single files.',
    )
  }

  const followers = dedupe((await Promise.all(followerFiles.map(read))).flat())
  const following = dedupe((await Promise.all(followingFiles.map(read))).flat())
  const exportedAt = Math.max(...[...followerFiles, ...followingFiles].map((s) => s.date))
  return {
    followers,
    following,
    exportedAt,
    recentOnly: coversRecentOnly([...followers, ...following], exportedAt),
  }
}

const YEAR = 366 * 24 * 60 * 60 * 1000

/**
 * True when every dated follow falls in the year before the export. That's what a "Last year" or
 * shorter date range gives, and it leaves older follows out of both lists. (A brand-new account looks
 * the same, so the app warns rather than refuses.)
 */
function coversRecentOnly(accounts: Account[], exportedAt: number): boolean {
  const dates = accounts.flatMap((a) => a.followedAt ?? [])
  return dates.length > 0 && Math.min(...dates) > exportedAt - YEAR
}
