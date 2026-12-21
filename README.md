# Hearly website

The public site for Hearly, a Windows app: press Alt + X, ask out loud, and it explains what's on your screen.

One page, one 3D object. The oval toggle (website only) moves through the story as you scroll: Alt + X, listening, hearing and seeing the screen, drawing on the screen, explaining in the panel, other topics, download, and the four top-ups.

## Run it

```
npm install
npm run dev
```

## Files

- `index.html`: the page and all its copy
- `src/stage.js`: the 3D scene (three.js) driven by scroll
- `src/board.js`: the hand-drawn explanations and the on-screen notes
- `src/gallery.js`: the looping neural network and web page drawings
- `src/config.js`: the Windows installer link (empty until there is one)

## Deploy

Built with Vite and served by GitHub Pages from the `gh-pages` branch at https://rajmagdum05.github.io/Hearly_Website/

```
npm run build
```

Then publish the `dist` folder to `gh-pages`.
