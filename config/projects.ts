import { experience } from "./experience";
import { siteConfig } from "./site";

export const slideDelay = 4500;

export type Project = {
  slug: string;
  title: string;
  category: string;
  location: string;
  status: string;
  image: string;
  alt: string;
  credit: string;
  detail: string;
  detailAlt: string;
  caption: string;
  headline: string;
  brief: string;
  scope: string;
  layout: string;
  design: { title: string; text: string }[];
  finishes: { name: string; colour: string; use: string }[];
  enquiry: string;
};

// These are fictional design briefs. Replace the examples with approved client work.
export const projects: Project[] = [
  {
    slug: "neem-arcade",
    title: "Neem Arcade",
    category: "Commercial",
    location: siteConfig.location,
    status: "Concept design",
    image: "/projects/arcade.webp",
    alt: "A corner office building with fluted sandstone piers, bronze windows and a tree-lined walkway.",
    credit: "AI concept",
    detail: "/projects/arcade-detail.webp",
    detailAlt: "Late afternoon light falls across a covered stone walkway beside the glass storefronts.",
    caption: "The colonnade at street level",
    headline: "A shaded walk along a busy corner.",
    brief: "How do you give each shop its own street presence while keeping a clear entrance for the offices upstairs? At Neem Arcade, a continuous covered walk connects the shopfronts. The office lobby sits at the curved corner, where you can find it from either street.",
    scope: "Retail and office development",
    layout: "Ground-floor retail and three office floors",
    design: [
      { title: "A place to pause", text: "The glazing sits back from the stone columns. That small change in depth gives people room to stop at a window in the shade while others walk past." },
      { title: "Room for changing tenants", text: "A regular row of window bays sets out the office floors. Partitions can meet the solid piers between windows, so a tenant can divide a floor into smaller rooms and keep daylight in each one." },
      { title: "A quieter entrance", text: "The rounded corner brings visitors to a separate lobby. Office arrivals have a direct route to the upper floors, even when the shops are closed." },
    ],
    finishes: [
      { name: "Sandstone", colour: "#cfaa7f", use: "Fluted piers catch narrow bands of afternoon light." },
      { name: "Bronze", colour: "#765039", use: "Slim window frames trace the curve of the corner." },
      { name: "Honed stone", colour: "#d6cbbc", use: "A continuous paving pattern ties the storefronts together." },
    ],
    enquiry: "How would you approach a mixed-use site like Neem Arcade?",
  },
  {
    slug: "courtyard-house",
    title: experience.title,
    category: "Private residence",
    location: siteConfig.location,
    status: "Concept design",
    image: experience.image,
    alt: experience.alt,
    credit: experience.credit,
    detail: "/projects/courtyard-detail.webp",
    detailAlt: "A view across the double-height sitting room towards the garden pool at dusk.",
    caption: "The view from the living room",
    headline: "A garden visible from both floors.",
    brief: "The brief calls for a family home with space for a large gathering and quieter rooms above it. A double-height living room faces the garden. From the upper landing, the view carries across the room to the trees beyond the pool.",
    scope: "House and landscape design",
    layout: "Two levels around a garden court",
    design: [
      { title: "A clear line of sight", text: "The stair follows one side of the room. Open treads leave a gap for light, and the centre of the ground floor stays free for seating." },
      { title: "A sheltered threshold", text: "The roof extends beyond the glass. Its timber lining continues outside, drawing the eye across the terrace to the reflecting pool." },
      { title: "Privacy upstairs", text: "The landing overlooks the garden while bedroom doors sit around the corner. Family members can move between rooms without crossing the open gallery." },
    ],
    finishes: [
      { name: "Oak", colour: "#aa7041", use: "The stair and the soffit share a warm timber finish." },
      { name: "Limestone", colour: "#d5c5b1", use: "Pale stone lines the walls beside the pool." },
      { name: "Dark bronze", colour: "#554639", use: "Narrow frames divide the tall panes facing the garden." },
    ],
    enquiry: "Could we discuss a home with a courtyard like this one?",
  },
  {
    slug: "walnut-suite",
    title: "The Walnut Suite",
    category: "Interior fit-out",
    location: siteConfig.location,
    status: "Concept design",
    image: "/projects/loft.webp",
    alt: "A sunlit sitting room with walnut shelves, a cream sofa and a sculptural pendant.",
    credit: "AI concept",
    detail: "/projects/walnut-detail.webp",
    detailAlt: "A cream reading chair between sheer curtains and illuminated walnut shelves.",
    caption: "The reading corner by the window",
    headline: "One room, two ways to spend the evening.",
    brief: "The room needs to work for conversation after dinner and for a quiet hour with a book. A long sofa faces the low table in the centre. A single armchair turns towards the window, just far enough away to feel like a room of its own.",
    scope: "Joinery, lighting and furnishings",
    layout: "Open living room with reading alcove",
    design: [
      { title: "A seat in the afternoon sun", text: "A sheer curtain filters the western light. The chair sits at an angle to the glass, close to a small table with space for a cup and an open book." },
      { title: "Storage within reach", text: "The bookcase steps back above closed cabinets. Everyday objects stay behind doors, leaving a few generous spaces for books and ceramics." },
      { title: "Light at two heights", text: "A paper pendant lights the coffee table. Concealed strips under the shelves give the far end of the room its own softer glow." },
    ],
    finishes: [
      { name: "Walnut", colour: "#785039", use: "Continuous grain runs through the full-height joinery." },
      { name: "Linen", colour: "#e6d4be", use: "Sheer panels diffuse the direct afternoon light." },
      { name: "Bouclé", colour: "#c3b29a", use: "A textured upholstery softens the curved reading chair." },
    ],
    enquiry: "Could we discuss the joinery and lighting for a living space like The Walnut Suite?",
  },
];
