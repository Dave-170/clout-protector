// The landing page's own choreography: the bespoke parts the Scroll Craft engine does not do.
//  - The sort: the page runs the follow-back check on a made-up account and each name
//    crosses the rope to the side it belongs on. Non-followers turn into ghosts.
//  - The divider: the post shows how far down the page you are, and at the close it
//    travels to the edge while the rope closes across the page.
//  - A small pointer lean on the hero planes, on fine pointers only.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const finePointer = matchMedia('(hover: hover) and (pointer: fine)')
const phone = matchMedia('(max-width: 860px)')

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/** Same progress the engine publishes for a pinned act: 0 when it pins, 1 when it lets go. */
function pinnedProgress(act: HTMLElement) {
  const rect = act.getBoundingClientRect()
  const travel = Math.max(rect.height - innerHeight, 1)
  return clamp(-rect.top / travel)
}

interface Tag {
  el: HTMLElement
  side: 'in' | 'out'
  width: number
  /** Index among the tags going to the same side. */
  slot: number
  /** Order in which it leaves the pile. */
  order: number
}

function setupSort() {
  const stage = document.querySelector<HTMLElement>('[data-cp-sort]')
  const act = stage?.closest<HTMLElement>('[data-sc-act]')
  if (!stage || !act) return () => {}

  // The real check, on the sample: you follow everyone in the pile; these follow you back.
  const followers = new Set((stage.dataset.followers ?? '').split(/\s+/).filter(Boolean))
  const els = [...stage.querySelectorAll<HTMLElement>('.cp-tag')]
  const counts = { in: 0, out: 0 }
  const tags: Tag[] = els.map((el, order) => {
    const side = followers.has(el.dataset.user ?? '') ? 'in' : 'out'
    el.dataset.side = side
    return { el, side, width: 0, slot: counts[side]++, order }
  })
  const slots = {
    in: stage.querySelector<HTMLElement>('.cp-slots[data-side="in"]'),
    out: stage.querySelector<HTMLElement>('.cp-slots[data-side="out"]'),
  }

  type Spot = { x: number; y: number; tilt: number }
  let layout: { crowd: Spot[]; target: Spot[] } | undefined

  /** One loose, readable crowd: names packed into centred rows with a little jitter, none overlapping. */
  function crowdLayout(
    centreX: number,
    centreY: number,
    maxWidth: number,
    rowH: number,
    gap: number,
  ): Spot[] {
    const rows: Tag[][] = [[]]
    let used = 0
    for (const t of tags) {
      const row = rows[rows.length - 1]!
      if (row.length && used + gap + t.width > maxWidth) {
        rows.push([t])
        used = t.width
      } else {
        used += (row.length ? gap : 0) + t.width
        row.push(t)
      }
    }
    const spots: Spot[] = []
    const top = centreY - (rows.length * rowH) / 2
    rows.forEach((row, r) => {
      const width = row.reduce((sum, t) => sum + t.width, 0) + gap * (row.length - 1)
      // Alternate rows lean left and right so it reads as a crowd, not a table.
      let x = centreX - width / 2 + (r % 2 ? gap * 0.6 : -gap * 0.6)
      for (const t of row) {
        const i = t.order
        spots[i] = {
          x: x + ((i * 7) % 5) - 2,
          y: top + r * rowH + ((i * 5) % 7) - 3,
          tilt: ((i % 5) - 2) * 1.6,
        }
        x += t.width + gap
      }
    })
    return spots
  }

  function measure() {
    if (!stage) return
    const s = stage.getBoundingClientRect()
    for (const t of tags) t.width = t.el.offsetWidth
    const rowH = phone.matches ? 40 : 50
    const inBox = slots.in?.getBoundingClientRect()
    const inTop = inBox ? inBox.top - s.top : s.height * 0.3
    // Desktop: the crowd straddles the post, level with where the columns will fill.
    // Phone: it waits on the inside, between the first line and the rope.
    const crowd = phone.matches
      ? crowdLayout(s.width / 2, (inTop + s.height / 2) / 2, s.width - 40, 42, 10)
      : crowdLayout(s.width / 2, inTop + (inBox?.height ?? 256) / 2, Math.min(s.width * 0.62, 780), 54, 18)
    const target = tags.map((t): Spot => {
      const box = slots[t.side]?.getBoundingClientRect()
      if (!box) return crowd[t.order]!
      const perSide = tags.filter((o) => o.side === t.side).length
      // Two columns on a phone too, so eight names fit above the rope.
      const cols = phone.matches ? 2 : clamp(Math.floor(box.width / 190), 1, 2)
      const rows = Math.ceil(perSide / cols)
      const cellW = box.width / cols
      const col = t.slot % cols
      const row = Math.floor(t.slot / cols)
      const fromTop = box.top - s.top + Math.max(0, (box.height - rows * rowH) / 2) * 0.3
      // Inside fills from the post outwards on the left; outside mirrors it on the right.
      const cellLeft =
        t.side === 'in' ? box.right - s.left - (col + 1) * cellW : box.left - s.left + col * cellW
      const x = t.side === 'in' ? cellLeft + cellW - t.width - 8 : cellLeft + 8
      return { x: Math.max(4, Math.min(x, s.width - t.width - 4)), y: fromTop + row * rowH, tilt: 0 }
    })
    layout = { crowd, target }
  }

  function render() {
    if (!layout) measure()
    if (!layout || !stage) return
    const p = reduce ? 1 : pinnedProgress(act!)
    let signature = 0
    for (const t of tags) {
      // Names start leaving the crowd soon after the pin and keep going, one after
      // another, so some name is always on the move until the sort is done (p ~0.71).
      const start = 0.05 + t.order * 0.042
      const k = easeInOut(clamp((p - start) / 0.2))
      const from = layout.crowd[t.order]!
      const to = layout.target[t.order]!
      // While a name waits its turn the crowd mills about a little with the scroll;
      // once it has landed, a ghost keeps bobbing.
      const wait = reduce ? 0 : 1 - k
      const millX = Math.sin(p * 17 + t.order * 1.7) * 5 * wait
      const millY = Math.cos(p * 13 + t.order * 2.3) * 3 * wait
      const bob = !reduce && t.side === 'out' ? Math.sin(p * 22 + t.order) * 3 * clamp((p - 0.72) / 0.1) : 0
      const x = from.x + (to.x - from.x) * k + millX
      // A small hop over the rope on the way across.
      const y = from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * 24 + millY + bob
      const tilt = from.tilt * (1 - k)
      t.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`
      t.el.style.zIndex = String(k > 0 && k < 1 ? 30 : 10 + t.order)
      const g = t.side === 'out' ? clamp((k - 0.35) / 0.45) : 0
      t.el.style.setProperty('--g', g.toFixed(3))
      t.el.classList.toggle('is-ghost', g > 0.5)
      signature += k
    }
    stage.dataset.scVerifyState = signature.toFixed(2)
  }

  addEventListener('resize', () => {
    layout = undefined
  })
  phone.addEventListener('change', () => {
    layout = undefined
  })
  document.fonts?.ready.then(() => {
    layout = undefined
  })
  return render
}

function setupDivider() {
  const root = document.documentElement
  const close = document.querySelector<HTMLElement>('[data-cp-close]')
  const closeAct = close?.closest<HTMLElement>('[data-sc-act]')
  const sortAct = document.querySelector<HTMLElement>('.cp-sort')

  return () => {
    const max = Math.max(document.documentElement.scrollHeight - innerHeight, 1)
    root.style.setProperty('--cp-page', clamp(scrollY / max).toFixed(4))
    // The Inside and Outside labels name the two sides while the crowd sorts, then fade before
    // the text sections scroll up underneath them.
    if (sortAct) {
      const end = sortAct.getBoundingClientRect().bottom
      root.style.setProperty(
        '--cp-labels',
        clamp((end - innerHeight * 0.2) / (innerHeight * 0.25)).toFixed(4),
      )
    }
    if (!closeAct) return
    // Map the collapse across the close stage's whole arrival, not only its short pin.
    const rect = closeAct.getBoundingClientRect()
    const travel = Math.max(rect.height - innerHeight, 1)
    const q = clamp((innerHeight - rect.top) / (innerHeight + travel))
    const collapse = easeInOut(clamp((q - 0.3) / 0.55))
    // No moving post on a phone, so the rope draw carries the close there and lands inside the pin.
    const draw = phone.matches ? easeOut(clamp((q - 0.72) / 0.28)) : easeOut(clamp((q - 0.55) / 0.4))
    root.style.setProperty('--cp-collapse', collapse.toFixed(4))
    root.style.setProperty('--cp-rope-draw', draw.toFixed(4))
    close!.dataset.scVerifyState = `${collapse.toFixed(2)}:${draw.toFixed(2)}`
    if (collapse === 1 && draw === 1) close!.dataset.scVerifyHold = 'true'
    else delete close!.dataset.scVerifyHold
  }
}

function setupLean() {
  const scene = document.querySelector<HTMLElement>('.cp-scene')
  if (!scene || reduce) return () => false
  const target = { x: 0, y: 0 }
  const now = { x: 0, y: 0 }
  addEventListener(
    'pointermove',
    (e) => {
      if (!finePointer.matches) return
      target.x = (e.clientX / innerWidth) * 2 - 1
      target.y = (e.clientY / innerHeight) * 2 - 1
    },
    { passive: true },
  )
  return () => {
    // Ease toward the pointer rather than tracking it, so the lean has some weight.
    now.x += (target.x - now.x) * 0.08
    now.y += (target.y - now.y) * 0.08
    scene.style.setProperty('--cp-mx', now.x.toFixed(3))
    scene.style.setProperty('--cp-my', now.y.toFixed(3))
    return Math.abs(target.x - now.x) + Math.abs(target.y - now.y) > 0.002
  }
}

export function startLanding() {
  const sort = setupSort()
  const divider = setupDivider()
  const lean = setupLean()

  let queued = false
  const frame = () => {
    queued = false
    sort()
    divider()
    if (lean()) queue()
  }
  const queue = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(frame)
  }
  addEventListener('scroll', queue, { passive: true })
  addEventListener('resize', queue)
  addEventListener('pointermove', queue, { passive: true })
  document.fonts?.ready.then(queue)
  queue()
}
