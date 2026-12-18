import { useEffect, useRef, type ReactNode } from 'react'
import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'motion/react'

/**
 * Paso de página con hoja de papel.
 *
 * La hoja no gira rígida: está hecha de tiras encadenadas sobre el lomo y cada
 * una gira un poco más que la anterior, así la hoja se arquea. Al levantarla,
 * el borde va por delante (se tira de él); al caer, va por detrás (el aire lo
 * frena) y se posa el último. La luz depende del ángulo de cada tira y la
 * hoja proyecta sombra sobre las páginas de abajo.
 */

/** Lo que tarda en pasar una hoja (s). */
export const TURN_SECONDS = 1.1

/** Despega despacio, cruza rápido y se posa suave. */
const handEase = [0.5, 0.05, 0.2, 1] as const

type Spine = 'left' | 'right'

/** Cuánto se arquea la hoja: mucho al levantarla, menos al caer (en grados). */
const LIFT_CURL = 80
const FALL_CURL = 36

/** Postura de la hoja en el instante `p` (0 → apoyada; 1 → del otro lado). */
function pose(p: number, segments: number) {
  const angle = 180 * p
  const curl = Math.sin(2 * Math.PI * p) * (p < 0.5 ? LIFT_CURL : FALL_CURL)
  const clamp = (value: number) => Math.min(180, Math.max(0, value))
  const spine = clamp(angle - curl / 2)
  const edge = clamp(angle + curl / 2)
  return { spine, step: (edge - spine) / (segments - 1) }
}

/** Oscuridad de una cara según cuánto se aparta de mirar al lector. */
const darkness = (angle: number, max = 0.5) => max * (1 - Math.abs(Math.cos((angle * Math.PI) / 180)))

const shadeColor = (alpha: number) => `rgb(0 0 0 / ${alpha.toFixed(3)})`

/** Una tira de una cara: recorta la página entera a su franja. */
function Slice({
  column,
  back,
  shade,
  children,
}: {
  column: number
  back: boolean
  shade: MotionValue<string>
  children: ReactNode
}) {
  // Un píxel de más por lado: sin rendijas entre tiras.
  return (
    <div
      className="absolute inset-y-0 -left-px -right-px overflow-hidden [backface-visibility:hidden]"
      style={back ? { transform: 'rotateY(180deg)' } : undefined}
    >
      <div className="absolute top-0" style={{ left: `calc(${-column} * (100% - 2px) + 1px)` }}>
        {children}
      </div>
      <motion.div className="pointer-events-none absolute inset-0 z-50" style={{ background: shade }} />
    </div>
  )
}

/** Una tira de la hoja; lleva colgada la siguiente, más lejos del lomo. */
function Segment({
  index,
  segments,
  spine,
  progress,
  front,
  back,
}: {
  index: number
  segments: number
  spine: Spine
  progress: MotionValue<number>
  front: ReactNode
  back: ReactNode
}) {
  const sign = spine === 'right' ? 1 : -1
  const rotateY = useTransform(progress, (p) => {
    const { spine: base, step } = pose(p, segments)
    return sign * (index === 0 ? base : step)
  })

  // Sombreado suave: en cada borde de la tira, el ángulo medio con su vecina.
  const edges = (p: number) => {
    const { spine: base, step } = pose(p, segments)
    const near = base + Math.max(0, index - 0.5) * step
    const far = base + Math.min(segments - 1, index + 0.5) * step
    return [darkness(near), darkness(far)].map(shadeColor)
  }
  // Del lomo hacia el borde, en cada cara (la trasera está volteada).
  const frontAway = spine === 'right' ? 'to left' : 'to right'
  const backAway = spine === 'right' ? 'to right' : 'to left'
  const frontShade = useTransform(progress, (p) => {
    const [near, far] = edges(p)
    return `linear-gradient(${frontAway}, ${near}, ${far})`
  })
  const backShade = useTransform(progress, (p) => {
    const [near, far] = edges(p)
    return `linear-gradient(${backAway}, ${near}, ${far})`
  })

  // Columna de la página que cae en esta tira (contando desde la izquierda).
  const frontColumn = spine === 'right' ? segments - 1 - index : index
  const backColumn = segments - 1 - frontColumn

  return (
    <motion.div
      className="absolute top-0 h-full will-change-transform [transform-style:preserve-3d]"
      style={{
        width: index === 0 ? `${100 / segments}%` : '100%',
        [spine]: index === 0 ? 0 : '100%',
        transformOrigin: `${spine} center`,
        rotateY,
      }}
    >
      <Slice column={frontColumn} back={false} shade={frontShade}>
        {front}
      </Slice>
      <Slice column={backColumn} back shade={backShade}>
        {back}
      </Slice>
      {index + 1 < segments && (
        <Segment
          index={index + 1}
          segments={segments}
          spine={spine}
          progress={progress}
          front={front}
          back={back}
        />
      )}
    </motion.div>
  )
}

