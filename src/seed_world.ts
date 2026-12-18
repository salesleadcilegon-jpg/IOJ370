import { ISLAND_LOGO_TITLE, loadSmtDashboardData } from "./smt_data.js";
import type {
  SmtAccountProfile,
  SmtAvatarAppearance,
  VoxelBlueprint,
  VoxelPart,
  WorldCreation,
  WorldPath,
  WorldProp,
  WorldStateSnapshot,
  WorldTerrainZone,
  WorldVillager,
} from "./types.js";
import { normalizeAndGroundBlueprint } from "./voxel_dsl.js";

interface BuildingTheme {
  wall: string;
  trim: string;
  roof: string;
  accent: string;
  door: string;
  hatColor: string;
  shirtColor: string;
  pantsColor: string;
}

const BUILDING_THEMES: BuildingTheme[] = [
  {
    wall: "#f5efe1",
    trim: "#4c82d4",
    roof: "#3c5473",
    accent: "#5ce6db",
    door: "#6e4328",
    hatColor: "#4c82d4",
    shirtColor: "#f5efe1",
    pantsColor: "#2f3a4d",
  },
  {
    wall: "#f4ead7",
    trim: "#cc6c47",
    roof: "#b85c40",
    accent: "#f4c44e",
    door: "#694324",
    hatColor: "#df5246",
    shirtColor: "#f4c44e",
    pantsColor: "#394a6d",
  },
  {
    wall: "#eef4f0",
    trim: "#47b0a3",
    roof: "#2d7d74",
    accent: "#96d65f",
    door: "#8f5e36",
    hatColor: "#47b0a3",
    shirtColor: "#58ad52",
    pantsColor: "#3b4048",
  },
  {
    wall: "#f7f3eb",
    trim: "#656d7d",
    roof: "#434854",
    accent: "#ffb642",
    door: "#70492c",
    hatColor: "#ffb642",
    shirtColor: "#434854",
    pantsColor: "#4b4f59",
  },
  {
    wall: "#f0eff8",
    trim: "#5b63b8",
    roof: "#454c7a",
    accent: "#ec8db0",
    door: "#5c3b20",
    hatColor: "#9370cf",
    shirtColor: "#5b63b8",
    pantsColor: "#2c3140",
  },
  {
    wall: "#f7f1e3",
    trim: "#84b082",
    roof: "#58875b",
    accent: "#f6d55c",
    door: "#7a4e2d",
    hatColor: "#58ad52",
    shirtColor: "#ec8438",
    pantsColor: "#4a433d",
  },
];

const SKIN_TONES = ["#f4cba6", "#eab586", "#d99866", "#9e5e36", "#fae0cb"];
const HAIR_STYLES = ["short", "parted", "bob", "curly", "spiky", "ponytail", "long"];
const HAIR_COLORS = ["#242024", "#4a3121", "#7a4b2a", "#c9823b", "#242024", "#4a3121"];
const EYE_STYLES = ["classic", "happy", "glasses", "classic", "starry", "shades"];
const TOP_STYLES = ["hoodie", "jacket", "tee", "suit", "striped", "tunic"];
const BOTTOM_STYLES = ["jeans", "cuffed", "cargo", "jeans", "shorts"];
const ROLES: WorldVillager["role"][] = [
  "commuter",
  "explorer",
  "artist",
  "student",
  "baker",
  "gardener",
];

function buildInitialAvatar(acct: SmtAccountProfile, index: number): SmtAvatarAppearance {
  const theme = BUILDING_THEMES[index % BUILDING_THEMES.length];
  return {
    name: acct.name.slice(0, 16),
    skin: SKIN_TONES[index % SKIN_TONES.length],
    hairStyle: HAIR_STYLES[index % HAIR_STYLES.length],
    hairColor: HAIR_COLORS[index % HAIR_COLORS.length],
    hatStyle: index % 3 === 0 ? "cap" : index % 5 === 0 ? "beanie" : "none",
    hatColor: theme.hatColor,
    eyeStyle: EYE_STYLES[index % EYE_STYLES.length],
    accessory: index % 4 === 0 ? "backpack" : index % 7 === 0 ? "scarf" : "none",
    accessoryColor: theme.accent,
    topStyle: TOP_STYLES[index % TOP_STYLES.length],
    topColor: theme.hatColor,
    bottomStyle: BOTTOM_STYLES[index % BOTTOM_STYLES.length],
    bottomColor: theme.pantsColor,
    shoeColor: "#262930",
  };
}

function formatCompactSalesSummary(acct: SmtAccountProfile): string {
  const furnipro = acct.furnipro ?? 0;
  const totalRp = new Intl.NumberFormat("id-ID").format(acct.totalWeeklySales);
  return `NIK ${acct.nik} · Furnipro ${furnipro} · Total Week Sales Rp ${totalRp}`;
}

