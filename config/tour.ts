import { experience } from "./experience";
import { siteConfig } from "./site";

export const tour = {
  enabled: siteConfig.features.enable3DExperience,
  model: "/experience/courtyard.glb",
  title: experience.title,
  // Set to false to remove the moving doors and water for a client GLB.
  courtyardDetails: true,
  credit: "3D concept",
  description:
    "A courtyard villa with a reflecting pool, sliding glass doors and a double-height lounge.",
  chapters: ["Pool terrace", "Entrance", "Living room"],
  // Each point is [x, height, z] in metres. Negative z is inside.
  camera: [
    [7.4, 5.9, 21.3],
    [3.1, 3.6, 16.2],
    [0.75, 2.38, 11.6],
    [0.04, 1.78, 6.48],
    [0, 1.65, 2.14],
    [0, 1.61, -0.84],
    [0.41, 1.67, -1.56],
  ],
  lookAt: [
    [0, 3.08, -0.9],
    [0, 3.02, -1.15],
    [0, 2.86, -1.22],
    [0, 2.46, -2.6],
    [0, 2.18, -4.5],
    [-0.34, 2.28, -6.2],
    [-0.93, 1.93, -6.33],
  ],
};
