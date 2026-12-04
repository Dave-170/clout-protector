import { defaultRangeExtractor, useWindowVirtualizer, type Range } from '@tanstack/react-virtual'
import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { Account } from '@/core'
import { cn } from '@/app/lib/utils'
import { Avatar } from './Avatar'
import { ProfileLink } from './ProfileLink'

const ROW_HEIGHT = 76
/** Rows that appear this soon after the list does fade in one after another; later ones (scrolled to) just appear. */
const ENTRANCE_WINDOW_MS = 400
const ENTRANCE_ROWS = 12

/**
 * A long list of accounts that stays smooth with thousands of rows: only the rows on screen
 * are rendered, and the page itself scrolls (which feels natural on a phone).
 */
export function AccountList({
  accounts,
  label,
  detail,
  actions,
  dimmed,
}: {
  accounts: Account[]
  label: string
  detail: (account: Account) => ReactNode
  actions: (account: Account) => ReactNode
  dimmed?: (account: Account) => boolean
}) {
  const listRef = useRef<HTMLUListElement>(null)
  const [offset, setOffset] = useState(0)
  const [mountedAt] = useState(() => performance.now())
  useLayoutEffect(() => {
    setOffset(listRef.current?.offsetTop ?? 0)
  }, [])
  // Read during render on purpose: it only decides whether a row mounting now gets the entrance.
  const entering = performance.now() - mountedAt < ENTRANCE_WINDOW_MS

  // Keyboard focus: the focused row and its neighbours always exist in the page, so Tab and
  // Shift+Tab find the next row however fast they're pressed, and scrolling away doesn't drop focus.
  const [focusedIndex, setFocusedIndex] = useState<number>()
  const rangeExtractor = useCallback(
    (range: Range) => {
      const indexes = new Set(defaultRangeExtractor(range))
      if (focusedIndex !== undefined) {
        for (let i = focusedIndex - 2; i <= focusedIndex + 2; i++) {
          if (i >= 0 && i < range.count) indexes.add(i)
        }
      }
      return [...indexes].sort((a, b) => a - b)
    },
    [focusedIndex],
  )

  const virtualizer = useWindowVirtualizer({
    count: accounts.length,
    estimateSize: () => ROW_HEIGHT,
    overscan: 8,
    scrollMargin: offset,
    rangeExtractor,
  })

  return (
    <ul ref={listRef} aria-label={label} className="relative" style={{ height: virtualizer.getTotalSize() }}>
      {virtualizer.getVirtualItems().map((row) => {
        const account = accounts[row.index]
        if (!account) return null
        const isDimmed = dimmed?.(account) ?? false
        return (
          <li
            key={account.username}
            data-username={account.username}
            data-done={isDimmed || undefined}
            // Only some rows exist in the page at a time, so say where each one sits in the whole list.
            aria-setsize={accounts.length}
            aria-posinset={row.index + 1}
            onFocus={() => setFocusedIndex(row.index)}
            onBlur={(e) => {
              // Moving to another row: that row's focus handler takes over. Clearing here would
              // remove the next row from the page just before it receives focus.
              if (!listRef.current?.contains(e.relatedTarget)) setFocusedIndex(undefined)
            }}
            // Rows glide to their new place when someone above them is kept or ticked off.
            className="absolute inset-x-0 top-0 transition-transform duration-300 ease-out motion-reduce:transition-none"
            style={{
              height: ROW_HEIGHT,
              transform: `translateY(${row.start - virtualizer.options.scrollMargin}px)`,
            }}
          >
            <div
              className={cn(
                'flex h-full items-center gap-3 border-b px-1 transition-[opacity,background-color] hover:bg-card/70 sm:px-3',
                isDimmed && 'opacity-45',
                entering &&
                  row.index < ENTRANCE_ROWS &&
                  'animate-in animation-duration-500 fade-in-0 fill-mode-backwards slide-in-from-bottom-2',
              )}
              style={
                entering && row.index < ENTRANCE_ROWS ? { animationDelay: `${row.index * 30}ms` } : undefined
              }
            >
              <ProfileLink
                username={account.username}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-md hover:[&_p:first-child]:underline"
              >
                <Avatar username={account.username} />
                <div className="min-w-0 flex-1">
                  <p className={cn('truncate font-medium', isDimmed && 'line-through decoration-1')}>
                    @{account.username}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">{detail(account)}</p>
                </div>
              </ProfileLink>
              <div className="flex shrink-0 items-center gap-1 sm:gap-2">{actions(account)}</div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