function buildSmtBuildingBlueprint(acct: SmtAccountProfile, index: number): VoxelBlueprint {
  const theme = BUILDING_THEMES[index % BUILDING_THEMES.length];
  const variant = index % 4;
  const displayTitle = acct.displayName;
  const description = formatCompactSalesSummary(acct);

  const basePalette: Record<string, string> = {
    plinth: "#dcd6cb",
    trimStone: "#c7c0b4",
    wall: theme.wall,
    trim: theme.trim,
    roof: theme.roof,
    accent: theme.accent,
    door: theme.door,
    glass: "#b8e4f2",
    warmGlow: "#ffe29a",
    brass: "#d9a74a",
    leaf: "#58ad52",
    flower: theme.accent,
  };

  const ops: VoxelBlueprint["ops"] = [
    // Grounded foundation terrace (Y=0..2)
    { op: "box", x0: -7, y0: 0, z0: -6, x1: 7, y1: 2, z1: 6, color: "plinth" },
    // Front entry step pad (+Z faces street)
    { op: "box", x0: -3, y0: 0, z0: 6, x1: 3, y1: 1, z1: 8, color: "trimStone" },
  ];

  if (variant === 0) {
    // 2-story Modernist Shopfront Pavilion
    ops.push(
      { op: "hollowBox", x0: -6, y0: 2, z0: -5, x1: 6, y1: 12, z1: 5, wall: 1, color: "wall", trim: "trim" },
      { op: "box", x0: -7, y0: 7, z0: -6, x1: 7, y1: 8, z1: 6, color: "trim" },
      { op: "roofGable", x0: -7, yBase: 12, z0: -6, x1: 7, z1: 6, rise: 4, axis: "x", color: "roof", trim: "plinth" },
      // Front door & glowing storefront windows
      { op: "box", x0: -1, y0: 2, z0: 4, x1: 2, y1: 6, z1: 5, color: "door" },
      { op: "box", x0: 3, y0: 3, z0: 4, x1: 5, y1: 6, z1: 5, color: "warmGlow", emit: 1.0, mirrorX: true },
      { op: "box", x0: 2, y0: 9, z0: 4, x1: 5, y1: 11, z1: 5, color: "warmGlow", emit: 0.9, mirrorX: true },
      { op: "box", x0: -4, y0: 6, z0: 5, x1: 4, y1: 7, z1: 7, color: "accent" },
      // Planters flanking door
      { op: "box", x0: 4, y0: 2, z0: 5, x1: 6, y1: 3, z1: 7, color: "leaf", mirrorX: true },
    );
  } else if (variant === 1) {
    // Stepped Atrium Office Tower
    ops.push(
      { op: "hollowBox", x0: -6, y0: 2, z0: -5, x1: 6, y1: 10, z1: 5, wall: 1, color: "wall", trim: "trim" },
      { op: "hollowBox", x0: -4, y0: 10, z0: -4, x1: 4, y1: 16, z1: 4, wall: 1, color: "wall", trim: "trim" },
      { op: "roofPyramid", x0: -5, yBase: 16, z0: -5, x1: 5, z1: 5, color: "roof", trim: "brass" },
      // Panoramic glass lobby & upper windows
      { op: "box", x0: -1, y0: 2, z0: 4, x1: 2, y1: 6, z1: 5, color: "door" },
      { op: "box", x0: 3, y0: 3, z0: 4, x1: 5, y1: 7, z1: 5, color: "glass", emit: 0.65, mirrorX: true },
      { op: "box", x0: -2, y0: 11, z0: 3, x1: 3, y1: 14, z1: 4, color: "warmGlow", emit: 0.95 },
      { op: "box", x0: -4, y0: 7, z0: 5, x1: 4, y1: 8, z1: 7, color: "roof" },
    );
  } else if (variant === 2) {
    // Twin-Bay Terrace Atelier
    ops.push(
      { op: "hollowBox", x0: -6, y0: 2, z0: -5, x1: 6, y1: 13, z1: 5, wall: 1, color: "wall", trim: "trim" },
      { op: "box", x0: -7, y0: 13, z0: -6, x1: 7, y1: 14, z1: 6, color: "roof" },
      { op: "box", x0: -5, y0: 14, z0: -4, x1: 5, y1: 15, z1: 4, color: "leaf" },
      { op: "box", x0: -2, y0: 15, z0: -2, x1: 2, y1: 16, z1: 2, color: "flower", emit: 0.35 },
      // Arch doorway + double bay windows
      { op: "arch", cx: 0, y0: 2, cz: 5, halfSpan: 2, height: 5, depth: 2, axis: "z", color: "trim" },
      { op: "box", x0: -1, y0: 2, z0: 4, x1: 1, y1: 6, z1: 5, color: "door" },
      { op: "box", x0: 3, y0: 3, z0: 4, x1: 5, y1: 6, z1: 5, color: "warmGlow", emit: 1.0, mirrorX: true },
      { op: "box", x0: 2, y0: 9, z0: 4, x1: 5, y1: 11, z1: 5, color: "glass", emit: 0.65, mirrorX: true },
    );
  } else {
    // Corner Clockhouse / Studio Villa
    ops.push(
      { op: "hollowBox", x0: -6, y0: 2, z0: -5, x1: 6, y1: 11, z1: 5, wall: 1, color: "wall", trim: "trim" },
      { op: "roofGable", x0: -7, yBase: 11, z0: -6, x1: 2, z1: 6, rise: 4, axis: "z", color: "roof", trim: "plinth" },
      { op: "hollowBox", x0: 1, y0: 11, z0: -4, x1: 6, y1: 17, z1: 4, wall: 1, color: "trim", trim: "plinth" },
      { op: "roofPyramid", x0: 0, yBase: 17, z0: -5, x1: 7, z1: 5, color: "roof", trim: "brass" },
      { op: "box", x0: 3, y0: 13, z0: 3, x1: 5, y1: 15, z1: 4, color: "warmGlow", emit: 1.1 },
      // Door + storefront windows
      { op: "box", x0: -3, y0: 2, z0: 4, x1: 0, y1: 6, z1: 5, color: "door" },
      { op: "box", x0: -5, y0: 7, z0: 5, x1: 2, y1: 8, z1: 7, color: "accent" },
      { op: "box", x0: 2, y0: 4, z0: 4, x1: 5, y1: 8, z1: 5, color: "warmGlow", emit: 0.95 },
    );
  }

  return normalizeAndGroundBlueprint(
    {
      name: displayTitle,
      description,
      category: "building",
      scaleClass: "medium",
      palette: basePalette,
      ops,
      parts: [],
    },
    displayTitle,
  );
}

function buildRingPoints(radius: number, count: number, phaseOffset = 0): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    const theta = phaseOffset + (i / count) * Math.PI * 2;
    pts.push([Number((Math.cos(theta) * radius).toFixed(1)), Number((Math.sin(theta) * radius).toFixed(1))]);
  }
  return pts;
}

