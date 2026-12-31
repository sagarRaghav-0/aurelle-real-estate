# Step 9 | Services

Start from the Aurelle version with reversible text and the About comparison. The preview opens at Services. Use Home or About to try the whole scroll.

1. Right-click the ZIP in Windows and choose Extract All.
2. Merge app, components, config and public into the project folder containing package.json. Keep existing unrelated files.
3. Only app/page.tsx and components/animations/scrollText.ts replace earlier files. If you customised them, use the two changes below instead of replacing your copies.
4. Run `npm run dev`. Choose Services in the navbar and tap any of the three options. Try the theme switch and scroll both ways.

### Custom projects

- In app/page.tsx add `import Services from "@/components/sections/Services";` and insert `<Services />` after `<About />`.
- In components/animations/scrollText.ts change the navbar check from `if (bar)` to `if (bar && root.id === "about")`. This keeps the navigation animation from running twice.

Edit the three sample offerings in config/services.ts to match your client's business. Keep titles unique. The decorative architectural drawings in public/services are illustrative concepts. They do not represent completed projects.

The remaining Projects, Team and Contact sections are separate steps.
