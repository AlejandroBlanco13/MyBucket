import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { animeEntries } from '../data/anime'
import {
  AfterwordPage,
  ChapterOnePage,
  ChapterOneTitlePage,
  ContentsPage,
  CoverPage,
  EntryPage,
  RoutePageA,
  RoutePageB,
  TOTAL_PAGES,
  type PageProps,
} from '../components/manga/Pages'
import { InkContext, type InkState } from '../components/manga/reading'
import { PageTurn, SpreadTurn } from '../components/manga/Turn'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

/** Desde este ancho el tomo se abre a doble página. */
const SPREAD_QUERY = '(min-width: 1024px)'

/** Un gesto de rueda pasa página cuando acumula esto (px). */
const WHEEL_THRESHOLD = 40
/** Silencio que cierra un gesto de rueda o trackpad (ms). */
const WHEEL_QUIET = 220
/** Recorrido mínimo de un deslizamiento táctil (px). */
const SWIPE_THRESHOLD = 40

type PageComponent = (props: PageProps) => JSX.Element

/** El tomo, en orden de lectura. */
const PAGES: PageComponent[] = [
  CoverPage,
  ContentsPage,
  ChapterOneTitlePage,
  ChapterOnePage,
  RoutePageA,
  RoutePageB,
  ...animeEntries.map(
    (entry, index): PageComponent =>
      function TopPage(props) {
        return <EntryPage {...props} entry={entry} index={index} />
      },
  ),
  AfterwordPage,
]

type Turn = { from: number; to: number }

function useMatch(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setMatches(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [query])
  return matches
}

/** Primera página a la vista: en doble página siempre la impar (la de la derecha). */
function normalize(page: number, wide: boolean) {
  const clamped = Math.min(TOTAL_PAGES, Math.max(1, Math.round(page)))
  return wide && clamped % 2 === 0 ? clamped - 1 : clamped
}

function withPages(seen: ReadonlySet<number>, ...pages: number[]) {
  if (pages.every((page) => seen.has(page))) return seen
  const next = new Set(seen)
  pages.forEach((page) => next.add(page))
  return next
}

/**
 * Tomo 1 — /anime se lee como un manga: nada de scroll, se pasa página.
 * De derecha a izquierda: en escritorio la hoja izquierda gira sobre el lomo
 * y cae a la derecha; en el móvil la página se levanta por su borde derecho.
 */