function buildPusatInformasiBlueprint(): VoxelBlueprint {
  const displayTitle = "Pusat Informasi J370";
  const palette: Record<string, string> = {
    plinth: "#e4dfd4",
    stepStone: "#cbc4b7",
    wall: "#f7f4ec",
    navy: "#27446e",
    teal: "#2aa79b",
    gold: "#f2c14e",
    door: "#613d22",
    glass: "#a7e6f5",
    warmGlow: "#ffe59e",
    boardBg: "#ffffff",
    leaf: "#58ad52",
  };

  const ops: VoxelBlueprint["ops"] = [
    // Terrace plinth + front entry stairs (+Z faces Area Tengah)
    { op: "box", x0: -6, y0: 0, z0: -5, x1: 6, y1: 2, z1: 5, color: "plinth" },
    { op: "box", x0: -3, y0: 0, z0: 5, x1: 3, y1: 1, z1: 7, color: "stepStone" },
    // Main pavilion hall
    { op: "hollowBox", x0: -5, y0: 2, z0: -4, x1: 5, y1: 10, z1: 4, wall: 1, color: "wall", trim: "navy" },
    // Canopy fascia + gable & cupola beacon
    { op: "box", x0: -6, y0: 9, z0: -5, x1: 6, y1: 10, z1: 5, color: "teal" },
    { op: "roofGable", x0: -6, y0: 10, z0: -5, x1: 6, z1: 5, yBase: 10, rise: 4, axis: "x", color: "navy", trim: "gold" } as never,
  ];
  // Clean typed roof + upper beacon + welcoming front arch & notice boards
  ops.pop();
  ops.push(
    { op: "roofGable", x0: -6, yBase: 10, z0: -5, x1: 6, z1: 5, rise: 4, axis: "x", color: "navy", trim: "gold" },
    { op: "box", x0: -2, y0: 13, z0: -2, x1: 2, y1: 15, z1: 2, color: "teal" },
    { op: "box", x0: -1, y0: 15, z0: -1, x1: 1, y1: 16, z1: 1, color: "gold", emit: 1.0 },
    // Front arched doorway + side illuminated windows + info marquee beam
    { op: "arch", cx: 0, y0: 2, cz: 4, halfSpan: 2, height: 5, depth: 2, axis: "z", color: "navy" },
    { op: "box", x0: -1, y0: 2, z0: 3, x1: 1, y1: 6, z1: 4, color: "door" },
    { op: "box", x0: 3, y0: 4, z0: 3, x1: 4, y1: 7, z1: 4, color: "warmGlow", emit: 1.0, mirrorX: true },
    { op: "box", x0: -4, y0: 7, z0: 4, x1: 4, y1: 8, z1: 6, color: "gold" },
    // Flanking announcement boards & planters
    { op: "box", x0: 4, y0: 3, z0: 4, x1: 5, y1: 6, z1: 5, color: "boardBg", emit: 0.45, mirrorX: true },
    { op: "box", x0: 4, y0: 2, z0: 4, x1: 5, y1: 3, z1: 6, color: "leaf", mirrorX: true },
  );

  return normalizeAndGroundBlueprint(
    {
      name: displayTitle,
      description: "Pusat Informasi J370 · Pengumuman Manager & Aplikasi Kalkulator Promo, T&C, Booster",
      category: "building",
      scaleClass: "medium",
      palette,
      ops,
      parts: [],
    },
    displayTitle,
  );
}

function buildFoodCourtBlueprint(): VoxelBlueprint {
  const displayTitle = "Food Court J370";
  const palette: Record<string, string> = {
    plinth: "#e5ded1",
    stepStone: "#ccc4b4",
    wall: "#fbf7ef",
    wood: "#b57c47",
    woodLight: "#deb07c",
    woodDark: "#7d4f28",
    brick: "#c76846",
    crimson: "#df5246",
    terracotta: "#b8583c",
    teal: "#2aa79b",
    navy: "#27446e",
    cyan: "#5ce6db",
    amber: "#ffb642",
    gold: "#f4c44e",
    white: "#ffffff",
    leaf: "#58ad52",
  };

  const ops: VoxelBlueprint["ops"] = [
    // Terrace plinth & front walkway pad
    { op: "box", x0: -8, y0: 0, z0: -5, x1: 8, y1: 1, z1: 6, color: "plinth" },
    { op: "box", x0: -6, y0: 0, z0: 6, x1: 6, y1: 0, z1: 8, color: "stepStone" },
    // Left Stall: Kedai Makanan Hangat
    { op: "hollowBox", x0: -7, y0: 2, z0: -4, x1: -1, y1: 7, z1: 1, wall: 1, color: "wall", trim: "wood" },
    { op: "box", x0: -6, y0: 2, z0: 1, x1: -2, y1: 3, z1: 2, color: "brick" },
    { op: "box", x0: -6, y0: 4, z0: 0, x1: -2, y1: 5, z1: 1, color: "amber", emit: 0.9 },
    { op: "box", x0: -8, y0: 7, z0: 1, x1: -1, y1: 8, z1: 3, color: "crimson" },
    { op: "box", x0: -8, y0: 8, z0: -5, x1: -1, y1: 9, z1: 1, color: "terracotta" },
    // Right Stall: Kedai Minuman Segar
    { op: "hollowBox", x0: 1, y0: 2, z0: -4, x1: 7, y1: 7, z1: 1, wall: 1, color: "wall", trim: "teal" },
    { op: "box", x0: 2, y0: 2, z0: 1, x1: 6, y1: 3, z1: 2, color: "woodLight" },
    { op: "box", x0: 2, y0: 4, z0: 0, x1: 6, y1: 5, z1: 1, color: "cyan", emit: 1.0 },
    { op: "box", x0: 1, y0: 7, z0: 1, x1: 8, y1: 8, z1: 3, color: "teal" },
    { op: "box", x0: 1, y0: 8, z0: -5, x1: 8, y1: 9, z1: 1, color: "navy" },
    // Center marquee & bridge arch connecting the two stalls
    { op: "box", x0: -1, y0: 6, z0: -1, x1: 1, y1: 8, z1: 0, color: "gold", emit: 0.75 },
    // Outdoor cafe tables, stools & colorful patio umbrellas
    { op: "box", x0: -5, y0: 2, z0: 4, x1: -3, y1: 3, z1: 5, color: "wood" },
    { op: "box", x0: -4, y0: 4, z0: 4, x1: -4, y1: 5, z1: 4, color: "woodDark" },
    { op: "box", x0: -6, y0: 6, z0: 3, x1: -2, y1: 6, z1: 6, color: "crimson" },
    { op: "box", x0: -5, y0: 7, z0: 4, x1: -3, y1: 7, z1: 5, color: "white" },
    { op: "box", x0: 3, y0: 2, z0: 4, x1: 5, y1: 3, z1: 5, color: "wood" },
    { op: "box", x0: 4, y0: 4, z0: 4, x1: 4, y1: 5, z1: 4, color: "woodDark" },
    { op: "box", x0: 2, y0: 6, z0: 3, x1: 6, y1: 6, z1: 6, color: "teal" },
    { op: "box", x0: 3, y0: 7, z0: 4, x1: 5, y1: 7, z1: 5, color: "white" },
    // Planters & warm patio lanterns
    { op: "box", x0: -8, y0: 2, z0: 4, x1: -7, y1: 3, z1: 5, color: "leaf", mirrorX: true },
    { op: "box", x0: -1, y0: 2, z0: 5, x1: -1, y1: 4, z1: 5, color: "woodDark", mirrorX: true },
    { op: "box", x0: -1, y0: 5, z0: 5, x1: -1, y1: 5, z1: 5, color: "amber", emit: 1.0, mirrorX: true },
  ];

  const parts: VoxelPart[] = [
    {
      name: "food_court_beacon",
      kind: "bob",
      speed: 2.0,
      amp: 0.35,
      pivot: [0, 12, 0],
      ops: [
        { op: "box", x0: -1, y0: -1, z0: -1, x1: 1, y1: 1, z1: 1, color: "gold", emit: 1.0 },
      ],
    },
  ];

  return normalizeAndGroundBlueprint(
    {
      name: displayTitle,
      description: "Food Court J370 · Pedagang Makanan & Minuman (Minimal Furnipro 5 · Bayar pakai Koin Sales)",
      category: "building",
      scaleClass: "medium",
      palette,
      ops,
      parts,
    },
    displayTitle,
    { keepPlinth: true },
  );
}

