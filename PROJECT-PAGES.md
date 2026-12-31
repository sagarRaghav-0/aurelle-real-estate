# Step 12 | Project pages and draggable gallery

This update fits the existing Aurelle Next.js App Router site after Step 11. It uses the installed packages, the existing villa image, site theme, animations and configuration.

## Install

1. Back up your current changes. In Windows choose Extract All on the ZIP. Open the actual Aurelle project containing package.json in VS Code.
2. Merge app, components, config and public into that project. Keep unrelated files. The new route needs the literal folder name [slug], including its brackets.
3. The four replacements are components/sections/Projects.tsx, components/sections/Projects.module.css, components/layout/Navbar.tsx and config/projects.ts. Keep any custom edits to these files when merging. The navbar uses a dedicated set of in-page links on project routes. The existing home page and site configuration stay untouched.
4. Run `npm run dev`. Visit http://localhost:3000/#projects. If you skipped Step 11, import Projects from "@/components/sections/Projects" in app/page.tsx and insert <Projects /> after <Services />.

## Try the gallery

Drag the picture horizontally with a mouse or swipe with a finger. A short movement snaps back. Use the arrows, thumbnails or keyboard arrows for precise selection. Pause or resume with the button in the top right. Autoplay waits 6.5 seconds between slides. It pauses when dragging, hovering over View project, moving keyboard focus to navigation controls, leaving the section or hiding the tab. Reduced motion starts paused. Change slideDelay in config/projects.ts to adjust the interval in milliseconds.

View project opens one of these real pages in the Next.js app.

- /projects/neem-arcade
- /projects/courtyard-house
- /projects/walnut-suite

Each page has a brief, project facts, design decisions, two images with a full-screen viewer, finish samples and an editable enquiry. Open the image viewer with the expand button. Use the arrows and Escape. Try Contact, All projects and Next project.

The separate offline HTML preview uses local hash navigation to simulate these routes in a single file. Use the app for shareable URLs.

## Customise for a client

1. Edit config/projects.ts and public/projects. Each item needs a unique lowercase slug made of letters, digits and hyphens. Use the supplied entries as examples. The courtyard cover comes from config/experience.ts. Keep the slug stable after publishing so shared links continue to work.
2. These are fictional projects and AI visuals. The floor layouts and design descriptions are illustrative. Use approved project details and photos before representing a client's work. Edit the status and credit fields as well. Replace each project's location if it differs from the company location.
3. In config/site.ts set contact.email for email drafts, or set contact.whatsapp with country code and features.showWhatsapp to true for WhatsApp. WhatsApp takes precedence over email. Set contact.phone to add a call link. With neither email nor WhatsApp, the page offers Copy enquiry. Clipboard restrictions may require copying the selected text manually. No enquiry is stored or sent automatically.
4. Optionally set NEXT_PUBLIC_SITE_URL to the deployed origin, including https://, before building for social sharing images. Run npm run build after updating the project data.