export function Anime() {
  const reduced = usePrefersReducedMotion()
  const wide = useMatch(SPREAD_QUERY)
  const [page, setPage] = useState(1)
  const [turn, setTurn] = useState<Turn | null>(null)
  const [seen, setSeen] = useState<ReadonlySet<number>>(() => new Set())
  /** Pasos pendientes mientras gira una hoja (+ adelante, − atrás). */
  const queued = useRef(0)

  const step = wide ? 2 : 1
  const start = normalize(page, wide)
  const end = wide ? Math.min(start + 1, TOTAL_PAGES) : start

  const goTo = useCallback(
    (target: number) => {
      if (turn) return
      const to = normalize(target, wide)
      if (to === start) return
      setSeen((previous) => withPages(previous, start, end))
      if (reduced) setPage(to)
      else setTurn({ from: start, to })
    },
    [end, reduced, start, turn, wide],
  )

  /** Una (doble) página adelante o atrás. Si una hoja ya va girando, se encadena. */
  const turnBy = useCallback(
    (direction: 1 | -1) => {
      if (turn) {
        queued.current = Math.max(-3, Math.min(3, queued.current + direction))
        return
      }
      goTo(start + direction * step)
    },
    [goTo, start, step, turn],
  )

  const finish = useCallback(() => {
    if (!turn) return
    const direction = Math.sign(queued.current)
    queued.current -= direction
    const next = direction ? normalize(turn.to + direction * step, wide) : turn.to
    setPage(turn.to)
    if (next === turn.to) {
      queued.current = 0
      setTurn(null)
      return
    }
    setSeen((previous) => withPages(previous, turn.to, wide ? turn.to + 1 : turn.to))
    setTurn({ from: turn.to, to: next })
  }, [step, turn, wide])

  // La página no se desplaza: el tomo ocupa la pantalla.
  useEffect(() => {
    const previous = document.title
    document.title = 'Tomo 1 · Desde 2015 · Alejandría'
    const root = document.documentElement
    const saved = { overflow: root.style.overflow, overscroll: root.style.overscrollBehavior }
    root.style.overflow = 'hidden'
    root.style.overscrollBehavior = 'none'
    window.scrollTo(0, 0)
    // Que las ilustraciones estén listas antes de girar hacia ellas.
    animeEntries.forEach((entry) => {
      const image = new Image()
      image.src = entry.image
      image.decode().catch(() => undefined)
    })
    return () => {
      document.title = previous
      root.style.overflow = saved.overflow
      root.style.overscrollBehavior = saved.overscroll
    }
  }, [])

  // Rueda y trackpad: un gesto, una página. La inercia del trackpad no cuenta.
  const wheel = useRef({ locked: false, total: 0, quiet: 0 })
  const turning = turn !== null
  useEffect(() => {
    const state = wheel.current
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return // zoom con trackpad
      event.preventDefault()
      window.clearTimeout(state.quiet)
      state.quiet = window.setTimeout(() => {
        state.locked = false
        state.total = 0
      }, WHEEL_QUIET)
      // Mientras gira una hoja, la rueda no encola más: un gesto, una página.
      if (state.locked || turning) return
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1
      // ↓ avanza; en horizontal, arrastrar hacia la derecha avanza (sentido manga).
      const delta =
        Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : -event.deltaX
      state.total += delta * scale
      if (Math.abs(state.total) < WHEEL_THRESHOLD) return
      state.locked = true
      turnBy(state.total > 0 ? 1 : -1)
      state.total = 0
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    // El temporizador de silencio sigue vivo entre re-enlaces: es el que suelta el gesto.
    return () => window.removeEventListener('wheel', onWheel)
  }, [turnBy, turning])

  // Teclado: ↓ y ← avanzan (sentido manga); ↑ y → retroceden.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, [contenteditable="true"]')) return
      const forward = ['ArrowDown', 'ArrowLeft', 'PageDown', ' ']
      const backward = ['ArrowUp', 'ArrowRight', 'PageUp']
      if (forward.includes(event.key)) {
        event.preventDefault()
        turnBy(1)
      } else if (backward.includes(event.key)) {
        event.preventDefault()
        turnBy(-1)
      } else if (event.key === 'Home') {
        event.preventDefault()
        goTo(1)
      } else if (event.key === 'End') {
        event.preventDefault()
        goTo(TOTAL_PAGES)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goTo, turnBy])

  // Táctil: deslizar hacia la derecha (o hacia arriba) pasa página.
  const touch = useRef<{ x: number; y: number } | null>(null)
  const onTouchStart = (event: TouchEvent) => {
    const zoomed = (window.visualViewport?.scale ?? 1) > 1.01
    touch.current =
      event.touches.length === 1 && !zoomed
        ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
        : null
  }
  const onTouchEnd = (event: TouchEvent) => {
    const origin = touch.current
    touch.current = null
    if (!origin) return
    const dx = event.changedTouches[0].clientX - origin.x
    const dy = event.changedTouches[0].clientY - origin.y
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_THRESHOLD) return
    if (Math.abs(dx) >= Math.abs(dy)) turnBy(dx > 0 ? 1 : -1)
    else turnBy(dy < 0 ? 1 : -1)
  }

  const inkOf = (number: number): InkState => {
    if (seen.has(number)) return 'done'
    // La página que llega ya viene impresa; sus onomatopeyas caen al posarse.
    if (turn && !reduced) {
      const arriving = wide ? [turn.to, turn.to + 1] : [turn.to]
      if (arriving.includes(number)) return 'hold'
    }
    // Al abrir el tomo, la primera (doble) página se entinta viñeta a viñeta.
    return seen.size === 0 ? 'play' : 'stamp'
  }

  const renderPage = (number: number) => {
    if (number < 1 || number > TOTAL_PAGES) {
      return <div key={`blank-${number}`} aria-hidden className="manga-page invisible" />
    }
    const Component = PAGES[number - 1]
    return (
      <InkContext.Provider key={number} value={inkOf(number)}>
        <Component number={number} side={number % 2 === 1 ? 'right' : 'left'} onGo={goTo} />
      </InkContext.Provider>
    )
  }

  const forward = turn ? turn.to > turn.from : true
  const direction = forward ? 1 : -1
  const label = start === end ? `${start}` : `${start}–${end}`

  let stage
  if (wide) {
    // Qué queda quieto a cada lado del lomo mientras gira la hoja.
    const right = turn ? (forward ? turn.from : turn.to) : start
    const left = turn ? (forward ? turn.to + 1 : turn.from + 1) : start + 1
    stage = (
      <div className="manga-spread relative flex flex-row-reverse" style={{ perspective: '2600px' }}>
        {renderPage(right)}
        {renderPage(left)}
        {turn && (
          <SpreadTurn
            key={`${turn.from}-${turn.to}`}
            direction={direction}
            front={renderPage(forward ? turn.from + 1 : turn.from)}
            back={renderPage(forward ? turn.to : turn.to + 1)}
            onDone={finish}
          />
        )}
      </div>
    )
  } else {
    // Avanzar: la página actual se levanta y descubre la siguiente.
    // Retroceder: la anterior vuelve a caer sobre la actual.
    const base = turn ? (forward ? turn.to : turn.from) : start
    stage = (
      <div className="relative" style={{ perspective: '1800px' }}>
        {renderPage(base)}
        {turn && (
          <PageTurn
            key={`${turn.from}-${turn.to}`}
            direction={direction}
            sheet={renderPage(forward ? turn.from : turn.to)}
            onDone={finish}
          />
        )}
      </div>
    )
  }

  const sideButton =
    'fixed top-1/2 z-40 hidden h-24 w-12 -translate-y-1/2 items-center justify-center font-sfx text-4xl text-white/40 transition-colors hover:text-white disabled:pointer-events-none disabled:opacity-0 lg:flex'

  return (
    <MotionConfig reducedMotion="user">
      <div className="manga-reader h-[100svh] overflow-hidden text-white">
        <header className="fixed inset-x-0 top-0 z-50 flex h-12 items-center justify-between gap-4 bg-[#1d1c1a] px-4 sm:px-6">
          <Link
            to="/"
            className="font-letter text-xs font-bold uppercase tracking-[0.18em] text-white/60 transition-colors hover:text-white"
          >
            ← Alejandría
          </Link>
          <p className="pointer-events-none absolute left-1/2 hidden -translate-x-1/2 items-baseline gap-2 sm:flex">
            <span lang="ja" className="font-mincho text-sm font-bold">
              漫画
            </span>
            <span className="font-letter text-xs font-bold uppercase tracking-[0.2em] text-white/50">
              Tomo 1 · Desde 2015
            </span>
          </p>
          <p className="font-letter text-xs font-bold uppercase tracking-[0.18em] text-white/60" aria-live="polite">
            Pág. {label} / {TOTAL_PAGES}
          </p>
        </header>

        <main
          className="fixed inset-x-0 bottom-12 top-12 flex select-none items-center justify-center px-2"
          style={{ touchAction: 'pinch-zoom' }}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {stage}
        </main>

        {/* Sentido manga: la siguiente está a la izquierda. */}
        <button
          type="button"
          aria-label="Página siguiente"
          onClick={() => turnBy(1)}
          disabled={end >= TOTAL_PAGES && !turn}
          className={`${sideButton} left-4`}
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="Página anterior"
          onClick={() => turnBy(-1)}
          disabled={start <= 1 && !turn}
          className={`${sideButton} right-4`}
        >
          ›
        </button>

        <footer className="fixed inset-x-0 bottom-0 z-50 flex h-12 items-center gap-4 bg-[#1d1c1a] px-4 sm:px-6">
          <button
            type="button"
            onClick={() => turnBy(1)}
            disabled={end >= TOTAL_PAGES && !turn}
            className="font-letter text-xs font-bold uppercase tracking-[0.18em] text-white/70 transition-colors hover:text-white disabled:opacity-30"
          >
            ‹ Siguiente
          </button>
          <div className="relative h-1 flex-1 overflow-hidden bg-white/10" aria-hidden>
            <div
              className="absolute inset-y-0 right-0 bg-[#d62b2b] transition-[width] duration-500"
              style={{ width: `${(end / TOTAL_PAGES) * 100}%` }}
            />
          </div>
          <button
            type="button"
            onClick={() => turnBy(-1)}
            disabled={start <= 1 && !turn}
            className="font-letter text-xs font-bold uppercase tracking-[0.18em] text-white/70 transition-colors hover:text-white disabled:opacity-30"
          >
            Anterior ›
          </button>
        </footer>
      </div>
    </MotionConfig>
  )
}
