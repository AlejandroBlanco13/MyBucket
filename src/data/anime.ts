/**
 * Tomo 1 — los datos del manga de /anime.
 *
 * ⚠ BORRADOR: casi todo lo personal de este archivo (edades, cómo llegó cada
 * obra, escenas favoritas, opiniones, cambios de puesto, pendientes) está
 * INVENTADO para ver cómo queda el tomo lleno. Cámbialo por lo real antes de
 * publicar. Lo único confirmado: tus hermanos te lo presentaron por allá de
 * 2015, primero fue el manga y después, juntos, el anime.
 *
 * Si dejas un campo en `null`, en `pnpm dev` se ve como nota gris y en
 * producción esa viñeta se rellena con un dibujo.
 */

export type AnimeId = 'fma' | 'onepiece' | 'aot' | 'berserk' | 'dragonball'

export type AnimeEntry = {
  id: AnimeId
  /** Puesto actual en tu top. */
  rank: number
  title: string
  titleJa: string
  author: string
  image: string
  imageAlt: string
  /** Etiqueta corta, como la escribirías en el margen. */
  label: string
  /** La frase que subrayarías. */
  highlight: string
  /** Tu nota sobre qué te dejó. */
  note: string
  /** Color de la cinta que sujeta la foto. */
  tape: string

  // ——— Por escribir ———
  /** Cuándo lo viste (o leíste) por primera vez. */
  watched: {
    year: number | null
    age: number | null
    /** Cómo llegó a ti: quién te lo pasó, dónde lo viste… */
    how: string | null
  }
  /** La escena que se te quedó. */
  scene: {
    /** "ep. 19", "cap. 83", "tomo 13"… */
    where: string | null
    text: string | null
  }
  /** Una frase de la obra que recuerdes de memoria. */
  quote: {
    text: string | null
    who: string | null
  }
  /** Algo que no te gusta, aunque esté en tu top. */
  dislike: string | null
  /** Por qué está en este puesto y no en el de al lado. */
  whyHere: string | null
  /** Cuántas veces lo has visto o leído completo. */
  rewatches: number | null
  /** Lo que tienes de él: tomos, figuras, una camiseta… */
  owns: string | null
  /** Si alguna vez estuvo en otro puesto: se dibuja tachado. */
  previousRanks: { rank: number; until: string }[]
}

