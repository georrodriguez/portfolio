export interface ArtworkItem {
  id: string;
  title: string;
  category: "ILLUSTRATION" | "CHARACTER DESIGN" | "SKETCH";
  year: string;
  imageUrl: string;
  description: string;
}

export interface BotItem {
  id: string;
  name: string;
  faction: "TASK FORCE 141" | "KORTAC" | "ORIGINAL";
  pov: "ANYPOV" | "FEMPOV";
  tagline: string;
  imageUrl: string;
  janitorUrl: string;
  openingScene?: string;
  scenarioNotes?: string;
}

export const PROFILE_CONFIG = {
  brandMain: "SPECTRAL",
  brandAccent: "BUNNY",
  handle: "GEO // FULL-STACK CREATOR",
  heroImage: "/bg-task-force.jpg",
  vgenUrl: "https://vgen.co/geointense",
  vgenStatus: "COMMISSIONS // OPEN",
  janitorProfileUrl: "https://janitorai.com/",
};

export const ARTWORKS: ArtworkItem[] = [
  {
    id: "art-01",
    title: "Nightara Splash art",
    category: "ILLUSTRATION",
    year: "2026",
    imageUrl: "/portfolio-01.png",
    description: "Full character sheet & monochrome mood exploration.",
  },
  {
    id: "art-02",
    title: "Splash art",
    category: "ILLUSTRATION",
    year: "2026",
    imageUrl: "/portfolio-02.png",
    description: "High-contrast digital brushwork and expression sheet.",
  },
];

export const JANITOR_BOTS: BotItem[] = [
  {
    id: "bot-01",
    name: 'SIMON "GHOST" RILEY',
    faction: "TASK FORCE 141",
    pov: "ANYPOV",
    tagline:
      "Safehouse extraction gone wrong. Heavy rain, guarded silence, slow burn.",
    imageUrl: "/bg-task-force.jpg",
    janitorUrl: "https://janitorai.com/",
  },
  {
    id: "bot-02",
    name: "KÖNIG // KORTAC ARCHIVE",
    faction: "KORTAC",
    pov: "FEMPOV",
    tagline:
      "Post-mission debrief behind closed doors. Possessive tension & dark romance.",
    imageUrl: "/bg-task-force.jpg",
    janitorUrl: "https://janitorai.com/",
  },
];
