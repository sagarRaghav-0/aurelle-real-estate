# Aurelle · Step 7

The opening screen now reveals Courtyard House as visitors scroll towards About. The camera stays still. A moving mask exposes a single concept image. The 3D camera and walk-through are future work.

## Add it in VS Code

1. Start with your working Step 6 project. Run `npm ls gsap @gsap/react lenis`. If the GSAP packages are missing, run `npm install gsap @gsap/react`. Keep Lenis from Step 6.
2. Extract this ZIP to a separate folder. Copy the four new files in components/experience, config and public/experience to the same paths under your project. Keep your other files.
3. Compare app/page.tsx and components/animations/SmoothScroll.tsx with your copies. Use the included files if yours are unchanged from Step 6. Instructions for customised copies are below.
4. Run `npm run dev`. Open http://localhost:3000. Slowly scroll down one screen, reverse halfway, then continue to About. Check the navbar logo and the mobile menu too.

## How the effect works

- The original hero and the new figure share a grid cell. The photograph stays in view with CSS sticky positioning. Its upper, lower and side insets shrink as you scroll.
- ScrollTrigger maps scroll progress to a GSAP timeline using `scrub: true`. The same side inset controls the left and right edges. The caption appears as the image fills the screen.
- Lenis tells ScrollTrigger about each scroll update. Lenis still owns its frame loop. Avoid a second ticker calling lenis.raf().
- With reduced motion enabled or a viewport below 560 pixels tall, the image appears between the intro and About without the reveal animation. Without JavaScript the same reading order remains available.

## If you have customised Step 6

In app/page.tsx import VillaReveal and experience as shown in the supplied file. Move your complete #home section, including the opening lines and text, into the hero variable. Keep About outside VillaReveal. The #home and #about IDs are used by the navbar and animations.

In SmoothScroll.tsx add the ScrollTrigger import and the scroll subscription from the example. Keep your own Lenis options. Unsubscribe and destroy Lenis in the cleanup callback.

## Change the project

Edit config/experience.ts to change the title, category, credit, image path or description. Set enabled to false to remove the whole photograph and reveal. The company name, location and About copy stay in config/site.ts.

The 1672 × 941 WebP is an AI-generated villa concept. Keep the concept label while using it. To show a real development, substitute a client-approved image and update the alt text and credit. The phone layout crops the sides, so use a photo with a strong centre.

This is an update for the existing Aurelle site. It does not add the Services, Projects, Team or Contact sections.
