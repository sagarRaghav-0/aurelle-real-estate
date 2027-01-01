# Aurelle · Garden Walk

This update replaces the arched entrance in the existing Aurelle contact section. It assumes your homepage already renders Contact after Team.

## Install on Windows

1. Extract the ZIP into a temporary folder. Keep a backup of your existing contact files if you have local edits.
2. Copy the extracted `components` and `public` folders into your existing project folder, next to `package.json`. Merge the folders and replace matching files. Keep all other project files.
3. If the dev server is stopped, open PowerShell in the project folder and run `npm.cmd run dev`. Open the local site, press Ctrl + F5 and click Contact.

No new dependencies or edits to Navbar, the homepage or site settings are needed.

## Check the files

- `components/sections/Contact.tsx` renders the walk, enquiry form and footer.
- `components/sections/contact.css` controls the layout, walk length and final reveal.
- `components/sections/corridor.ts` connects scrolling to the camera and keeps the navigation clear of the form.
- `components/sections/arcadeScene.ts` is new. It draws the corridor using WebGL 2 and includes a simpler canvas fallback.
- `public/contact/` should contain `neem-wide.webp`, `limestone.webp`, `neem-garden.webp` and `lounge.webp`. These images include AI-generated textures for the concept scene.

## Try it

Scroll past the columns to the garden. Keep scrolling to bring up “Let’s talk.” Scroll up to walk back. “Skip to enquiry” jumps directly to the form. Visitors who prefer reduced motion go straight to the form.

To adjust the walking time, search for `height:440svh` in `components/sections/contact.css`. Use `320svh` for a shorter walk or `540svh` for a longer one.

Your existing `config/site.ts` still controls contact options. If no WhatsApp number is enabled and no email is configured, “Copy enquiry” copies the draft without sending it.
