# Mohammad Othman — Portfolio

My portfolio site: **https://mohammad-othman-del.github.io/Portfolio/**

Built with React, TypeScript and Vite, with a construction-site look: the site is always
being built. Projects are shown one at a time with their live demos, and at the bottom of
the page is a small platformer written in TypeScript on an HTML canvas, where my name is
the first stretch of the level, followed by a factory with 10 enemy robots to defeat.

## Run it locally

```bash
npm install
npm run dev       # local dev server with hot reload
npm run build     # type-check and build into dist/
npm run lint      # oxlint
```

## Editing content

Most changes only touch the data files, not the components:

| What                                 | Where                    |
| ------------------------------------ | ------------------------ |
| Email, GitHub, resume file | `src/config.ts`          |
| Projects (text, links, skills, demo) | `src/data/projects.ts`   |
| Skills list                          | `src/data/skills.ts`     |
| Degree and courses                   | `src/data/education.ts`  |
| Hackathons (photos in `public/hackathon/`) | `src/data/hackathons.ts` |
| Resume PDF                           | `public/Mohammad Othman.pdf` |
| Colours and layout                   | `src/styles.css`         |

## How the code is organised

```
src/
  App.tsx              page layout and shared state (filters, open projects)
  components/          one component per section, plus the project demos
    demos/             state machine, matching, decision tree, video and screenshots
  data/                site content
  hooks/               theme and media-query hooks
  game/                the mini game (no React inside)
    Game.ts            game loop, input, camera, checkpoints, win and respawn
    level.ts           builds the level; letters become solid through a pixel mask
    robot.ts           player movement: run, jump, dash, coyote time, jump buffer
    combat.ts          enemies, swing, deflecting bolts, damage
    collision.ts       grid collision and one-way ledges
    render.ts          all canvas drawing and the HUD
    store.ts           lets React components follow the robot's state
```

The game is plain TypeScript. `components/Hero.tsx` creates it, passes it the canvas,
and listens through callbacks (`onPlayingChange`, `onStateChange`, `onWin`).

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`, which lints, builds and publishes
`dist/` to GitHub Pages. Pages must be set to **Settings → Pages → Source: GitHub Actions**.
