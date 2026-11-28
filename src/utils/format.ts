/** 83.4 → "1:23" */
export const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/**
 * Does a project tag count as a skill? Exact name, or the same name with a
 * version number, so "Unity 6" matches "Unity" but "Unity Relay & Lobby" does not.
 */
export function tagMatches(tag: string, skill: string) {
  const t = tag.trim().toLowerCase()
  const s = skill.toLowerCase()
  return t === s || (t.startsWith(s + ' ') && /^\d/.test(t.slice(s.length + 1)))
}
