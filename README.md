# Beyond the Frame

A scroll-driven creative portfolio built with Next.js, JavaScript, Tailwind CSS, GSAP and React Three Fiber.

```sh
npm ci
npm run dev
```

Open the URL printed by Next.js. Use `npm run build` and `npm start` to check the production version.

The opening uses a continuous, reversible camera path through a procedural aperture, tunnel and chamber. Each featured artwork also appears inside a live 3D portal that opens into a star tunnel and a themed destination. The material study, gallery, closing, archive and Daybreak reuse that flight mechanic. Select a gallery or archive artwork to change the destination before scrolling through. Scenes load near the viewport. Still artwork is available when WebGL is unavailable or reduced motion is preferred.

Chapter order and project copy live in `app/content.js`. Camera keyframes live in `app/flight-path.js`, and the procedural artwork lives in `app/flight-scene.js`, `app/galaxy-space.js` and `app/project-scene.js`.
