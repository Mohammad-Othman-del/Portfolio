/**
 * Everything the Projects section shows. Add a project by adding an object here.
 * `skills` drives the skill filter and the counts in the Skills section, so use the
 * exact names from src/data/skills.ts.
 */
export type ProjectCategory = 'games' | 'web' | 'ml'
export type DemoKind = 'state-machine' | 'matching' | 'decision-tree' | 'vault-media'

export interface Project {
  id: string
  title: string
  kicker: string
  category: ProjectCategory
  facts: { label: string; value: string; badge?: boolean }[]
  summary: string
  /** Shown as small tags under the summary. */
  tags: string[]
  /** Used for filtering. Must match names in skills.ts. */
  skills: string[]
  builtHeading: string
  built: string[]
  note?: string
  links: { label: string; href: string }[]
  demo: DemoKind
}

export const CATEGORY_LABELS: Record<ProjectCategory | 'all', string> = {
  all: 'All',
  games: 'Games',
  web: 'Web',
  ml: 'Machine learning',
}

export const projects: Project[] = [
  {
    id: 'metroidvania',
    title: 'Metroidvania Game',
    kicker: 'Final-year capstone project',
    category: 'games',
    facts: [
      { label: 'When', value: '2026 to present' },
      { label: 'Team', value: '2 developers and a faculty advisor' },
      { label: 'Status', value: 'In progress', badge: true },
    ],
    summary:
      'A 2.5D online co-op Metroidvania in Unity 6. Two robots with opposite strengths, one agile and one heavy, explore an industrial mega-factory together, solve co-op puzzles and fight bosses. Solo players get an AI companion.',
    tags: ['C#', 'Unity 6', 'URP', 'Netcode for GameObjects', 'Unity Relay & Lobby', 'Cinemachine', 'Input System', 'Git LFS'],
    skills: ['C#', 'Unity', 'URP', 'Netcode for GameObjects', 'Unity Relay & Lobby', 'Cinemachine', 'Git', 'Git LFS'],
    builtHeading: 'What I built',
    built: [
      'A kinematic collide-and-slide character controller that handles slopes, wall detection, ground snapping and one-way platforms.',
      'A state machine for player behaviour: idle, run, jump, fall and dodge.',
      'Online co-op through Unity Relay and Lobby. The host shares a join code, nobody has to open ports, and the game recovers cleanly when a partner disconnects or crashes.',
      'An input-provider interface, so a local player, the AI companion or a remote player can drive the same character without changing its code.',
      'A smooth side-scrolling camera, character switching for testing, and an in-game debug panel that tunes movement values while the game runs.',
    ],
    links: [{ label: 'View code on GitHub', href: 'https://github.com/Mohammad-Othman-del/Metroidvania_Game' }],
    demo: 'state-machine',
  },
  {
    id: 'volunteer',
    title: 'Volunteer Management System',
    kicker: 'For Neveh Horim, an elderly home in Jerusalem',
    category: 'web',
    facts: [
      { label: 'When', value: 'Apr to Sep 2025' },
      { label: 'Team', value: '4 developers' },
      { label: 'Course', value: 'Software Engineering in the Service of the Community' },
    ],
    summary:
      "A web app that runs an elderly home's volunteer program. Managers schedule sessions, approve volunteer requests, track attendance and match volunteers with residents. Volunteers browse open sessions, sign up and log their attendance.",
    tags: ['React', 'TypeScript', 'Redux Toolkit', 'React Query', 'Firebase', 'Tailwind CSS', 'Vite', 'i18next'],
    skills: ['TypeScript', 'JavaScript', 'React', 'Redux Toolkit', 'React Query', 'Firebase', 'Tailwind CSS', 'Vite', 'i18next', 'HTML & CSS', 'Git'],
    builtHeading: 'What we built',
    built: [
      'Role-based access, with separate dashboards and permissions for managers and volunteers.',
      'A calendar with recurring sessions for music, gardening, crafts, art and baking, plus request approval and attendance tracking.',
      'Configurable matching rules that weigh language, availability, skills, hobbies, age, gender preferences and visit history.',
      'Real-time updates through Firebase, PDF reports, and CSV import and export.',
      'A full Hebrew and English interface with right-to-left layout.',
    ],
    note: 'Built with three teammates for a real client, from requirements to a working system.',
    links: [{ label: 'View code on GitHub', href: 'https://github.com/Mohammad-Othman-del/Volunteer-Management-System' }],
    demo: 'matching',
  },
  {
    id: 'vault',
    title: 'VAULT & VAULT',
    kicker: '3D first-person parkour game',
    category: 'games',
    facts: [
      { label: 'When', value: 'May to Aug 2026' },
      { label: 'Role', value: 'Project lead' },
      { label: 'Team', value: '4 developers' },
      { label: 'Course', value: '3D Interactive Development & Game Design' },
    ],
    summary:
      'A cyberpunk parkour game. You break into an underground vault, grab a data fragment and escape a pursuer bot by wall-running, climbing, swinging on bars and sliding. Three levels, each with a speedrun rank to chase.',
    tags: ['C#', 'Unity', 'URP', 'ProBuilder', 'Level design', 'Lighting'],
    skills: ['C#', 'Unity', 'URP', 'ProBuilder', 'Git'],
    builtHeading: 'What I built',
    built: [
      'Led the four-person team and owned level design and environment art for all three levels.',
      'Built the lighting, skybox, god rays and alarm lights that set the mood.',
      'Built the dialogue system: timed auto-advance, character images and scripted triggers.',
      'Built the checkpoints, loading screen, level transitions and map boundaries.',
      'Redesigned the main menu and added turning controls while wall-running and climbing.',
    ],
    links: [
      { label: 'Watch on YouTube', href: 'https://www.youtube.com/watch?v=-eIDERGnmZ0' },
      { label: 'View code on GitHub', href: 'https://github.com/Mohammad-Othman-del/Vault-And-Vault' },
    ],
    demo: 'vault-media',
  },
  {
    id: 'personality',
    title: 'Personality Prediction',
    kicker: 'Machine learning from scratch',
    category: 'ml',
    facts: [
      { label: 'When', value: 'Oct to Nov 2025' },
      { label: 'Team', value: 'Solo' },
    ],
    summary:
      'Three classic classifiers written from the ground up in Python, then compared on predicting whether a person is an introvert, an extrovert or an ambivert from 29 behavioural traits.',
    tags: ['Python', 'NumPy', 'pandas', 'Jupyter', 'Decision trees', 'Random forest', 'AdaBoost'],
    skills: ['Python', 'NumPy', 'pandas', 'Jupyter', 'Decision trees', 'Random forest', 'AdaBoost', 'Git'],
    builtHeading: 'What I built',
    built: [
      'A decision tree that chooses its splits by Gini impurity.',
      'A random forest, where every tree trains on a random sample of the rows and features.',
      'AdaBoost, which trains small trees one after another, each focusing on the mistakes of the ones before it.',
      'A 60/30/10 train, validation and test split over 20,000 records, with my own accuracy, macro F1 and per-class precision and recall.',
    ],
    note: 'No machine learning library for the models themselves: every split, vote and weight update is my own code.',
    links: [{ label: 'View code on GitHub', href: 'https://github.com/Mohammad-Othman-del/Personality_Prediction_Model' }],
    demo: 'decision-tree',
  },
]
