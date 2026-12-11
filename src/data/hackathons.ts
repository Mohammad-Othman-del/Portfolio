/**
 * Hackathons for the Hackathon section, newest first: add a new one at the top.
 * Photos go in public/hackathon/ and are referenced by file name; each has a small
 * "-sm" copy used for the thumbnails. The first photo is the one shown first and
 * the one on the event's thumbnail. The section hides itself while this list is
 * empty, and shows its arrows and thumbnails once there are two or more.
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
  /** pos: CSS object-position, to keep faces in view when the photo is cropped */
  photos: { file: string; alt: string; pos?: string }[]
}

export const hackathons: Hackathon[] = [
  {
    name: 'ITIQ Hackathon Jerusalem',
    when: 'Friday, 4 December 2026',
    where: 'Jerusalem',
    result: '1st place, ₪1,500 prize',
    project: {
      title: 'Hikayat Suq · Old City Stories',
      summary:
        "A bilingual Arabic and English web app that tells the stories of the Old City's shops, workshops and landmarks. A QR plaque on each door opens that place's story in text and audio, and the app keeps working in the stone alleys where mobile reception drops.",
      built: [
        'QR plaques that open each place’s story, with the owner’s recorded voice or text-to-speech in either language',
        'A walking-trail planner: AI picks the stops, always including local shops, then a nearest-neighbour + 2-opt pass orders them so the route never doubles back',
        'A real street map that routes along the alleys and stays inside the city walls, with a hand-drawn offline map as a fallback',
        'An AI guide that answers only from each place’s own story and facts',
        'A story passport with points and single-use discount codes that send visitors into local shops',
        'A 3-step builder for shop owners: record your voice, add photos, and the AI writes and translates the story',
      ],
      tags: ['React 19', 'Vite', 'Leaflet', 'OpenStreetMap', 'PWA (offline)', 'Gemini / OpenAI', 'Web Speech API', 'Vercel'],
      link: { label: 'View code on GitHub', href: 'https://github.com/Mohammad-Othman-del/HACKATHON_2026' },
    },
    photos: [
      { file: 'award-stage.webp', alt: 'The winning team on stage with the organisers, holding the first-place cheque', pos: '50% 40%' },
      { file: 'cheque.webp', alt: 'Two team members with the 1,500 shekel first-place cheque in front of the ITIQ banner', pos: '50% 30%' },
      { file: 'team-5.webp', alt: 'Two team members working through the app together at the Team 5 table', pos: '50% 35%' },
      { file: 'working-1.webp', alt: 'Building the app at the team table during the hackathon', pos: '50% 40%' },
      { file: 'working-2.webp', alt: 'Sketching the plan on a clipboard during the hackathon', pos: '50% 30%' },
    ],
  },
]

/** Section heading and menu label: singular until there are two. */
export const HACKATHONS_HEADING = hackathons.length > 1 ? 'Hackathons' : 'Hackathon'
