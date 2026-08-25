# Flappy Bird 3D

A 3D take on Flappy Bird that runs in a modern browser. The bird is a low-poly mesh (body, wings, beak, eyes) in a scrolling Three.js world with lighting, shadows, and fog. No backend and no accounts.

## Play

```bash
npm install
npm run dev
```

Open the URL Vite prints, usually [http://localhost:5173](http://localhost:5173).

## Controls

- **Space**, **click**, or **tap** to flap
- Pass pipes to score
- Hit a pipe, the ground, or the ceiling and the run ends
- After game over, flap again (or press **Restart**) to play another round

## Production build

```bash
npm run build
npm run preview
```

`preview` serves the static files from `dist/` so you can confirm the production bundle locally.
