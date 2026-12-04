import { useWindowVirtualizer } from '@tanstack/react-virtual'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { profileUrl, type Account } from '@/core'
import { cn } from '@/app/lib/utils'
import { Avatar } from './Avatar'

const ROW_HEIGHT = 76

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
  useLayoutEffect(() => {
    setOffset(listRef.current?.offsetTop ?? 0)
  }, [])

  const virtualizer = useWindowVirtualizer({
    count: accounts.length,
    estimateSize: () => ROW_HEIGHT,
    overscan: 8,
    scrollMargin: offset,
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
            className="absolute inset-x-0 top-0"
            style={{
              height: ROW_HEIGHT,
              transform: `translateY(${row.start - virtualizer.options.scrollMargin}px)`,
            }}
          >
            <div
              className={cn(
                'flex h-full items-center gap-3 border-b px-1 transition-opacity sm:px-3',
                isDimmed && 'opacity-45',
              )}
            >
              <a
                href={profileUrl(account.username)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 flex-1 items-center gap-3 rounded-md hover:[&_p:first-child]:underline"
              >
                <Avatar username={account.username} />
                <div className="min-w-0 flex-1">
                  <p className={cn('truncate font-medium', isDimmed && 'line-through decoration-1')}>
                    @{account.username}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">{detail(account)}</p>
                </div>
              </a>
              <div className="flex shrink-0 items-center gap-1 sm:gap-2">{actions(account)}</div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
