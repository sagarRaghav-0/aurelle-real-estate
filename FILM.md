# Aurelle | The Corner House film

Scroll down to move from the front gate to the glass corner, over the roof and on to the illuminated façade. Scroll up to reverse. Once the first caption appears, select any of the six progress marks to jump to that view. **Skip film** takes you straight to About.

This portfolio study uses six edited exterior shots of a real house. Corner House is a working title. The footage does not establish the property's address, its developer or any relationship with Aurelle. Haryana, India is the business location shown in About. Keep the study label until you have approved footage for an actual project.

## Add the film to your existing Next.js project

1. Open your Step 7 or Step 8 Aurelle project in VS Code. Stop the dev server with Ctrl+C. Back up any changes you made to the files listed below.
2. Extract Aurelle-Film.zip into a separate folder. Copy the included files into the matching paths under the project folder containing package.json. Merge the components, config and public folders so your other files stay in place.
3. Check that `config/experience.ts` has `enabled: true` and `config/site.ts` has `features.enable3DExperience` set to `true`. The second switch now controls film playback.
4. Run `npm run dev` in the project terminal. Open [localhost:3000](http://localhost:3000) or the local URL shown in the terminal.

This update uses the GSAP, ScrollTrigger, @gsap/react and Lenis dependencies from your existing project. No extra packages are needed. It covers the opening and the transition into your existing About section. Other navigation destinations still depend on their respective sections being built.

### Existing files included in this update

- `components/experience/VillaReveal.tsx` renders the video and the six chapter controls in place of the previous reveal.
- `components/experience/VillaReveal.module.css` styles the title and captions.
- `components/animations/SmoothScroll.tsx` includes the immediate skip handler from Step 8. If you have customised Lenis, keep your settings and merge just the handler and its event registration and cleanup.

The new files are `components/experience/filmMotion.ts`, `components/experience/filmNav.css`, `config/film.ts` and three assets in `public/film`. Keep your existing page, layout, About, navbar, site settings and experience settings. If you have Step 8, the old 3D model and its motion code can stay in place. This version does not load them.

## Change the length or use another building

- In `config/film.ts`, change `screens: 9` to `screens: 12` to give the same film a longer scroll. Each of the six views then takes two viewport heights. This changes how far the visitor scrolls. The film still contains 24 seconds of footage.
- Replace `public/film/house.mp4`, `house-mobile.mp4` and `opening.webp` with approved client assets. Match the opening still to the first frame. Keep the desktop and phone edits in sync. The supplied desktop file is 1600 × 900. The phone version is 720 × 800 with the building near the centre so it can be cropped further on narrow screens.
- Use silent H.264 MP4 with fast start and frequent keyframes, ideally every 10–12 frames for responsive seeking. Each scene gets an equal share of the footage. The example uses six four-second shots. To add an indoor sequence, include footage of the same property in both edits and update the scene list to match.
- Edit the project name, label, accessible description and scene titles and copy in `config/film.ts`. Keep at least one scene. Change company details and location in `config/site.ts`. The theme switch changes the interface and overlay. The day-to-evening sequence follows scroll position in both themes.

## If you see only the opening photograph

The page uses a still when reduced motion is on, the browser reports data saving, the viewport is under 450 CSS pixels high or the video cannot load. If this is unexpected, try a taller window and open [the desktop video](http://localhost:3000/film/house.mp4) on your local server to check the path. On a deployed site, serve MP4 files with byte-range support so the browser can seek to individual shots.

Set `features.enable3DExperience` to `false` for the still version. Set `enabled` in `config/experience.ts` to `false` to restore the original text opening.

## Footage

Original exterior cinematography by Hamza Awan on Pexels. The web film combines edited, cropped and compressed excerpts. Use the finished presentation in context and keep the project description accurate. See the [Pexels license](https://www.pexels.com/license/).

1. [The approach](https://www.pexels.com/video/beautiful-exterior-footage-of-designer-house-17224631/)
2. [Around the corner](https://www.pexels.com/video/drone-footage-of-beautifully-designed-home-exterior-17224715/)
3. [From above](https://www.pexels.com/video/aerial-view-of-luxury-and-modern-design-home-17224719/)
4. [The evening façade](https://www.pexels.com/video/evening-view-of-modern-design-home-17224730/)
5. [At the threshold](https://www.pexels.com/video/night-view-of-modern-design-home-17224760/)
6. [At dusk](https://www.pexels.com/video/evening-footage-of-modern-design-home-17224771/)