/** Anima el avance de la hoja de `from` a `to` y avisa al terminar. */
function useTurnProgress(from: number, to: number, duration: number, onDone: () => void) {
  const progress = useMotionValue(from)
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  }, [onDone])
  useEffect(() => {
    const controls = animate(progress, to, {
      duration,
      ease: handEase,
      onComplete: () => done.current(),
    })
    return () => controls.stop()
  }, [duration, progress, to])
  return progress
}

/** Sombra que la hoja proyecta sobre una página de abajo, más fuerte junto al lomo. */
function CastShadow({
  progress,
  className,
  toward,
  strength,
}: {
  progress: MotionValue<number>
  className: string
  toward: 'left' | 'right'
  strength: (p: number) => number
}) {
  const opacity = useTransform(progress, (p) => Math.min(1, Math.max(0, strength(p))))
  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none absolute inset-y-0 z-20 ${className}`}
      style={{
        opacity,
        background: `linear-gradient(to ${toward}, rgb(0 0 0 / 0.45), rgb(0 0 0 / 0.12) 35%, transparent 75%)`,
      }}
    />
  )
}

/** Lo que destapa la hoja al levantarse, y donde va a caer. */
const uncovering = (p: number) => 1.7 * Math.sin(Math.PI * p) * (1 - p)
const landing = (p: number) => 1.7 * Math.sin(Math.PI * p) * p

/**
 * Doble página: la hoja gira 180° sobre el lomo.
 * Avanzar (sentido manga): la página izquierda se levanta y cae sobre la derecha.
 * Retroceder: la derecha vuelve sobre la izquierda.
 */
export function SpreadTurn({
  direction,
  front,
  back,
  onDone,
}: {
  direction: 1 | -1
  front: ReactNode
  back: ReactNode
  onDone: () => void
}) {
  const forward = direction === 1
  const progress = useTurnProgress(0, 1, TURN_SECONDS, onDone)

  return (
    <>
      <CastShadow
        progress={progress}
        className={forward ? 'left-0 w-1/2' : 'right-0 w-1/2'}
        toward={forward ? 'left' : 'right'}
        strength={uncovering}
      />
      <CastShadow
        progress={progress}
        className={forward ? 'right-0 w-1/2' : 'left-0 w-1/2'}
        toward={forward ? 'right' : 'left'}
        strength={landing}
      />
      <div
        aria-hidden
        className={`absolute inset-y-0 z-30 w-1/2 [transform-style:preserve-3d] ${forward ? 'left-0' : 'right-0'}`}
      >
        <Segment
          index={0}
          segments={6}
          spine={forward ? 'right' : 'left'}
          progress={progress}
          front={front}
          back={back}
        />
      </div>
    </>
  )
}

/**
 * Página suelta (móvil): la hoja gira sobre su borde derecho y sale de la
 * pantalla dejando ver la siguiente. Retroceder: la anterior vuelve a entrar.
 */
export function PageTurn({
  direction,
  sheet,
  onDone,
}: {
  direction: 1 | -1
  sheet: ReactNode
  onDone: () => void
}) {
  const forward = direction === 1
  const progress = useTurnProgress(forward ? 0 : 1, forward ? 1 : 0, TURN_SECONDS * 0.85, onDone)

  return (
    <>
      <CastShadow
        progress={progress}
        className="inset-x-0"
        toward="left"
        strength={(p) => 1.4 * Math.sin(Math.PI * Math.min(1, p * 1.6))}
      />
      <div aria-hidden className="absolute inset-0 z-30 [transform-style:preserve-3d]">
        <Segment
          index={0}
          segments={5}
          spine="right"
          progress={progress}
          front={sheet}
          back={<div className="manga-page" />}
        />
      </div>
    </>
  )
}
