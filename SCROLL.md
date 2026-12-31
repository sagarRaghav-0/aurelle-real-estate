# Aurelle | Scroll-controlled text

Open Aurelle-Scroll-Preview.html in a browser to try the change. Start at the top. Scroll down until the Courtyard House caption is partly visible. Reverse a little, stop, then continue to About. Try the same thing in the middle of the paragraph. The preview includes only Home and About in its navigation. No replay control is needed.

## Install in your project

1. Start with the working Step 7 villa reveal or either version of the About comparison. Right-click the new ZIP in Windows, select **Extract All** and open the extracted folder.
2. Copy the files in the table to the matching paths inside the existing project containing package.json. Merge folders and keep any other files. Compare local edits before replacing a customised file.
3. If you already have the comparison slider, keep your existing `config/about.ts`, `components/sections/About.module.css` and `public/about` directory. If you're on Step 7, copy the included versions of these three items too.
4. Run `npm run dev` and visit [localhost:3000](http://localhost:3000) or the address in your terminal. Make a full refresh after copying. This uses the existing GSAP packages, including SplitText from GSAP 3.15.1. No new package is required for the current Aurelle project.

| File | Purpose |
| --- | --- |
| components/animations/scrollText.ts | Drives the text and villa from the scroll position. |
| components/animations/textMotion.css | Styles the navigation colour change, focus states, mobile menu and process dialog. |
| components/animations/RevealHeading.tsx | Replaces the previous one-time heading effect with a heading whose two phrases share the page motion. |
| components/experience/VillaReveal.tsx | Connects the hero, villa and caption, removing the previous overall fade on About. |
| components/sections/About.tsx | Connects the section label, heading, paragraph, action and comparison captions. |

## What to expect

- The location, name and tagline start visible and move out of view as you scroll into the villa. They return as you scroll back to the top.
- The project category, name and image credit appear in sequence and return when you scroll back from About.
- The About text follows your scroll, line by line. The button and comparison labels finish before the bottom of the page. Tap or drag the slider as before.
- The fixed navigation stays readable as the text changes colour. The mobile menu and How we work panel animate on opening and closing because the page is stationary while they are open.
- Reduced motion displays the text immediately. On short screens the villa sits in the regular page flow.
- The process descriptions and villa are examples. Keep the AI credit until you replace the concept with approved client material.

## Reuse

Inside a section connected to setupReading, use `data-reveal=""` on a single label or button, `data-reveal="group"` on a wrapper whose children should enter one after another and `data-reveal="lines"` on plain paragraphs. Keep links and controls outside automatically split paragraphs. Edit the copy in config/about.ts, company information in config/site.ts and the villa settings in config/experience.ts.
