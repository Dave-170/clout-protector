import { Sparkles } from 'lucide-react'
import { motion } from 'motion/react'
import { Button } from '@/app/components/ui/button'
import { ExportDrop } from './ExportDrop'
import { ExportGuide } from './ExportGuide'
import { Mascot } from './Logo'
import { NotAffiliated, PrivacyNote } from './PrivacyNote'

export function Welcome({
  onFiles,
  onDemo,
}: {
  onFiles: (files: File[]) => Promise<void>
  onDemo: () => void
}) {
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:py-14">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-start gap-4">
          <Mascot mood="shocked" className="hidden size-24 sm:block" />
          <div>
            <h1 className="font-display text-4xl font-bold tracking-tight text-balance sm:text-5xl">
              Who's ghosting your follow?
            </h1>
            <p className="mt-3 text-lg text-balance text-muted-foreground">
              Drop in your Instagram export and see everyone you follow who doesn't follow you back. Then
              decide who stays behind the rope.
            </p>
          </div>
        </div>
        <ExportDrop onFiles={onFiles} />
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" size="lg" onClick={onDemo}>
            <Sparkles aria-hidden /> Try it with demo data
          </Button>
          <span className="text-sm text-muted-foreground">
            No export yet? See how it works with a made-up account.
          </span>
        </div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="space-y-6"
      >
        <ExportGuide />
        <PrivacyNote />
        <NotAffiliated />
      </motion.div>
    </div>
  )
}