/** Tu top 5, en orden. */
export const animeEntries: AnimeEntry[] = [
  {
    id: 'fma',
    rank: 1,
    title: 'Fullmetal Alchemist',
    titleJa: '鋼の錬金術師',
    author: 'Hiromu Arakawa · Brotherhood',
    image: '/anime/fma.jpg?v=2',
    imageAlt: 'Dos figuras de espaldas ante un círculo de transmutación en una sala oscura.',
    label: 'el favorito',
    highlight: 'Nada vuelve si no entregas su valor.',
    note: 'La equivalencia se quedó como brújula. Lo que pides, lo pagas.',
    tape: '#d9a441',
    watched: { year: 2017, age: 15, how: 'Recomendación de mi hermano mayor.' },
    scene: {
      where: 'Ep. 10',
      text: 'Hughes en la cabina de teléfono. Fue la primera vez que un anime me dejó callado un buen rato.',
    },
    quote: { text: 'Una lección sin dolor no tiene sentido.', who: 'Edward Elric' },
    dislike: 'Que se acabe. Ninguno me ha vuelto a cerrar tan bien.',
    whyHere: 'Empieza y termina sin perder el rumbo: no le sobra nada.',
    rewatches: 3,
    owns: 'Los 27 tomos, en la repisa de arriba.',
    previousRanks: [{ rank: 3, until: '2019' }],
  },
  {
    id: 'onepiece',
    rank: 2,
    title: 'One Piece',
    titleJa: 'ワンピース',
    author: 'Eiichiro Oda',
    image: '/anime/onepiece.jpg',
    imageAlt: 'Figura de espaldas, con sombrero, en la proa de un bote hacia el sol.',
    label: 'el horizonte',
    highlight: 'El mar no tiene techo si vas acompañado.',
    note: 'La tripulación y un mapa que se niega a cerrarse.',
    tape: '#6fa8b8',
    watched: { year: 2016, age: 14, how: 'Empezamos los tres; solo yo seguí.' },
    scene: {
      where: 'Ep. 278',
      text: 'Robin gritando «¡Quiero vivir!» en Enies Lobby. Lo repetí tres veces esa noche.',
    },
    quote: { text: '¿Cuándo muere una persona? Cuando es olvidada.', who: 'Dr. Hiluluk' },
    dislike: 'El relleno y los flashbacks a mitad de pelea.',
    whyHere: 'Le falta terminar. Cuando Oda cierre la historia, puede subir al #1.',
    rewatches: 1,
    owns: 'Un sombrero de paja y los tomos 1–20.',
    previousRanks: [],
  },
  {
    id: 'aot',
    rank: 3,
    title: 'Attack on Titan',
    titleJa: '進撃の巨人',
    author: 'Hajime Isayama',
    image: '/anime/aot.jpg?v=2',
    imageAlt: 'Murallas concéntricas entre la niebla, con figuras pequeñas en la almena.',
    label: 'la adolescencia',
    highlight: 'La libertad cobra al cruzar el muro.',
    note: 'El golpe de esos años. No era cómo salir: era en qué te convertías al mirar afuera.',
    tape: '#b9a88a',
    watched: { year: 2016, age: 14, how: 'Un fin de semana entero con mis hermanos.' },
    scene: {
      where: 'T1 · ep. 1',
      text: 'La caída del muro María. Nadie en la sala dijo nada hasta que terminó el capítulo.',
    },
    quote: {
      text: 'Si ganas, vives. Si pierdes, mueres. Si no luchas, no puedes ganar.',
      who: 'Eren Jaeger',
    },
    dislike: 'Las esperas eternas entre temporadas.',
    whyHere: 'Me pegó más fuerte que ninguno, pero no he vuelto a verlo.',
    rewatches: 2,
    owns: 'Una sudadera del Cuerpo de Exploración.',
    previousRanks: [{ rank: 1, until: '2019' }],
  },
  {
    id: 'berserk',
    rank: 4,
    title: 'Berserk',
    titleJa: 'ベルセルク',
    author: 'Kentaro Miura',
    image: '/anime/berserk.jpg?v=2',
    imageAlt: 'Un espadachín de espaldas bajo un eclipse, con una espada enorme.',
    label: 'el manga',
    highlight: 'Seguir, aunque el eclipse ya pasó.',
    note: 'El manga favorito. Por él volví a leer en serio: la viñeta se volvió camino.',
    tape: '#b5574b',
    watched: { year: 2018, age: 16, how: 'Tomos de segunda en una tienda de cómics.' },
    scene: {
      where: 'Tomo 13',
      text: 'El Eclipse. Cerré el tomo, lo dejé en la mesa y tardé días en abrir el siguiente.',
    },
    quote: { text: 'Conseguiré mi propio reino.', who: 'Griffith' },
    dislike: 'El anime de 2016 en CGI no le hace justicia.',
    whyHere: 'El mejor dibujo que he visto. Está abajo porque leerlo duele.',
    rewatches: 2,
    owns: 'La Edad de Oro completa: tomos 3 al 14.',
    previousRanks: [{ rank: 5, until: '2020' }],
  },
  {
    id: 'dragonball',
    rank: 5,
    title: 'Dragon Ball',
    titleJa: 'ドラゴンボール',
    author: 'Akira Toriyama',
    image: '/anime/dragonball-aura.jpg',
    imageAlt: 'Una figura de espaldas en una cumbre, con un aura naranja sobre un mar de nubes.',
    label: 'el primero',
    highlight: 'Insistir hasta que el cielo ceda.',
    note: 'Fue la puerta. Antes de las teorías estaba el entrenamiento: caer, volver y seguir.',
    tape: '#e8954a',
    watched: { year: 2015, age: 13, how: 'Los tomos que mis hermanos tenían en su cuarto.' },
    scene: {
      where: 'DBZ · ep. 95',
      text: 'Goku se transforma en Super Saiyajin frente a Freezer. Ahí entendí lo que era «el límite».',
    },
    quote: { text: 'Tú eres el número uno, Kakarotto.', who: 'Vegeta' },
    dislike: 'Que Gohan dejara de entrenar después de Cell.',
    whyHere: 'Es el primero, pero los demás me enseñaron a pedirle más a una historia.',
    rewatches: 4,
    owns: 'Las figuras de Goku y Vegeta de mis hermanos (ya son mías).',
    previousRanks: [{ rank: 2, until: '2017' }],
  },
]

