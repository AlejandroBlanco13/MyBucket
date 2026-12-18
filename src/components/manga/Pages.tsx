import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  animeEntries,
  animeRoute,
  origin,
  volume,
  type AnimeEntry,
  type AnimeId,
  type RouteStep,
} from '../../data/anime'
import {
  Art,
  Balloon,
  Blank,
  Burst,
  Fill,
  FocusLines,
  GlyphArt,
  Narration,
  OpenBook,
  Page,
  Panel,
  Sfx,
  SpeedLines,
  Thought,
  Tomos,
  TransformingArt,
  type Side,
} from './Manga'
import { SHOW_BLANKS, has, inkFade, panelReveal, stampReveal, worthShowing } from './reading'

/** Dónde empieza cada parte del tomo (las páginas se leen en este orden). */
export const PAGE = {
  cover: 1,
  contents: 2,
  chapterOne: 3,
  route: 5,
  top: 7,
  afterword: 12,
} as const

export const TOTAL_PAGES = 12

export type PageProps = {
  number: number
  side: Side
  onGo: (page: number) => void
}

/** Rejilla del área de viñetas: 12 columnas × 16 filas. */
const GRID = 'grid grid-cols-12 grid-rows-[repeat(16,minmax(0,1fr))] gap-[calc(1.8*var(--u))]'

const byId = (id: AnimeId) => animeEntries.find((entry) => entry.id === id) as AnimeEntry

/** El kanji y la onomatopeya de cada obra. */
const marks: Record<AnimeId, { glyph: string; sfx: string }> = {
  fma: { glyph: '鋼', sfx: 'パンッ' },
  onepiece: { glyph: '海', sfx: 'ザザーン' },
  aot: { glyph: '壁', sfx: 'ドォン' },
  berserk: { glyph: '闇', sfx: 'ゴゴゴゴ' },
  dragonball: { glyph: '龍', sfx: 'ドドド' },
}

const body = 'font-letter text-[max(9px,calc(2.4*var(--u)))] leading-snug'
const small = 'font-letter text-[max(8px,calc(2.1*var(--u)))] leading-snug'

/* ——— 1 · Portada ——— */

const COVER_SLICES = [
  '0 0, 100 0, 100 31, 0 41',
  '0 44, 100 34, 100 63, 0 73',
  '0 76, 100 66, 100 100, 0 100',
]

export function CoverPage({ number, side }: PageProps) {
  const art = [byId('fma'), byId('berserk'), byId('onepiece')]
  const percent = (points: string) =>
    points
      .split(', ')
      .map((pair) => pair.split(' ').map((value) => `${value}%`).join(' '))
      .join(', ')

  return (
    <Page number={number} side={side} bleed>
      <div className="absolute inset-x-[calc(5*var(--u))] top-[calc(4.5*var(--u))] flex items-center justify-between">
        <p className="font-letter text-[max(8px,calc(2.2*var(--u)))] font-bold uppercase tracking-[0.3em]">
          Ediciones Alejandría
        </p>
        <div className="flex items-center gap-[calc(1.4*var(--u))]">
          <span className="font-letter text-[max(8px,calc(2.2*var(--u)))] font-bold uppercase tracking-[0.2em]">Tomo</span>
          <span className="flex h-[calc(9*var(--u))] w-[calc(9*var(--u))] items-center justify-center rounded-full bg-[#111] font-sfx text-[calc(6.5*var(--u))] text-white">
            1
          </span>
        </div>
      </div>

      <motion.div variants={panelReveal} className="absolute inset-x-[calc(5*var(--u))] top-[10.6%] h-[62.2%]">
        {art.map((entry, index) => (
          <div
            key={entry.id}
            className="absolute inset-0"
            style={{ clipPath: `polygon(${percent(COVER_SLICES[index])})` }}
          >
            <Art src={entry.image} alt={entry.imageAlt} colorable />
          </div>
        ))}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          aria-hidden
        >
          {COVER_SLICES.map((points) => (
            <polygon
              key={points}
              points={points.replace(/, /g, ' ')}
              fill="none"
              stroke="#111"
              vectorEffect="non-scaling-stroke"
              style={{ strokeWidth: 'max(2px, calc(0.55*var(--u)))' }}
            />
          ))}
        </svg>
      </motion.div>

      <motion.p
        variants={inkFade}
        lang="ja"
        className="sfx-ink absolute right-[calc(7*var(--u))] top-[12.7%] z-10 font-gothic text-[calc(7.2*var(--u))] leading-[1.1] [writing-mode:vertical-rl]"
      >
        漫画からアニメへ
      </motion.p>

      <div className="absolute bottom-[calc(15*var(--u))] left-[calc(4*var(--u))] z-10 -rotate-[5deg]">
        <motion.p variants={stampReveal} className="sfx font-sfx text-[calc(9*var(--u))]">
          Desde
        </motion.p>
        <motion.p
          variants={stampReveal}
          className="sfx -mt-[calc(1*var(--u))] font-sfx text-[calc(29*var(--u))] leading-[0.8]"
          style={{ color: '#d62b2b' }}
        >
          {origin.year}
        </motion.p>
      </div>

      <Narration className="absolute bottom-[calc(5*var(--u))] left-[calc(5*var(--u))] max-w-[calc(54*var(--u))]">{origin.tagline}</Narration>
      <p className="absolute bottom-[calc(5.6*var(--u))] right-[calc(5*var(--u))] font-gothic text-[calc(3.2*var(--u))]">por {volume.author}</p>
    </Page>
  )
}

