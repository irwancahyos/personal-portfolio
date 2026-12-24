export type Project = {
  id: string
  title: string
  stack: string
  description: string
  technologies: string[]
  githubUrl?: string
  projectUrl: string
  image: string
  /** Transparent PNG of the product itself: shown without a frame and given a real shadow */
  cutout?: boolean
  /** Pixel size of the cut-out image, [width, height] */
  imageSize?: [number, number]
  /** Overrides the default zoom of a cut-out; use a lower value when the artwork already fills its canvas */
  imageZoom?: number
  /** Extra rotation of a cut-out at rest, in degrees (negative leans the top to the left): full on desktop, eased to about a third on phones */
  imageRoll?: number
  /** Soft light disc behind a dark cut-out so it stands out from the card */
  imageGlow?: boolean
  theme: 'indigo' | 'amber' | 'graphite' | 'orchid'
}

export const projects: Project[] = [
  {
    id: 'optiiion',
    title: 'Optiiion',
    stack: 'Next.js',
    description: 'A job search web app with account sign-up and login, backed by Supabase and using MediaPipe.',
    technologies: ['TypeScript', 'Supabase', 'Tailwind CSS', 'shadcn/ui', 'MediaPipe'],
    githubUrl: 'https://github.com/irwancahyos/simple-jobsearch',
    projectUrl: 'https://wp-jobsearch.vercel.app/',
    image: '/projects/option-3d.png',
    cutout: true,
    imageSize: [1152, 864],
    theme: 'indigo',
  },
  {
    id: 'sellerpintar',
    title: 'Sellerpintar',
    stack: 'Next.js',
    description: 'An article platform with JWT login, a rich-text editor built on Quill, and image uploads through Cloudinary.',
    technologies: ['TypeScript', 'Tailwind CSS', 'Radix UI', 'Prisma', 'JWT', 'Cloudinary', 'Quill', 'Zod', 'React Hook Form', 'Vitest'],
    githubUrl: 'https://github.com/irwancahyos/sellerpintar-hometest/tree/main',
    projectUrl: 'https://sellerpintar-hometest.vercel.app/user/article',
    image: '/projects/ipsum-3d.png',
    cutout: true,
    imageSize: [1152, 864],
    theme: 'amber',
  },
  {
    id: 'football-decision-making-assessment',
    title: 'Football Decision Making Assessment',
    stack: 'Next.js',
    description: 'An assessment app for football decision making, running on Cloudflare Workers with D1 storage and a Telegram Bot API integration.',
    technologies: ['TypeScript', 'Tailwind CSS', 'Motion', 'Base UI', 'React Context', 'Cloudflare Workers', 'Cloudflare D1', 'Telegram Bot API'],
    githubUrl: 'https://github.com/irwancahyos/football-assessment',
    projectUrl: 'https://fdma.pages.dev/',
    image: '/projects/fdma-3d.png',
    cutout: true,
    imageSize: [891, 600],
    imageZoom: 1.08,
    theme: 'graphite',
  },
  {
    id: 'surya-pratama-lestari',
    title: 'Surya Pratama Lestari',
    stack: 'Next.js',
    description: 'A company website with a content admin (Tiptap editor, TanStack tables), shipped through Docker and GitHub Actions.',
    technologies: ['TypeScript', 'Tailwind CSS', 'Radix UI', 'Zustand', 'Axios', 'React Hook Form', 'Tiptap', 'TanStack Table', 'Docker', 'GitHub Actions'],
    projectUrl: 'https://suryapratamalestari.com/',
    image: '/projects/suryapratama-3d.png',
    cutout: true,
    imageSize: [719, 959],
    imageZoom: 1.25,
    imageRoll: -11,
    imageGlow: true,
    theme: 'orchid',
  },
]
