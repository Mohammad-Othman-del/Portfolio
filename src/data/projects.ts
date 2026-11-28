/**
 * Everything the Projects section shows. Add a project by adding an object here.
 * `skills` drives the skill filter and the counts in the Skills section, so use the
 * exact names from src/data/skills.ts.
 */
export type ProjectCategory = 'games' | 'web' | 'mobile' | 'systems' | 'ml'
export type DemoKind = 'state-machine' | 'matching' | 'decision-tree' | 'vault-media' | 'nand' | 'shell' | 'markov'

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
  demo?: DemoKind
  /** Featured projects get the big layout; the rest go under "More projects". */
  featured?: boolean
  /** The code lives in a private repo, so there's no public link. */
  privateRepo?: boolean
}

export const CATEGORY_LABELS: Record<ProjectCategory | 'all', string> = {
  all: 'All',
  games: 'Games',
  web: 'Web',
  mobile: 'Mobile',
  systems: 'Systems',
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
    featured: true,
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
    featured: true,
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
    featured: true,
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
    featured: true,
  },
  // ── More projects ──
  {
    id: 'nand2tetris',
    title: 'Nand to Tetris Computer',
    kicker: 'A working computer, built up from a single NAND gate',
    category: 'systems',
    facts: [
      { label: 'When', value: 'Spring 2026' },
      { label: 'Team', value: '2 developers' },
    ],
    summary:
      'Starting from nothing but a NAND gate, we built the logic gates, ALU, memory and CPU of a complete computer in a hardware description language, then wrote the assembler and the virtual machine translator that run programs on it.',
    tags: ['HDL', 'Python', 'Computer architecture'],
    skills: ['HDL', 'Python', 'Computer architecture', 'Git'],
    builtHeading: 'What we built',
    built: [
      'Logic gates, multiplexers, adders and the ALU in HDL, each one wired only from simpler chips.',
      'Registers, RAM and the CPU, combined into the full Hack computer.',
      'An assembler in Python that turns Hack assembly into machine code, resolving labels and variables.',
      'A VM translator in Python that compiles stack-based VM code, including branching and function calls, into assembly.',
    ],
    links: [],
    privateRepo: true,
    demo: 'nand',
  },
  {
    id: 'http-server',
    title: 'Multithreaded HTTP Server',
    kicker: 'A web server in C, from raw sockets up',
    category: 'systems',
    facts: [
      { label: 'When', value: 'Jan 2025' },
      { label: 'Team', value: 'Solo' },
    ],
    summary:
      'A web server written in C that serves files and folder listings over HTTP/1.0 and 1.1, and handles many visitors at once with a thread pool I wrote myself.',
    tags: ['C', 'POSIX threads', 'Sockets', 'Linux'],
    skills: ['C', 'Linux', 'Sockets', 'Multithreading'],
    builtHeading: 'What I built',
    built: [
      'A thread pool with a fixed number of workers and a bounded job queue, synchronised with mutexes and condition variables.',
      'Request parsing and validation, with the right status codes: 200, 302, 400, 403, 404, 500 and 501.',
      'File serving with correct content types, and an automatic folder listing when there is no index.html.',
    ],
    links: [],
    privateRepo: true,
  },
  {
    id: 'game-server',
    title: 'Multiplayer Game Server',
    kicker: 'Many players, one thread',
    category: 'systems',
    facts: [
      { label: 'When', value: 'Feb 2025' },
      { label: 'Team', value: 'Solo' },
    ],
    summary:
      'A C server for a multiplayer number-guessing game. Players connect over TCP, take turns guessing, and every guess is broadcast to everyone, all handled by a single thread with select().',
    tags: ['C', 'TCP sockets', 'select()', 'Linux'],
    skills: ['C', 'Linux', 'Sockets'],
    builtHeading: 'What I built',
    built: [
      'Many connections served at once by one thread, using select() to watch every socket for incoming and outgoing data.',
      'Player IDs, join and leave announcements, and a broadcast of every guess to all players.',
      'Clean handling of disconnects and a player limit, a new round after each win, and a graceful shutdown on Ctrl+C.',
    ],
    links: [],
    privateRepo: true,
  },
  {
    id: 'shell',
    title: 'Unix Shell',
    kicker: 'A command line written in C',
    category: 'systems',
    facts: [{ label: 'Team', value: 'Solo' }],
    summary:
      'A shell in C that runs programs with fork and exec, chains commands with && and ||, runs jobs in the background with &, lists them with jobs, and sends error output to a file with 2>.',
    tags: ['C', 'fork / exec', 'Processes', 'Linux'],
    skills: ['C', 'Linux', 'Processes'],
    builtHeading: 'What I built',
    built: [
      'A command loop that parses input and runs programs in child processes with fork and exec.',
      'Conditional chaining: && runs the next command only on success, || only on failure.',
      'Background jobs with &, tracked and listed by the built-in jobs command.',
      'Error redirection with 2>, so a command’s errors land in a file instead of the screen.',
    ],
    links: [],
    privateRepo: true,
    demo: 'shell',
  },
  {
    id: 'markov',
    title: 'Markov Chain Text Generator',
    kicker: 'New tweets from old ones',
    category: 'ml',
    facts: [
      { label: 'When', value: 'Jan 2025' },
      { label: 'Team', value: 'Solo' },
    ],
    summary:
      'A C program that reads a body of text, records which words follow which and how often, then writes brand-new tweets by walking that chain at random.',
    tags: ['C', 'Markov chains', 'Linked lists'],
    skills: ['C', 'Markov chains'],
    builtHeading: 'What I built',
    built: [
      'A Markov chain stored in my own generic linked list, with a frequency count for every word that follows another.',
      'Weighted random generation, seeded so a run can be reproduced exactly.',
      'Punctuation rules so tweets never start mid-sentence and end on a full stop.',
    ],
    links: [],
    privateRepo: true,
    demo: 'markov',
  },
  {
    id: 'geomemo',
    title: 'GeoMemo',
    kicker: 'Android notes that remind you where you left them',
    category: 'mobile',
    facts: [
      { label: 'When', value: 'Jun 2026' },
      { label: 'Team', value: '3 developers' },
    ],
    summary:
      'An Android app for notes tied to places. Pin a memo on the map, and a background location service notifies you when you come within range of it.',
    tags: ['Java', 'Android', 'SQLite', 'OpenStreetMap'],
    skills: ['Java', 'Android', 'SQLite', 'Git'],
    builtHeading: 'What we built',
    built: [
      'A map of memo pins built on OpenStreetMap (osmdroid), with a list view of all notes.',
      'A foreground location service that checks your distance to each memo and sends a notification inside an adjustable radius.',
      'Local storage in SQLite, and a restart of the service after the phone reboots.',
    ],
    links: [{ label: 'View code on GitHub', href: 'https://github.com/itsIbrahim03/GeoMemo' }],
  },
  {
    id: 'game-finder',
    title: 'Game Finder',
    kicker: 'Browse and search thousands of games',
    category: 'web',
    facts: [{ label: 'When', value: 'Feb 2026' }],
    summary:
      'A web app for discovering video games, written in plain JavaScript. Search, trending and top-rated lists, sorting, grid and list views, and a details view with screenshots, all from live data through the RAWG API.',
    tags: ['JavaScript', 'HTML & CSS', 'REST API'],
    skills: ['JavaScript', 'HTML & CSS', 'REST APIs'],
    builtHeading: 'What I built',
    built: [
      'Live data from the RAWG video games API, with loading states and clear error messages when a request fails.',
      'Search, sorting by rating, popularity or release date, and a switch between grid and list views.',
      'A featured-games carousel and a details window with ratings, genres, platforms and a screenshot gallery.',
    ],
    links: [],
    privateRepo: true,
  },
]
