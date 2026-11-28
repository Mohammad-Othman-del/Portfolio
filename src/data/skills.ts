/**
 * Skills grouped for the Skills section. A skill that appears in a project's
 * `skills` list becomes a button that filters the projects; the rest are shown
 * as plain labels (they come from coursework).
 */
export const skillGroups: { title: string; skills: string[] }[] = [
  { title: 'Languages', skills: ['C#', 'C', 'Python', 'Java', 'TypeScript', 'JavaScript', 'C++', 'SQL', 'HTML & CSS', 'HDL'] },
  { title: 'Game development', skills: ['Unity', 'URP', 'Netcode for GameObjects', 'Unity Relay & Lobby', 'Cinemachine', 'ProBuilder'] },
  { title: 'Web development', skills: ['React', 'Redux Toolkit', 'React Query', 'Firebase', 'Tailwind CSS', 'Vite', 'i18next', 'REST APIs'] },
  { title: 'Systems', skills: ['Linux', 'Sockets', 'Multithreading', 'Processes', 'Computer architecture'] },
  { title: 'Mobile', skills: ['Android', 'SQLite'] },
  { title: 'Machine learning and data', skills: ['NumPy', 'pandas', 'Jupyter', 'Decision trees', 'Random forest', 'AdaBoost', 'Markov chains'] },
  { title: 'Tools', skills: ['Git', 'Git LFS', 'DevOps'] },
]
