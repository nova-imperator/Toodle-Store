// Festival looks the owner can switch on from Admin → Festival themes (one at a time).
// To add a festival: add an entry here; the admin page and the shop pick it up automatically.

/** What hangs on the garland under the header. */
export type Motif = "bulb" | "diya" | "marigold" | "crescent" | "star" | "lantern" | "flag" | "rakhi";
/** What drifts down (or, for balloons, up) the page. */
export type Particle = "snowflake" | "dot" | "petal" | "spark" | "powder" | "confetti" | "star" | "balloon";

export interface Festival {
  name: string;
  greeting: string;
  /** Short description shown in the admin. */
  look: string;
  /** Top strip and greeting colour; must be dark enough for white text. */
  deep: string;
  colors: string[];
  motifs: Motif[];
  particles: Particle[];
}

const TRICOLOUR = {
  look: "Saffron, white and green flags with confetti",
  deep: "#1b6e35",
  colors: ["#ff9933", "#ffffff", "#138808"],
  motifs: ["flag"] as Motif[],
  particles: ["confetti"] as Particle[],
};

export const FESTIVALS = {
  christmas: {
    name: "Christmas", greeting: "Merry Christmas", look: "Twinkling lights and falling snow", deep: "#a3211a",
    colors: ["#e8382d", "#3fa34d", "#ffc72c", "#1f7fe0"], motifs: ["bulb"], particles: ["snowflake", "dot"],
  },
  new_year: {
    name: "New Year", greeting: "Happy New Year", look: "Gold stars and party confetti", deep: "#1d2b53",
    colors: ["#e0a010", "#1f7fe0", "#e8382d", "#8a5bd6"], motifs: ["star", "flag"], particles: ["confetti", "spark"],
  },
  republic_day: { name: "Republic Day", greeting: "Happy Republic Day", ...TRICOLOUR },
  holi: {
    name: "Holi", greeting: "Happy Holi", look: "Colourful flags and soft clouds of gulal", deep: "#b01e63",
    colors: ["#ec3a8b", "#ffc72c", "#25a9a0", "#8a5bd6", "#ff8a1e"], motifs: ["flag"], particles: ["powder", "dot"],
  },
  eid: {
    name: "Eid", greeting: "Eid Mubarak", look: "Crescent moons, stars and lanterns", deep: "#0f6b54",
    colors: ["#d99a12", "#17916f", "#e8b53a"], motifs: ["crescent", "star", "lantern"], particles: ["star", "spark"],
  },
  independence_day: { name: "Independence Day", greeting: "Happy Independence Day", ...TRICOLOUR },
  raksha_bandhan: {
    name: "Raksha Bandhan", greeting: "Happy Raksha Bandhan", look: "Hanging rakhis and flower petals", deep: "#8e2a6b",
    colors: ["#d63a6a", "#e8a317", "#8a3fa0"], motifs: ["rakhi", "marigold"], particles: ["petal"],
  },
  ganesh_chaturthi: {
    name: "Ganesh Chaturthi", greeting: "Happy Ganesh Chaturthi", look: "Marigold garland and petals", deep: "#a83a12",
    colors: ["#ff8a1e", "#f5b301", "#d8342a"], motifs: ["marigold"], particles: ["petal"],
  },
  navratri: {
    name: "Navratri", greeting: "Happy Navratri", look: "Marigolds, bright flags and petals", deep: "#97244f",
    colors: ["#e8382d", "#f5b301", "#3fa34d", "#c22f7d"], motifs: ["marigold", "flag"], particles: ["petal", "confetti"],
  },
  diwali: {
    name: "Diwali", greeting: "Happy Diwali", look: "Glowing diyas, marigolds and sparkles", deep: "#6d1f4f",
    colors: ["#f5a301", "#ff7a1a", "#d8342a"], motifs: ["diya", "marigold"], particles: ["spark", "petal"],
  },
  childrens_day: {
    name: "Children's Day", greeting: "Happy Children's Day", look: "Party flags and floating balloons", deep: "#1660ad",
    colors: ["#e8382d", "#1f7fe0", "#ffc72c", "#3fa34d"], motifs: ["flag"], particles: ["balloon"],
  },
} satisfies Record<string, Festival>;

export type FestivalKey = keyof typeof FESTIVALS;

export const isFestivalKey = (v: unknown): v is FestivalKey => typeof v === "string" && Object.hasOwn(FESTIVALS, v);