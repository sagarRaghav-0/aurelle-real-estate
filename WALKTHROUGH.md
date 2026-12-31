# Aurelle · Walk through Neem Arcade

## Install

1. Extract this ZIP. In your Aurelle project, open components/sections. Back up any local edits to Contact.tsx and contact.css.
2. Replace Contact.tsx and contact.css and add corridor.ts in that same folder.
3. Keep the existing <Contact /> after Team on your home page. You need no page edits, packages or extra photos for this update.
4. Run `npm.cmd run dev` in the project folder. Select Contact, then scroll down past the arch and up again. Test Skip to enquiry and choose a project.

## How it works

The entrance uses the detail image for neem-arcade from config/projects.ts. The camera projects the existing photograph onto the walls, ceiling, floor and end of the passage. The geometry estimates depth from the photo, so it cannot show the building beyond the photographed view. The final view dims in dark mode or lightens in light mode. The heading and form scroll up over it.

The project picker still updates each enquiry draft. The entrance remains the same when the visitor goes back up. The contact methods and footer still use config/site.ts. With messaging details blank, the demo offers Copy enquiry.

## Adjust the effect

- For a longer walk, change the .ac-distance height in contact.css from 200svh to 280svh. Try 140svh for a shorter walk.
- The WebGL projection in corridor.ts is specific to the original arcade detail photo. If you replace it with an unrelated image, remove data-scene={picture?.slug} from Contact.tsx to use the simple zoom instead.
- WebGL unavailable or blocked uses the zoom automatically. Reduced motion, windows under 480px tall, or an image loading error take visitors directly to the form. Keep the page ancestors free of vertical overflow containers so the sticky stage follows the document.
- The standalone preview opens at Contact with demo settings. It is separate from your Next.js app.
