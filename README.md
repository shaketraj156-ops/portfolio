# Shaket Raj — Portfolio

My personal portfolio website. I'm a B.Tech CSE (AI & ML) student at Lakshmi Narayan College of Technology (LNCT), Bhopal (2025–2029), and a full-stack developer.

## Features

- Welcome screen with logo and name animation
- 3D robot in the hero section
- Interactive 3D skills keyboard: hover, tap or type on your own keyboard
- Project cards with screenshots and a 3D carousel
- Education timeline
- Light and dark themes
- Key click sounds, with a mute button
- Responsive layout, reduced-motion support and a fallback when WebGL is unavailable

## Projects shown

| Project | Description |
| --- | --- |
| [Marg Sanyog](https://github.com/shaketraj156-ops/marg-sanyog) | Railway maintenance block planner |
| [Valid8](https://github.com/shaketraj156-ops/valid8) | Approval workflow dashboard with delay prediction |
| [SNAP](https://github.com/shaketraj156-ops/snap) | APAAR ID student data verification |
| [Virtual Vaidya](https://github.com/shaketraj156-ops/Virtual-Vaidya) | Telehealth platform |
| [theFarmoSpan](https://github.com/shaketraj156-ops/thefarmospan) | Farmer-to-buyer marketplace |

## Built with

React, Vite, Tailwind CSS, Three.js (React Three Fiber), Framer Motion and Simple Icons.

## Run locally

```bash
npm install
npm run dev
```

Then open the address shown in the terminal.

To create a production build:

```bash
npm run build
npm run preview
```

## Editing content

| What | Where |
| --- | --- |
| Name, roles, education, links | `src/data/profile.js` |
| Projects | `src/data/projects.js` |
| Skills | `src/data/skills.js` |
| Project screenshots | `public/projects/<project-id>.png` |
| Resume | `public/resume.pdf` (the Resume button appears once this file exists) |

Restart the dev server or rebuild after adding files to `public/`.

## Deploy

The site is a standard Vite app. On Vercel, import the repository and keep the defaults (build command `npm run build`, output directory `dist`).

## Contact

- GitHub: [shaketraj156-ops](https://github.com/shaketraj156-ops)
- LinkedIn: [Shaket Raj](https://www.linkedin.com/in/shaket-raj-22635a376)
