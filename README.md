# Sirish Sekhar, portfolio

**[sirish123.github.io/Portfolio](https://sirish123.github.io/Portfolio/)**

My work, research and projects, with small animations you can play with. Each one is drawn on a canvas in code (`src/play/`).

![The home page: a short bio, a photo, and selected work with a small doodle beside each item](docs/home.png)

The drawings on the Research page and in the guessing game use [EarlyInk](https://huggingface.co/sirish27/earlyink), my fine-tuned version of [PenGPT](https://github.com/greydanus/pengpt) by Sam Greydanus. The base model, its architecture and its original training are his work.

## The 3D version: One line

It lives at [/one-line](https://sirish123.github.io/Portfolio/one-line/).

A pen draws one line across a sheet of notebook paper. You scroll to follow it, and ink drawings of the places I've worked and the things I've built rise off the page as you reach them. Then the camera pulls up and you see what the line was writing.

![Server racks drawn in ink, with packages passing through a gate marked V1 to V2](docs/cohesity.jpg)

<details>
<summary>The ending (spoiler)</summary>

![The whole line seen from above, spelling "sirish" in joined-up handwriting](docs/ending.jpg)

</details>

## Things to try

- Drag on the paper to draw on it.
- Click Trail, the seedling on the hill, to change its mood.
- Choose **Plain page** for the same content without the animation. It is also the default if your device asks for reduced motion.

## How it works

There are no 3D model files. Every drawing is built in code with three.js.

- **The line** is one curve through hand-placed points. The camera, the pen and the drawings are all positioned along it.
- **The ink** comes from custom shaders. Lines wobble slightly and draw themselves on, faces are hatched according to the light, and shadows are hatched onto the paper.
- **The drawings** begin as flat blueprints on the page and are stretched upwards as you arrive.
- **The lettering** is my own stroke font, written on as each section appears.
- **The words** are ordinary HTML over the canvas, so they can be selected, linked to and read by a screen reader.

| Path | What's there |
| --- | --- |
| `src/data/content.ts` | All the text about jobs and projects |
| `src/play/` | The home page's animations, guessing game and hearing-test toy |
| `src/world/signature.ts` | The handwriting curve |
| `src/world/ink.ts` | Lines, hatching and shadows |
| `src/world/stations.ts` | The drawing for each stop |
| `src/world/World.ts` | Camera, pen, paper and scrolling |
| `src/components/Journey.tsx` | Connects the page's scroll to the world |

Built with Next.js, React, TypeScript and three.js.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

`npm run build` writes a static site to `out/`. Pushing to `main` builds and deploys it to GitHub Pages through `.github/workflows/pages.yml`.