/* ——— 2 · Índice + ¡Alto! ——— */

export function ContentsPage({ number, side, onGo }: PageProps) {
  const chapters = [
    { jp: '第1話', title: `${origin.year} · ${origin.chapterTitle}`, page: PAGE.chapterOne },
    { jp: '第2話', title: 'En orden de llegada', page: PAGE.route },
    { jp: '第3話', title: 'Mi top 5', page: PAGE.top, top: true },
    { jp: 'あとがき', title: 'Notas del autor', page: PAGE.afterword },
  ]

  return (
    <Page number={number} side={side} hashira="目次 · Índice" live="flex flex-col">
      <motion.div
        variants={inkFade}
        className="flex items-end justify-end gap-[calc(2*var(--u))] border-b-[max(2px,calc(0.55*var(--u)))] border-[#111] pb-[calc(1.6*var(--u))]"
      >
        <span className="font-sfx text-[calc(6.5*var(--u))] leading-none">Índice</span>
        <span lang="ja" className="font-gothic text-[calc(12*var(--u))] leading-none">
          目次
        </span>
      </motion.div>

      <motion.ol variants={inkFade} className="mt-[calc(2*var(--u))] flex flex-col">
        {chapters.map((chapter) => (
          <li key={chapter.jp}>
            <button
              type="button"
              onClick={() => onGo(chapter.page)}
              className="group flex w-full items-baseline gap-[calc(1.6*var(--u))] py-[calc(1.2*var(--u))] text-left"
            >
              <span lang="ja" className="w-[calc(14*var(--u))] shrink-0 font-gothic text-[calc(3.2*var(--u))]">
                {chapter.jp}
              </span>
              <span className="font-letter text-[max(9px,calc(3*var(--u)))] font-bold uppercase group-hover:underline">
                {chapter.title}
              </span>
              <span className="mx-[calc(1*var(--u))] flex-1 border-b-[max(1px,calc(0.3*var(--u)))] border-dotted border-[#111]" />
              <span className="font-sfx text-[calc(4*var(--u))]">{chapter.page}</span>
            </button>
            {chapter.top && (
              <ol className="pb-[calc(0.6*var(--u))] pl-[calc(15.6*var(--u))]">
                {animeEntries.map((entry, index) => (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onClick={() => onGo(PAGE.top + index)}
                      className="group flex w-full items-baseline gap-[calc(1.4*var(--u))] py-[calc(0.35*var(--u))] text-left"
                    >
                      <span className="w-[calc(4*var(--u))] font-sfx text-[calc(3*var(--u))]">#{entry.rank}</span>
                      <span className={`${small} group-hover:underline`}>{entry.title}</span>
                      <span className="mx-[calc(1*var(--u))] flex-1 border-b-[max(1px,calc(0.25*var(--u)))] border-dotted border-[#999]" />
                      <span className="font-sfx text-[calc(3*var(--u))]">{PAGE.top + index}</span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </li>
        ))}
      </motion.ol>

      <div className="relative mt-auto pt-[calc(8*var(--u))]">
        <Burst className="right-[calc(-2*var(--u))] top-0 h-[calc(16*var(--u))] w-[calc(30*var(--u))]" seed={5} spikes={16}>
          <span className="font-sfx text-[calc(6.5*var(--u))] leading-none">¡Alto!</span>
        </Burst>
        <Panel className="flex gap-[calc(3*var(--u))] p-[calc(3*var(--u))]">
          <ReadingOrder />
          <div className="flex-1 space-y-[calc(1.4*var(--u))]">
            <p className="pr-[calc(14*var(--u))] font-letter text-[max(9px,calc(2.7*var(--u)))] font-bold uppercase leading-tight">
              Este tomo se lee como un manga: de derecha a izquierda.
            </p>
            <p className={body}>
              Empieza por la viñeta de arriba a la derecha. Pasa página con la rueda, deslizando el dedo,
              con ↓ / ← o con las flechas de los lados.
            </p>
            <p className={body}>
              Pasa el ratón (o toca) por una viñeta con imagen: vuelve el color, como cuando pasamos del
              manga al anime.
            </p>
          </div>
        </Panel>
      </div>
    </Page>
  )
}

/** El esquemita clásico del orden de lectura: 1 arriba a la derecha. */
function ReadingOrder() {
  const cells = [
    { x: 52, y: 4, w: 44, h: 40, n: 1 },
    { x: 4, y: 4, w: 44, h: 40, n: 2 },
    { x: 52, y: 48, w: 44, h: 48, n: 3 },
    { x: 4, y: 48, w: 44, h: 48, n: 4 },
  ]
  return (
    <svg viewBox="0 0 100 100" className="h-[calc(22*var(--u))] w-[calc(22*var(--u))] shrink-0" aria-hidden>
      {cells.map((cell) => (
        <g key={cell.n}>
          <rect x={cell.x} y={cell.y} width={cell.w} height={cell.h} fill="#fff" stroke="#111" strokeWidth="3" />
          <text
            x={cell.x + cell.w / 2}
            y={cell.y + cell.h / 2 + 8}
            textAnchor="middle"
            fontFamily="Bangers, Impact, sans-serif"
            fontSize="24"
            fill="#111"
          >
            {cell.n}
          </text>
        </g>
      ))}
      <path d="M70 26 H34 M40 20 L34 26 L40 32" fill="none" stroke="#d62b2b" strokeWidth="3" />
    </svg>
  )
}

/* ——— 3 · Portadilla del capítulo 1 ——— */

export function ChapterOneTitlePage({ number, side }: PageProps) {
  return (
    <Page number={number} side={side} hashira={`第1話 · ${origin.year}`} live={GRID}>
      <Panel className="col-[1/13] row-[1/17]">
        <FocusLines />
        <Tomos className="absolute left-1/2 top-[45%] w-[calc(50*var(--u))] -translate-x-1/2 -translate-y-1/2" />
        <motion.p
          variants={inkFade}
          lang="ja"
          className="absolute right-[calc(3*var(--u))] top-[calc(3*var(--u))] z-10 border-[max(1.5px,calc(0.4*var(--u)))] border-[#111] bg-white px-[calc(1*var(--u))] py-[calc(2*var(--u))] font-gothic text-[calc(7*var(--u))] leading-none [writing-mode:vertical-rl]"
        >
          第1話
        </motion.p>
        <Narration className="absolute left-[calc(3*var(--u))] top-[calc(3*var(--u))] max-w-[calc(46*var(--u))]">{origin.opening}</Narration>
        <Sfx jp className="right-[calc(14*var(--u))] top-[calc(34*var(--u))] text-[calc(8*var(--u))]" rotate={-12}>
          パラッ
        </Sfx>
        <div className="absolute inset-x-0 bottom-[calc(4*var(--u))] flex flex-col items-center">
          <motion.p variants={stampReveal} className="sfx font-sfx text-[calc(27*var(--u))] leading-[0.8]">
            {origin.year}
          </motion.p>
          <motion.p
            variants={inkFade}
            className="mt-[calc(1.4*var(--u))] bg-[#111] px-[calc(3*var(--u))] py-[calc(1*var(--u))] font-gothic text-[calc(5.5*var(--u))] uppercase text-white"
          >
            {origin.chapterTitle}
          </motion.p>
        </div>
      </Panel>
    </Page>
  )
}

/* ——— 4 · Capítulo 1: del manga al anime ——— */

export function ChapterOnePage({ number, side }: PageProps) {
  const first = byId('dragonball')
  return (
    <Page number={number} side={side} hashira={`第1話 · ${origin.chapterTitle}`} live={GRID}>
      <Panel className="col-[7/13] row-[1/8]">
        <div className="tone-light absolute inset-0 opacity-60" />
        <OpenBook className="absolute left-1/2 top-[58%] w-[calc(34*var(--u))] -translate-x-1/2 -translate-y-1/2" />
        <Narration className="absolute right-[calc(2*var(--u))] top-[calc(2*var(--u))] max-w-[calc(32*var(--u))]">{origin.manga}</Narration>
        <Sfx jp className="bottom-[calc(2*var(--u))] left-[calc(2*var(--u))] text-[calc(5.5*var(--u))]" rotate={-8}>
          パラパラ
        </Sfx>
      </Panel>

      <Panel className="col-[1/7] row-[1/8]">
        <SpeedLines />
        <Narration className="absolute right-[calc(2*var(--u))] top-[calc(2*var(--u))] max-w-[calc(34*var(--u))]">{origin.mangaDetail}</Narration>
        {worthShowing(origin.firstManga) && (
          <Narration className="absolute bottom-[calc(2*var(--u))] left-[calc(2*var(--u))] max-w-[calc(36*var(--u))]">
            El primero: <Fill value={origin.firstManga} what="¿cuál fue?" />
          </Narration>
        )}
      </Panel>

      <Panel className="col-[1/13] row-[8/17]">
        <TransformingArt src={first.image} alt={first.imageAlt} />
        <Narration className="absolute right-[calc(2*var(--u))] top-[calc(2*var(--u))] max-w-[calc(44*var(--u))]">{origin.anime}</Narration>
        <Narration className="absolute bottom-[calc(2*var(--u))] left-[calc(2*var(--u))] max-w-[calc(40*var(--u))]">{origin.animeDetail}</Narration>
      </Panel>

      <Sfx jp className="left-[calc(-1.5*var(--u))] top-[50%] text-[calc(13*var(--u))]" rotate={-10}>
        ドンッ
      </Sfx>
    </Page>
  )
}

/* ——— 5–6 · En orden de llegada ——— */

function StepArt({ title }: { title: RouteStep['titles'][number] }) {
  if (title.id) {
    const entry = byId(title.id)
    return <Art src={entry.image} alt={entry.imageAlt} colorable />
  }
  return <GlyphArt glyph={title.glyph} inverse size="calc(13*var(--u))" />
}

/** Dos dibujos en una viñeta, separados por un corte en diagonal. */
function SplitArt({ titles }: { titles: RouteStep['titles'] }) {
  const [a, b] = titles
  return (
    <>
      <div
        className="absolute inset-y-0 left-0 w-[57%]"
        style={{ clipPath: 'polygon(0 0, 100% 0, 75.4% 100%, 0 100%)' }}
      >
        <StepArt title={a} />
      </div>
      <div
        className="absolute inset-y-0 right-0 w-[51%]"
        style={{ clipPath: 'polygon(27.5% 0, 100% 0, 100% 100%, 0 100%)' }}
      >
        {b.id ? <StepArt title={b} /> : <GlyphArt glyph={b.glyph} size="calc(13*var(--u))" />}
      </div>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden
      >
        <path
          d="M57 0 L43 100 M63 0 L49 100"
          fill="none"
          stroke="#111"
          vectorEffect="non-scaling-stroke"
          style={{ strokeWidth: 'max(2px, calc(0.55*var(--u)))' }}
        />
        <path d="M57 0 L63 0 L49 100 L43 100 Z" fill="#fff" />
      </svg>
    </>
  )
}

function StepPanel({
  step,
  index,
  className,
  flip = false,
  onGo,
}: {
  step: RouteStep
  index: number
  className: string
  flip?: boolean
  onGo: (page: number) => void
}) {
  const linked = step.titles.filter((title) => title.id)
  return (
    <Panel className={className}>
      <div
        className={`absolute inset-y-0 w-[54%] ${
          flip ? 'right-0 border-l-[max(2px,calc(0.55*var(--u)))]' : 'left-0 border-r-[max(2px,calc(0.55*var(--u)))]'
        } border-[#111]`}
      >
        {step.titles.length > 1 ? <SplitArt titles={step.titles} /> : <StepArt title={step.titles[0]} />}
      </div>
      <div
        className={`absolute inset-y-0 flex w-[46%] flex-col justify-center gap-[calc(0.9*var(--u))] p-[calc(2.4*var(--u))] ${
          flip ? 'left-0' : 'right-0'
        }`}
      >
        <div className="flex items-start justify-between gap-[calc(1*var(--u))]">
          <motion.span variants={inkFade} className="narration self-start">
            {step.label}
          </motion.span>
          <span className="sfx font-sfx text-[calc(10*var(--u))]">{index + 1}</span>
        </div>
        <h3 className="font-gothic text-[calc(3.6*var(--u))] leading-[1.08]">
          {step.titles.map((title) => title.title).join(' · ')}
        </h3>
        <p className={body}>{step.note}</p>
        {linked.length > 0 && (
          <p className="flex flex-wrap gap-x-[calc(2*var(--u))]">
            {linked.map((title) => {
              const index = animeEntries.findIndex((entry) => entry.id === title.id)
              return (
                <button
                  key={title.title}
                  type="button"
                  onClick={() => onGo(PAGE.top + index)}
                  className={`${small} font-bold uppercase underline decoration-[max(1px,calc(0.3*var(--u)))] underline-offset-2 hover:text-[#d62b2b]`}
                >
                  → #{animeEntries[index].rank} · pág. {PAGE.top + index}
                </button>
              )
            })}
          </p>
        )}
      </div>
    </Panel>
  )
}

export function RoutePageA({ number, side, onGo }: PageProps) {
  return (
    <Page number={number} side={side} hashira="第2話 · En orden de llegada" live={GRID}>
      <motion.div
        variants={inkFade}
        className="col-[1/13] row-[1/3] flex items-center justify-end gap-[calc(2.4*var(--u))] bg-[#111] px-[calc(3*var(--u))] text-white"
      >
        <span className="font-letter text-[max(9px,calc(3*var(--u)))] font-bold uppercase">En orden de llegada</span>
        <span lang="ja" className="font-gothic text-[calc(5.5*var(--u))] leading-none">
          第2話
        </span>
      </motion.div>
      <StepPanel step={animeRoute[0]} index={0} className="col-[1/13] row-[3/8]" onGo={onGo} />
      <StepPanel step={animeRoute[1]} index={1} className="col-[1/13] row-[8/12]" flip onGo={onGo} />
      <StepPanel step={animeRoute[2]} index={2} className="col-[1/13] row-[12/17]" onGo={onGo} />
    </Page>
  )
}

export function RoutePageB({ number, side, onGo }: PageProps) {
  return (
    <Page number={number} side={side} hashira="第2話 · En orden de llegada" live={GRID}>
      <StepPanel step={animeRoute[3]} index={3} className="col-[1/13] row-[1/7]" flip onGo={onGo} />
      <StepPanel step={animeRoute[4]} index={4} className="col-[1/13] row-[7/14]" onGo={onGo} />
      <Panel className="col-[1/13] row-[14/17]">
        <div className="tone absolute inset-0 opacity-25" />
        <Narration className="absolute right-[calc(3*var(--u))] top-1/2 max-w-[calc(52*var(--u))] -translate-y-1/2">
          Y de todos ellos salió mi top 5.
        </Narration>
        <Sfx jp ink className="left-[calc(4*var(--u))] top-1/2 -translate-y-1/2 text-[calc(7*var(--u))]">
          つづく
        </Sfx>
      </Panel>
    </Page>
  )
}

/* ——— 7–11 · Mi top 5: una página por obra ——— */

function Splash({
  entry,
  className,
  titleSide,
}: {
  entry: AnimeEntry
  className: string
  /** El título vertical va al lado contrario del estallido con el puesto. */
  titleSide: 'left' | 'right'
}) {
  return (
    <Panel className={className}>
      <Art src={entry.image} alt={entry.imageAlt} colorable />
      <motion.p
        variants={inkFade}
        lang="ja"
        className={`absolute top-[calc(2*var(--u))] z-10 ${titleSide === 'left' ? 'left-[calc(2*var(--u))]' : 'right-[calc(2*var(--u))]'} border-[max(1.5px,calc(0.4*var(--u)))] border-[#111] bg-white px-[calc(0.8*var(--u))] py-[calc(1.6*var(--u))] font-gothic text-[calc(3.6*var(--u))] leading-none [writing-mode:vertical-rl]`}
      >
        {entry.titleJa}
      </motion.p>
    </Panel>
  )
}

function TitlePanel({ entry, className }: { entry: AnimeEntry; className: string }) {
  return (
    <Panel className={`flex flex-col justify-center gap-[calc(0.7*var(--u))] p-[calc(2.2*var(--u))] ${className}`}>
      <motion.span variants={inkFade} className="narration self-end">
        {entry.label}
      </motion.span>
      <h2 className="font-gothic text-[calc(4.2*var(--u))] uppercase leading-[1.02]">{entry.title}</h2>
      <p className={`${small} text-[#555]`}>{entry.author}</p>
      {worthShowing(entry.whyHere) && (
        <p className={`${small} border-t-[max(1px,calc(0.25*var(--u)))] border-dashed border-[#111] pt-[calc(0.8*var(--u))]`}>
          <b className="uppercase">¿Por qué #{entry.rank}?</b>{' '}
          <Fill value={entry.whyHere} what="y no un puesto más arriba o abajo" />
        </p>
      )}
    </Panel>
  )
}

function HighlightPanel({ entry, className }: { entry: AnimeEntry; className: string }) {
  return (
    <Panel className={`flex flex-col items-center justify-center p-[calc(2.4*var(--u))] ${className}`}>
      <div className="tone-light tone-fade-down absolute inset-0 opacity-50" />
      <Thought className="relative ml-auto max-w-[84%]">{entry.highlight}</Thought>
      <p className={`${small} relative mt-[calc(2.4*var(--u))] text-center`}>{entry.note}</p>
    </Panel>
  )
}

function ProfilePanel({ entry, className }: { entry: AnimeEntry; className: string }) {
  const { watched, rewatches, owns } = entry
  if (!worthShowing(watched.year, watched.age, watched.how, rewatches, owns)) {
    return (
      <Panel className={className}>
        <GlyphArt glyph={marks[entry.id].glyph} size="calc(16*var(--u))" />
      </Panel>
    )
  }
  const seen = [has(watched.year) ? watched.year : null, has(watched.age) ? `con ${watched.age} años` : null]
    .filter(Boolean)
    .join(' · ')
  const rows: { label: string; value: ReactNode; what: string }[] = [
    { label: 'Visto', value: seen || null, what: 'año y edad' },
    { label: 'Llegó', value: watched.how, what: 'quién te lo pasó' },
    { label: 'Vueltas', value: rewatches, what: 'cuántas' },
    { label: 'Tengo', value: owns, what: 'tomos, figuras…' },
  ]
  return (
    <Panel className={`flex flex-col ${className}`}>
      <p className="bg-[#111] px-[calc(2*var(--u))] py-[calc(0.6*var(--u))] font-sfx text-[calc(3.2*var(--u))] tracking-wider text-white">Perfil</p>
      <dl className="flex flex-1 flex-col justify-evenly px-[calc(2*var(--u))] py-[calc(1*var(--u))]">
        {rows.map((row) =>
          SHOW_BLANKS || has(row.value) ? (
            <div key={row.label} className="flex items-baseline gap-[calc(1.4*var(--u))]">
              <dt className={`${small} w-[calc(11*var(--u))] shrink-0 font-bold uppercase`}>{row.label}</dt>
              <dd className={small}>
                <Fill value={row.value} what={row.what} />
              </dd>
            </div>
          ) : null,
        )}
      </dl>
    </Panel>
  )
}

function ScenePanel({ entry, className }: { entry: AnimeEntry; className: string }) {
  const { scene } = entry
  if (!worthShowing(scene.where, scene.text)) {
    // Sin escena escrita: un primer plano de la misma imagen, como corte de viñeta.
    return (
      <Panel className={className}>
        <Art src={entry.image} alt="" zoom={2.2} position="60% 40%" colorable />
        <Sfx jp className="bottom-[calc(1.5*var(--u))] left-[calc(1.5*var(--u))] text-[calc(5*var(--u))]" rotate={-8}>
          {marks[entry.id].sfx}
        </Sfx>
      </Panel>
    )
  }
  return (
    <Panel className={`flex flex-col ${className}`}>
      <FocusLines className="opacity-25" />
      <p className="relative bg-[#111] px-[calc(2*var(--u))] py-[calc(0.6*var(--u))] font-sfx text-[calc(3.2*var(--u))] tracking-wider text-white">
        La escena · <Fill value={scene.where} what="ep. / cap." />
      </p>
      <p className={`${body} relative flex-1 bg-white/80 p-[calc(2*var(--u))]`}>
        <Fill value={scene.text} what="qué pasa y por qué te pegó" />
      </p>
    </Panel>
  )
}

function QuotePanel({ entry, className }: { entry: AnimeEntry; className: string }) {
  const { quote, dislike } = entry
  if (!worthShowing(quote.text, dislike)) {
    return (
      <Panel className={className}>
        <SpeedLines />
        <span lang="ja" aria-hidden className="absolute inset-0 flex items-center justify-center">
          <span className="sfx font-gothic text-[calc(13*var(--u))]">{marks[entry.id].glyph}</span>
        </span>
      </Panel>
    )
  }
  return (
    <Panel className={`flex flex-col justify-between gap-[calc(3*var(--u))] p-[calc(2*var(--u))] ${className}`}>
      <SpeedLines className="opacity-15" />
      {worthShowing(quote.text) && (
        <Balloon className="relative" tail="right">
          <Fill value={quote.text} what="una frase que te sepas de memoria" />
          {has(quote.who) && <span className="mt-[calc(0.6*var(--u))] block text-[0.85em] font-normal">— {quote.who}</span>}
        </Balloon>
      )}
      {worthShowing(dislike) && (
        <p className={`${small} relative mt-auto border-[max(1px,calc(0.3*var(--u)))] border-[#111] bg-white p-[calc(1.2*var(--u))]`}>
          <b className="uppercase text-[#d62b2b]">Pero… </b>
          <Fill value={dislike} what="algo que no te guste" />
        </p>
      )}
    </Panel>
  )
}

export function EntryPage({ number, side, entry, index }: PageProps & { entry: AnimeEntry; index: number }) {
  const hashira = `第3話 · Mi top 5 · #${entry.rank}`
  const sfx = marks[entry.id].sfx

  if (index % 2 === 0) {
    return (
      <Page number={number} side={side} hashira={hashira} live={GRID}>
        <Splash entry={entry} className="col-[1/13] row-[1/6]" titleSide="left" />
        <Burst className="right-[calc(-2.5*var(--u))] top-[calc(-3*var(--u))] h-[calc(17*var(--u))] w-[calc(22*var(--u))]" seed={entry.rank + 2}>
          <span className="font-sfx text-[calc(8.5*var(--u))] leading-none">#{entry.rank}</span>
        </Burst>
        <Sfx jp className="right-[calc(3*var(--u))] top-[21%] text-[calc(10*var(--u))]" rotate={-8}>
          {sfx}
        </Sfx>
        <TitlePanel entry={entry} className="col-[7/13] row-[6/10]" />
        <HighlightPanel entry={entry} className="col-[1/7] row-[6/10]" />
        <ScenePanel entry={entry} className="col-[6/13] row-[10/13]" />
        <QuotePanel entry={entry} className="col-[1/6] row-[10/17]" />
        <ProfilePanel entry={entry} className="col-[6/13] row-[13/17]" />
      </Page>
    )
  }

  return (
    <Page number={number} side={side} hashira={hashira} live={GRID}>
      <TitlePanel entry={entry} className="col-[7/13] row-[1/5]" />
      <Splash entry={entry} className="col-[1/7] row-[1/11]" titleSide="right" />
      <Burst className="left-[calc(-2.5*var(--u))] top-[calc(-3*var(--u))] h-[calc(17*var(--u))] w-[calc(22*var(--u))]" seed={entry.rank + 2}>
        <span className="font-sfx text-[calc(8.5*var(--u))] leading-none">#{entry.rank}</span>
      </Burst>
      <Sfx jp className="left-[calc(3*var(--u))] top-[56%] text-[calc(9*var(--u))]" rotate={-6}>
        {sfx}
      </Sfx>
      <HighlightPanel entry={entry} className="col-[7/13] row-[5/9]" />
      <ProfilePanel entry={entry} className="col-[7/13] row-[9/13]" />
      <ScenePanel entry={entry} className="col-[7/13] row-[13/17]" />
      <QuotePanel entry={entry} className="col-[1/7] row-[11/17]" />
    </Page>
  )
}

/* ——— 12 · あとがき ——— */

export function AfterwordPage({ number, side, onGo }: PageProps) {
  const showPending = volume.pending.length > 0 || SHOW_BLANKS

  return (
    <Page number={number} side={side} hashira="あとがき · Notas del autor" live="flex flex-col gap-[calc(2.4*var(--u))]">
      <motion.div
        variants={inkFade}
        className="flex items-end justify-end gap-[calc(2*var(--u))] border-b-[max(2px,calc(0.55*var(--u)))] border-[#111] pb-[calc(1.6*var(--u))]"
      >
        <span className="font-letter text-[max(9px,calc(2.8*var(--u)))] font-bold uppercase">Notas del autor</span>
        <span lang="ja" className="font-gothic text-[calc(10*var(--u))] leading-none">
          あとがき
        </span>
      </motion.div>

      <Panel className="flex-[5]">
        <div className="tone-light absolute inset-0 opacity-40" />
        <Balloon className="absolute right-[calc(4*var(--u))] top-[calc(4*var(--u))] w-[calc(52*var(--u))]" tail="left">
          Gracias por leer hasta aquí.
        </Balloon>
        <Narration className="absolute left-[calc(3*var(--u))] top-[calc(22*var(--u))] max-w-[calc(46*var(--u))]">
          Todo empezó en {origin.year}, con {origin.by}.
        </Narration>
        <Sfx jp className="bottom-[calc(2*var(--u))] right-[calc(3*var(--u))] text-[calc(11*var(--u))]" rotate={-6}>
          つづく
        </Sfx>
      </Panel>

      {showPending && (
        <Panel className="flex flex-[4] flex-col">
          <p className="flex items-baseline justify-end gap-[calc(1.6*var(--u))] bg-[#111] px-[calc(2.4*var(--u))] py-[calc(0.8*var(--u))] text-white">
            <span className="font-letter text-[max(9px,calc(2.6*var(--u)))] font-bold uppercase">En el próximo tomo</span>
            <span lang="ja" className="font-gothic text-[calc(3.6*var(--u))]">
              次巻予告
            </span>
          </p>
          <ul className="flex flex-1 flex-col justify-center gap-[calc(1*var(--u))] px-[calc(3*var(--u))] py-[calc(1.6*var(--u))]">
            {volume.pending.length > 0 ? (
              volume.pending.map((item) => (
                <li key={item} className={`${body} font-bold uppercase`}>
                  ▶ {item}
                </li>
              ))
            ) : (
              <li className={body}>
                <Blank what="lo que tienes pendiente de ver o leer" />
              </li>
            )}
          </ul>
        </Panel>
      )}

      <motion.div variants={inkFade} className="flex items-end justify-between gap-[calc(3*var(--u))]">
        <dl className={`${small} border-[max(1px,calc(0.3*var(--u)))] border-[#111] p-[calc(1.6*var(--u))]`}>
          <dt className="font-bold uppercase">Ediciones Alejandría · Tomo 1</dt>
          <dd>Primera lectura: {origin.year}</dd>
          {worthShowing(volume.updated) && (
            <dd>
              Revisión del top: <Fill value={volume.updated} what="fecha" />
            </dd>
          )}
        </dl>
        <div className="flex flex-col items-end gap-[calc(1.2*var(--u))]">
          <button
            type="button"
            onClick={() => onGo(PAGE.cover)}
            className="font-letter text-[max(9px,calc(2.8*var(--u)))] font-bold uppercase underline decoration-[max(1px,calc(0.3*var(--u)))] underline-offset-4 hover:text-[#d62b2b]"
          >
            ↺ Volver a la portada
          </button>
          <Link
            to="/"
            className="bg-[#111] px-[calc(2.4*var(--u))] py-[calc(1*var(--u))] font-letter text-[max(9px,calc(2.8*var(--u)))] font-bold uppercase text-white hover:bg-[#d62b2b]"
          >
            Salir a Alejandría →
          </Link>
        </div>
      </motion.div>
    </Page>
  )
}
