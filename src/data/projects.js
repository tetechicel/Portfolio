/*
 * PROJECT CATEGORIES & PROJECTS
 * -----------------------------
 * Categories displayed as folders in the Projects archive and as routes:
 * /projects/game, /projects/web-app, /projects/self-project
 *
 * Add, edit, remove, or reorder objects in `projects`.
 * Folder counts and category directory pages update automatically.
 *
 * Required fields: title, image, description, category, tags, projectUrl
 * Optional fields: githubUrl (empty string when private), year
 *
 * `category` should match one of the `id` values in `projectCategories`:
 * "GAME", "WEB APP", or "SELF PROJECT".
 *
 * `imagePosition` controls how the thumbnail is cropped. Common values:
 * "center", "left top", "right top", "left bottom", or "right bottom".
 */
export const projectCategories = [
  {
    id: 'GAME',
    label: 'GAME',
    route: '/projects/game',
    code: 'DIR / 01',
    subtitle: 'Playable worlds & interactive systems',
  },
  {
    id: 'WEB APP',
    label: 'WEB APP',
    route: '/projects/web-app',
    code: 'DIR / 02',
    subtitle: 'Web interfaces & digital platforms',
  },
  {
    id: 'SELF PROJECT',
    label: 'SELF PROJECT',
    route: '/projects/self-project',
    code: 'DIR / 03',
    subtitle: 'Personal experiments & independent builds',
  },
]

export const projects = [
  {
    title: 'Word Heist',
    image: '/assets/wordheist.png',
    imagePosition: 'right top',
    description: 'A word game that tests your vocabulary skills.',
    category: 'GAME',
    year: '2026',
    tags: ['HTML', 'Tailwind', 'JavaScript', 'Phaser 4', 'Node.js'],
    projectUrl: 'https://word-heist-alpha.vercel.app/',
    githubUrl: '',
  },
  {
    title: 'Treasurebound—The lost secret',
    image: '/assets/treasurebound.png',
    imagePosition: 'left top',
    description: 'An education game wrapped in a treasure hunt.',
    category: 'GAME',
    year: '2026',
    tags: ['HTML', 'Tailwind', 'JavaScript', 'Phaser 4', 'Node.js'],
    projectUrl: 'https://treasurebound-the-lost-secret.ai.studio',
    githubUrl: '',
  },
  {
    title: 'Alltix—Home of all tickets',
    image: '/assets/alltix.png',
    imagePosition: 'left bottom',
    description: 'A ticket management landing page for event organizers.',
    category: 'WEB APP',
    year: '2026',
    tags: ['HTML', 'CSS', 'JavaScript'],
    projectUrl: 'https://alltix-home-of-all-tickets.vercel.app/',
    githubUrl: '',
  },
  {
    title: 'LIBRA',
    image: '/assets/editorial-grid.png',
    imagePosition: 'right bottom',
    description: 'Project details and visual assets are being prepared.',
    category: 'WEB APP',
    year: '2026',
    tags: ['Details pending'],
    projectUrl: '#',
    githubUrl: '',
  },
  {
    title: 'Gallery Nadia',
    image: '/assets/editorial-grid.png',
    imagePosition: 'right bottom',
    description: 'Project details and visual assets are being prepared.',
    category: 'WEB APP',
    year: '2026',
    tags: ['Details pending'],
    projectUrl: '#',
    githubUrl: '',
  },
]
