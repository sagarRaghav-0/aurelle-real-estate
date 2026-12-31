# Aurelle · Contact walkthrough update

## Update your existing project

1. Extract the ZIP. In the project folder containing package.json, merge the included components and public folders. If you customised the three section files, back them up first.
2. Replace components/sections/Contact.tsx, components/sections/contact.css and components/sections/corridor.ts together.
3. Check that public/contact/neem-wide.webp is present. Keep your existing public/projects/arcade-detail.webp for portrait screens. Keep the current Navbar, home page and site configuration.
4. If your development server is stopped, run `npm.cmd run dev`. Refresh with Ctrl+F5 and open Contact.

No package installation is required. The standalone HTML preview runs separately and uses demo contact settings.

## What changed

The desktop view uses an AI-generated 1923 × 818 interpretation of the original Neem Arcade passage. Portrait screens use the original project image. The camera makes a shallower move so the near columns retain detail. Screens larger than the source can still show softness. Both views use still images. The projection is an estimate of perspective.

The final section reserves space for the footer. When the screen cannot fit the navbar, contact details and footer together, the bar moves up with the page and returns on reverse scroll. Your existing navbar component is unchanged.

## Check the result

- Scroll through the arch and back in each theme. Use Skip to enquiry to jump directly to the form.
- Scroll all the way to the bottom and check the Contact label and project selector. Resize the window or rotate your phone and scroll back up.
- With reduced motion enabled, or in windows shorter than 480 pixels, the form appears without a walkthrough. Browsers without WebGL use a small zoom.

The wide view is paired with the original neem-arcade slug and /projects/arcade-detail.webp detail path in config/projects.ts. If you give that project a new detail path, the section uses the new project image with the simple zoom. When adapting this for a client, replace the concept visuals with approved project photography.
