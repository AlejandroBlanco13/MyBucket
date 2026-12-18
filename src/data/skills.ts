export type Skill = {
  name: string
  level: 'Core' | 'Fuerte' | 'Práctica'
}

export type SkillGroup = {
  category: string
  skills: Skill[]
}

export const skillGroups: SkillGroup[] = [
  {
    category: 'Frontend',
    skills: [
      { name: 'React', level: 'Core' },
      { name: 'TypeScript', level: 'Core' },
      { name: 'Next.js', level: 'Fuerte' },
      { name: 'Tailwind CSS', level: 'Core' },
      { name: 'Motion', level: 'Fuerte' },
    ],
  },
  {
    category: 'Backend',
    skills: [
      { name: 'Node.js', level: 'Fuerte' },
      { name: 'Python', level: 'Fuerte' },
      { name: 'Java', level: 'Práctica' },
      { name: 'PostgreSQL', level: 'Fuerte' },
      { name: 'REST APIs', level: 'Core' },
    ],
  },
  {
    category: 'Producto',
    skills: [
      { name: 'UX / UI', level: 'Fuerte' },
      { name: 'Ecommerce', level: 'Core' },
      { name: 'Sistemas de gestión', level: 'Core' },
      { name: 'Git / GitHub', level: 'Core' },
      { name: 'Deploy (Vercel)', level: 'Fuerte' },
    ],
  },
  {
    category: 'Posicionamiento',
    skills: [
      { name: 'SEO', level: 'Core' },
      { name: 'GEO · IA generativa', level: 'Fuerte' },
      { name: 'AEO · respuestas IA', level: 'Fuerte' },
      { name: 'SEM / Google Ads', level: 'Fuerte' },
      { name: 'Search Console', level: 'Core' },
    ],
  },
  {
    category: 'Marketing',
    skills: [
      { name: 'Estrategia de contenido', level: 'Fuerte' },
      { name: 'Copywriting', level: 'Fuerte' },
      { name: 'Meta Ads', level: 'Fuerte' },
      { name: 'Email marketing', level: 'Fuerte' },
      { name: 'Redes sociales', level: 'Fuerte' },
    ],
  },
  {
    category: 'Datos & Analítica',
    skills: [
      { name: 'Google Analytics 4', level: 'Core' },
      { name: 'Tag Manager', level: 'Fuerte' },
      { name: 'Looker Studio', level: 'Fuerte' },
      { name: 'Clarity / Hotjar', level: 'Fuerte' },
      { name: 'Power BI', level: 'Práctica' },
    ],
  },
]
