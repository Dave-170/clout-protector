// @vitest-environment happy-dom
import JSZip from 'jszip'
import { describe, expect, it } from 'vitest'
import { readExport } from './readExport'

const t = (iso: string) => Date.parse(iso) / 1000

function jsonFile(name: string, value: unknown) {
  return new File([JSON.stringify(value)], name, { type: 'application/json' })
}

// Shapes taken from Instagram's "Download your information" export.
// Newer exports put the username in `title` and link to /_u/<name>.
function newFollowingEntry(username: string, iso: string) {
  return {
    title: username,
    string_list_data: [{ href: `https://www.instagram.com/_u/${username}`, timestamp: t(iso) }],
  }
}
// Older exports leave `title` empty and put the username in `value`.
function oldEntry(username: string, iso: string) {
  return {
    title: '',
    media_list_data: [],
    string_list_data: [
      {
        href: `https://www.instagram.com/${username}`,
        value: username,
        timestamp: t(iso),
      },
    ],
  }
}

describe('readExport', () => {
  it('reads following and followers from JSON files', async () => {
    const result = await readExport([
      jsonFile('following.json', {
        relationships_following: [
          newFollowingEntry('pasta_wizard', '2021-03-14T10:00:00Z'),
          newFollowingEntry('gym_cat', '2023-07-01T08:30:00Z'),
        ],
      }),
      jsonFile('followers_1.json', [oldEntry('gym_cat', '2023-07-02T09:00:00Z')]),
    ])

    expect(result.following).toEqual([
      { username: 'pasta_wizard', followedAt: Date.parse('2021-03-14T10:00:00Z') },
      { username: 'gym_cat', followedAt: Date.parse('2023-07-01T08:30:00Z') },
    ])
    expect(result.followers).toEqual([
      { username: 'gym_cat', followedAt: Date.parse('2023-07-02T09:00:00Z') },
    ])
  })

  it('reads the whole zip, merging split follower files and ignoring other files', async () => {
    const zip = new JSZip()
    const dir = 'connections/followers_and_following/'
    zip.file(`${dir}followers_1.json`, JSON.stringify([oldEntry('a_fan', '2022-01-01T00:00:00Z')]))
    zip.file(
      `${dir}followers_2.json`,
      JSON.stringify([
        oldEntry('Big_Fan', '2022-02-01T00:00:00Z'),
        oldEntry('a_fan', '2022-01-01T00:00:00Z'),
      ]),
    )
    zip.file(
      `${dir}following.json`,
      JSON.stringify({ relationships_following: [newFollowingEntry('big_fan', '2022-03-01T00:00:00Z')] }),
    )
    zip.file(
      `${dir}following_hashtags.json`,
      JSON.stringify({
        relationships_following_hashtags: [newFollowingEntry('pizza', '2020-01-01T00:00:00Z')],
      }),
    )
    const bytes = await zip.generateAsync({ type: 'arraybuffer' })

    const result = await readExport([new File([bytes], 'instagram-export.zip')])

    expect(result.followers.map((a) => a.username)).toEqual(['a_fan', 'big_fan'])
    expect(result.following.map((a) => a.username)).toEqual(['big_fan'])
  })

  it('dates the export by when Instagram made it, not when it was loaded', async () => {
    const made = new Date('2026-06-01T12:00:00Z')
    const zip = new JSZip()
    zip.file('connections/followers_and_following/following.json', '{"relationships_following": []}', {
      date: made,
    })
    zip.file('connections/followers_and_following/followers_1.json', '[]', {
      date: new Date('2026-05-31T09:00:00Z'),
    })
    const bytes = await zip.generateAsync({ type: 'arraybuffer' })
    // Zip dates carry no time zone, so allow for the writer and reader disagreeing about it.
    const zipped = (await readExport([new File([bytes], 'export.zip')])).exportedAt
    expect(Math.abs(zipped - made.getTime())).toBeLessThanOrEqual(14 * 60 * 60 * 1000)

    const lastModified = Date.parse('2026-02-02T00:00:00Z')
    const loose = [
      new File(['[]'], 'followers_1.json', { lastModified }),
      new File(['{"relationships_following": []}'], 'following.json', { lastModified }),
    ]
    expect((await readExport(loose)).exportedAt).toBe(lastModified)
  })

  it('reads HTML exports, the format Instagram picks by default', async () => {
    // Older layout: link text is the username. Newer layout: username in an h2, link to /_u/.
    const following = `<html><body><main>
      <div class="pam"><div><div><a target="_blank" href="https://www.instagram.com/pasta_wizard">pasta_wizard</a></div><div>Mar 14, 2021 10:00 am</div></div></div>
      <div class="pam"><h2>gym_cat</h2><div><div><a target="_blank" href="https://www.instagram.com/_u/gym_cat">https://www.instagram.com/_u/gym_cat</a></div><div>Jul 01, 2023 8:30 pm</div></div></div>
    </main></body></html>`
    const followers = `<html><body>
      <div class="pam"><div><div><a target="_blank" href="https://www.instagram.com/gym_cat">gym_cat</a></div><div>Jul 02, 2023 9:00 am</div></div></div>
    </body></html>`

    const result = await readExport([
      new File([following], 'following.html', { type: 'text/html' }),
      new File([followers], 'followers_1.html', { type: 'text/html' }),
    ])

    expect(result.following).toEqual([
      { username: 'pasta_wizard', followedAt: new Date(2021, 2, 14, 10, 0).getTime() },
      { username: 'gym_cat', followedAt: new Date(2023, 6, 1, 20, 30).getTime() },
    ])
    expect(result.followers).toEqual([
      { username: 'gym_cat', followedAt: new Date(2023, 6, 2, 9, 0).getTime() },
    ])
  })

  it('explains what to request when the export has no follower lists', async () => {
    const zip = new JSZip()
    zip.file('your_instagram_activity/likes/liked_posts.json', '[]')
    const bytes = await zip.generateAsync({ type: 'arraybuffer' })

    await expect(readExport([new File([bytes], 'export.zip')])).rejects.toThrow(/Followers and following/)
  })

  it('refuses an export that has only one of the two lists', async () => {
    // A hand-picked file, or one part of a split download: using it would show everyone as a ghost.
    const followingOnly = jsonFile('following.json', {
      relationships_following: [newFollowingEntry('gym_cat', '2020-01-01T00:00:00Z')],
    })
    await expect(readExport([followingOnly])).rejects.toThrow(/followers/i)

    const followersOnly = jsonFile('followers_1.json', [oldEntry('gym_cat', '2020-01-01T00:00:00Z')])
    await expect(readExport([followersOnly])).rejects.toThrow(/following/i)
  })

  it('refuses two exports dropped in together instead of merging them', async () => {
    async function exportZip(name: string) {
      const zip = new JSZip()
      const dir = 'connections/followers_and_following/'
      zip.file(`${dir}following.json`, JSON.stringify({ relationships_following: [] }))
      zip.file(`${dir}followers_1.json`, '[]')
      return new File([await zip.generateAsync({ type: 'arraybuffer' })], name)
    }

    await expect(readExport([await exportZip('june.zip'), await exportZip('march.zip')])).rejects.toThrow(
      /one export at a time/i,
    )
  })

  it('flags an export whose follows all fall in the last year, as a short date range gives', async () => {
    const lastModified = Date.parse('2026-06-01T00:00:00Z')
    const read = (followingIso: string) =>
      readExport([
        new File(
          [JSON.stringify({ relationships_following: [newFollowingEntry('gym_cat', followingIso)] })],
          'following.json',
          { lastModified },
        ),
        new File([JSON.stringify([oldEntry('gym_cat', '2026-03-01T00:00:00Z')])], 'followers_1.json', {
          lastModified,
        }),
      ])

    expect((await read('2026-02-01T00:00:00Z')).recentOnly).toBe(true)
    expect((await read('2019-02-01T00:00:00Z')).recentOnly).toBe(false)
  })

  it('reads follow dates from HTML exports in other languages', async () => {
    const page = (date: string) =>
      `<html><body><div class="pam"><div><div><a href="https://www.instagram.com/gym_cat">gym_cat</a></div><div>${date}</div></div></div></body></html>`
    const result = await readExport([
      new File([page('14 mars 2021, 10:00')], 'following.html', { type: 'text/html' }),
      new File([page('2. Juli 2023 08:30')], 'followers_1.html', { type: 'text/html' }),
    ])

    expect(result.following[0]?.followedAt).toBe(new Date(2021, 2, 14, 10, 0).getTime())
    expect(result.followers[0]?.followedAt).toBe(new Date(2023, 6, 2, 8, 30).getTime())
  })

  it('reports a zip it cannot open', async () => {
    await expect(readExport([new File(['not a zip'], 'export.zip')])).rejects.toThrow(/export\.zip/)
  })

  it('reports a damaged file instead of crashing', async () => {
    const damaged = new File(['{"relationships_following": ['], 'following.json')
    await expect(readExport([damaged, new File(['[]'], 'followers_1.json')])).rejects.toThrow(
      /following\.json/,
    )
  })
})
