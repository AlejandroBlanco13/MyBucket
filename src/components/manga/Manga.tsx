import { useContext, useState, type CSSProperties, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import {
  INK_LABELS,
  InkContext,
  SHOW_BLANKS,
  has,
  inkFade,
  pageReveal,
  panelReveal,
  stampReveal,
} from './reading'

export type Side = 'left' | 'right'

const INK = '#111'

/** Generador pseudoaleatorio con semilla: el mismo dibujo en cada render. */
function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
}

/* ——— Página ——— */

/**
 * Una página del tomo. `live` es la rejilla del área de viñetas; `hashira`
 * es la nota vertical del margen exterior, como en las revistas de manga.
 */
export function Page({
  number,
  side,
  hashira,
  live = '',
  bleed = false,
  children,
}: {
  number: number
  side: Side
  hashira?: string
  live?: string
  bleed?: boolean
  children: ReactNode
}) {
  const reduced = useReducedMotion()
  const ink = useContext(InkContext)
  const labels = INK_LABELS[reduced ? 'done' : ink]
  return (
    <motion.article
      data-page={number}
      data-side={side}
      aria-label={`Página ${number}`}
      className="manga-page"
      variants={pageReveal}
      initial={labels.initial}
      animate={labels.animate}
    >
      {bleed ? (
        children
      ) : (
        <div className={`absolute inset-x-[calc(5.5*var(--u))] bottom-[calc(7.5*var(--u))] top-[calc(5.5*var(--u))] ${live}`}>{children}</div>
      )}
      {hashira && (
        <p
          className={`absolute top-1/2 -translate-y-1/2 font-letter text-[max(7px,calc(1.7*var(--u)))] font-bold uppercase tracking-[0.3em] text-[#8a8a8a] [writing-mode:vertical-rl] ${
            side === 'right' ? 'right-[calc(1.6*var(--u))]' : 'left-[calc(1.6*var(--u))]'
          }`}
        >
          {hashira}
        </p>
      )}
      {!bleed && (
        <span
          className={`absolute bottom-[calc(2.6*var(--u))] font-sfx text-[max(10px,calc(2.8*var(--u)))] tracking-wider ${
            side === 'right' ? 'right-[calc(5.5*var(--u))]' : 'left-[calc(5.5*var(--u))]'
          }`}
        >
          {number}
        </span>
      )}
    </motion.article>
  )
}

/* ——— Viñetas y textos ——— */

export function Panel({
  className = '',
  style,
  children,
}: {
  className?: string
  style?: CSSProperties
  children?: ReactNode
}) {
  return (
    <motion.div variants={panelReveal} className={`panel ${className}`} style={style}>
      {children}
    </motion.div>
  )
}

/** Cartucho de narración (texto del narrador, en caja rectangular). */
export function Narration({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <motion.p variants={inkFade} className={`narration z-10 ${className}`}>
      {children}
    </motion.p>
  )
}

