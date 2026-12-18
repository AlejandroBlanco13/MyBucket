import { createContext } from 'react'
import type { Variants } from 'motion/react'

/**
 * Cómo aparece una página:
 * - `play`: al abrir el tomo; sus viñetas se entintan una a una.
 * - `hold`: viene girando; impresa, con las onomatopeyas aún por caer.
 * - `stamp`: acaba de posarse; las onomatopeyas caen como un sello.
 * - `done`: ya se leyó; se muestra terminada.
 */
export type InkState = 'play' | 'hold' | 'stamp' | 'done'

export const InkContext = createContext<InkState>('play')

/** Los huecos por escribir solo se ven en desarrollo. */
export const SHOW_BLANKS = import.meta.env.DEV

export function has<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined && value !== ''
}

/** ¿Tiene algo escrito este bloque? En dev siempre se enseña (con sus huecos). */
export function worthShowing(...values: unknown[]) {
  return SHOW_BLANKS || values.some((value) => has(value))
}

const ink = [0.7, 0, 0.3, 1] as const

/** La página orquesta: sus viñetas se entintan en orden de lectura. */
export const pageReveal: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.13, delayChildren: 0.08 } },
}

/** Cada viñeta se descubre de derecha a izquierda, como se lee un manga. */
export const panelReveal: Variants = {
  hidden: { clipPath: 'inset(0% 0% 0% 100%)' },
  shown: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 0.5, ease: ink } },
}

/** Onomatopeyas y estallidos: caen como un sello. */
export const stampReveal: Variants = {
  hidden: { opacity: 0, scale: 1.7 },
  shown: {
    opacity: 1,
    scale: 1,
    transition: { type: 'spring', stiffness: 420, damping: 15, delay: 0.35 },
  },
  // Para la página que llega girando: ya impresa, solo falta el sello.
  unstamped: { opacity: 0, scale: 1.7 },
  stamped: {
    opacity: 1,
    scale: 1,
    transition: { type: 'spring', stiffness: 420, damping: 15, delay: 0.05 },
  },
}

/** Etiquetas de animación de una página según cómo aparece. */
export const INK_LABELS: Record<InkState, { initial: false | string | string[]; animate: string | string[] }> = {
  play: { initial: 'hidden', animate: 'shown' },
  hold: { initial: ['shown', 'unstamped'], animate: ['shown', 'unstamped'] },
  stamp: { initial: ['shown', 'unstamped'], animate: ['shown', 'stamped'] },
  done: { initial: false, animate: 'shown' },
}

/** Textos que aparecen después de su viñeta. */
export const inkFade: Variants = {
  hidden: { opacity: 0, y: 8 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.4, ease: ink, delay: 0.25 } },
}
