# Aurelle · House cursor and layout update

Apply this update to your existing Aurelle Next.js project. It includes the mobile optimisations from the earlier update. You only need this ZIP. It leaves your configuration, project data, slide timing, email and installed dependencies in place.

## Install on Windows

1. Stop the local server with Ctrl+C. Save a backup of any local edits, particularly in files that have matching names in the ZIP.
2. Extract the ZIP to a temporary folder. Copy **app**, **components**, **public** and **scripts** together into the existing Aurelle folder containing **package.json**. Merge the folders and replace matching files. Keep all other files.
3. If present, the old **components/ui/textLens.ts** is now unused and can be removed. Both **enableCustomCursor** and **enableSmoothScroll** in **config/site.ts** should be true for the desktop effects.
4. From your existing project folder in the VS Code terminal, run the commands in order.

```powershell
npm.cmd run build
npm.cmd run start
```

Open [the production preview](http://localhost:3000). Stop it with Ctrl+C before using the development server again.

## Quick checks

- Move the mouse in a split-screen window. The house follows at a small offset. It hides on touch, with reduced motion, and when you edit a message. The normal pointer stays available.
- Choose Services. The drawing should line up with its controls. Use the rotation arrows and reset.
- Scroll down to the lobby. At the end, the contact form appears automatically. Use Contact from the menu to go directly there. Back to top returns to the hero.
- The form and footer share the same edges. Small phones stack the form. Very short screens, a larger system font or an expanded message can require some extra scrolling. The footer stays in the page flow so all links are reachable.
- Draft email opens a draft in your mail app. Copy enquiry provides a second way to use the message.

## Publishing

The preview is local. Use your normal GitHub and Vercel workflow to publish after reviewing the changes. This update does not change the deployment settings.
