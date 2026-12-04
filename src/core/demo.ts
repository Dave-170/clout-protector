import type { Snapshot } from './snapshots'
import type { Account, FollowExport } from './types'

/** Small seeded random generator, so the demo account is the same on every visit. */
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const FIRST = [
  'sleepy',
  'crispy',
  'cosmic',
  'grumpy',
  'velvet',
  'turbo',
  'mossy',
  'lunar',
  'spicy',
  'feral',
  'gentle',
  'neon',
  'soggy',
  'retro',
  'tiny',
  'mighty',
  'dusty',
  'frosty',
  'wobbly',
  'sunny',
]
const SECOND = [
  'waffle',
  'otter',
  'pigeon',
  'noodle',
  'cactus',
  'goblin',
  'bagel',
  'walrus',
  'pickle',
  'llama',
  'muffin',
  'raccoon',
  'dumpling',
  'falcon',
  'teacup',
  'gecko',
  'pretzel',
  'badger',
  'mango',
  'yeti',
]
const SUFFIX = ['', '_', '.', '_official', '.club', '_irl', '.daily', '_studio']

const DAY = 86_400_000
/** The demo pretends "today" is fixed so its dates never drift. */
const DEMO_NOW = Date.UTC(2026, 10, 20)

export interface DemoAccount {
  export: FollowExport
  /** An earlier export, so the Changes view has something to show. */
  previous: Snapshot
  takenAt: number
}

export function createDemoAccount(): DemoAccount {
  const random = mulberry32(170)
  const pick = <T>(list: T[]) => list[Math.floor(random() * list.length)] as T
  const used = new Set<string>()
  const makeName = () => {
    for (;;) {
      const n = random() < 0.4 ? String(Math.floor(random() * 99)) : ''
      const name = `${pick(FIRST)}${pick(['_', '.', ''])}${pick(SECOND)}${n}${pick(SUFFIX)}`.replace(
        /[._]+$/,
        '',
      )
      if (!used.has(name)) {
        used.add(name)
        return name
      }
    }
  }
  const dated = (username: string, earliestYearsAgo: number): Account => ({
    username,
    followedAt: DEMO_NOW - Math.floor(random() * earliestYearsAgo * 365) * DAY - DAY,
  })

  const mutual = Array.from({ length: 310 }, makeName)
  const ghosts = Array.from({ length: 64 }, makeName)
  const fans = Array.from({ length: 41 }, makeName)
  const goneSinceLastTime = Array.from({ length: 6 }, makeName)
  const newSinceLastTime = fans.slice(0, 4).concat(mutual.slice(0, 3))

  const following = [...mutual, ...ghosts].map((name) => dated(name, 9))
  const followers = [...mutual, ...fans].map((name) => dated(name, 6))
  const previousFollowers = [...mutual, ...fans, ...goneSinceLastTime].filter(
    (name) => !newSinceLastTime.includes(name),
  )

  return {
    export: { following, followers },
    takenAt: DEMO_NOW,
    previous: {
      takenAt: DEMO_NOW - 62 * DAY,
      followers: previousFollowers,
      following: following.map((a) => a.username),
    },
  }
}
