import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

/** Elementos sobre los que el cohete "se prepara" (crece y el aro se abre). */
const INTERACTIVE =
  'a, button, [role="button"], label, summary, select, input, textarea, .cursor-pointer, .cursor-grab'

/** Tras este tiempo sin mover el ratón, el cohete orbita alrededor del cursor. */
const IDLE_MS = 900
const ORBIT_RADIUS = 34
const MAX_PARTICLES = 420

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  size: number
}

/** Solo en dispositivos con ratón (no táctiles). */
function useFinePointer() {
  const [fine, setFine] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => setFine(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  return fine
}

/**
 * Cursor cohete: un aro marca la punta exacta del ratón y un cohete lo
 * persigue con física de muelle, orientado según su velocidad, con llama
 * y estela de partículas. En reposo orbita; al hacer clic, explota en chispas.
 */
export function RocketCursor() {
  const enabled = useFinePointer()
  const reduced = usePrefersReducedMotion()

  const rocketRef = useRef<HTMLDivElement>(null)
  const flameRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!enabled) return
    const rocket = rocketRef.current
    const flame = flameRef.current
    const dot = dotRef.current
    if (!rocket || !flame || !dot) return

    const root = document.documentElement
    root.classList.add('rocket-cursor')

    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d') ?? null

    const s = {
      px: -200,
      py: -200,
      x: -200,
      y: -200,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      scale: 1,
      boost: 0,
      orbit: 0,
      wasIdle: false,
      lastMove: 0,
      visible: false,
      hover: false,
      emitAcc: 0,
    }
    const particles: Particle[] = []

    const setVisible = (visible: boolean) => {
      s.visible = visible
      const value = visible ? '1' : '0'
      rocket.style.opacity = value
      dot.style.opacity = value
    }

    const resize = () => {
      if (!canvas || !ctx) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const spawn = (p: Particle) => {
      if (particles.length < MAX_PARTICLES) particles.push(p)
    }

    const onMove = (e: PointerEvent) => {
      s.px = e.clientX
      s.py = e.clientY
      s.lastMove = performance.now()
      if (!s.visible) {
        // Primera aparición: despega desde un poco más abajo del cursor.
        if (s.x < -100) {
          s.x = s.px
          s.y = s.py + 40
        }
        setVisible(true)
      }
      const target = e.target as Element | null
      s.hover = !!target?.closest?.(INTERACTIVE)
    }

    const onDown = () => {
      s.boost = 1
      if (reduced) return
      for (let i = 0; i < 26; i++) {
        const a = Math.random() * Math.PI * 2
        const v = 120 + Math.random() * 180
        spawn({
          x: s.px,
          y: s.py,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: 0,
          max: 0.45 + Math.random() * 0.4,
          size: 1.5 + Math.random() * 2,
        })
      }
    }

    const onLeave = () => setVisible(false)

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('blur', onLeave)
    root.addEventListener('mouseleave', onLeave)

    let last = performance.now()
    let raf = 0
    let canvasDirty = false

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now

      // --- Objetivo: el cursor, u órbita alrededor si está en reposo ---
      const idle = now - s.lastMove > IDLE_MS
      let tx = s.px
      let ty = s.py
      if (idle && !reduced) {
        if (!s.wasIdle) s.orbit = Math.atan2(s.y - s.py, s.x - s.px)
        s.orbit += dt * 2.2
        tx += Math.cos(s.orbit) * ORBIT_RADIUS
        ty += Math.sin(s.orbit) * ORBIT_RADIUS * 0.65
      }
      s.wasIdle = idle

      // --- Física de muelle (ligeramente subamortiguada) ---
      if (reduced) {
        s.x = tx
        s.y = ty
        s.vx = 0
        s.vy = 0
      } else {
        const k = 170
        const c = 2 * Math.sqrt(k) * 0.62
        s.vx += (k * (tx - s.x) - c * s.vx) * dt
        s.vy += (k * (ty - s.y) - c * s.vy) * dt
        s.x += s.vx * dt
        s.y += s.vy * dt
      }
      const speed = Math.hypot(s.vx, s.vy)

      // --- Orientación: gira suave hacia donde se mueve ---
      if (speed > 40) {
        const target = Math.atan2(s.vy, s.vx)
        let diff = target - s.angle
        diff = Math.atan2(Math.sin(diff), Math.cos(diff))
        s.angle += diff * Math.min(1, dt * 12)
      }

      // --- Escala: crece sobre elementos interactivos y al hacer clic ---
      const targetScale = s.hover ? 1.3 : 1
      s.scale += (targetScale - s.scale) * Math.min(1, dt * 10)
      s.boost = Math.max(0, s.boost - dt * 3)
      const scale = s.scale * (1 + s.boost * 0.25)

      rocket.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) translate(-50%, -50%) rotate(${s.angle + Math.PI / 2}rad) scale(${scale})`

      // --- Llama: proporcional a la velocidad, con parpadeo ---
      const thrust = Math.min(speed / 700, 1)
      const flicker = reduced ? 0 : Math.random() * 0.18
      flame.style.transform = `translateX(-50%) scaleX(${0.8 + thrust * 0.35}) scaleY(${0.45 + thrust * 1.1 + s.boost * 0.8 + flicker})`

      dot.style.transform = `translate3d(${s.px}px, ${s.py}px, 0) translate(-50%, -50%) scale(${s.hover ? 2.4 : 1})`

      // --- Estela de partículas ---
      if (ctx && !reduced) {
        const dirX = Math.cos(s.angle)
        const dirY = Math.sin(s.angle)
        if (s.visible) {
          const rate = Math.min(20 + speed * 0.25, 320)
          s.emitAcc += rate * dt
          const tailX = s.x - dirX * 15 * scale
          const tailY = s.y - dirY * 15 * scale
          while (s.emitAcc >= 1) {
            s.emitAcc -= 1
            const back = 60 + Math.random() * 90
            const side = (Math.random() - 0.5) * 70
            spawn({
              x: tailX + (Math.random() - 0.5) * 3,
              y: tailY + (Math.random() - 0.5) * 3,
              vx: -dirX * back - dirY * side + s.vx * 0.15,
              vy: -dirY * back + dirX * side + s.vy * 0.15,
              life: 0,
              max: 0.35 + Math.random() * 0.4,
              size: 1.6 + Math.random() * 2.2,
            })
          }
        }

        if (particles.length > 0 || canvasDirty) {
          ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
          canvasDirty = particles.length > 0
          for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i]
            p.life += dt
            if (p.life >= p.max) {
              particles.splice(i, 1)
              continue
            }
            const drag = 1 - dt * 2.5
            p.vx *= drag
            p.vy *= drag
            p.x += p.vx * dt
            p.y += p.vy * dt

            // t: 1 recién nacida → 0 a punto de morir. Humo negro que se
            // expande y se disipa; un contorno tenue lo hace visible sobre
            // fondos oscuros sin perder el negro.
            const t = 1 - p.life / p.max
            const radius = p.size * (0.7 + (1 - t) * 1.1)
            ctx.beginPath()
            ctx.arc(p.x, p.y, radius, 0, Math.PI * 2)
            ctx.fillStyle = `rgba(0, 0, 0, ${t * 0.85})`
            ctx.fill()
            ctx.lineWidth = 0.75
            ctx.strokeStyle = `rgba(255, 255, 255, ${t * 0.16})`
            ctx.stroke()
          }
        }
      }

      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      root.classList.remove('rocket-cursor')
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('blur', onLeave)
      root.removeEventListener('mouseleave', onLeave)
    }
  }, [enabled, reduced])

  if (!enabled) return null

  return (
    <>
      {!reduced && (
        <canvas
          ref={canvasRef}
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[9998] h-full w-full"
        />
      )}

      <div
        ref={rocketRef}
        aria-hidden
        style={{ opacity: 0 }}
        className="pointer-events-none fixed left-0 top-0 z-[9999] h-8 w-6 transition-opacity duration-300 will-change-transform"
      >
        <div
          ref={flameRef}
          className="absolute left-1/2 top-[24px] h-4 w-2 origin-top rounded-[50%_50%_50%_50%/30%_30%_70%_70%] bg-gradient-to-b from-neutral-500 via-neutral-800 to-black/0 blur-[0.5px]"
        />
        <svg
          viewBox="0 0 24 32"
          className="relative h-full w-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]"
        >
          {/* Aletas */}
          <path
            d="M7 16 L3 23 L3 26 L7 22 Z"
            fill="#525252"
            stroke="#0a0a0a"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path
            d="M17 16 L21 23 L21 26 L17 22 Z"
            fill="#525252"
            stroke="#0a0a0a"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          {/* Tobera */}
          <rect
            x="9"
            y="21.5"
            width="6"
            height="3"
            rx="1"
            fill="#3f3f3f"
            stroke="#0a0a0a"
            strokeWidth="1"
          />
          {/* Fuselaje */}
          <path
            d="M12 1 C17 6 18 13 17 22 L7 22 C6 13 7 6 12 1 Z"
            fill="#a3a3a3"
            stroke="#0a0a0a"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Punta */}
          <path
            d="M12 1 C14.2 3.2 15.5 5.5 16.2 7.5 L7.8 7.5 C8.5 5.5 9.8 3.2 12 1 Z"
            fill="#525252"
            stroke="#0a0a0a"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          {/* Ventana */}
          <circle
            cx="12"
            cy="12"
            r="2.6"
            fill="#262626"
            stroke="#0a0a0a"
            strokeWidth="1"
          />
          <circle cx="11.2" cy="11.2" r="0.8" fill="#d4d4d4" />
        </svg>
      </div>

      {/* Punta exacta del ratón: visible en tema claro y oscuro */}
      <div
        ref={dotRef}
        aria-hidden
        style={{ opacity: 0 }}
        className="pointer-events-none fixed left-0 top-0 z-[10000] h-2.5 w-2.5 rounded-full border-2 border-white mix-blend-difference transition-opacity duration-200"
      />
    </>
  )
}
