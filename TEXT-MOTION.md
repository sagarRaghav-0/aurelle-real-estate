# Aurelle | About heading

This adds a one-time heading reveal to the About section with the Courtyard House comparison. The wordmark, body text, buttons and villa keep their existing behaviour.

## If you installed the comparison slider already

1. In Windows, right-click the ZIP and select **Extract All**. Keep VS Code open on the project folder containing package.json.
2. Copy the new `components/animations/RevealHeading.tsx` to that exact path in the project.
3. Replace only `components/sections/About.tsx` with the copy provided. To keep custom changes, use the small edit shown below.
4. Keep your CSS, config and public folders as they are. Run `npm run dev` and scroll down to About. The heading animates on its first appearance. Reload to see it again.

## If you still have the plain Step 7 About block

The ZIP also contains the files for the comparison slider. Merge the components, public and config folders into your project. Replace the old About.tsx, keeping your other project files. See ABOUT.md for the copy, image and contact options. You can skip the earlier About ZIP.

## For a customised About component

Add the following import to the existing About.tsx after copying the new RevealHeading.tsx file.

```tsx
import RevealHeading from "@/components/animations/RevealHeading";
```

Replace the current heading element with this component. Keep the section's aria-labelledby value matched to the heading id.

```tsx
<RevealHeading
  id="about-heading"
  className={styles.title}
  title={about.title}
  emphasis={about.emphasis}
/>
```

## Timing and accessibility

In RevealHeading.tsx, duration sets the time each phrase takes in seconds. Stagger sets the delay between the start of the first and second phrase. The supplied values are 0.78 and 0.14 seconds. GSAP and ScrollTrigger are already used by Step 7.

The heading stays a single h2. Visitors with reduced motion enabled see it immediately. The offline preview includes a replay control for comparing the timing in both themes. The component on your site plays once per page load without adding a replay button.