/** Bocadillo con cola. */
export function Balloon({
  children,
  className = '',
  tail = 'right',
}: {
  children: ReactNode
  className?: string
  tail?: 'left' | 'right' | 'none'
}) {
  return (
    <motion.div variants={inkFade} className={`balloon z-10 ${className}`}>
      {children}
      {tail !== 'none' && (
        <svg
          viewBox="0 0 20 24"
          className={`absolute -bottom-[calc(3.2*var(--u))] h-[calc(4.2*var(--u))] w-[calc(3.4*var(--u))] overflow-visible ${
            tail === 'right' ? 'right-[26%]' : 'left-[26%]'
          }`}
          aria-hidden
        >
          <path d={tail === 'right' ? 'M1 0 L17 23 L11 0 Z' : 'M19 0 L3 23 L9 0 Z'} fill="#fff" />
          <path
            d={tail === 'right' ? 'M1 0 L17 23 L11 0' : 'M19 0 L3 23 L9 0'}
            fill="none"
            stroke={INK}
            strokeWidth="max(1.5px, calc(0.4*var(--u)))"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
    </motion.div>
  )
}

/** Bocadillo de pensamiento: nube con burbujitas que salen por la izquierda. */
export function Thought({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      variants={inkFade}
      className={`balloon z-10 ${className}`}
      style={{ borderRadius: '46% 54% 52% 48% / 56% 48% 52% 44%' }}
    >
      {children}
      <span className="absolute -left-[calc(3.2*var(--u))] top-[62%] h-[calc(2.4*var(--u))] w-[calc(2.4*var(--u))] rounded-full border-[max(1.5px,calc(0.35*var(--u)))] border-[#111] bg-white" />
      <span className="absolute -left-[calc(5.4*var(--u))] top-[80%] h-[calc(1.4*var(--u))] w-[calc(1.4*var(--u))] rounded-full border-[max(1px,calc(0.3*var(--u)))] border-[#111] bg-white" />
    </motion.div>
  )
}

function burstPath(spikes: number, seed: number) {
  const rand = seeded(seed)
  const points = Array.from({ length: spikes * 2 }, (_, index) => {
    const angle = (index / (spikes * 2)) * Math.PI * 2 + (rand() - 0.5) * 0.12
    const radius = index % 2 === 0 ? 47 + rand() * 4 : 33 + rand() * 6
    return `${(50 + Math.cos(angle) * radius).toFixed(2)} ${(50 + Math.sin(angle) * radius).toFixed(2)}`
  })
  return `M${points.join(' L')} Z`
}

/** Estallido de grito: el contorno de pinchos de los momentos fuertes. */
export function Burst({
  children,
  className = '',
  seed = 3,
  spikes = 14,
}: {
  children: ReactNode
  className?: string
  seed?: number
  spikes?: number
}) {
  return (
    <motion.div
      variants={stampReveal}
      className={`absolute z-20 flex items-center justify-center ${className}`}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden
      >
        <path d={burstPath(spikes, seed)} fill="#fff" stroke={INK} strokeWidth="2.4" strokeLinejoin="miter" />
      </svg>
      <span className="relative">{children}</span>
    </motion.div>
  )
}

/** Onomatopeya dibujada: blanca con contorno, o en tinta. */
export function Sfx({
  children,
  className = '',
  jp = false,
  ink = false,
  rotate = 0,
}: {
  children: ReactNode
  className?: string
  jp?: boolean
  ink?: boolean
  rotate?: number
}) {
  return (
    <motion.span
      aria-hidden
      lang={jp ? 'ja' : undefined}
      variants={stampReveal}
      className={`pointer-events-none absolute z-20 whitespace-nowrap ${ink ? 'sfx-ink' : 'sfx'} ${
        jp ? 'font-gothic' : 'font-sfx'
      } ${className}`}
      style={{ rotate }}
    >
      {children}
    </motion.span>
  )
}

/* ——— Fondos dibujados ——— */

const FOCUS_LINES = (() => {
  const rand = seeded(7)
  const point = (angle: number, radius: number) =>
    `${(50 + Math.cos(angle) * radius).toFixed(2)} ${(50 + Math.sin(angle) * radius).toFixed(2)}`
  return Array.from({ length: 130 }, (_, index) => {
    const angle = (index / 130) * Math.PI * 2 + rand() * 0.03
    const width = 0.004 + rand() * 0.014
    const inner = 26 + rand() * 18
    return `M${point(angle - width, 80)} L${point(angle, inner)} L${point(angle + width, 80)} Z`
  }).join(' ')
})()

/** 集中線: líneas de enfoque que convergen hacia el centro. */
export function FocusLines({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      aria-hidden
    >
      <path d={FOCUS_LINES} fill={INK} />
    </svg>
  )
}

const SPEED_LINES = (() => {
  const rand = seeded(11)
  return Array.from({ length: 52 }, () => {
    const y = rand() * 100
    const length = 28 + rand() * 66
    const height = 0.15 + rand() * 0.55
    return `M100 ${y.toFixed(2)} L${(100 - length).toFixed(2)} ${(y + height / 2).toFixed(2)} L100 ${(y + height).toFixed(2)} Z`
  }).join(' ')
})()

/** 流線: líneas de velocidad horizontales, desde la derecha. */
export function SpeedLines({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      aria-hidden
    >
      <path d={SPEED_LINES} fill={INK} />
    </svg>
  )
}

/** Imagen entintada. Si es `colorable`, al pasar el ratón o tocar vuelve el color. */
export function Art({
  src,
  alt,
  colorable = false,
  position = 'center',
  zoom = 1,
  className = '',
}: {
  src: string
  alt: string
  colorable?: boolean
  position?: string
  /** >1 para un primer plano: recorta la misma imagen como otra viñeta. */
  zoom?: number
  className?: string
}) {
  const [color, setColor] = useState(false)
  return (
    <div
      className={`manga-art ${className}`}
      data-colorable={colorable || undefined}
      data-color={color || undefined}
      onClick={colorable ? () => setColor((value) => !value) : undefined}
    >
      <img
        src={src}
        alt={alt}
        decoding="async"
        draggable={false}
        style={{
          objectPosition: position,
          transform: zoom === 1 ? undefined : `scale(${zoom})`,
          transformOrigin: position,
        }}
      />
    </div>
  )
}

/** La viñeta del capítulo 1 donde el manga se vuelve anime: el color llega solo. */
export function TransformingArt({ src, alt, position }: { src: string; alt: string; position?: string }) {
  return (
    <div className="absolute inset-0">
      <motion.img
        src={src}
        alt={alt}
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover"
        style={position ? { objectPosition: position } : undefined}
        variants={{
          hidden: { filter: 'grayscale(1) contrast(1.45) brightness(1.05)', scale: 1.08 },
          shown: {
            filter: 'grayscale(0) contrast(1) brightness(1)',
            scale: 1,
            transition: { delay: 1.4, duration: 1.8, ease: [0.65, 0, 0.35, 1] },
          },
        }}
      />
      <motion.div
        aria-hidden
        className="manga-dots absolute inset-0"
        variants={{
          hidden: { opacity: 1 },
          shown: { opacity: 0, transition: { delay: 1.4, duration: 1.8 } },
        }}
      />
    </div>
  )
}

/** Un kanji enorme como dibujo, cuando no hay imagen. */
export function GlyphArt({
  glyph,
  inverse = false,
  size = 'calc(20*var(--u))',
}: {
  glyph: string
  inverse?: boolean
  size?: string
}) {
  return (
    <div
      className={`absolute inset-0 flex items-center justify-center ${
        inverse ? 'bg-[#111] text-white' : 'text-[#111]'
      }`}
    >
      {!inverse && <div className="tone-light absolute inset-0 opacity-70" />}
      <span lang="ja" aria-hidden className="relative font-gothic leading-none" style={{ fontSize: size }}>
        {glyph}
      </span>
    </div>
  )
}

/** Estantería de tomos, dibujada a línea. */
export function Tomos({ className = '' }: { className?: string }) {
  const books = [
    { x: 8, w: 15, h: 74, n: '1' },
    { x: 24, w: 15, h: 80, n: '2' },
    { x: 40, w: 16, h: 80, n: '3', tone: true },
    { x: 57, w: 15, h: 77, n: '4' },
    { x: 73, w: 15, h: 80, n: '5' },
  ]
  return (
    <svg viewBox="0 0 120 100" className={className} aria-hidden>
      <defs>
        <pattern id="tomo-dots" width="2.4" height="2.4" patternUnits="userSpaceOnUse">
          <circle cx="1.2" cy="1.2" r="0.55" fill={INK} />
        </pattern>
      </defs>
      {books.map((book) => (
        <g key={book.n}>
          <rect
            x={book.x}
            y={96 - book.h}
            width={book.w}
            height={book.h}
            fill={book.tone ? 'url(#tomo-dots)' : '#fff'}
            stroke={INK}
            strokeWidth="1.3"
          />
          <rect x={book.x} y={96 - book.h} width={book.w} height="9" fill={INK} />
          <rect x={book.x + 3} y={96 - book.h + 16} width={book.w - 6} height="30" fill="#fff" stroke={INK} strokeWidth="0.8" />
          <text
            x={book.x + book.w / 2}
            y={93}
            textAnchor="middle"
            fontFamily="Bangers, Impact, sans-serif"
            fontSize="9"
            fill={INK}
          >
            {book.n}
          </text>
        </g>
      ))}
      <g transform="rotate(16 89 96)">
        <rect x="89" y="20" width="15" height="76" fill="#fff" stroke={INK} strokeWidth="1.3" />
        <rect x="89" y="20" width="15" height="9" fill={INK} />
        <text x="96.5" y="93" textAnchor="middle" fontFamily="Bangers, Impact, sans-serif" fontSize="9" fill={INK}>
          6
        </text>
      </g>
      <path d="M2 96.5 H118" stroke={INK} strokeWidth="2" />
    </svg>
  )
}

/** Un tomo abierto, con sus viñetas. */
export function OpenBook({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 80" className={className} aria-hidden>
      <path d="M60 72 C44 64 20 64 4 70 L4 12 C20 6 44 6 60 14 Z" fill="#fff" stroke={INK} strokeWidth="1.5" />
      <path d="M60 72 C76 64 100 64 116 70 L116 12 C100 6 76 6 60 14 Z" fill="#fff" stroke={INK} strokeWidth="1.5" />
      <path d="M60 14 V72" stroke={INK} strokeWidth="1.5" />
      <g fill="none" stroke={INK} strokeWidth="0.9">
        <path d="M66 17 L110 14 L110 34 L66 36 Z" />
        <path d="M66 39 L86 38 L86 62 L66 64 Z" />
        <path d="M89 38 L110 37 L110 60 L89 62 Z" />
        <path d="M10 14 L54 17 L54 40 L10 38 Z" />
        <path d="M10 41 L54 43 L54 64 L10 62 Z" />
      </g>
      <path d="M72 46 l6 6 M74 44 l8 8" stroke={INK} strokeWidth="0.8" />
      <circle cx="98" cy="25" r="5" fill={INK} />
    </svg>
  )
}

/* ——— Huecos por escribir ——— */

export function Blank({ what }: { what: string }) {
  if (!SHOW_BLANKS) return null
  return (
    <span
      className="font-letter font-normal normal-case text-[#9a9a9a] underline decoration-dashed underline-offset-2"
      title="Hueco por escribir en src/data/anime.ts"
    >
      ({what})
    </span>
  )
}

export function Fill({ value, what }: { value: ReactNode | null | undefined; what: string }) {
  return has(value) ? <>{value}</> : <Blank what={what} />
}
