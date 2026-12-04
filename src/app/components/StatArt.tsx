import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/app/lib/utils'

/** The stats shown as cards. The kept count shows on its tab instead. */
export type StatKey = 'followers' | 'following' | 'mutuals' | 'notFollowingBack' | 'fans'

const GHOST = '#e8ece9'
const INK = '#0b0d0c'
const ROPE = '#34d17a'
const POST = '#c9d1cb'
const HEART = '#ff7a95'

const HEART_PATH = 'M0 4 C-7 -1 -4 -7 0 -3 C4 -7 7 -1 0 4 Z'
const sparkle = (r: number) =>
  `M0 ${-r} L${r * 0.3} ${-r * 0.3} L${r} 0 L${r * 0.3} ${r * 0.3} L0 ${r} L${-r * 0.3} ${r * 0.3} L${-r} 0 L${-r * 0.3} ${-r * 0.3} Z`

/** The mascot's body on its own, placed by its centre. Drawn on the logo's 140 × 140 grid. */
function Ghost({
  x,
  y,
  scale,
  tilt = 0,
  mouth = 'happy',
  eyes = 'dots',
}: {
  x: number
  y: number
  scale: number
  tilt?: number
  mouth?: 'happy' | 'shocked' | 'sad'
  eyes?: 'dots' | 'hearts'
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale}) translate(-70 -65)`}>
      <path
        d="M48 102 L48 48 Q48 22 70 22 Q92 22 92 48 L92 102 Q86 96 81 102 Q75 108 70 102 Q65 96 59 102 Q53 108 48 102 Z"
        fill={GHOST}
      />
      {eyes === 'dots' ? (
        <>
          <ellipse cx="62" cy="48" rx="4" ry="6" fill={INK} />
          <ellipse cx="78" cy="48" rx="4" ry="6" fill={INK} />
        </>
      ) : (
        <>
          <path d={HEART_PATH} transform="translate(62 48) scale(1.1)" fill={HEART} />
          <path d={HEART_PATH} transform="translate(78 48) scale(1.1)" fill={HEART} />
        </>
      )}
      {mouth === 'happy' && (
        <path d="M62 61 Q70 71 78 61" stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      )}
      {mouth === 'shocked' && <ellipse cx="70" cy="66" rx="5" ry="7" fill={INK} />}
      {mouth === 'sad' && <ellipse cx="70" cy="64" rx="3" ry="4" fill={INK} />}
    </g>
  )
}

/** A moving part of a scene. The motion itself lives in app.css under `.stat-art`. */
function Move({ as, delay = 0, children }: { as: string; delay?: number; children: ReactNode }) {
  return (
    <g data-a={as} style={{ '--cp-delay': `${delay}ms` } as CSSProperties}>
      {children}
    </g>
  )
}

const SCENES: Record<StatKey, ReactNode> = {
  // A little crowd, bobbing along.
  followers: (
    <>
      <Move as="bob" delay={150}>
        <Ghost x={24} y={38} scale={0.42} />
      </Move>
      <Move as="bob" delay={300}>
        <Ghost x={72} y={38} scale={0.42} />
      </Move>
      <Move as="bob">
        <Ghost x={48} y={34} scale={0.5} />
      </Move>
    </>
  ),
  // Heart eyes for everyone you follow.
  following: (
    <>
      <Move as="float" delay={200}>
        <path d={HEART_PATH} transform="translate(20 20) scale(0.9)" fill={HEART} />
      </Move>
      <Move as="float" delay={500}>
        <path d={HEART_PATH} transform="translate(78 14) scale(0.7)" fill={HEART} />
      </Move>
      <Move as="bob">
        <Ghost x={48} y={34} scale={0.6} eyes="hearts" />
      </Move>
    </>
  ),
  // Two ghosts leaning in, with a heart between them.
  mutuals: (
    <>
      <Move as="bob">
        <Ghost x={34} y={38} scale={0.48} tilt={7} />
      </Move>
      <Move as="bob" delay={120}>
        <Ghost x={62} y={38} scale={0.48} tilt={-7} />
      </Move>
      <Move as="pulse" delay={300}>
        <path d={HEART_PATH} transform="translate(48 11) scale(1.15)" fill={HEART} />
      </Move>
    </>
  ),
  // The one stuck outside the rope.
  notFollowingBack: (
    <>
      <g fill={POST}>
        <rect x="12" y="30" width="4" height="27" />
        <circle cx="14" cy="28" r="4" />
        <ellipse cx="14" cy="57.5" rx="8" ry="2.5" />
        <rect x="80" y="30" width="4" height="27" />
        <circle cx="82" cy="28" r="4" />
        <ellipse cx="82" cy="57.5" rx="8" ry="2.5" />
      </g>
      <Move as="sway">
        <Ghost x={48} y={30} scale={0.5} mouth="shocked" />
      </Move>
      <path d="M16 34 Q48 60 80 34" stroke={ROPE} strokeWidth="4.5" fill="none" strokeLinecap="round" />
    </>
  ),
  // A fan, hopping with excitement.
  fans: (
    <>
      {(
        [
          [18, 16, 5, 0],
          [80, 20, 4, 250],
          [72, 50, 3, 450],
          [22, 48, 3, 650],
        ] as const
      ).map(([x, y, r, delay]) => (
        <Move key={`${x}-${y}`} as="twinkle" delay={delay}>
          <path d={sparkle(r)} transform={`translate(${x} ${y})`} fill={ROPE} />
        </Move>
      ))}
      <Move as="hop">
        <Ghost x={48} y={36} scale={0.55} />
      </Move>
    </>
  ),
}

/** The small cartoon at the top of each stat card. */
export function StatArt({ stat, className }: { stat: StatKey; className?: string }) {
  return (
    <svg viewBox="0 0 96 64" className={cn('stat-art', className)} aria-hidden>
      {SCENES[stat]}
    </svg>
  )
}