export type RouteStep = {
  /** Lo que fue ese momento, en dos palabras. */
  label: string
  /** `glyph`: el kanji que se dibuja cuando no hay imagen. */
  titles: { title: string; glyph: string; id?: AnimeId }[]
  note: string
}

/** En orden de llegada: cómo me fueron encontrando (no es el ranking). */
export const animeRoute: RouteStep[] = [
  {
    label: 'la puerta',
    titles: [{ title: 'Dragon Ball', glyph: '龍', id: 'dragonball' }],
    note: 'Antes de las teorías estaba el entrenamiento: caer, volver y seguir.',
  },
  {
    label: 'lo serio',
    titles: [
      { title: 'Death Note', glyph: '死' },
      { title: 'Bleach', glyph: '魂' },
    ],
    note: 'Aquí dejó de ser solo aventura. La mente pesa más que el puño, y hay un deber detrás de lo visible.',
  },
  {
    label: 'la adolescencia',
    titles: [{ title: 'Attack on Titan', glyph: '壁', id: 'aot' }],
    note: 'El golpe de esos años.',
  },
  {
    label: 'el favorito',
    titles: [{ title: 'Fullmetal Alchemist', glyph: '鋼', id: 'fma' }],
    note: 'La equivalencia se quedó como brújula.',
  },
  {
    label: 'leer',
    titles: [
      { title: 'Berserk', glyph: '闇', id: 'berserk' },
      { title: 'One Piece', glyph: '海', id: 'onepiece' },
    ],
    note: 'El manga que me hizo leer, y el mar que sigue abierto.',
  },
]

/** Capítulo 1: cómo empezó todo. Cada línea es un cartucho de narración. */
export const origin = {
  year: 2015,
  /** Quién te lo presentó. */
  by: 'mis hermanos',
  chapterTitle: 'Mis hermanos',
  /** Lema de la portada. */
  tagline: 'Primero fue el manga. Después, el anime.',
  opening: 'Por allá de 2015, mis hermanos me abrieron la puerta.',
  manga: 'Primero fue el manga.',
  mangaDetail: 'Blanco y negro. Tomo tras tomo.',
  anime: 'Después, juntos, lo llevamos al anime.',
  animeDetail: 'Lo mismo… pero en movimiento.',
  /** El primer manga que leíste, si lo recuerdas. */
  firstManga: 'Dragon Ball, en los tomos de mis hermanos.' as string | null,
}

/** Datos del tomo: portada, colofón y la página de "próximamente". */
export const volume = {
  /** Firma de la portada. */
  author: 'Alejandro',
  /** Última vez que reordenaste el top. */
  updated: 'diciembre de 2026' as string | null,
  /** Lo que tienes pendiente de ver o leer: sale como avance del próximo tomo. */
  pending: ['Vagabond (el manga)', 'Monster', 'Vinland Saga', 'Ponerme al día con One Piece'] as string[],
}
