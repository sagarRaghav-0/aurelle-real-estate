# Aurelle · Step 13 · Team

## Install on your HP laptop

Extract the ZIP to a temporary folder. Open C:\Users\PC\aurelle-real-estate in VS Code. Copy the contents of components, config and public into the matching folders. Keep the existing contents. This package adds a section, its stylesheet, a team configuration and three photos. It leaves the project gates and project images alone.

If you have customised app/page.tsx, keep your copy. Add this import at the top.

```tsx
import Team from "@/components/sections/Team";
```

Inside the home page's main element, add this line immediately after <Projects />.

```tsx
{siteConfig.features.showTeam && <Team />}
```

If your home page still matches the GitHub version, you can instead copy the included app/page.tsx. It already contains those two changes. No new npm packages are required for the existing Aurelle project.

Run `npm.cmd run dev` in the project terminal, then select Team in the navbar. Click a portrait, use the arrow keys to switch profiles and press Escape to close. On mobile, scroll within the profile to reach the previous and next buttons.

## Customise for a client

- Edit the names, roles, biographies, preparation notes and portrait paths in config/team.ts. Replace the images in public/team with approved portraits. Use a different filename for each person. These sample identities are fictional and the portraits are AI-generated. Set teamNotice to an empty string after replacing the demo content.
- In config/site.ts, features.showTeam controls both the section and its navigation link.
- To reach a specific person, add an optional email field to their entry in config/team.ts. Otherwise the button uses the office contact settings in config/site.ts. For WhatsApp, set features.showWhatsapp to true and enter contact.whatsapp with country code. The next choices are contact.email and contact.phone.
- Without contact details, Copy enquiry copies a draft or shows selectable text if the clipboard is unavailable. It does not send a message.
