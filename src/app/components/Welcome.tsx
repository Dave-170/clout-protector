import { ArrowDown, Sparkles } from 'lucide-react'
import { motion, type Variants } from 'motion/react'
import { ExportDrop } from './ExportDrop'
import { ExportGuide } from './ExportGuide'
import { Mascot } from './Logo'
import { PrivacyNote } from './PrivacyNote'

const column: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.07 } },
}
const rise: Variants = {
  hidden: { opacity: 0, y: 14 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
}

export function Welcome({
  onFiles,
  onDemo,
}: {
  onFiles: (files: File[]) => Promise<void>
  onDemo: () => void
}) {
  return (
    <motion.div
      initial="hidden"
      animate="shown"
      variants={column}
      className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:py-14"
    >
      <motion.div variants={column} className="space-y-6">
        <motion.div variants={rise} className="flex items-start gap-4">
          <Mascot mood="shocked" className="hidden size-24 shrink-0 sm:block" />
          <div>
            <h1 className="font-display text-4xl font-bold tracking-tight text-balance sm:text-5xl">
              Who's ghosting your follow?
            </h1>
            <p className="mt-3 text-lg text-balance text-muted-foreground">
              Drop in your Instagram export and see everyone you follow who doesn't follow you back. Then
              decide who stays behind the rope.
            </p>
          </div>
        </motion.div>
        <motion.div variants={rise}>
          <ExportDrop onFiles={onFiles} />
        </motion.div>
        <motion.div variants={rise} className="grid gap-3 sm:grid-cols-2">
          <a
            href="#get-export"
            // Scroll without putting #get-export in the address, so a reload starts at the top again.
            onClick={(e) => {
              e.preventDefault()
              const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
              document
                .getElementById('get-export')
                ?.scrollIntoView({ behavior: still ? 'instant' : 'smooth' })
            }}
            className="group flex items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-primary/50 lg:hidden"
          >
            <ArrowDown
              aria-hidden
              className="size-5 shrink-0 text-primary transition-transform group-hover:translate-y-0.5"
            />
            <span className="text-sm">
              <span className="block font-semibold">No export yet?</span>
              <span className="text-muted-foreground">Here's how to request one</span>
            </span>
          </a>
          <button
            type="button"
            onClick={onDemo}
            className="group flex items-center gap-3 rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary/50 lg:col-span-2"
          >
            <Sparkles
              aria-hidden
              className="size-5 shrink-0 text-primary transition-transform group-hover:scale-110"
            />
            <span className="text-sm">
              <span className="block font-semibold">Try it with demo data</span>
              <span className="text-muted-foreground">See how it works with a made-up account</span>
            </span>
          </button>
        </motion.div>
        <motion.div variants={rise} className="hidden lg:block">
          <PrivacyNote />
        </motion.div>
      </motion.div>
      <motion.div variants={column} className="space-y-6">
        <motion.div variants={rise}>
          <ExportGuide />
        </motion.div>
        <motion.div variants={rise} className="lg:hidden">
          <PrivacyNote />
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
