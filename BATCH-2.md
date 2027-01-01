# Aurelle • Batch 2

This cumulative update includes Batch 1. Apply it once over the existing Aurelle project. It uses the project's current dependencies.

## Install on Windows

1. Open your Aurelle folder in VS Code. Check git status and save a backup of any local changes first.
2. Extract the ZIP to a temporary folder. Copy app, components, config and public into the folder containing package.json. Merge the folders and replace matching files. Keep the other files in each folder. If you edited matching files locally, compare and merge those changes before replacing them.
3. Review config/site.ts. Your configured enquiry address becomes public. Email actions open a draft for the visitor to send. No email service credentials are required.
4. Run npm.cmd run build in the VS Code terminal. Once it succeeds, run npm.cmd run start and check the home and project pages locally. Stop any dev server using the same port first.
5. Review git status, including new icons and public/share images. Commit and push the intended changes through your usual GitHub and Vercel production workflow.

## Check production

The default public URL is https://aurelle-real-estate.vercel.app. No environment change is needed unless NEXT_PUBLIC_SITE_URL is already set to another address. Use your production domain there if the domain changes and rebuild. Development and Vercel preview builds discourage indexing.

After deployment, open /robots.txt, /sitemap.xml, /favicon.ico and /share/aurelle.jpg on the live domain. The sitemap should list the homepage and all three projects. Test a project link in a social preview tool and check one enquiry draft on your phone. The four JPEGs in public/share are the images provided to social platforms. Platforms may cache old previews.

## Local verification

- The production build and TypeScript checks passed. The test workspace had an extra parent lockfile, which triggered a workspace-root warning.
- Chromium desktop and mobile tests covered navigation, themes, swipe, galleries, the corridor skip, enquiry drafts and copy fallback. No enquiry was sent.
- With JavaScript disabled, all four pages exposed titles, descriptions, canonical URLs, structured data and 1200 × 630 sharing images. The sitemap, robots file and three icons passed local checks.
- With an empty cache and WebGL disabled, the homepage transferred 1,468,849 bytes before this batch and 692,294 bytes after it at both tested widths (390 and 1440 pixels). This measures initial transfer before scrolling. Additional assets load as sections approach. Live performance will vary.
- An unknown project URL showed the missing-page state with noindex but returned HTTP 200 during streaming. The sitemap includes only valid project URLs.
- These checks used a local production build. The live site still needs the update and a post-deployment check.

## Reuse for clients

Edit config/site.ts and config/projects.ts for branding and content. Adapt the descriptions and image text in config/seo.ts to the actual projects. The current metadata identifies Aurelle as a portfolio of concept designs. Replace the static 1200 × 630 JPEGs in public/share and the three icons in app when changing brands. New project slugs use their own project image until you add a matching card entry and JPEG.