function buildKudaPutarBlueprint(): VoxelBlueprint {
  const displayTitle = "Kuda Putar J370";
  const palette: Record<string, string> = {
    plinth: "#ebe4d6",
    gold: "#f4c44e",
    brass: "#d9a74a",
    crimson: "#df5246",
    cream: "#fcf8ee",
    pink: "#ec8db0",
    sky: "#6fb7f0",
    amber: "#ffb642",
    mint: "#5ce6db",
    navy: "#27446e",
    white: "#ffffff",
  };

  const ops: VoxelBlueprint["ops"] = [
    // Stepped round carousel deck (top surface Y=3)
    { op: "cylinder", axis: "y", cx: 0, cz: 0, y0: 0, y1: 1, radius: 7, color: "plinth" },
    { op: "cylinder", axis: "y", cx: 0, cz: 0, y0: 2, y1: 2, radius: 6, color: "gold" },
    // Ornate central mirrored column (radius 1, height Y=3..13)
    { op: "cylinder", axis: "y", cx: 0, cz: 0, y0: 3, y1: 13, radius: 1, color: "brass" },
    { op: "ring", axis: "y", cx: 0, cz: 0, y0: 6, y1: 8, outerR: 2, innerR: 1, color: "cream" },
    // Illuminated marquee canopy rim & striped Pixar circus cone roof (bottom Y=14, gap of 1 above parts)
    { op: "ring", axis: "y", cx: 0, cz: 0, y0: 14, y1: 14, outerR: 7, innerR: 2, color: "gold", emit: 0.9 },
    { op: "cone", cx: 0, cz: 0, y0: 15, y1: 19, rBottom: 7, rTop: 2, color: "crimson" },
    { op: "ring", axis: "y", cx: 0, cz: 0, y0: 16, y1: 16, outerR: 5, innerR: 4, color: "white" },
    { op: "box", x0: -1, y0: 20, z0: -1, x1: 1, y1: 21, z1: 1, color: "gold", emit: 1.1 },
  ];

  // Local ops around pivot [0, 3, 0] -> world Y spans 4..12 (1-voxel clearance from deck Y=3 & roof Y=14!)
  const parts: VoxelPart[] = [
    {
      name: "carousel_horses_ring",
      kind: "spinY",
      speed: 0.95,
      pivot: [0, 3, 0],
      ops: [
        // Horse +X (Pink Pixar steed facing +Z)
        { op: "box", x0: 4, y0: 1, z0: 0, x1: 4, y1: 9, z1: 0, color: "brass" },
        { op: "box", x0: 4, y0: 3, z0: -1, x1: 4, y1: 4, z1: 1, color: "pink" },
        { op: "box", x0: 4, y0: 5, z0: 0, x1: 4, y1: 5, z1: 0, color: "gold" },
        { op: "box", x0: 4, y0: 5, z0: 1, x1: 4, y1: 6, z1: 2, color: "white" },
        { op: "box", x0: 4, y0: 2, z0: -1, x1: 4, y1: 2, z1: -1, color: "cream" },
        { op: "box", x0: 4, y0: 2, z0: 1, x1: 4, y1: 2, z1: 1, color: "cream" },
        // Horse -X (Sky Blue steed facing -Z)
        { op: "box", x0: -4, y0: 1, z0: 0, x1: -4, y1: 9, z1: 0, color: "brass" },
        { op: "box", x0: -4, y0: 4, z0: -1, x1: -4, y1: 5, z1: 1, color: "sky" },
        { op: "box", x0: -4, y0: 6, z0: 0, x1: -4, y1: 6, z1: 0, color: "gold" },
        { op: "box", x0: -4, y0: 6, z0: -2, x1: -4, y1: 7, z1: -1, color: "white" },
        { op: "box", x0: -4, y0: 3, z0: -1, x1: -4, y1: 3, z1: -1, color: "cream" },
        { op: "box", x0: -4, y0: 3, z0: 1, x1: -4, y1: 3, z1: 1, color: "cream" },
        // Horse +Z (Amber Golden steed facing -X)
        { op: "box", x0: 0, y0: 1, z0: 4, x1: 0, y1: 9, z1: 4, color: "brass" },
        { op: "box", x0: -1, y0: 3, z0: 4, x1: 1, y1: 4, z1: 4, color: "amber" },
        { op: "box", x0: 0, y0: 5, z0: 4, x1: 0, y1: 5, z1: 4, color: "crimson" },
        { op: "box", x0: -2, y0: 5, z0: 4, x1: -1, y1: 6, z1: 4, color: "white" },
        { op: "box", x0: -1, y0: 2, z0: 4, x1: -1, y1: 2, z1: 4, color: "cream" },
        { op: "box", x0: 1, y0: 2, z0: 4, x1: 1, y1: 2, z1: 4, color: "cream" },
        // Horse -Z (Mint Emerald steed facing +X)
        { op: "box", x0: 0, y0: 1, z0: -4, x1: 0, y1: 9, z1: -4, color: "brass" },
        { op: "box", x0: -1, y0: 4, z0: -4, x1: 1, y1: 5, z1: -4, color: "mint" },
        { op: "box", x0: 0, y0: 6, z0: -4, x1: 0, y1: 6, z1: -4, color: "gold" },
        { op: "box", x0: 1, y0: 6, z0: -4, x1: 2, y1: 7, z1: -4, color: "white" },
        { op: "box", x0: -1, y0: 3, z0: -4, x1: -1, y1: 3, z1: -4, color: "cream" },
        { op: "box", x0: 1, y0: 3, z0: -4, x1: 1, y1: 3, z1: -4, color: "cream" },
      ],
    },
  ];

  return normalizeAndGroundBlueprint(
    {
      name: displayTitle,
      description: "Wahana Kuda Putar J370 · Bisa dinaiki SMT dengan minimal Furnipro 5 & Koin Sales",
      category: "building",
      scaleClass: "medium",
      palette,
      ops,
      parts,
    },
    displayTitle,
    { keepPlinth: true },
  );
}

