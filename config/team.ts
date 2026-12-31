// Replace these fictional people and images together before a client launch.
export const teamNotice = "Sample profiles · AI portraits";

export type Member = {
  name: string;
  role: string;
  portrait: string;
  bio: string;
  preparation: string;
  // Optional public business email, used before the shared office contacts.
  email?: string;
};

export const team: Member[] = [
  {
    name: "Arjun Mehra",
    role: "Development Director",
    portrait: "/team/arjun.webp",
    bio: "Arjun helps landowners explore what might work on a site. He compares possible uses for the plot and maps out what the team needs to check before design begins.",
    preparation: "Share the location, approximate plot size and what you hope to build.",
  },
  {
    name: "Meera Kapoor",
    role: "Design Lead",
    portrait: "/team/meera.webp",
    bio: "Meera works with families on floor plans and interiors. She starts with how you use each room, then studies daylight, privacy and the materials you enjoy living with.",
    preparation: "Bring a floor plan if you have one, a few reference images and a list of rooms you need.",
  },
  {
    name: "Karan Sethi",
    role: "Client Relations Manager",
    portrait: "/team/karan.webp",
    bio: "Karan is your first contact for project enquiries and visits. He arranges a conversation with the right person and follows up on questions after you meet.",
    preparation: "Mention the project that caught your eye and a convenient time to speak.",
  },
];
