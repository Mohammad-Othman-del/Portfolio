import type { Project } from '../../data/projects'

const WHY: Partial<Record<Project['category'], (title: string) => string>> = {
  mobile: t => `${t} is an Android app, so there's nothing to try in the browser yet.`,
  systems: t => `${t} runs on Linux, outside the browser, so there's nothing to try here yet.`,
  web: t => `${t} needs a private API key, so it isn't hosted here yet.`,
}

/** Shown on the stage for projects that have no live demo yet: a site sign and the materials list. */
export function UnderConstruction({ project }: { project: Project }) {
  const why = WHY[project.category]?.(project.title) ?? `There's no live demo for ${project.title} yet.`
  return (
    <div className="demo uc">
      <div className="uc-sign" aria-hidden="true"><span>!</span></div>
      <div>
        <h4>Demo under construction</h4>
        <p className="note">
          {why} Open Show more for how it works.
        </p>
      </div>
    </div>
  )
}
