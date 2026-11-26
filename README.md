# Beyond the Frame

A scroll-driven creative portfolio built with Next.js, JavaScript, Tailwind CSS, GSAP and React Three Fiber.

```sh
npm ci
npm run dev
```

Open the URL printed by Next.js. Use `npm run build` and `npm start` to check the production version.

The opening uses one continuous, reversible 3D camera path through a procedural aperture, tunnel and chamber. The three featured studies also render and change their geometry in real time as you scroll. WebGL scenes load near the viewport. Still artwork is available when WebGL is unavailable or reduced motion is preferred.

Chapter order and project copy live in `app/content.js`. Camera keyframes live in `app/flight-path.js`, and the procedural artwork lives in `app/flight-scene.js` and `app/project-scene.js`.
