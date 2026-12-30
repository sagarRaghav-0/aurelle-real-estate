import { siteConfig } from "./site";

// Replace the three files together for each development.
// Keep this label on the supplied portfolio footage.
export const film = {
  enabled: siteConfig.features.enable3DExperience,
  source: "/film/house.mp4",
  mobileSource: "/film/house-mobile.mp4",
  poster: "/film/opening.webp",
  project: "Corner House",
  label: "Film study",
  description:
    "A filmed exterior tour of a two-storey corner house, from a tree-lined approach in daylight to the illuminated balconies at dusk.",
  // Each stop gets the same share of the scroll distance and film.
  screens: 9,
  scenes: [
    {
      title: "The approach",
      copy: "A canopy of trees frames the entrance. The upper floor reaches out over the front steps.",
    },
    {
      title: "Around the corner",
      copy: "Glass wraps around the balcony, opening the view onto both streets.",
    },
    {
      title: "From above",
      copy: "Seen from the air, the stepped roof follows the curve of the plot.",
    },
    {
      title: "The evening façade",
      copy: "As daylight fades, the windows draw a line of light across the upper floor.",
    },
    {
      title: "At the threshold",
      copy: "A recessed entrance shelters the front door beneath a softly lit ceiling.",
    },
    {
      title: "At dusk",
      copy: "From across the street, the glow of the rooms brings the whole house into view.",
    },
  ],
};