function buildRollerCoasterBlueprint(): VoxelBlueprint {
  const displayTitle = "Roller Coaster J370";
  const palette: Record<string, string> = {
    plinth: "#dcd6cb",
    concrete: "#c8c2b6",
    navy: "#27446e",
    steelDark: "#59636e",
    steelLight: "#b4c0cc",
    crimson: "#df5246",
    gold: "#f4c44e",
    cyan: "#5ce6db",
    amber: "#ffb642",
    white: "#fcfaf5",
  };

  // Smooth glossy tubular rails are rendered by ensureRollerCoasterTrain() along trackPts:
  // (-7, 6.2, 3), (-7, 12.1, -6), (0, 17.1, -6), (7, 13.1, -6), (7, 7.1, 3)
  // Support piers & boarding station align cleanly under those exact world points!
  const ops: VoxelBlueprint["ops"] = [
    // Grounded amusement pad (kept via keepPlinth: true so height offsets stay 100% locked)
    { op: "box", x0: -9, y0: 0, z0: -8, x1: 9, y1: 1, z1: 8, color: "plinth" },
    // Front boarding station platform, ticket booth & illuminated cyan entrance arch
    { op: "box", x0: -5, y0: 2, z0: 4, x1: 5, y1: 2, z1: 7, color: "concrete" },
    { op: "box", x0: -4, y0: 3, z0: 5, x1: -3, y1: 6, z1: 6, color: "navy", mirrorX: true },
    { op: "box", x0: -4, y0: 7, z0: 5, x1: 4, y1: 7, z1: 6, color: "cyan", emit: 1.0 },
    { op: "box", x0: -3, y0: 8, z0: 5, x1: 3, y1: 8, z1: 6, color: "crimson" },
    // Ticket booth kiosk tucked beside the front arch
    { op: "box", x0: -5, y0: 3, z0: 2, x1: -3, y1: 5, z1: 4, color: "white" },
    { op: "box", x0: -5, y0: 6, z0: 2, x1: -3, y1: 6, z1: 4, color: "amber" },
    // Reinforced structural steel piers + concrete footers reaching track waypoints cleanly
    { op: "box", x0: -8, y0: 2, z0: -7, x1: -6, y1: 2, z1: -5, color: "steelLight", mirrorX: true },
    { op: "box", x0: -7, y0: 3, z0: -6, x1: -7, y1: 11, z1: -6, color: "steelDark" },
    { op: "box", x0: 7, y0: 3, z0: -6, x1: 7, y1: 12, z1: -6, color: "steelDark" },
    { op: "box", x0: -1, y0: 2, z0: -7, x1: 1, y1: 2, z1: -5, color: "steelLight" },
    { op: "box", x0: 0, y0: 3, z0: -6, x1: 0, y1: 16, z1: -6, color: "steelDark" },
    { op: "box", x0: -7, y0: 2, z0: 3, x1: -7, y1: 5, z1: 3, color: "steelDark" },
    { op: "box", x0: 7, y0: 2, z0: 3, x1: 7, y1: 6, z1: 3, color: "steelDark" },
    { op: "box", x0: 0, y0: 3, z0: 3, x1: 0, y1: 5, z1: 3, color: "steelDark" },
    // Cross-bracing beam connecting upper rear pylons
    { op: "box", x0: -6, y0: 8, z0: -6, x1: -1, y1: 8, z1: -6, color: "navy", mirrorX: true },
  ];

  const parts: VoxelPart[] = [
    {
      name: "coaster_marquee_star",
      kind: "spinY",
      speed: 1.5,
      pivot: [0, 10, 6],
      ops: [
        { op: "box", x0: -1, y0: 0, z0: 0, x1: 1, y1: 0, z1: 0, color: "gold", emit: 1.1 },
        { op: "box", x0: 0, y0: 0, z0: -1, x1: 0, y1: 0, z1: 1, color: "gold", emit: 1.1 },
        { op: "box", x0: 0, y0: 1, z0: 0, x1: 0, y1: 1, z1: 0, color: "amber", emit: 1.1 },
      ],
    },
  ];

  return normalizeAndGroundBlueprint(
    {
      name: displayTitle,
      description: "Wahana Roller Coaster J370 · Bisa dinaiki SMT dengan minimal Furnipro 5 & Koin Sales",
      category: "building",
      scaleClass: "large",
      palette,
      ops,
      parts,
    },
    displayTitle,
    { keepPlinth: true },
  );
}

