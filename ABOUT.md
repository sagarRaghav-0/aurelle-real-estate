# Aurelle | About

Use this update with the simple Courtyard House reveal from Step 7. The separate HTML preview opens at About. Select the Aurelle wordmark to return to the beginning and scroll through the reveal again. The preview menu includes only Home and About. The update leaves the site's navigation unchanged.

## Install on Windows

1. In File Explorer, right-click the downloaded ZIP, select **Extract All** and open the extracted folder. Opening individual files directly from the ZIP can cause VS Code to report missing imports.
2. Open your existing Aurelle folder in VS Code. The project root contains package.json. Keep a copy of your current components/sections/About.tsx if you customised it.
3. Copy the extracted components, config and public folders into that root. Merge their contents. Replace only components/sections/About.tsx. Your other files stay where they are.
4. Start the project with `npm run dev` if it is stopped. Open [localhost:3000](http://localhost:3000) or the address in the terminal and select About. No new packages are required.

## Files

| File | What it does |
| --- | --- |
| `components/sections/About.tsx` | Replaces the About text block and preserves the existing section ID and fade. |
| `components/sections/About.module.css` | Sets the layout, theme colours and comparison control styles. |
| `config/about.ts` | Holds the sample copy, process steps and paired image settings. |
| `public/about/courtyard-elevation.svg` | Contains the decorative line study of the concept villa. It is unsuitable for building plans or measurements. |

## Try it

- Drag the dividing line across the villa, or tap **Drawing** and **AI visualisation** to see each view. With the slider focused, use the arrow keys, Home and End.
- Select **How we work** and close it with the cross or Escape. Switch themes and try a narrow screen.
- If the drawing is blank, open [the drawing](http://localhost:3000/about/courtyard-elevation.svg) on the local server and check that public/about is directly below the project root.

## Reuse for a client

The process and wording are examples for this portfolio. Confirm what the actual business does before publishing. Keep the concept image labelled as an AI visualisation. The component reads the business name and location from config/site.ts. The introduction in config/about.ts is followed by the location automatically when present. The description in config/site.ts still controls the page metadata.

The optional **Talk to our team** link in the dialog uses the first configured contact method. It checks WhatsApp when features.showWhatsapp is true, then phone and finally email. Enter a full international phone number, including country code. If all fields are blank, there is no link.

For another building, use a new image path in config/experience.ts. The comparison turns into a single image if its path no longer matches pairedImage. Set drawing to an empty string when you have no matching drawing, including when replacing an image under the same filename. For a new comparison, set pairedImage to the new image URL and use an aligned SVG with a transparent background and the same 1672 by 941 proportions. Update drawingLabel, imageLabel, project title, credit and alternative text. Disabling the Step 7 experience hides the About illustration as well.

The update covers About only. Services, Projects, Team and Contact remain separate sections.
