# Aurelle | Project entrances

Install this update after the separate project pages. It keeps your existing slideshow delay and project configuration.

1. In Windows, right-click the ZIP and choose Extract All.
2. Open the actual project folder (C:\Users\PC\aurelle-real-estate) in VS Code. Merge the extracted components and public folders into the matching folders beside package.json.
3. Only components/projects/ProjectStory.tsx replaces an existing file. Back up any local edits first. The other files are new.
4. Run `npm.cmd run dev` in PowerShell if your server is stopped. Choose Projects, then View project. Scroll slowly down and back up.

If you customised ProjectStory.tsx, you can keep your file. Import Entrance from "./Entrance" and wrap only the existing hero header as shown below, leaving the overview and remaining sections outside it.

```tsx
<Entrance slug={item.slug} title={item.title} image={item.image}>
  {/* Keep your existing header and its contents here. */}
</Entrance>
```

The preview HTML is a separate offline demonstration. It does not go in the site. The actual app uses your existing Next.js project URLs.

## Reuse for clients

- The gate designs are AI concepts. Use approved images when the entrance must represent a real building.
- For new projects, add a slug and image path in the gates object in components/projects/Entrance.tsx. Place the WebP under public/gates. Use a straight-on, closed pair of doors with the seam exactly in the middle. Make sure both handles fit the narrow central crop on mobile.
- If a gate is missing or unconfigured, the original project header appears. Reduced-motion mode and windows shorter than 480 pixels skip the introduction.
- In components/projects/entrance.css, the 245svh entry height includes one 100svh screen plus 145svh of scroll. Increase it to slow the reveal, or reduce it to shorten the effect. Keep it above 100svh.
- The sticky stage uses normal browser scroll. Avoid adding overflow hidden or auto to its ancestors.
