# Aurelle • Lens and lobby update

Apply over Batch 2. Save any local changes first, extract the archive and merge app and components into the project folder containing package.json. Replace the seven matching files, preserving unrelated files. No new packages or environment changes are required.

Run npm.cmd run build, then npm.cmd run start for a local production check. Verify the desktop lens over the hero heading, walk forward until the form appears and scroll back up to return to the lobby. Test Contact from the header, the mobile menu, and the direct /#contact URL. The lobby itself is now /#lobby.

The glass cursor uses an SVG backdrop filter to magnify live content in compatible desktop browsers. Other browsers may show only the glass ring. Touchscreens, reduced motion, forced colours and text fields retain native interaction.

For future adjustments, route.end and depth() in components/sections/arcadeScene.ts control the final view. The 350svh distance and ac-enter animation in components/sections/contact.css control the walk length and reveal. The lens diameter is 86 pixels in components/ui/Pointer.tsx and app/finishing.css. Keep these values matched.

Local production build and Chromium desktop and mobile checks passed with WebGL and software rendering. The live deployment has not been changed.
