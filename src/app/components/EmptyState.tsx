import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Mascot, type Mood } from './Logo'

export function EmptyState({
  mood,
  title,
  children,
}: {
  mood: Mood
  title: string
  children?: ReactNode
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center px-6 py-16 text-center"
    >
      <Mascot mood={mood} className="mb-4 size-28" />
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      {children && <div className="text-muted-foreground mt-2 max-w-sm text-balance">{children}</div>}
    </motion.div>
  )
}