function buildWahanaMancingBlueprint(): VoxelBlueprint {
  const displayTitle = "Wahana Mancing J370";
  const palette: Record<string, string> = {
    stone: "#dcd6cb",
    wood: "#c9935b",
    woodDark: "#7d4f28",
    water: "#3aa6dd",
    waterDeep: "#2580b8",
    wall: "#fbf7ef",
    teal: "#2aa79b",
    navy: "#27446e",
    crimson: "#df5246",
    amber: "#ffb642",
    gold: "#f4c44e",
    cyan: "#5ce6db",
    crate: "#d4a366",
    leaf: "#58ad52",
  };

  // Balanced Z bounds [-10..11] -> zero horizontal recentering shift!
  // Pier extends z=-1..3 (top deck Y=2); Lagoon water fills z=-1..10 (surface Y=1).
  const ops: VoxelBlueprint["ops"] = [
    // Shoreline stone quay deck at the rear (z = -10..-2)
    { op: "box", x0: -8, y0: 0, z0: -10, x1: 8, y1: 1, z1: -2, color: "stone" },
    // Turquoise fishing lagoon in front of quay (z = -1..10)
    { op: "box", x0: -8, y0: 0, z0: -1, x1: 8, y1: 0, z1: 10, color: "water" },
    { op: "box", x0: -6, y0: 0, z0: 3, x1: 6, y1: 0, z1: 9, color: "waterDeep" },
    // Stone lagoon retaining wall perimeter
    { op: "box", x0: -9, y0: 0, z0: -2, x1: -9, y1: 1, z1: 11, color: "stone", mirrorX: true },
    { op: "box", x0: -8, y0: 0, z0: 11, x1: 8, y1: 1, z1: 11, color: "stone" },
    // Wooden timber pier jutting forward over the water (top surface Y=2)
    { op: "box", x0: -2, y0: 1, z0: -1, x1: 2, y1: 1, z1: 3, color: "wood" },
    { op: "box", x0: -2, y0: 1, z0: 0, x1: -2, y1: 2, z1: 0, color: "woodDark", mirrorX: true },
    { op: "box", x0: -2, y0: 1, z0: 3, x1: -2, y1: 2, z1: 3, color: "woodDark", mirrorX: true },
    // Glowing pier lanterns
    { op: "box", x0: -2, y0: 3, z0: 3, x1: -2, y1: 3, z1: 3, color: "amber", emit: 1.0, mirrorX: true },
    // Bait crate beside fisherman spot on pier
    { op: "box", x0: 1, y0: 2, z0: 1, x1: 1, y1: 2, z1: 1, color: "crate" },
    // Lakeside Tackle Hut (Kedai Pancing J370) on the stone quay
    { op: "hollowBox", x0: -5, y0: 2, z0: -9, x1: 5, y1: 7, z1: -4, wall: 1, color: "wall", trim: "teal" },
    { op: "box", x0: -3, y0: 2, z0: -4, x1: 3, y1: 5, z1: -3, color: "cyan", emit: 0.75 },
    { op: "box", x0: -6, y0: 7, z0: -10, x1: 6, y1: 8, z1: -3, color: "navy" },
    { op: "box", x0: -4, y0: 9, z0: -9, x1: 4, y1: 9, z1: -4, color: "crimson" },
    // Bait crates & coastal greenery
    { op: "box", x0: -7, y0: 2, z0: -7, x1: -6, y1: 3, z1: -5, color: "crate" },
    { op: "box", x0: 6, y0: 2, z0: -7, x1: 7, y1: 3, z1: -5, color: "leaf" },
  ];

  const parts: VoxelPart[] = [
    {
      name: "fishing_pier_beacon",
      kind: "bob",
      speed: 1.85,
      amp: 0.35,
      pivot: [0, 12, -6],
      ops: [
        { op: "box", x0: -1, y0: 0, z0: 0, x1: 1, y1: 1, z1: 0, color: "gold", emit: 1.0 },
        { op: "box", x0: 2, y0: 0, z0: 0, x1: 2, y1: 1, z1: 0, color: "amber", emit: 0.9 },
      ],
    },
  ];

  return normalizeAndGroundBlueprint(
    {
      name: displayTitle,
      description: "Wahana Mancing J370 · Memancing di Dermaga Danau (Minimal Furnipro 5 · Bayar pakai Koin Sales)",
      category: "building",
      scaleClass: "medium",
      palette,
      ops,
      parts,
    },
    displayTitle,
    { keepPlinth: true },
  );
}

