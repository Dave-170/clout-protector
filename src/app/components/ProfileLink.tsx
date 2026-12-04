import type { ReactNode } from 'react'
import { profileUrl } from '@/core'
import { useProfileLinks } from '@/app/lib/profileLinks'

/** A link to someone's Instagram profile, opened in a new tab without telling Instagram where it came from. */
export function ProfileLink({
  username,
  className,
  label,
  children,
}: {
  username: string
  className?: string
  label?: string
  children: ReactNode
}) {
  if (!useProfileLinks()) return <span className={className}>{children}</span>
  return (
    <a
      href={profileUrl(username)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={className}
    >
      {children}
    </a>
  )
}
