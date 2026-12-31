# Aurelle | Open arch entrance

This update is for the Aurelle project pages. It replaces the closed-door introduction. All three project views use the existing hero photo, with a different near arch for each location and dedicated portrait assets for phones.

## Install on Windows

1. Back up any local edits. Right-click the ZIP and choose Extract All.
2. Merge components and public into the Aurelle root folder containing package.json. Keep the other files in both folders.
3. If the old gate is already installed, keep your own ProjectStory.tsx. Only Entrance.tsx and entrance.css need replacing. Add archMesh.ts next to those files and copy public/arches. The old public/gates images are unused.
4. If you skipped the old gate, use the included ProjectStory.tsx. If you customised that file, instead add the following import and wrap only the existing hero header. Keep the overview and remaining sections outside the wrapper.

```tsx
import Entrance from "./Entrance";
```

```tsx
<Entrance slug={item.slug} title={item.title} image={item.image}>
  {/* Your complete original header goes here. */}
</Entrance>
```

5. Run `npm.cmd run dev` from your project folder in PowerShell. Open Projects, select View project and scroll. No new packages are needed. The offline preview is separate from the Next.js project.

## Motion

The camera approaches the illuminated opening. The close arch passes out of frame as the project image fills the viewport. The image holds still before the category, title and links rise into view. Scrolling backwards reverses the sequence. A quick scroll shortens the apparent pause because all phases follow scroll position.

The intro uses WebGL for a textured architectural mesh with a recessed opening and floor. A CSS fallback handles devices without WebGL. Reduced motion, short windows under 440px high and unknown project slugs get the standard hero. Skip intro jumps to the title. The hero fills the screen, so its edges crop on different aspect ratios. Use the enlarge button to see the entire original photo.

## Adjust for a client

- In components/projects/entrance.css, the height of 275svh includes a screen of content plus 175svh for scrolling. Increase the height for a slower walk.
- In components/projects/Entrance.tsx, the turn through the arch ends at .61 of scroll progress. The title rises from .76 to .965. Keep a gap for the still view.
- Map project slugs to designs in the arches object. Reuse neem-arcade, courtyard-house or walnut-suite to keep the geometry aligned. The six WebP assets have transparent openings. A new arch shape requires matching dimensions in archMesh.ts.
- The arches and showcase projects are AI concepts. The approach simulates depth using the existing photo. It does not model unseen rooms.
