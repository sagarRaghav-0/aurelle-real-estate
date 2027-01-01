// Run with Node after replacing the corresponding source photography.
// A recent Next.js installation supplies sharp locally.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
await mkdir("public/compact", {recursive:true});
const jobs = [
  ["contact/neem-wide", "stone", 1260, null, 83],
  ["contact/neem-garden", "garden", 1060, null, 80],
  ["contact/limestone", "paving", 640, null, 80],
  ["projects/loft", "glass", 800, null, 78],
  ["experience/courtyard-house","courtyard",930,941,85],
  ["projects/arcade","arcade",1140,941,84],
  ["projects/loft","loft",1140,941,84],
];
for(const [source, name, width, height, quality] of jobs){
  await sharp("public/"+source+".webp").resize(width,height,{withoutEnlargement:true})
    .webp({quality,effort:5}).toFile("public/compact/"+name+".webp");
}
