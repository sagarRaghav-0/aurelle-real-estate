# Aurelle · Step 14 · Contact and footer

Extract the ZIP. Copy the two files from components/sections into the same folder in your project. Keep your current home page and configuration. No additional dependencies are needed after the Projects step.

## Connect the home page

Open app/page.tsx. Add the following import.

```tsx
import Contact from "@/components/sections/Contact";
```

Add this element just before the closing </main> tag, after Team. Keep it outside the showTeam condition.

```tsx
<Contact />
```

Run `npm.cmd run dev` in PowerShell from the project folder and select Contact in the navbar. Choose a project, edit the draft, then switch away and back. Your edit stays in that tab until the page reloads. The existing project detail pages have their own enquiry section, so leave them unchanged.

## Enable real enquiries

Open config/site.ts. Use the client's approved public business details.

- Set contact.whatsapp to the international number with country code and set features.showWhatsapp to true to show Open WhatsApp.
- Set contact.email to show Draft email. Set contact.phone to show Call the team.
- If both messaging options are empty or disabled, Copy enquiry lets visitors copy the draft. If clipboard access is unavailable, the message is selected for manual copying.
- Use contact.address for the office address. The footer otherwise uses location. Fill in social links with complete HTTPS URLs. Empty entries remain hidden.
- The project selector uses title, detail, detailAlt and enquiry from config/projects.ts. The first project is selected initially. Keep the portrait images in public/projects. General enquiry uses the first photo for illustration.
- A draft opens in the visitor's own app. Visitors review it and send it there. This section has no server, inbox or lead database. Never put passwords or API keys in the public configuration.

Before publishing, check the destinations on a phone, verify all profiles and images with the business and confirm a test enquiry reaches the intended recipient. The separate offline preview uses demo settings and does not read changes on your laptop.
