import { describe, expect, it } from 'vitest'
import { analyze } from './analyze'
import type { FollowExport } from './types'

const at = (iso: string) => Date.parse(iso)

const data: FollowExport = {
  following: [
    { username: 'mutual_mo', followedAt: at('2020-05-01') },
    { username: 'celeb_chef', followedAt: at('2019-01-01') },
    { username: 'gym_cat', followedAt: at('2023-07-01') },
    { username: 'ancient_ally', followedAt: at('2016-02-02') },
    { username: 'no_date_dan' },
  ],
  followers: [
    { username: 'mutual_mo', followedAt: at('2020-05-02') },
    { username: 'fan_fiona', followedAt: at('2022-09-09') },
    { username: 'fan_fred', followedAt: at('2024-01-01') },
  ],
}

const names = (list: { username: string }[]) => list.map((a) => a.username)

describe('analyze', () => {
  it('splits accounts into not-following-back, fans and counts', () => {
    const result = analyze(data, { keep: [], done: [] })

    expect(names(result.notFollowingBack)).toEqual([
      'ancient_ally',
      'celeb_chef',
      'gym_cat',
      'no_date_dan',
    ])
    expect(names(result.fans)).toEqual(['fan_fiona', 'fan_fred'])
    expect(result.stats).toEqual({
      followers: 3,
      following: 5,
      mutuals: 1,
      notFollowingBack: 4,
      fans: 2,
      kept: 0,
    })
  })

  it('moves kept accounts to their own list', () => {
    const result = analyze(data, { keep: ['celeb_chef'], done: [] })

    expect(names(result.kept)).toEqual(['celeb_chef'])
    expect(names(result.notFollowingBack)).not.toContain('celeb_chef')
    expect(result.stats.notFollowingBack).toBe(3)
    expect(result.stats.kept).toBe(1)
  })

  it('sorts newest first or A to Z, with ticked-off accounts always last', () => {
    const state = { keep: [], done: ['gym_cat'] }

    expect(names(analyze(data, state, 'oldest').notFollowingBack)).toEqual([
      'ancient_ally',
      'celeb_chef',
      'no_date_dan',
      'gym_cat',
    ])
    expect(names(analyze(data, state, 'newest').notFollowingBack)).toEqual([
      'celeb_chef',
      'ancient_ally',
      'no_date_dan',
      'gym_cat',
    ])
    expect(names(analyze(data, state, 'az').notFollowingBack)).toEqual([
      'ancient_ally',
      'celeb_chef',
      'no_date_dan',
      'gym_cat',
    ])
  })
})