export function buildSeedWorld(): Omit<WorldStateSnapshot, "myCreationId"> {
  const now = Date.now();
  const dashboard = loadSmtDashboardData();
  const accounts = dashboard.accounts;

  // Inner circle (12 buildings at R=41m) + Outer circle (22 buildings at R=76m) = 34 SMT buildings!
  const innerCount = Math.min(12, accounts.length);
  const outerCount = Math.max(0, accounts.length - innerCount);

  const creations: WorldCreation[] = [];
  const villagers: WorldVillager[] = [];

  for (let i = 0; i < accounts.length; i++) {
    const acct = accounts[i];
    const isInner = i < innerCount;
    const ringIdx = isInner ? i : i - innerCount;
    const ringTotal = isInner ? innerCount : outerCount;
    const ringRadius = isInner ? 41.0 : 76.0;
    const angleOffset = isInner ? Math.PI / 12 : Math.PI / 22;

    const theta = angleOffset + (ringIdx / Math.max(1, ringTotal)) * Math.PI * 2;
    const bx = Number((Math.cos(theta) * ringRadius).toFixed(2));
    const bz = Number((Math.sin(theta) * ringRadius).toFixed(2));
    // Face inward toward the promenade ring (+Z local front points toward center 0,0)
    const yaw = Number(Math.atan2(-bx, -bz).toFixed(3));

    const bp = buildSmtBuildingBlueprint(acct, i);
    const building: WorldCreation = {
      id: acct.buildingId,
      name: acct.displayName,
      description: formatCompactSalesSummary(acct),
      category: "building",
      scaleClass: "medium",
      x: bx,
      z: bz,
      yaw,
      blueprint: bp,
      behavior: {
        type: "landmark",
        facingYaw: yaw,
        activity: `Unit SMT ${acct.name}`,
        statusLine: formatCompactSalesSummary(acct),
      },
      smtAccount: acct,
      integratedLevel: 2,
      createdAt: now - (accounts.length - i) * 1000,
      isSeed: true,
    };
    creations.push(building);

    // Position the matching SMT character right in front of their own building along the promenade sidewalk
    const fwdX = Math.sin(yaw);
    const fwdZ = Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    const homeDist = 5.6;
    const homeX = Number((bx + fwdX * homeDist).toFixed(2));
    const homeZ = Number((bz + fwdZ * homeDist).toFixed(2));
    const stopLeftX = Number((bx + fwdX * (homeDist + 1.4) + rightX * 3.8).toFixed(2));
    const stopLeftZ = Number((bz + fwdZ * (homeDist + 1.4) + rightZ * 3.8).toFixed(2));
    const stopRightX = Number((bx + fwdX * (homeDist + 1.4) - rightX * 3.8).toFixed(2));
    const stopRightZ = Number((bz + fwdZ * (homeDist + 1.4) - rightZ * 3.8).toFixed(2));

    const theme = BUILDING_THEMES[i % BUILDING_THEMES.length];
    const defaultAvatar = buildInitialAvatar(acct, i);
    acct.avatar = defaultAvatar;
    villagers.push({
      id: acct.villagerId,
      name: acct.name,
      role: ROLES[i % ROLES.length],
      hatColor: defaultAvatar.hatColor,
      shirtColor: defaultAvatar.topColor,
      pantsColor: defaultAvatar.bottomColor,
      skinColor: defaultAvatar.skin,
      homeX,
      homeZ,
      stops: [
        [homeX, homeZ],
        [stopLeftX, stopLeftZ],
        [stopRightX, stopRightZ],
      ],
      usesTransit: false,
      smtAccount: acct,
      avatar: defaultAvatar,
    });
  }

  // Landmark building: Pusat Informasi J370 facing Area Tengah
  const infoX = 15.5;
  const infoZ = -2.0;
  const infoYaw = Number(Math.atan2(-infoX, -infoZ).toFixed(3));
  creations.push({
    id: "pusat-informasi-j370",
    name: "Pusat Informasi J370",
    description: "Pusat Informasi J370 · Papan Pengumuman Manager & Link Aplikasi Kalkulator Promo, T&C, dan Booster",
    category: "building",
    scaleClass: "medium",
    x: infoX,
    z: infoZ,
    yaw: infoYaw,
    blueprint: buildPusatInformasiBlueprint(),
    behavior: {
      type: "landmark",
      facingYaw: infoYaw,
      activity: "Pusat Informasi & Aplikasi J370",
      statusLine: "Pengumuman Manager · Kalkulator Promo · Kalkulator T&C · Cari Booster Yuk",
    },
    integratedLevel: 2,
    createdAt: now - (accounts.length + 2) * 1000,
    isSeed: true,
  });

  // Landmark: Food Court J370 (Pedagang Makanan & Minuman) in Central Park North-West
  const fcX = -16.0;
  const fcZ = -11.5;
  const fcYaw = Number(Math.atan2(-fcX, -fcZ).toFixed(3));
  creations.push({
    id: "food-court-j370",
    name: "Food Court J370",
    description: "Kedai Makanan & Minuman J370 · Minimal Furnipro 5 · Bayar pakai Koin Sales SMT",
    category: "building",
    scaleClass: "medium",
    x: fcX,
    z: fcZ,
    yaw: fcYaw,
    blueprint: buildFoodCourtBlueprint(),
    behavior: {
      type: "landmark",
      facingYaw: fcYaw,
      activity: "Food Court & Minuman J370",
      statusLine: "Jajan Makanan & Minuman · Syarat Furnipro >= 5",
    },
    integratedLevel: 2,
    createdAt: now - (accounts.length + 3) * 1000,
    isSeed: true,
  });

  // Landmark: Wahana Kuda Putar J370 in Central Park South-West
  const kpX = -15.5;
  const kpZ = 16.0;
  const kpYaw = Number(Math.atan2(-kpX, -kpZ).toFixed(3));
  creations.push({
    id: "kuda-putar-j370",
    name: "Kuda Putar J370",
    description: "Wahana Kuda Putar J370 · Minimal Furnipro 5 · Bayar pakai Koin Sales SMT",
    category: "building",
    scaleClass: "medium",
    x: kpX,
    z: kpZ,
    yaw: kpYaw,
    blueprint: buildKudaPutarBlueprint(),
    behavior: {
      type: "landmark",
      facingYaw: kpYaw,
      activity: "Wahana Kuda Putar J370",
      statusLine: "Naik Kuda Putar · Syarat Furnipro >= 5",
    },
    integratedLevel: 2,
    createdAt: now - (accounts.length + 4) * 1000,
    isSeed: true,
  });

  // Landmark: Wahana Roller Coaster J370 in South-East Amusement Quadrant (clear between R=41 and R=65)
  const rcX = 38.0;
  const rcZ = 38.0;
  const rcYaw = Number(Math.atan2(-rcX, -rcZ).toFixed(3));
  creations.push({
    id: "roller-coaster-j370",
    name: "Roller Coaster J370",
    description: "Wahana Roller Coaster J370 · Minimal Furnipro 5 · Bayar pakai Koin Sales SMT",
    category: "building",
    scaleClass: "large",
    x: rcX,
    z: rcZ,
    yaw: rcYaw,
    blueprint: buildRollerCoasterBlueprint(),
    behavior: {
      type: "landmark",
      facingYaw: rcYaw,
      activity: "Wahana Roller Coaster J370",
      statusLine: "Naik Roller Coaster · Syarat Furnipro >= 5",
    },
    integratedLevel: 2,
    createdAt: now - (accounts.length + 5) * 1000,
    isSeed: true,
  });

  // Landmark: Wahana Mancing J370 in North-West Lakeside Quadrant (symmetrical to Roller Coaster)
  const fmX = -38.0;
  const fmZ = -38.0;
  const fmYaw = Number(Math.atan2(-fmX, -fmZ).toFixed(3));
  creations.push({
    id: "wahana-mancing-j370",
    name: "Wahana Mancing J370",
    description: "Wahana Mancing Danau J370 · Minimal Furnipro 5 · Bayar pakai Koin Sales SMT",
    category: "building",
    scaleClass: "medium",
    x: fmX,
    z: fmZ,
    yaw: fmYaw,
    blueprint: buildWahanaMancingBlueprint(),
    behavior: {
      type: "landmark",
      facingYaw: fmYaw,
      activity: "Wahana Mancing J370",
      statusLine: "Memancing di Dermaga Danau · Syarat Furnipro >= 5",
    },
    integratedLevel: 2,
    createdAt: now - (accounts.length + 6) * 1000,
    isSeed: true,
  });

  // Clean, paved boulevard rings & cardinal avenues connecting the 34 SMT buildings & central plaza
  const paths: WorldPath[] = [
    {
      id: "path-smt-inner-ring",
      kind: "road",
      points: buildRingPoints(30.5, 24, 0),
      closed: true,
    },
    {
      id: "path-smt-outer-ring",
      kind: "road",
      points: buildRingPoints(65.0, 28, 0),
      closed: true,
    },
    {
      id: "path-smt-north-spoke",
      kind: "road",
      points: [
        [0, -65.0],
        [0, -30.5],
      ],
    },
    {
      id: "path-smt-south-spoke",
      kind: "road",
      points: [
        [0, 30.5],
        [0, 65.0],
      ],
    },
    {
      id: "path-smt-east-spoke",
      kind: "road",
      points: [
        [30.5, 0],
        [65.0, 0],
      ],
    },
    {
      id: "path-smt-west-spoke",
      kind: "road",
      points: [
        [-65.0, 0],
        [-30.5, 0],
      ],
    },
    {
      id: "path-smt-sign-walk",
      kind: "footpath",
      points: [
        [2.4, -22.2],
        [2.4, -27.6],
      ],
    },
    {
      id: "path-smt-info-walk",
      kind: "footpath",
      points: [
        [3.6, -2.0],
        [8.4, -2.0],
      ],
    },
    {
      id: "path-smt-foodcourt-walk",
      kind: "footpath",
      points: [
        [-7.5, -6.0],
        [-11.8, -8.5],
      ],
    },
    {
      id: "path-smt-carousel-walk",
      kind: "footpath",
      points: [
        [-9.2, 10.6],
        [-12.2, 13.0],
      ],
    },
    {
      id: "path-smt-fishing-walk",
      kind: "footpath",
      points: [
        [-23.2, -23.2],
        [-31.8, -31.8],
      ],
    },
  ];

  // Calm central pond + simple park benches & lamps (no buses, no cluttered props)
  const props: WorldProp[] = [
    {
      id: "prop-central-pond",
      kind: "pond",
      x: -5.5,
      z: 3.5,
      yaw: 0,
      radius: 5.4,
    },
    {
      id: "prop-bench-plaza-e",
      kind: "bench",
      x: 5.8,
      z: 3.5,
      yaw: -Math.PI / 2,
      label: "Taman Tengah J370",
    },
    {
      id: "prop-bench-plaza-s",
      kind: "bench",
      x: -5.5,
      z: 11.8,
      yaw: Math.PI,
      label: "Taman Kolam J370",
    },
    {
      id: "prop-lamp-plaza-1",
      kind: "lamp_post",
      x: 6.2,
      z: -16.8,
      yaw: 0,
    },
    {
      id: "prop-lamp-plaza-2",
      kind: "lamp_post",
      x: -1.4,
      z: -16.8,
      yaw: 0,
    },
    {
      id: "prop-flowers-plaza-1",
      kind: "flower_patch",
      x: -13.0,
      z: -2.0,
      yaw: 0.4,
      radius: 2.2,
    },
    {
      id: "prop-flowers-plaza-2",
      kind: "flower_patch",
      x: 11.5,
      z: 8.0,
      yaw: 1.5,
      radius: 2.2,
    },
  ];

  const terrainZones: WorldTerrainZone[] = [
    {
      id: "zone-j370-central-moss",
      biome: "misty_moss",
      x: -5.5,
      z: 3.5,
      radius: 13.0,
      intensity: 0.85,
    },
    {
      id: "zone-j370-plaza-stone",
      biome: "stone_plaza",
      x: 2.4,
      z: -19.5,
      radius: 7.5,
      intensity: 0.78,
    },
    {
      id: "zone-j370-info-plaza",
      biome: "stone_plaza",
      x: 10.5,
      z: -2.0,
      radius: 8.5,
      intensity: 0.8,
    },
    {
      id: "zone-j370-foodcourt-plaza",
      biome: "stone_plaza",
      x: -15.5,
      z: -11.0,
      radius: 7.2,
      intensity: 0.82,
    },
    {
      id: "zone-j370-carousel-plaza",
      biome: "stone_plaza",
      x: -15.5,
      z: 16.0,
      radius: 7.0,
      intensity: 0.82,
    },
    {
      id: "zone-j370-coaster-plaza",
      biome: "stone_plaza",
      x: 38.0,
      z: 38.0,
      radius: 9.5,
      intensity: 0.85,
    },
    {
      id: "zone-j370-fishing-plaza",
      biome: "stone_plaza",
      x: -38.0,
      z: -38.0,
      radius: 9.5,
      intensity: 0.85,
    },
  ];

  const smtBuildingCount = creations.filter((c) => Boolean(c.smtAccount)).length || accounts.length;

  return {
    version: 100,
    islandTitle: ISLAND_LOGO_TITLE,
    creations,
    paths,
    props,
    terrainZones,
    villagers,
    smtTargets: dashboard.deptTargets,
    smtMainTargets: dashboard.smtMainTargets,
    clusterTargets: dashboard.clusterTargets,
    weeklyTargets: dashboard.weeklyTargets,
    topPerformers: dashboard.topPerformers,
    managerResume: dashboard.managerResume,
    furniproTarget: dashboard.furniproTarget,
    commserTarget: dashboard.commserTarget,
    contributorCount: accounts.length,
    contributionCount: smtBuildingCount,
    lastWeaveNote: `${ISLAND_LOGO_TITLE} · ${smtBuildingCount} Gedung SMT, Pusat Informasi, Food Court, Kuda Putar, Roller Coaster & Wahana Mancing J370.`,
  };
}
