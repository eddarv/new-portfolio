# Edward Ramirez portfolio

Static Astro 7 site. Use Node.js 22.23.4 or newer. Netlify builds with Node.js 24 and publishes `dist/`.

- Install with `npm ci`.
- Develop with `npm run dev`.
- Run `npm run build` and then `npm run preview` to inspect the production build.

## Replacing the temporary media

1. Place the new files in `public/media/`. Use the same filenames to keep the current paths, or update the records in `src/data/portfolio.ts`. Match capitalization exactly.
2. Set `poster` to the still image URL, `alt` to a description, `ratio` to the frame proportions and `position` to horizontal and vertical crop percentages. Each project can override the shared mockup defaults. Assign a muted loop to `video`, or use `undefined` for a still. Use the same framing for both.
3. For the hero, use a wide photo with light negative space on the left. Adjust `mobilePosition` for the narrower crop and `eyeLine` for the eyes' distance from the top as a fraction of image height.
4. For each design, set the full-resolution `board` URL, pixel dimensions and description separately from the cover.
5. Rebuild. Check both crops, open both boards and test with reduced motion enabled.

### Screen slots

The device frames, glass and shadows are HTML/CSS layers. Replace the **flat screen contents** inside `public/media/screens/`. Leave the bezel and background out of the replacement. For example, `web1.webp` is the desktop screen and `web1-mobile.webp` is its companion. When replacing a screen with a loop, update the clip too or remove the video path.

- Website `media` uses 1280 × 800. Website `detail` uses 420 × 880. The `layout` options are `left`, `right`, `cinema` and `chart`. Change `tint` to recolor the light on the glass.
- App `media` and `detail` use 480 × 1040. Their full boards are separate files. App loops simulate taps and screen changes using the original boards.
- Website screens are illustrative concepts using AI-generated photos and fictional chart data. Live links and contributions describe the actual projects. Remove the concept notice in `Websites.astro` once you replace all the sample screens.
- The original project artwork and tool logos remain in `src/assets/`.

### Portrait and motion

The hero likeness is AI-generated from the original profile. The hand-shaped `depth.png` and `mask.png` match the **uncropped** portrait. Replace both when changing the face or framing. Use white for nearer surfaces on the depth map. Use white inside the face and a feathered black background on the mask. Set both paths to empty strings to retain plain glass refraction without facial contours.

The About portrait uses nine temporary AI-generated views. Replace `profile-rest-aligned.webp` and `profile-turn-aligned.webp` together. The latter is a sheet of equally sized frames ordered from left three-quarter view through the frontal view to right three-quarter view. Keep the camera, neckline and lighting in the same position throughout. In `profile.turn`, set `columns` and `rows` to match the grid, `rest` to the poster's frame number starting from zero, and `inset` to the number of pixels to trim from each frame edge. Set `src` to an empty string to show the poster alone.

Three.js draws the hero mesh. GSAP and ScrollTrigger coordinate the wireframes, the node sculpture, the About portrait and section transitions. Lenis handles desktop wheels and the animated return to the top. Touch scrolling, other anchors and the board viewer remain native. Reduced motion and unavailable WebGL use static compositions.

## Contact

The form uses invisible reCAPTCHA and EmailJS. The public identifiers and form logic are in `src/scripts/contact.ts`. Check the domain allowlists in both services before publishing. The email link also works without JavaScript.
