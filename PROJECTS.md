# Step 11 | Selected projects

Start with the Aurelle app that already has the rotating Services models. The HTML preview is a separate offline demo and opens at Projects. It does not need to go in your project.

1. Right-click the downloaded ZIP and choose Extract All.
2. Copy the contents of components, public and config into the matching folders in your Aurelle project, alongside the existing files.
3. Only app/page.tsx replaces an existing file. If you have customised it, keep your version and add this import at the top.

```tsx
import Projects from "@/components/sections/Projects";
```

Add `<Projects />` immediately after `<Services />` inside main.

4. Start the site with `npm run dev` if needed. Choose Projects in the navigation. Try a thumbnail, the arrow buttons, or a horizontal swipe. Select View project to open details. Press Escape or use the close button to return.

## Client setup

- Edit config/projects.ts to add, remove or reorder projects. Give each a unique title. The location comes from config/site.ts. Courtyard House uses your existing image and title from config/experience.ts.
- The images and briefs are sample concepts. Keep the AI credits visible until you replace them with approved client work. Use the project's own images, descriptions and credits together.
- Set the manager's contact details in config/site.ts. To enable WhatsApp, enter the number including country code in contact.whatsapp and set features.showWhatsapp to true. Otherwise contact.email opens a draft message, or contact.phone opens the dialler. The visitor decides when to send or call.
- With no contact configured, Copy enquiry prepares text for the clipboard. Browsers that block copying show the message for manual selection. No message is sent by the demo.
- The preview includes the sections through Projects. Team and Contact are still to come.
