<p align="center">
  <img src="docs/banner.svg" alt="MOVA: find a movie from what you remember" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-212121?style=for-the-badge&logo=react" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-5-212121?style=for-the-badge&logo=typescript" alt="TypeScript 5">
  <img src="https://img.shields.io/badge/Vite-8-212121?style=for-the-badge&logo=vite" alt="Vite 8">
  <img src="https://img.shields.io/badge/Tailwind-4-e21220?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
</p>

<p align="center">
  <a href="#features">Features</a> |
  <a href="#getting-started">Getting started</a> |
  <a href="#project-structure">Structure</a> |
  <a href="#notes">Notes</a>
</p>

## About

MOVA is a movie discovery app for the moment you remember a scene, an actor or a mood, but not the title. Add clues, narrow the list and find your movie.

## Features

| | Feature | What you can do |
|---|---|---|
| 🏠 | **Home** | Browse a featured carousel and movie shelves by genre |
| 🔎 | **Clue search** | Stack tags such as `ghost` or `space`, with “Did you mean” suggestions |
| 💬 | **Movie assistant** | Describe a movie in your own words, by typing or voice |
| 🎬 | **Movie details** | See the overview, cast and trailers |
| 🔖 | **My List** | Save movies for the current session |

Try this in the assistant, typo included:

```text
i wnat a comedy movie which have govinda and madhuri
```

## Getting started

You need [Node.js](https://nodejs.org) 22.12 or newer, [pnpm](https://pnpm.io) and [Git LFS](https://git-lfs.com) for the images.

```bash
git lfs install
git clone https://github.com/Vivek69Shukla/MOVA.git
cd MOVA
pnpm install
pnpm dev
```

Then open <http://localhost:8443>.

| Command | Purpose |
|---|---|
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build in `dist/` |
| `pnpm preview` | Preview the production build |
| `pnpm format` | Format the code |

## Project structure

```text
MOVA/
├── public/assets/   # Posters, cast photos and icons
├── src/
│   ├── App.tsx      # Screens, components and movie data
│   ├── index.css    # Theme and global styles
│   └── main.tsx     # Entry point
└── vite.config.ts
```

## Notes

- The live catalog comes from [JSON Fakery](https://jsonfakery.com/movies-list), a mock API. Its data is not factual.
- Voice input depends on browser support.
- My List and download history reset when the session ends.
- “Download” saves movie details, not video.

## Author

**Vivek Shukla**, UI/UX and product designer

[Portfolio](https://shukla.framer.ai) | [LinkedIn](https://linkedin.com/in/shukla069)
