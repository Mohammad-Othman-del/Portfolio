/**
 * Hackathons for the Hackathon section. Photos go in public/hackathon/ and are
 * referenced by file name. The section hides itself while this list is empty.
 */
export interface Hackathon {
  /** Name of the hackathon */
  name: string
  when: string
  where?: string
  /** e.g. a prize or a placing */
  result?: string
  team?: string
  project: {
    title: string
    summary: string
    built: string[]
    tags: string[]
    link?: { label: string; href: string }
  }
  photos: { file: string; alt: string }[]
}

export const hackathons: Hackathon[] = []
