# Aurelle final update

This ZIP updates the existing Aurelle project. It works on the GitHub version with Batch 2 and on the version with the earlier Lens and Lobby update. You only need this ZIP. Your existing branding, contact details, project descriptions and dependencies stay in place.

## Install on Windows

1. Open your existing Aurelle folder in VS Code and stop any running development server with Ctrl+C. Check `git status --short`. Save any uncommitted edits, especially in files you are about to replace.
2. Extract the ZIP to a temporary folder. Copy **app**, **components**, **public** and **scripts** into the folder that contains your existing **package.json**. Merge folders and replace matching files. Keep other files. Compare any local edits to matching files before replacing them.
3. Check that **components/ui/textLens.ts** and **public/compact/garden.webp** are in the project. There should be no extra nested app folder.
4. In the VS Code terminal run these commands one at a time. The second starts the production preview after the first succeeds.

```powershell
npm.cmd run build
npm.cmd run start
```

Open [localhost](http://localhost:3000). If port 3000 is busy, stop the other server or start the preview with `npm.cmd run start -- -p 3001`. No new packages are needed for a working install.

## What to check

- Move a mouse or trackpad over the word “homes” in About. The letters inside the circle should be twice the size. Headings use gentler magnification. The pointer stays native while editing, dragging or using a dialog. Touch scrolling and pinch zoom remain native.
- Try **Explore projects**, swiping the carousel, opening a project and rotating a phone. Portrait screens use the tall arches. Landscape screens use wide arches.
- Choose **Contact** from the menu to go straight to the enquiry. Scrolling through the lobby instead brings up the form in its last frame. Reverse scrolling restores the walk.
- Try changing the project and coming back to a draft. **Draft email** opens the visitor’s mail app. The visitor chooses when to send. If clipboard access fails, the visitor can select the draft manually.

## Release

Stop the preview with Ctrl+C. Review `git status --short` and `git diff`. If the changes shown are the ones you intend to publish, use your usual GitHub workflow. For an otherwise clean project on its deployment branch, run the following commands individually. Check the staged file list before committing.

```powershell
git add -- app components public/compact scripts/compact-images.mjs
git diff --cached --stat
git commit -m "Magnify text on hover and streamline mobile scrolling and the lobby"
git push
```

If Vercel is connected to that branch, check the new deployment and refresh [Aurelle](https://aurelle-real-estate.vercel.app/) after it finishes. The ZIP itself changes nothing online.

## Maintenance

- Set cursor zoom in **components/ui/textLens.ts** and circle size in **app/finishing.css**. The switch is **enableCustomCursor** in **config/site.ts**.
- The seven smaller WebP files are included. After replacing original images under the same names, regenerate the smaller files with `node scripts/compact-images.mjs` from the project root in an installation with Sharp available. If you rename a file, update the mappings in the script, **components/ui/ProjectPicture.tsx** and **components/sections/arcadeScene.ts** as applicable.
- Keep concept and sample team labels until a client supplies approved project and staff information.

## Local testing

The production build and TypeScript checks passed. Chromium tests covered the homepage and three project pages at 23 viewport sizes from 320 to 2560 pixels wide. Interaction checks covered touch swiping, navigation, themes, magnification, reduced motion, enquiry drafts, rotation, and the walk with and without WebGL. No email was sent.

Compared with the previous lens and lobby update, transfer on an emulated 390 × 844 touch screen dropped from 695,288 to 512,506 bytes on initial load and from 3,286,705 to 1,610,930 bytes after scrolling through the homepage. The test used a local production server, a cold cache, 3× pixel density, 4× CPU slowdown and WebGL disabled. Results on physical devices and Vercel vary. The comparison measures transfer size only.

The sitemap, icons, four social previews, canonical links and project galleries also passed local checks. An existing Next.js streaming behavior remains on unknown project addresses. The site shows a missing-page state and a noindex directive, though the HTTP status in this build can be 200.
