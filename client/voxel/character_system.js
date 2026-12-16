// Articulated Micro-Voxel Lego 3D Player Avatar Rig, Appearance Schema/Storage, and Multiplayer Remote Avatar Manager.

import * as THREE from "three";
import { Vox, buildVoxelMesh } from "./vox.js";

export const AVATAR_STORAGE_KEY = "geminisland_avatar_v1";

export const AVATAR_OPTIONS = Object.freeze({
  skinColors: Object.freeze([
    "#fae0cb", // porcelain peach
    "#f7e8d8", // soft ivory
    "#f4cba6", // warm fair
    "#eab586", // golden honey
    "#d99866", // warm tan
    "#c27d4c", // amber bronze
    "#9e5e36", // rich chestnut
    "#764226", // deep espresso
    "#522c1a", // warm cacao
    "#56b8ff", // robo blue (Doraemon)
    "#c5d3de", // robot chrome
    "#8fe0be", // voxel mint
    "#d7e3fc", // celestial pale
  ]),
  hairStyles: Object.freeze([
    "short",
    "spiky",
    "anime_spiky",
    "parted",
    "long",
    "hime_cut",
    "mikey_hair",
    "suneo_hair",
    "inu_ears",
    "moon_crest",
    "ponytail",
    "buns",
    "odango",
    "kitsune_ears",
    "curly",
    "mohawk",
    "pompadour",
    "bob",
    "none",
  ]),
  hairColors: Object.freeze([
    "#242024", // jet black
    "#4a3121", // dark espresso
    "#7a4b2a", // warm chestnut
    "#c9823b", // ginger copper
    "#ffdf4d", // anime golden blonde
    "#e8c468", // golden blonde
    "#ff6e3a", // fiery anime orange
    "#b8432e", // auburn
    "#ffffff", // snow white
    "#d8dce3", // silver frost
    "#4c82d4", // cobalt blue
    "#2b548f", // deep ocean blue
    "#2ecc71", // emerald green (Zoro)
    "#ec8db0", // salmon / sakura pink
    "#d95ca3", // berry pink
    "#47b0a3", // seafoam teal
  ]),
  hatStyles: Object.freeze([
    "none",
    "straw_hat",
    "white_bandana",
    "pirate_tricorn",
    "cowboy_ace",
    "tophat_goggles",
    "marine_cap",
    "bear_hat",
    "chopper_hat",
    "perman_helmet",
    "ninja_hood",
    "shinobi_band",
    "moon_tiara",
    "copter_cap",
    "cyber_helmet",
    "cap",
    "beanie",
    "sunhat",
    "wizard",
    "crown",
    "cowboy",
    "headphones",
    "hard_hat",
    "sprout",
    "party",
    "beret",
  ]),
  hatColors: Object.freeze([
    "#df5246",
    "#f5b82e",
    "#4c82d4",
    "#2f5696",
    "#47b0a3",
    "#58ad52",
    "#7a56b8",
    "#2d323b",
    "#f2eadb",
    "#fcfaf5",
    "#ec8438",
    "#ec8db0",
  ]),
  eyeStyles: Object.freeze([
    "classic",
    "happy",
    "wink",
    "scar_grin",
    "white_stache",
    "dragon_tattoo",
    "shanks_scar",
    "silver_beard",
    "sukuna_marks",
    "shinchan_face",
    "hattori_face",
    "kawaii",
    "blindfold",
    "sharingan",
    "shades",
    "glasses",
    "visor",
    "starry",
  ]),
  accessories: Object.freeze([
    "none",
    "bisento",
    "iron_pipe",
    "flame_aura",
    "axes",
    "heart_aura",
    "katana",
    "magic_wand",
    "kunai_pack",
    "energy_aura",
    "backpack",
    "cape",
    "wings",
    "scarf",
    "bowtie",
    "guitar",
    "jetpack",
  ]),
  accessoryColors: Object.freeze([
    "#d9773b",
    "#df5246",
    "#4c82d4",
    "#f4c44e",
    "#58ad52",
    "#7a56b8",
    "#2d323b",
    "#fcfaf5",
    "#47b0a3",
    "#ec8db0",
    "#c86d49",
  ]),
  topStyles: Object.freeze([
    "tee",
    "hoodie",
    "jacket",
    "pirate_vest",
    "captain_coat",
    "noble_coat",
    "empress_gown",
    "marine_coat",
    "dragon_cloak",
    "kuma_coat",
    "beads_chest",
    "toman_coat",
    "inuyasha_haori",
    "giant_tee",
    "sailor_uniform",
    "shinobi_cloak",
    "sorcerer_coat",
    "robo_pocket",
    "overalls",
    "striped",
    "suit",
    "tunic",
  ]),
  topColors: Object.freeze([
    "#4c82d4",
    "#df5246",
    "#be3438",
    "#58ad52",
    "#3d6b5e",
    "#f5b82e",
    "#56b8ff",
    "#47b0a3",
    "#7a56b8",
    "#ec8438",
    "#ec8db0",
    "#2d323b",
    "#fcfaf5",
    "#2f5696",
  ]),
  bottomStyles: Object.freeze([
    "jeans",
    "shorts",
    "cuffed",
    "skirt",
    "cargo",
  ]),
  bottomColors: Object.freeze([
    "#364d73",
    "#2b303a",
    "#56b8ff",
    "#6e553e",
    "#cbb894",
    "#3d6b5e",
    "#5b527a",
    "#8a94a0",
    "#a8443a",
  ]),
  shoeColors: Object.freeze([
    "#262930",
    "#fcfaf5",
    "#8f5e36",
    "#df5246",
    "#4c82d4",
    "#f5b82e",
    "#47b0a3",
    "#65469c",
  ]),
});

export const AVATAR_LABELS = Object.freeze({
  none: "Kosong",
  short: "Short",
  spiky: "Spiky",
  anime_spiky: "Spiky Anime",
  parted: "Parted",
  long: "Panjang",
  hime_cut: "Hime Cut",
  mikey_hair: "Topknot Mikey",
  suneo_hair: "Runcing Suneo",
  inu_ears: "Telinga Inuyasha",
  moon_crest: "Rambut Bulan Sabit",
  ponytail: "Ponytail",
  buns: "Buns",
  odango: "Odango Twintail",
  kitsune_ears: "Kitsune",
  curly: "Keriting",
  mohawk: "Mohawk",
  pompadour: "Pompadour",
  bob: "Bob",
  straw_hat: "Topi Jerami",
  white_bandana: "Bandana Bajak Laut",
  pirate_tricorn: "Topi Napoleon",
  cowboy_ace: "Topi Ace",
  tophat_goggles: "Tophat + Goggles",
  marine_cap: "Topi Marine Garp",
  bear_hat: "Topi Beruang Kuma",
  chopper_hat: "Topi Chopper",
  perman_helmet: "Helm P-Man",
  ninja_hood: "Tudung Ninja Hattori",
  shinobi_band: "Ikat Shinobi",
  moon_tiara: "Tiara Bulan",
  copter_cap: "Baling Bambu",
  cyber_helmet: "Helm Gamer",
  cap: "Topi Cap",
  beanie: "Beanie",
  sunhat: "Sunhat",
  wizard: "Penyihir",
  crown: "Mahkota",
  cowboy: "Koboi",
  headphones: "Headset",
  hard_hat: "Helm Kerja",
  sprout: "Tunas",
  party: "Pesta",
  beret: "Baret",
  classic: "Klasik",
  happy: "Ceria",
  wink: "Kedip",
  scar_grin: "Luka + Grin",
  white_stache: "Kumis Shirohige",
  dragon_tattoo: "Tato Dragon",
  shanks_scar: "Bekas Luka Shanks",
  silver_beard: "Janggut Rayleigh",
  sukuna_marks: "Tanda Sukuna JJK",
  shinchan_face: "Alis Tebal Shinchan",
  hattori_face: "Pipi Ulir Hattori",
  kawaii: "Shoujo Sparkle",
  blindfold: "Blindfold JJK",
  sharingan: "Mata Crimson",
  shades: "Kacamata Hitam",
  glasses: "Kacamata",
  visor: "Cyber Visor",
  starry: "Starry",
  bisento: "Bisento Naginata",
  iron_pipe: "Pipa Besi Sabo",
  flame_aura: "Aura Api Mera",
  axes: "Kapak Ganda Gaban",
  heart_aura: "Aura Mero Mero",
  katana: "Katana",
  magic_wand: "Tongkat Bintang",
  kunai_pack: "Scroll Ninja",
  energy_aura: "Aura Energi",
  backpack: "Ransel",
  cape: "Jubah Hero",
  wings: "Sayap",
  scarf: "Syal",
  bowtie: "Dasi Kupu",
  guitar: "Gitar",
  jetpack: "Jetpack",
  tee: "Kaos",
  hoodie: "Hoodie",
  jacket: "Jaket",
  pirate_vest: "Rompi Bajak Laut",
  captain_coat: "Mantel Kapten",
  noble_coat: "Mantel Bangsawan",
  empress_gown: "Gaun Ratu",
  marine_coat: "Mantel Marine",
  dragon_cloak: "Jubah Revolusi",
  kuma_coat: "Mantel Kuma",
  beads_chest: "Kalung Manik Ace",
  toman_coat: "Seragam Toman",
  inuyasha_haori: "Haori Inuyasha",
  giant_tee: "Kaos Garis Giant",
  sailor_uniform: "Seragam Sailor",
  shinobi_cloak: "Jubah Shinobi",
  sorcerer_coat: "Jas Jujutsu",
  robo_pocket: "Kantong Ajaib",
  overalls: "Overalls",
  striped: "Garis",
  suit: "Jas Formal",
  tunic: "Tunik",
  jeans: "Jeans",
  shorts: "Celana Pendek",
  cuffed: "Cuffed",
  skirt: "Rok Lipit",
  cargo: "Cargo",
});

export const ANIME_GAME_PRESETS = Object.freeze([
  {
    id: "luffy",
    label: "Luffy (One Piece)",
    tag: "Anime",
    appearance: {
      skin: "#eab586",
      hairStyle: "short",
      hairColor: "#242024",
      hatStyle: "straw_hat",
      hatColor: "#df5246",
      eyeStyle: "scar_grin",
      accessory: "none",
      accessoryColor: "#f4c44e",
      topStyle: "pirate_vest",
      topColor: "#df5246",
      bottomStyle: "cuffed",
      bottomColor: "#364d73",
      shoeColor: "#8f5e36",
    },
  },
  {
    id: "zoro",
    label: "Zoro (One Piece)",
    tag: "Anime",
    appearance: {
      skin: "#eab586",
      hairStyle: "anime_spiky",
      hairColor: "#2ecc71",
      hatStyle: "shinobi_band",
      hatColor: "#2d323b",
      eyeStyle: "scar_grin",
      accessory: "katana",
      accessoryColor: "#2ecc71",
      topStyle: "tunic",
      topColor: "#3d6b5e",
      bottomStyle: "cargo",
      bottomColor: "#2b303a",
      shoeColor: "#262930",
    },
  },
  {
    id: "naruto",
    label: "Naruto (Naruto)",
    tag: "Anime",
    appearance: {
      skin: "#f4cba6",
      hairStyle: "anime_spiky",
      hairColor: "#ffdf4d",
      hatStyle: "shinobi_band",
      hatColor: "#2f5696",
      eyeStyle: "happy",
      accessory: "kunai_pack",
      accessoryColor: "#df5246",
      topStyle: "shinobi_cloak",
      topColor: "#ec8438",
      bottomStyle: "cargo",
      bottomColor: "#ec8438",
      shoeColor: "#262930",
    },
  },
  {
    id: "akatsuki",
    label: "Akatsuki (Naruto)",
    tag: "Anime",
    appearance: {
      skin: "#fae0cb",
      hairStyle: "parted",
      hairColor: "#242024",
      hatStyle: "shinobi_band",
      hatColor: "#2d323b",
      eyeStyle: "sharingan",
      accessory: "kunai_pack",
      accessoryColor: "#df5246",
      topStyle: "shinobi_cloak",
      topColor: "#2d323b",
      bottomStyle: "jeans",
      bottomColor: "#2b303a",
      shoeColor: "#262930",
    },
  },
  {
    id: "sailor_moon",
    label: "Sailor Moon",
    tag: "Anime",
    appearance: {
      skin: "#fae0cb",
      hairStyle: "odango",
      hairColor: "#ffdf4d",
      hatStyle: "moon_tiara",
      hatColor: "#f5b82e",
      eyeStyle: "kawaii",
      accessory: "magic_wand",
      accessoryColor: "#ec8db0",
      topStyle: "sailor_uniform",
      topColor: "#2f5696",
      bottomStyle: "skirt",
      bottomColor: "#2f5696",
      shoeColor: "#df5246",
    },
  },
  {
    id: "doraemon",
    label: "Doraemon",
    tag: "Anime",
    appearance: {
      skin: "#56b8ff",
      hairStyle: "none",
      hairColor: "#242024",
      hatStyle: "copter_cap",
      hatColor: "#f5b82e",
      eyeStyle: "happy",
      accessory: "none",
      accessoryColor: "#df5246",
      topStyle: "robo_pocket",
      topColor: "#56b8ff",
      bottomStyle: "jeans",
      bottomColor: "#56b8ff",
      shoeColor: "#fcfaf5",
    },
  },
  {
    id: "gojo",
    label: "Gojo (JJK)",
    tag: "Anime",
    appearance: {
      skin: "#fae0cb",
      hairStyle: "anime_spiky",
      hairColor: "#ffffff",
      hatStyle: "none",
      hatColor: "#2d323b",
      eyeStyle: "blindfold",
      accessory: "energy_aura",
      accessoryColor: "#4c82d4",
      topStyle: "sorcerer_coat",
      topColor: "#2d323b",
      bottomStyle: "jeans",
      bottomColor: "#2b303a",
      shoeColor: "#262930",
    },
  },
  {
    id: "cyber_gamer",
    label: "Cyber Hero (Game)",
    tag: "Game",
    appearance: {
      skin: "#d99866",
      hairStyle: "short",
      hairColor: "#47b0a3",
      hatStyle: "cyber_helmet",
      hatColor: "#4c82d4",
      eyeStyle: "visor",
      accessory: "jetpack",
      accessoryColor: "#4c82d4",
      topStyle: "jacket",
      topColor: "#2d323b",
      bottomStyle: "cargo",
      bottomColor: "#2b303a",
      shoeColor: "#47b0a3",
    },
  },
  {
    id: "shirohige",
    label: "Shirohige",
    tag: "One Piece",
    appearance: {
      skin: "#eab586",
      hairStyle: "none",
      hairColor: "#ffffff",
      hatStyle: "white_bandana",
      hatColor: "#2d323b",
      eyeStyle: "white_stache",
      accessory: "bisento",
      accessoryColor: "#f4c44e",
      topStyle: "captain_coat",
      topColor: "#fcfaf5",
      bottomStyle: "cargo",
      bottomColor: "#2b303a",
      shoeColor: "#262930",
    },
  },
  {
    id: "bigmom",
    label: "Big Mom",
    tag: "One Piece",
    appearance: {
      skin: "#fae0cb",
      hairStyle: "curly",
      hairColor: "#ec8db0",
      hatStyle: "pirate_tricorn",
      hatColor: "#2d323b",
      eyeStyle: "happy",
      accessory: "flame_aura",
      accessoryColor: "#f4c44e",
      topStyle: "empress_gown",
      topColor: "#ec8db0",
      bottomStyle: "skirt",
      bottomColor: "#ec8db0",
      shoeColor: "#df5246",
    },
  },
  {
    id: "ace",
    label: "Ace",
    tag: "One Piece",
    appearance: {
      skin: "#eab586",
      hairStyle: "parted",
      hairColor: "#242024",
      hatStyle: "cowboy_ace",
      hatColor: "#ec8438",
      eyeStyle: "happy",
      accessory: "flame_aura",
      accessoryColor: "#ec8438",
      topStyle: "beads_chest",
      topColor: "#df5246",
      bottomStyle: "shorts",
      bottomColor: "#2b303a",
      shoeColor: "#262930",
    },
  },
  {
    id: "sabo",
    label: "Sabo",
    tag: "One Piece",
    appearance: {
      skin: "#f7e8d8",
      hairStyle: "parted",
      hairColor: "#ffdf4d",
      hatStyle: "tophat_goggles",
      hatColor: "#2d323b",
      eyeStyle: "scar_grin",
      accessory: "iron_pipe",
      accessoryColor: "#8a94a0",
      topStyle: "noble_coat",
      topColor: "#2f5696",
      bottomStyle: "jeans",
      bottomColor: "#2b303a",
      shoeColor: "#262930",
    },
  },
  {
    id: "boa_hancock",
    label: "Boa Hancock",
    tag: "One Piece",
    appearance: {
      skin: "#f7e8d8",
      hairStyle: "hime_cut",
      hairColor: "#242024",
      hatStyle: "none",
      hatColor: "#f5b82e",
      eyeStyle: "kawaii",
      accessory: "heart_aura",
      accessoryColor: "#ec8db0",
      topStyle: "empress_gown",
      topColor: "#be3438",
      bottomStyle: "skirt",
      bottomColor: "#7a56b8",
      shoeColor: "#df5246",
    },
  },
  {
    id: "nefertari_lili",
    label: "Nefertari Lili",
    tag: "One Piece",
    appearance: {
      skin: "#f7e8d8",
      hairStyle: "hime_cut",
      hairColor: "#2b548f",
      hatStyle: "crown",
      hatColor: "#f5b82e",
      eyeStyle: "kawaii",
      accessory: "cape",
      accessoryColor: "#fcfaf5",
      topStyle: "empress_gown",
      topColor: "#fcfaf5",
      bottomStyle: "skirt",
      bottomColor: "#56b8ff",
      shoeColor: "#f5b82e",
    },
  },
  {
    id: "garp",
    label: "Garp",
    tag: "One Piece",
    appearance: {
      skin: "#eab586",
      hairStyle: "short",
      hairColor: "#d8dce3",
      hatStyle: "marine_cap",
      hatColor: "#fcfaf5",
      eyeStyle: "white_stache",
      accessory: "cape",
      accessoryColor: "#fcfaf5",
      topStyle: "marine_coat",
      topColor: "#fcfaf5",
      bottomStyle: "jeans",
      bottomColor: "#fcfaf5",
      shoeColor: "#262930",
    },
  },
  {
    id: "monkey_d_dragon",
    label: "Monkey D. Dragon",
    tag: "One Piece",
    appearance: {
      skin: "#eab586",
      hairStyle: "anime_spiky",
      hairColor: "#242024",
      hatStyle: "none",
      hatColor: "#3d6b5e",
      eyeStyle: "dragon_tattoo",
      accessory: "energy_aura",
      accessoryColor: "#47b0a3",
      topStyle: "dragon_cloak",
      topColor: "#3d6b5e",
      bottomStyle: "cargo",
      bottomColor: "#2b303a",
      shoeColor: "#262930",
    },
  },
  {
    id: "kuma",
    label: "Kuma",
    tag: "One Piece",
    appearance: {
      skin: "#d99866",
      hairStyle: "curly",
      hairColor: "#242024",
      hatStyle: "bear_hat",
      hatColor: "#f2eadb",
      eyeStyle: "glasses",
      accessory: "none",
      accessoryColor: "#ec8db0",
      topStyle: "kuma_coat",
      topColor: "#2d323b",
      bottomStyle: "cargo",
      bottomColor: "#2b303a",
      shoeColor: "#262930",
    },
  },
  {
    id: "shanks",
    label: "Shanks",
    tag: "One Piece",
    appearance: {
      skin: "#f4cba6",
      hairStyle: "parted",
      hairColor: "#b8432e",
      hatStyle: "none",
      hatColor: "#df5246",
      eyeStyle: "shanks_scar",
      accessory: "katana",
      accessoryColor: "#f4c44e",
      topStyle: "captain_coat",
      topColor: "#2d323b",
      bottomStyle: "cuffed",
      bottomColor: "#6e553e",
      shoeColor: "#8f5e36",
    },
  },
  {
    id: "garling",
    label: "Garling",
    tag: "One Piece",
    appearance: {
      skin: "#f7e8d8",
      hairStyle: "moon_crest",
      hairColor: "#ffdf4d",
      hatStyle: "none",
      hatColor: "#f5b82e",
      eyeStyle: "shades",
      accessory: "katana",
      accessoryColor: "#f4c44e",
      topStyle: "noble_coat",
      topColor: "#be3438",
      bottomStyle: "jeans",
      bottomColor: "#fcfaf5",
      shoeColor: "#262930",
    },
  },
  {
    id: "chopper",
    label: "Chopper",
    tag: "One Piece",
    appearance: {
      skin: "#c27d4c",
      hairStyle: "none",
      hairColor: "#7a4b2a",
      hatStyle: "chopper_hat",
      hatColor: "#ec8db0",
      eyeStyle: "kawaii",
      accessory: "backpack",
      accessoryColor: "#4c82d4",
      topStyle: "tunic",
      topColor: "#df5246",
      bottomStyle: "shorts",
      bottomColor: "#a8443a",
      shoeColor: "#4a3121",
    },
  },
  {
    id: "robin",
    label: "Robin",
    tag: "One Piece",
    appearance: {
      skin: "#f7e8d8",
      hairStyle: "hime_cut",
      hairColor: "#242024",
      hatStyle: "shades",
      hatColor: "#7a56b8",
      eyeStyle: "classic",
      accessory: "heart_aura",
      accessoryColor: "#ec8db0",
      topStyle: "jacket",
      topColor: "#7a56b8",
      bottomStyle: "skirt",
      bottomColor: "#2f5696",
      shoeColor: "#262930",
    },
  },
  {
    id: "nami",
    label: "Nami",
    tag: "One Piece",
    appearance: {
      skin: "#fae0cb",
      hairStyle: "long",
      hairColor: "#ff6e3a",
      hatStyle: "none",
      hatColor: "#4c82d4",
      eyeStyle: "wink",
      accessory: "magic_wand",
      accessoryColor: "#56b8ff",
      topStyle: "tunic",
      topColor: "#47b0a3",
      bottomStyle: "jeans",
      bottomColor: "#364d73",
      shoeColor: "#ec8438",
    },
  },
  {
    id: "gaban",
    label: "Gaban",
    tag: "One Piece",
    appearance: {
      skin: "#eab586",
      hairStyle: "ponytail",
      hairColor: "#242024",
      hatStyle: "none",
      hatColor: "#2d323b",
      eyeStyle: "shades",
      accessory: "axes",
      accessoryColor: "#8a94a0",
      topStyle: "pirate_vest",
      topColor: "#4a3121",
      bottomStyle: "cargo",
      bottomColor: "#2b303a",
      shoeColor: "#8f5e36",
    },
  },
  {
    id: "rayleigh",
    label: "Rayleigh",
    tag: "One Piece",
    appearance: {
      skin: "#f4cba6",
      hairStyle: "parted",
      hairColor: "#d8dce3",
      hatStyle: "none",
      hatColor: "#fcfaf5",
      eyeStyle: "silver_beard",
      accessory: "katana",
      accessoryColor: "#fcfaf5",
      topStyle: "noble_coat",
      topColor: "#fcfaf5",
      bottomStyle: "cuffed",
      bottomColor: "#6e553e",
      shoeColor: "#8f5e36",
    },
  },
  {
    id: "itadori",
    label: "Itadori",
    tag: "JJK",
    appearance: {
      skin: "#f4cba6",
      hairStyle: "anime_spiky",
      hairColor: "#ec8db0",
      hatStyle: "none",
      hatColor: "#df5246",
      eyeStyle: "sukuna_marks",
      accessory: "energy_aura",
      accessoryColor: "#4c82d4",
      topStyle: "sorcerer_coat",
      topColor: "#2d323b",
      bottomStyle: "jeans",
      bottomColor: "#2b303a",
      shoeColor: "#df5246",
    },
  },
  {
    id: "mikey",
    label: "Mikey",
    tag: "Tokyo Rev",
    appearance: {
      skin: "#f7e8d8",
      hairStyle: "mikey_hair",
      hairColor: "#ffdf4d",
      hatStyle: "none",
      hatColor: "#2d323b",
      eyeStyle: "classic",
      accessory: "cape",
      accessoryColor: "#2d323b",
      topStyle: "toman_coat",
      topColor: "#2d323b",
      bottomStyle: "cargo",
      bottomColor: "#2b303a",
      shoeColor: "#262930",
    },
  },
  {
    id: "takemichi",
    label: "Takemichi",
    tag: "Tokyo Rev",
    appearance: {
      skin: "#f4cba6",
      hairStyle: "anime_spiky",
      hairColor: "#ffdf4d",
      hatStyle: "none",
      hatColor: "#2d323b",
      eyeStyle: "scar_grin",
      accessory: "none",
      accessoryColor: "#f4c44e",
      topStyle: "toman_coat",
      topColor: "#2d323b",
      bottomStyle: "jeans",
      bottomColor: "#2b303a",
      shoeColor: "#fcfaf5",
    },
  },
  {
    id: "inuyasha",
    label: "Inuyasha",
    tag: "Anime",
    appearance: {
      skin: "#f7e8d8",
      hairStyle: "inu_ears",
      hairColor: "#ffffff",
      hatStyle: "none",
      hatColor: "#be3438",
      eyeStyle: "classic",
      accessory: "katana",
      accessoryColor: "#d8dce3",
      topStyle: "inuyasha_haori",
      topColor: "#be3438",
      bottomStyle: "cuffed",
      bottomColor: "#be3438",
      shoeColor: "#f4cba6",
    },
  },
  {
    id: "conan",
    label: "Conan",
    tag: "Anime",
    appearance: {
      skin: "#fae0cb",
      hairStyle: "short",
      hairColor: "#242024",
      hatStyle: "none",
      hatColor: "#2f5696",
      eyeStyle: "glasses",
      accessory: "bowtie",
      accessoryColor: "#df5246",
      topStyle: "suit",
      topColor: "#2f5696",
      bottomStyle: "shorts",
      bottomColor: "#8a94a0",
      shoeColor: "#df5246",
    },
  },
  {
    id: "shinchan",
    label: "Shinchan",
    tag: "Anime",
    appearance: {
      skin: "#f4cba6",
      hairStyle: "short",
      hairColor: "#242024",
      hatStyle: "none",
      hatColor: "#df5246",
      eyeStyle: "shinchan_face",
      accessory: "none",
      accessoryColor: "#f4c44e",
      topStyle: "tee",
      topColor: "#df5246",
      bottomStyle: "shorts",
      bottomColor: "#f5b82e",
      shoeColor: "#fcfaf5",
    },
  },
  {
    id: "shizuka",
    label: "Shizuka",
    tag: "Doraemon",
    appearance: {
      skin: "#fae0cb",
      hairStyle: "buns",
      hairColor: "#4a3121",
      hatStyle: "none",
      hatColor: "#ec8db0",
      eyeStyle: "kawaii",
      accessory: "none",
      accessoryColor: "#ec8db0",
      topStyle: "tee",
      topColor: "#ec8db0",
      bottomStyle: "skirt",
      bottomColor: "#4c82d4",
      shoeColor: "#df5246",
    },
  },
  {
    id: "nobita",
    label: "Nobita",
    tag: "Doraemon",
    appearance: {
      skin: "#fae0cb",
      hairStyle: "short",
      hairColor: "#242024",
      hatStyle: "none",
      hatColor: "#f5b82e",
      eyeStyle: "glasses",
      accessory: "none",
      accessoryColor: "#4c82d4",
      topStyle: "tee",
      topColor: "#f5b82e",
      bottomStyle: "shorts",
      bottomColor: "#2f5696",
      shoeColor: "#4c82d4",
    },
  },
  {
    id: "suneo",
    label: "Suneo",
    tag: "Doraemon",
    appearance: {
      skin: "#f4cba6",
      hairStyle: "suneo_hair",
      hairColor: "#242024",
      hatStyle: "none",
      hatColor: "#47b0a3",
      eyeStyle: "wink",
      accessory: "none",
      accessoryColor: "#47b0a3",
      topStyle: "tee",
      topColor: "#47b0a3",
      bottomStyle: "shorts",
      bottomColor: "#6e553e",
      shoeColor: "#4c82d4",
    },
  },
  {
    id: "giant",
    label: "Giant",
    tag: "Doraemon",
    appearance: {
      skin: "#d99866",
      hairStyle: "short",
      hairColor: "#242024",
      hatStyle: "none",
      hatColor: "#ec8438",
      eyeStyle: "happy",
      accessory: "none",
      accessoryColor: "#ec8438",
      topStyle: "giant_tee",
      topColor: "#ec8438",
      bottomStyle: "cargo",
      bottomColor: "#6e553e",
      shoeColor: "#262930",
    },
  },
  {
    id: "pman",
    label: "P-Man",
    tag: "Anime",
    appearance: {
      skin: "#fae0cb",
      hairStyle: "none",
      hairColor: "#242024",
      hatStyle: "perman_helmet",
      hatColor: "#4c82d4",
      eyeStyle: "classic",
      accessory: "cape",
      accessoryColor: "#df5246",
      topStyle: "tee",
      topColor: "#4c82d4",
      bottomStyle: "jeans",
      bottomColor: "#4c82d4",
      shoeColor: "#df5246",
    },
  },
  {
    id: "hattori",
    label: "Ninja Hattori",
    tag: "Anime",
    appearance: {
      skin: "#fae0cb",
      hairStyle: "none",
      hairColor: "#242024",
      hatStyle: "ninja_hood",
      hatColor: "#2f5696",
      eyeStyle: "hattori_face",
      accessory: "kunai_pack",
      accessoryColor: "#df5246",
      topStyle: "tunic",
      topColor: "#2f5696",
      bottomStyle: "cuffed",
      bottomColor: "#2f5696",
      shoeColor: "#262930",
    },
  },
]);

function sanitizeName(val) {
  if (typeof val !== "string") return "";
  return val.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 16);
}

function sanitizeHex(val, fallbackList, fallbackIndex = 0) {
  if (typeof val === "string") {
    const clean = val.replace(/[\u0000-\u001f\u007f]/g, "").trim().toLowerCase();
    if (/^#[0-9a-f]{6}$/.test(clean)) return clean;
    if (/^#[0-9a-f]{3}$/.test(clean)) {
      return `#${clean[1]}${clean[1]}${clean[2]}${clean[2]}${clean[3]}${clean[3]}`;
    }
  }
  return fallbackList[fallbackIndex % fallbackList.length];
}

function sanitizeEnum(val, allowed, fallbackIndex = 0) {
  if (typeof val === "string" && allowed.includes(val)) return val;
  return allowed[fallbackIndex % allowed.length];
}

export function sanitizeAppearance(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  return {
    name: sanitizeName(src.name),
    skin: sanitizeHex(src.skin, AVATAR_OPTIONS.skinColors, 2),
    hairStyle: sanitizeEnum(src.hairStyle, AVATAR_OPTIONS.hairStyles, 0),
    hairColor: sanitizeHex(src.hairColor, AVATAR_OPTIONS.hairColors, 1),
    hatStyle: sanitizeEnum(src.hatStyle, AVATAR_OPTIONS.hatStyles, 0),
    hatColor: sanitizeHex(src.hatColor, AVATAR_OPTIONS.hatColors, 0),
    eyeStyle: sanitizeEnum(src.eyeStyle, AVATAR_OPTIONS.eyeStyles, 0),
    accessory: sanitizeEnum(src.accessory, AVATAR_OPTIONS.accessories, 0),
    accessoryColor: sanitizeHex(src.accessoryColor, AVATAR_OPTIONS.accessoryColors, 0),
    topStyle: sanitizeEnum(src.topStyle, AVATAR_OPTIONS.topStyles, 1),
    topColor: sanitizeHex(src.topColor, AVATAR_OPTIONS.topColors, 0),
    bottomStyle: sanitizeEnum(src.bottomStyle, AVATAR_OPTIONS.bottomStyles, 0),
    bottomColor: sanitizeHex(src.bottomColor, AVATAR_OPTIONS.bottomColors, 0),
    shoeColor: sanitizeHex(src.shoeColor, AVATAR_OPTIONS.shoeColors, 0),
  };
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function randomizeAppearance(keepName = true, currentName = "") {
  const naturalSkins = AVATAR_OPTIONS.skinColors.slice(0, 8);
  const playfulSkins = AVATAR_OPTIONS.skinColors.slice(8);
  const skin = Math.random() < 0.88 ? pickRandom(naturalSkins) : pickRandom(playfulSkins);

  const styledHairs = AVATAR_OPTIONS.hairStyles.filter((h) => h !== "none");
  const hairStyle = Math.random() < 0.93 ? pickRandom(styledHairs) : "none";
  const hairColor = pickRandom(AVATAR_OPTIONS.hairColors);

  const nonNoneHats = AVATAR_OPTIONS.hatStyles.filter((h) => h !== "none");
  const hatStyle = Math.random() < 0.34 ? "none" : pickRandom(nonNoneHats);
  const hatColor = pickRandom(AVATAR_OPTIONS.hatColors);

  const eyeStyle =
    Math.random() < 0.38
      ? pickRandom(["classic", "happy"])
      : pickRandom(AVATAR_OPTIONS.eyeStyles);

  const nonNoneAcc = AVATAR_OPTIONS.accessories.filter((a) => a !== "none");
  const accessory = Math.random() < 0.3 ? "none" : pickRandom(nonNoneAcc);
  const accessoryColor = pickRandom(AVATAR_OPTIONS.accessoryColors);

  const topStyle = pickRandom(AVATAR_OPTIONS.topStyles);
  const topColor = pickRandom(AVATAR_OPTIONS.topColors);
  const bottomStyle = pickRandom(AVATAR_OPTIONS.bottomStyles);

  let bottomColor = pickRandom(AVATAR_OPTIONS.bottomColors);
  if (bottomColor === topColor && topStyle !== "suit") {
    bottomColor = AVATAR_OPTIONS.bottomColors[0] === topColor
      ? AVATAR_OPTIONS.bottomColors[1]
      : AVATAR_OPTIONS.bottomColors[0];
  }
  const shoeColor = pickRandom(AVATAR_OPTIONS.shoeColors);

  return sanitizeAppearance({
    name: keepName ? sanitizeName(currentName) : "",
    skin,
    hairStyle,
    hairColor,
    hatStyle,
    hatColor,
    eyeStyle,
    accessory,
    accessoryColor,
    topStyle,
    topColor,
    bottomStyle,
    bottomColor,
    shoeColor,
  });
}

export function appearanceSignature(appearance) {
  const a = sanitizeAppearance(appearance);
  return [
    a.skin,
    a.hairStyle,
    a.hairColor,
    a.hatStyle,
    a.hatColor,
    a.eyeStyle,
    a.accessory,
    a.accessoryColor,
    a.topStyle,
    a.topColor,
    a.bottomStyle,
    a.bottomColor,
    a.shoeColor,
  ].join("|");
}

export function saveAppearance(appearance) {
  const clean = sanitizeAppearance(appearance);
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(AVATAR_STORAGE_KEY, JSON.stringify(clean));
    }
  } catch {
    // Ignore storage quota or private mode failures
  }
  return clean;
}

export function loadSavedAppearance() {
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(AVATAR_STORAGE_KEY);
      if (raw) {
        return sanitizeAppearance(JSON.parse(raw));
      }
    }
  } catch {
    // Fall through to fresh randomized profile
  }
  const fresh = randomizeAppearance(false, "");
  saveAppearance(fresh);
  return fresh;
}

// ---------------- Hex Color Helpers ----------------

function hexToRgb(hex) {
  const h = hex.startsWith("#") ? hex.slice(1) : hex;
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return [220, 210, 200];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    "#" +
    ((1 << 24) | (clamp(r) << 16) | (clamp(g) << 8) | clamp(b))
      .toString(16)
      .slice(1)
  );
}

function shadeHex(hex, factor) {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r * factor, g * factor, b * factor);
}

function mixHex(hexA, hexB, t) {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

const FULL_COVER_HATS = new Set([
  "straw_hat",
  "white_bandana",
  "pirate_tricorn",
  "cowboy_ace",
  "tophat_goggles",
  "marine_cap",
  "bear_hat",
  "chopper_hat",
  "perman_helmet",
  "ninja_hood",
  "cyber_helmet",
  "cap",
  "beanie",
  "sunhat",
  "wizard",
  "cowboy",
  "hard_hat",
  "beret",
]);

const TOP_CROWN_HATS = new Set(["crown", "party", "moon_tiara", "copter_cap"]);

// ---------------- Micro-Voxel Sculpting ----------------

function sculptTorsoVox(a) {
  const v = new Vox(311);
  const top = a.topColor;
  const topDark = shadeHex(top, 0.82);
  const topLight = shadeHex(top, 1.14);
  const acc = a.accessoryColor;
  const accDark = shadeHex(acc, 0.8);
  const accLight = shadeHex(acc, 1.16);
  const skinNeck = shadeHex(a.skin, 0.92);
  const bottom = a.bottomColor;

  // Base torso block: x[-4..4], y[0..10], z[-2..3] (chest faces +Z)
  v.box(-4, 0, -2, 4, 10, 3, top);
  // Subtle side/hem shading
  v.box(-4, 0, -2, 4, 1, 3, topDark);

  // Top-specific tailoring (front chest details kept flush at z <= 3 for clean FP downward sightlines)
  if (a.topStyle === "tee") {
    // Crew-neck collar + skin collarbone peek
    v.box(-2, 9, 1, 2, 10, 3, shadeHex(top, 0.88));
    v.box(-1, 9, 2, 1, 10, 3, skinNeck);
  } else if (a.topStyle === "hoodie") {
    // Kangaroo front pocket + drawstrings (flush z <= 3) + cozy rolled back hood (y <= 10)
    v.box(-3, 1, 2, 3, 4, 3, topDark);
    v.put(-3, 3, 2, top);
    v.put(2, 3, 2, top);
    v.box(-2, 6, 2, -1, 9, 3, "#fcfaf5");
    v.box(1, 6, 2, 2, 9, 3, "#fcfaf5");
    v.box(-3, 8, -4, 3, 10, -1, topDark);
    v.box(-2, 9, -3, 2, 10, -1, topLight);
  } else if (a.topStyle === "jacket") {
    // Inner cream tee + zip placket + lapels (flush z <= 3)
    v.box(-2, 1, 2, 2, 10, 3, "#f7f3e8");
    v.box(-4, 0, 2, -1, 10, 3, top);
    v.box(1, 0, 2, 4, 10, 3, top);
    v.box(-2, 6, 2, -1, 10, 3, topDark);
    v.box(1, 6, 2, 2, 10, 3, topDark);
    v.box(0, 1, 2, 1, 9, 3, "#b4c0cc");
  } else if (a.topStyle === "overalls") {
    // Undershirt uses topColor; overalls bib/straps/waist match bottomColor seamlessly into legs!
    const shirtUnder =
      top.toLowerCase() === bottom.toLowerCase() ? "#fcfaf5" : top;
    const bibDark = shadeHex(bottom, 0.82);
    v.box(-4, 4, -2, 4, 10, 3, shirtUnder);
    v.box(-4, 0, -2, 4, 4, 3, bottom);
    // Front bib + pocket + straps + brass buttons (flush z <= 3)
    v.box(-3, 4, 2, 3, 8, 3, bottom);
    v.box(-2, 4, 2, 2, 6, 3, bibDark);
    v.box(-3, 7, -2, -2, 10, 3, bottom);
    v.box(2, 7, -2, 3, 10, 3, bottom);
    v.box(-3, 4, -3, -2, 10, -2, bottom);
    v.box(2, 4, -3, 3, 10, -2, bottom);
    v.put(-3, 7, 2, "#f4c44e");
    v.put(2, 7, 2, "#f4c44e");
  } else if (a.topStyle === "striped") {
    const stripeAlt = top === "#fcfaf5" ? "#2f5696" : "#fcfaf5";
    for (let y = 1; y < 9; y += 2) {
      v.box(-4, y, -2, 4, y + 1, 3, stripeAlt);
    }
    v.box(-2, 9, 1, 2, 10, 3, topDark);
  } else if (a.topStyle === "suit") {
    // Crisp white dress shirt V-front + necktie + blazer lapels + pocket square (flush z <= 3)
    v.box(-2, 3, 2, 2, 10, 3, "#fcfaf5");
    const tieCol = a.accessory === "bowtie" ? acc : "#be3438";
    v.box(-1, 3, 2, 1, 9, 3, tieCol);
    v.box(-4, 0, 2, -2, 10, 3, top);
    v.box(2, 0, 2, 4, 10, 3, top);
    v.box(-2, 0, 2, 2, 3, 3, top);
    v.box(-3, 5, 2, -2, 10, 3, topDark);
    v.box(2, 5, 2, 3, 10, 3, topDark);
    v.put(2, 7, 2, "#fcfaf5");
  } else if (a.topStyle === "tunic") {
    // Belted adventurer tunic + gold buckle + V-collar trim (flush z <= 3)
    v.box(-2, 8, 2, 2, 10, 3, topLight);
    v.box(-1, 7, 2, 1, 10, 3, skinNeck);
    v.box(-4, 2, -3, 4, 4, 3, "#5c3b22");
    v.box(-1, 2, 2, 1, 4, 3, "#f4c44e");
  } else if (a.topStyle === "pirate_vest") {
    // Open pirate sleeveless vest revealing chest & waist sash
    v.box(-4, 2, -2, 4, 10, 3, skinNeck);
    v.box(-4, 2, -2, -1, 10, 3, top);
    v.box(1, 2, -2, 4, 10, 3, top);
    v.box(-4, 2, -3, 4, 10, -1, top);
    v.box(-1, 8, 2, 1, 10, 3, skinNeck);
    // Yellow waist sash
    v.box(-4, 0, -3, 4, 2, 3, "#f5b82e");
    v.put(-2, 8, 2, "#f5b82e");
    v.put(2, 8, 2, "#f5b82e");
  } else if (a.topStyle === "sailor_uniform") {
    // Sailor Moon collar + crimson chest ribbon bow + white bodice
    v.box(-4, 0, -2, 4, 10, 3, "#fcfaf5");
    v.box(-4, 0, -2, 4, 1, 3, "#d8e2eb");
    v.box(-4, 7, -3, 4, 10, -1, top);
    v.box(-4, 8, 2, -1, 10, 3, top);
    v.box(1, 8, 2, 4, 10, 3, top);
    // Crimson front bow & golden brooch
    v.box(-2, 6, 2, 2, 8, 3, "#df5246");
    v.put(0, 7, 2, "#f4c44e");
  } else if (a.topStyle === "shinobi_cloak") {
    // Shinobi high-collar cloak (Naruto flame coat / Akatsuki red clouds)
    const isAkatsuki = top.toLowerCase() === "#2d323b" || top.toLowerCase() === "#242024";
    v.box(-4, 0, -3, 4, 10, 3, top);
    v.box(-4, 9, -4, 4, 11, 2, topDark);
    if (isAkatsuki) {
      // Crimson Akatsuki cloud motifs & zipper placket
      v.box(0, 1, 2, 1, 10, 3, "#b8432e");
      v.box(-3, 5, 2, -1, 6, 3, "#df5246", 0.5);
      v.box(1, 2, 2, 3, 3, 3, "#df5246", 0.5);
      v.box(-2, 3, -4, 2, 5, -3, "#df5246", 0.5);
    } else {
      // Flame hem & black zipper core
      v.box(-1, 1, 2, 1, 10, 3, "#262930");
      v.box(-4, 0, -3, 4, 1, 3, "#df5246");
      v.box(-3, 7, 2, -2, 8, 3, "#f4c44e");
    }
  } else if (a.topStyle === "sorcerer_coat") {
    // Jujutsu Kaisen dark high-collar uniform + golden swirl button
    v.box(-4, 0, -2, 4, 10, 3, top);
    v.box(-3, 9, -3, 3, 11, 2, topDark);
    v.box(-1, 1, 2, 1, 10, 3, topDark);
    v.put(0, 9, 2, "#f4c44e");
    v.put(0, 6, 2, "#f4c44e");
  } else if (a.topStyle === "robo_pocket") {
    // Doraemon white belly circle + 4D dimensional pocket + red collar & golden bell!
    v.box(-4, 0, -2, 4, 10, 3, top);
    v.box(-3, 1, 2, 3, 8, 3, "#fcfaf5");
    v.box(-2, 2, 2, 2, 4, 3, "#d8e2eb");
    v.box(-4, 9, -3, 4, 10, 3, "#df5246");
    v.box(-1, 8, 2, 1, 9, 3, "#f4c44e", 0.45);
  } else if (a.topStyle === "captain_coat") {
    // Yonko / Admiral grand pirate captain coat with gold epaulets & open muscular chest
    v.box(-4, 0, -2, 4, 10, 3, skinNeck);
    v.box(-4, 0, -3, 4, 10, 0, top);
    v.box(-4, 0, 0, -1, 10, 3, top);
    v.box(1, 0, 0, 4, 10, 3, top);
    v.box(-4, 9, -3, -1, 11, 3, "#f4c44e");
    v.box(1, 9, -3, 4, 11, 3, "#f4c44e");
    v.box(-4, 0, -3, 4, 2, 3, topDark);
    v.box(-3, 4, 2, 3, 5, 3, "#d9773b");
  } else if (a.topStyle === "noble_coat") {
    // Sabo / Rayleigh / Garling high-collar tailored noble coat + crisp cravat
    v.box(-4, 0, -2, 4, 10, 3, top);
    v.box(-2, 5, 2, 2, 10, 3, "#fcfaf5");
    v.box(-1, 6, 2, 1, 9, 3, "#f4c44e");
    v.box(-4, 8, -3, 4, 11, 1, topDark);
    v.box(-4, 0, -2, 4, 1, 3, "#f4c44e");
  } else if (a.topStyle === "empress_gown") {
    // Boa Hancock / Big Mom / Lili regal slit gown + golden jewelry sash
    v.box(-4, 0, -2, 4, 10, 3, top);
    v.box(-2, 7, 2, 2, 10, 3, skinNeck);
    v.box(-4, 0, -3, 4, 2, 3, "#f4c44e");
    v.box(-3, 2, 2, 3, 4, 3, topLight);
    v.put(0, 8, 2, "#f4c44e");
  } else if (a.topStyle === "marine_coat") {
    // Garp Marine Justice white coat + blue/gold shoulder epaulets + red tie
    v.box(-4, 0, -2, 4, 10, 3, "#fcfaf5");
    v.box(-2, 4, 2, 2, 10, 3, "#2f5696");
    v.box(-1, 5, 2, 1, 9, 3, "#df5246");
    v.box(-4, 9, -3, -2, 11, 3, "#f4c44e");
    v.box(2, 9, -3, 4, 11, 3, "#f4c44e");
  } else if (a.topStyle === "dragon_cloak") {
    // Monkey D. Dragon high dark-green revolutionary cloak + leather chest strap
    v.box(-4, 0, -3, 4, 10, 3, top);
    v.box(-4, 8, -4, 4, 11, 2, topDark);
    v.box(-3, 2, 2, 3, 9, 3, "#4a3121");
    v.box(-4, 0, -3, 4, 1, 3, "#232730");
  } else if (a.topStyle === "kuma_coat") {
    // Bartholomew Kuma dark coat + white circle patches + front zipper/book motif
    v.box(-4, 0, -2, 4, 10, 3, top);
    v.box(-3, 5, 2, -1, 7, 3, "#fcfaf5");
    v.box(1, 5, 2, 3, 7, 3, "#fcfaf5");
    v.box(-3, 1, 2, -1, 3, 3, "#fcfaf5");
    v.box(1, 1, 2, 3, 3, 3, "#fcfaf5");
    v.box(-1, 1, 2, 1, 10, 3, "#d8dce3");
  } else if (a.topStyle === "beads_chest") {
    // Portgas D. Ace bare torso + iconic red bead necklace + dark waist belt
    v.box(-4, 0, -2, 4, 10, 3, skinNeck);
    v.box(-3, 7, 2, 3, 9, 3, "#df5246");
    v.put(-2, 7, 2, "#f4c44e");
    v.put(2, 7, 2, "#f4c44e");
    v.box(-4, 0, -3, 4, 2, 3, "#d9773b");
    v.box(-1, 0, 2, 1, 2, 3, "#f4c44e");
  } else if (a.topStyle === "toman_coat") {
    // Tokyo Manji Gang dark uniform + golden trim & white inner tee
    v.box(-4, 0, -2, 4, 10, 3, top);
    v.box(-2, 5, 2, 2, 10, 3, "#fcfaf5");
    v.box(-4, 2, -2, 4, 3, 3, "#f4c44e");
    v.box(2, 6, 2, 4, 9, 3, "#f4c44e");
    v.box(-4, 8, -3, 4, 11, -1, "#f4c44e");
  } else if (a.topStyle === "inuyasha_haori") {
    // Inuyasha crimson Fire Rat robe + white collar trim + prayer beads necklace!
    v.box(-4, 0, -2, 4, 10, 3, top);
    v.box(-2, 7, 2, 2, 10, 3, "#fcfaf5");
    v.box(-3, 8, 2, 3, 9, 3, "#4a3121");
    v.put(-2, 8, 2, "#f2eadb");
    v.put(1, 8, 2, "#f2eadb");
    v.box(-4, 0, -2, 4, 2, 3, "#2d323b");
  } else if (a.topStyle === "giant_tee") {
    // Doraemon Giant orange tee with cream zigzag/chevron stripe
    v.box(-4, 0, -2, 4, 10, 3, top);
    v.box(-4, 4, 2, -1, 6, 3, "#fcfaf5");
    v.box(-1, 5, 2, 1, 7, 3, "#fcfaf5");
    v.box(1, 4, 2, 4, 6, 3, "#fcfaf5");
    v.box(-2, 9, 2, 2, 10, 3, skinNeck);
  }

  // Pleated skirt waist flare so skirt looks seamless across hip joint
  if (a.bottomStyle === "skirt") {
    v.box(-4, -1, -2, 4, 1, 3, bottom);
  }

  // Accessories (front chest harness/straps/ties kept flush at z <= 3)
  if (a.accessory === "backpack") {
    v.box(-3, 2, -6, 3, 9, -2, acc);
    v.box(-3, 6, -6, 3, 9, -2, accLight);
    v.box(-2, 2, -7, 2, 5, -6, accDark);
    v.put(0, 6, -6, "#f4c44e");
    // Shoulder straps
    v.box(-4, 4, 2, -3, 10, 3, accDark);
    v.box(3, 4, 2, 4, 10, 3, accDark);
    v.box(-4, 9, -3, -3, 10, 3, accDark);
    v.box(3, 9, -3, 4, 10, 3, accDark);
  } else if (a.accessory === "cape") {
    v.box(-4, 9, -3, 4, 10, 3, accDark);
    v.box(-4, 3, -4, 4, 9, -2, acc);
    v.box(-5, -4, -4, 5, 3, -2, acc);
    v.box(-5, -4, -4, 5, -3, -2, accLight);
  } else if (a.accessory === "wings") {
    const featherInner = "#fcfaf5";
    // Right wing (-X) & Left wing (+X)
    for (const dir of [-1, 1]) {
      const bx = (x0, x1) => (dir === 1 ? [x0, x1] : [-x1, -x0]);
      {
        const [x0, x1] = bx(2, 5);
        v.box(x0, 4, -4, x1, 9, -2, featherInner);
      }
      {
        const [x0, x1] = bx(5, 8);
        v.box(x0, 5, -4, x1, 10, -3, acc);
        v.box(x0, 3, -4, x1 - dir, 5, -3, featherInner);
      }
      {
        const [x0, x1] = bx(8, 10);
        v.box(x0, 6, -4, x1, 11, -3, accLight);
      }
    }
  } else if (a.accessory === "scarf") {
    v.box(-4, 8, -3, 4, 10, 3, acc);
    v.box(-4, 9, -3, 4, 10, 3, accLight);
    v.box(1, 3, 2, 3, 9, 3, acc);
    v.box(1, 3, 2, 3, 4, 3, accLight);
  } else if (a.accessory === "bowtie") {
    v.box(-3, 8, 2, -1, 10, 3, acc);
    v.box(1, 8, 2, 3, 10, 3, acc);
    v.box(-1, 8, 2, 1, 9, 3, accDark);
  } else if (a.accessory === "guitar") {
    for (let i = 0; i < 7; i++) {
      v.box(-3 + i, 3 + i, 2, -2 + i, 4 + i, 3, "#4a3121");
    }
    v.roundedBox(-4, 1, -5, 2, 7, -2, 1.2, acc);
    v.box(-2, 3, -5, 0, 5, -4, "#1e2026");
    v.box(-1, 6, -4, 1, 9, -3, "#c9935b");
    v.box(0, 8, -4, 3, 11, -3, "#8f5e36");
    v.box(1, 10, -4, 3, 12, -3, accDark);
  } else if (a.accessory === "jetpack") {
    v.box(-4, 3, -6, -1, 9, -2, acc);
    v.box(1, 3, -6, 4, 9, -2, acc);
    v.box(-1, 4, -5, 1, 8, -2, "#b4c0cc");
    v.box(-4, 7, -6, -1, 8, -2, "#d8e2eb");
    v.box(1, 7, -6, 4, 8, -2, "#d8e2eb");
    v.box(-3, 2, -5, -2, 3, -3, "#3b4048");
    v.box(2, 2, -5, 3, 3, -3, "#3b4048");
    v.box(-3, 1, -5, -2, 2, -3, "#ff7426", 1.25);
    v.box(2, 1, -5, 3, 2, -3, "#ff7426", 1.25);
    v.box(-4, 4, 2, -3, 10, 3, "#3b4048");
    v.box(3, 4, 2, 4, 10, 3, "#3b4048");
  } else if (a.accessory === "katana") {
    // Slanted katana blade & scabbard across back + sash
    for (let i = 0; i < 8; i++) {
      v.box(-4 + i, 0 + i, 2, -3 + i, 1 + i, 3, accDark);
    }
    for (let i = 0; i < 11; i++) {
      v.box(-5 + i, -2 + i, -4, -4 + i, -1 + i, -3, i < 8 ? "#232730" : "#e8edf2");
    }
    v.box(2, 7, -5, 4, 8, -2, "#f4c44e");
    v.box(4, 9, -5, 6, 11, -3, acc);
  } else if (a.accessory === "bisento") {
    // Shirohige giant Murakumogiri bisento polearm across back
    for (let i = 0; i < 15; i++) {
      v.box(-6 + i, -4 + i, -4, -5 + i, -3 + i, -3, i < 10 ? "#2d323b" : "#e8edf2");
    }
    v.box(3, 6, -5, 6, 9, -2, "#f4c44e");
    v.box(6, 9, -5, 9, 13, -3, "#d8dce3");
  } else if (a.accessory === "iron_pipe") {
    // Sabo signature bent iron pipe mounted on back
    for (let i = 0; i < 12; i++) {
      v.box(-5 + i, -2 + i, -4, -4 + i, -1 + i, -3, "#8a94a0");
    }
    v.box(5, 9, -5, 7, 11, -3, accDark);
  } else if (a.accessory === "axes") {
    // Scopper Gaban crossed dual battle axes across back
    for (let i = 0; i < 10; i++) {
      v.box(-4 + i, -1 + i, -4, -3 + i, 0 + i, -3, "#6e553e");
      v.box(4 - i, -1 + i, -4, 5 - i, 0 + i, -3, "#6e553e");
    }
    v.box(-6, 7, -5, -4, 11, -2, "#d8dce3");
    v.box(4, 7, -5, 6, 11, -2, "#d8dce3");
  } else if (a.accessory === "flame_aura") {
    // Mera-Mera / Prometheus fiery ring halo on back
    for (const dir of [-1, 1]) {
      const bx = (x0, x1) => (dir === 1 ? [x0, x1] : [-x1, -x0]);
      const [a0, a1] = bx(4, 7);
      v.box(a0, 3, -4, a1, 11, -2, "#ff6e3a", 1.1);
      const [b0, b1] = bx(6, 9);
      v.box(b0, 6, -5, b1, 13, -3, "#f5b82e", 1.25);
    }
    v.box(-3, 5, -5, 3, 12, -3, "#df5246", 1.0);
  } else if (a.accessory === "heart_aura") {
    // Boa Hancock / Mero Mero glowing pink heart crystals behind shoulders
    v.box(-7, 6, -4, -4, 10, -2, "#ec8db0", 0.95);
    v.box(4, 6, -4, 7, 10, -2, "#ec8db0", 0.95);
    v.box(-6, 9, -4, -5, 11, -2, "#ffffff", 0.8);
    v.box(5, 9, -4, 6, 11, -2, "#ffffff", 0.8);
  } else if (a.accessory === "magic_wand") {
    // Sailor Moon crescent star scepter on back + waist ribbon
    v.box(-3, 0, -4, -1, 10, -3, accLight);
    v.box(-4, 10, -5, 0, 12, -2, "#f4c44e", 0.9);
    v.put(-2, 11, -3, "#df5246", 1.1);
    v.box(-2, 0, -4, 2, 2, -2, acc);
  } else if (a.accessory === "kunai_pack") {
    // Large shinobi summoning scroll across back + waist kunai pouch
    v.box(-5, 2, -5, 5, 5, -2, acc);
    v.box(-4, 3, -5, 4, 4, -2, "#fcfaf5");
    v.box(-6, 2, -5, -5, 5, -2, "#232730");
    v.box(5, 2, -5, 6, 5, -2, "#232730");
    v.box(3, 0, -2, 5, 3, 1, "#2d323b");
  } else if (a.accessory === "energy_aura") {
    // Glowing anime/cursed energy flame fins around shoulders & back
    for (const dir of [-1, 1]) {
      const bx = (x0, x1) => (dir === 1 ? [x0, x1] : [-x1, -x0]);
      const [a0, a1] = bx(4, 7);
      v.box(a0, 3, -4, a1, 11, -2, acc, 1.1);
      const [b0, b1] = bx(6, 9);
      v.box(b0, 6, -5, b1, 13, -3, accLight, 1.25);
    }
    v.box(-3, 4, -5, 3, 12, -3, acc, 0.9);
  }

  return v;
}

function sculptHeadVox(a) {
  const v = new Vox(419);
  const skin = a.skin;
  const [sr, sg, sb] = hexToRgb(skin);
  const skinLum = (0.2126 * sr + 0.7152 * sg + 0.0722 * sb) / 255;
  const skinWarm = mixHex(skin, "#e86e62", skinLum < 0.36 ? 0.28 : 0.22);
  const hair = a.hairColor;
  const hairLight = shadeHex(hair, 1.14);
  const hairDark = shadeHex(hair, 0.82);
  const hat = a.hatColor;
  const hatDark = shadeHex(hat, 0.8);
  const hatLight = shadeHex(hat, 1.16);

  // 1. Neck post inside headPivot (y = -1..0) so hiding headPivot in FP hides neck cleanly with zero stump
  v.box(-2, -1, -2, 2, 0, 1, shadeHex(skin, 0.92));

  // Base 8x8x8 head skull: x[-4..4), y[0..8), z[-4..4) (faces +Z)
  v.box(-4, 0, -4, 4, 8, 4, skin);
  // Subtle voxel ears
  v.box(-5, 2, -1, -4, 5, 1, skinWarm);
  v.box(4, 2, -1, 5, 5, 1, skinWarm);

  // 2. Hair sculpting (runs BEFORE facial features and keeps front face x[-3..3), y[0..7) completely open!)
  const fullCover = FULL_COVER_HATS.has(a.hatStyle);
  const topCrownHat = TOP_CROWN_HATS.has(a.hatStyle);
  const hasHeadphones = a.hatStyle === "headphones";

  if (a.hairStyle !== "none") {
    const capTopY = fullCover ? 7 : 9;

    if (a.hairStyle === "mohawk") {
      // Shaved sides, bold central crest — never touches facial plane!
      v.box(-1, 3, -5, 1, 8, -4, hair);
      v.box(-1, 7, -4, 1, capTopY, 4, hair);
      if (!fullCover) {
        v.box(-1, 7, 3, 1, 9, 5, hairLight);
      }
      if (!fullCover && !topCrownHat && !hasHeadphones) {
        v.box(-1, 8, -4, 1, 12, 4, hair);
        v.box(-1, 11, -3, 1, 13, 3, hairLight);
      }
    } else {
      // Base hairline shell around back, crown & sides (front hairline sits at y >= 7)
      v.box(-4, 6, -5, 4, capTopY, 2, hair);
      v.box(-4, 7, 2, 4, capTopY, 4, hair);
      v.box(-5, 4, -4, -4, capTopY - 1, 2, hair);
      v.box(4, 4, -4, 5, capTopY - 1, 2, hair);
      v.box(-4, 2, -5, 4, 6, -4, hairDark);

      if (a.hairStyle === "short") {
        if (!fullCover) {
          v.box(-4, 8, -4, 4, 9, 4, hairLight);
          v.box(-3, 7, 3, 3, 8, 5, hair);
        }
      } else if (a.hairStyle === "spiky") {
        if (!fullCover) {
          v.box(-4, 7, 3, 4, 8, 5, hair);
          v.put(-3, 7, 5, hairLight);
          v.put(1, 7, 5, hairLight);
        }
        if (!fullCover && !topCrownHat) {
          v.box(-3, 8, -3, 3, 10, 3, hair);
          v.box(-3, 10, 1, -1, 11, 3, hairLight);
          v.box(1, 10, -1, 3, 11, 2, hairLight);
          v.box(-1, 10, -3, 1, 11, -1, hairLight);
        }
      } else if (a.hairStyle === "parted") {
        if (!fullCover) {
          v.box(-4, 7, 3, 1, 9, 5, hairLight);
          v.box(2, 7, 3, 4, 8, 5, hair);
          v.box(-4, 8, -4, 2, 10, 4, hairLight);
          v.box(2, 8, -4, 4, 9, 4, hair);
        }
      } else if (a.hairStyle === "long") {
        // Flowing back & side-framing locks (kept outside x[-3..3) so eyes & mouth stay 100% unobstructed)
        v.box(-4, -3, -5, 4, 6, -4, hair);
        v.box(-5, -2, -4, -4, 6, 3, hair);
        v.box(4, -2, -4, 5, 6, 3, hair);
        v.box(-5, -1, 1, -4, 6, 3, hairLight);
        v.box(4, -1, 1, 5, 6, 3, hairLight);
        if (!fullCover) {
          v.box(-4, 7, 3, 4, 8, 5, hair);
          v.box(-4, 8, -4, 4, 10, 4, hairLight);
        }
      } else if (a.hairStyle === "ponytail") {
        if (fullCover) {
          v.box(-1, 3, -6, 1, 5, -4, hat);
          v.box(-2, -1, -7, 2, 4, -5, hair);
          v.box(-1, -2, -7, 1, 0, -5, hairLight);
        } else {
          v.box(-3, 7, 3, 3, 8, 5, hair);
          v.box(-4, 8, -4, 4, 9, 4, hairLight);
          v.box(-1, 6, -6, 1, 8, -4, hat);
          v.box(-2, 1, -7, 2, 8, -5, hair);
          v.box(-1, 0, -7, 1, 2, -5, hairLight);
        }
      } else if (a.hairStyle === "buns") {
        if (fullCover || hasHeadphones) {
          v.box(-6, 1, -4, -4, 4, -1, hairLight);
          v.box(4, 1, -4, 6, 4, -1, hairLight);
        } else {
          v.box(-3, 7, 3, 3, 8, 5, hair);
          v.box(-4, 8, -4, 4, 9, 4, hair);
          v.box(-6, 7, -2, -3, 11, 1, hairLight);
          v.box(3, 7, -2, 6, 11, 1, hairLight);
        }
      } else if (a.hairStyle === "curly") {
        v.box(-5, 3, -5, 5, 7, -3, hair);
        v.box(-5, 4, -3, -4, 7, 3, hairLight);
        v.box(4, 4, -3, 5, 7, 3, hairLight);
        if (!fullCover) {
          v.box(-4, 7, 3, 4, 8, 5, hair);
          v.box(-5, 7, -5, 5, 10, 4, hair);
          v.box(-4, 10, -4, 4, 11, 3, hairLight);
        }
      } else if (a.hairStyle === "bob") {
        v.box(-5, 1, -4, -4, 7, 3, hair);
        v.box(4, 1, -4, 5, 7, 3, hair);
        v.box(-4, 1, -5, 4, 7, -4, hairDark);
        if (!fullCover) {
          v.box(-4, 7, 3, 4, 8, 5, hairLight);
          v.box(-4, 8, -4, 4, 10, 4, hairLight);
        }
      } else if (a.hairStyle === "anime_spiky") {
        // Layered wild anime spikes (Naruto / Gojo / Goku)
        v.box(-4, 2, -6, 4, 7, -4, hairDark);
        v.box(-5, 4, -4, -4, 8, 3, hair);
        v.box(4, 4, -4, 5, 8, 3, hair);
        if (!fullCover) {
          v.box(-4, 7, 3, 4, 8, 5, hairLight);
          v.box(-4, 8, -4, 4, 10, 4, hair);
          v.box(-5, 9, -2, -2, 12, 2, hairLight);
          v.box(2, 9, -2, 5, 12, 2, hairLight);
          v.box(-2, 10, -4, 2, 13, 1, hairLight);
          v.box(-1, 11, 1, 1, 13, 3, hair);
          v.put(-4, 7, 5, hairLight);
          v.put(3, 7, 5, hairLight);
        }
      } else if (a.hairStyle === "odango") {
        // Sailor Moon twin buns + sweeping twin tails!
        v.box(-4, 7, 3, 4, 8, 5, hair);
        v.box(-4, 8, -4, 4, 9, 4, hairLight);
        v.box(-6, 7, -2, -3, 10, 1, hairLight);
        v.box(3, 7, -2, 6, 10, 1, hairLight);
        v.put(-5, 8, 1, "#df5246");
        v.put(4, 8, 1, "#df5246");
        v.box(-7, -3, -3, -5, 8, -1, hair);
        v.box(5, -3, -3, 7, 8, -1, hair);
        v.box(-7, -4, -3, -6, 1, -1, hairLight);
        v.box(6, -4, -3, 7, 1, -1, hairLight);
      } else if (a.hairStyle === "kitsune_ears") {
        // Anime fox / cat ears + fluffy bangs
        v.box(-5, 2, -4, -4, 7, 3, hair);
        v.box(4, 2, -4, 5, 7, 3, hair);
        if (!fullCover) {
          v.box(-4, 7, 3, 4, 8, 5, hair);
          v.box(-4, 8, -4, 4, 9, 4, hairLight);
          v.box(-4, 9, -1, -2, 12, 2, hair);
          v.box(2, 9, -1, 4, 12, 2, hair);
          v.box(-3, 10, 1, -2, 11, 2, "#ec8db0");
          v.box(2, 10, 1, 3, 11, 2, "#ec8db0");
        }
      } else if (a.hairStyle === "hime_cut") {
        // Long sleek hime-cut anime hair (Boa Hancock, Robin, Nefertari Lili)
        v.box(-4, -3, -5, 4, 7, -4, hair);
        v.box(-5, -2, -4, -4, 7, 3, hair);
        v.box(4, -2, -4, 5, 7, 3, hair);
        v.box(-5, 2, 2, -4, 7, 4, hairLight);
        v.box(4, 2, 2, 5, 7, 4, hairLight);
        if (!fullCover) {
          v.box(-4, 7, 3, 4, 8, 5, hair);
          v.box(-4, 8, -4, 4, 10, 4, hairLight);
        }
      } else if (a.hairStyle === "mikey_hair") {
        // Tokyo Revengers Mikey half-up topknot + shoulder locks
        v.box(-4, 0, -5, 4, 7, -4, hair);
        v.box(-5, 1, -4, -4, 7, 2, hair);
        v.box(4, 1, -4, 5, 7, 2, hair);
        if (!fullCover) {
          v.box(-4, 7, 3, -2, 8, 5, hairLight);
          v.box(2, 7, 3, 4, 8, 5, hairLight);
          v.box(-4, 8, -4, 4, 9, 4, hair);
          v.box(-2, 9, -2, 2, 12, 1, hairLight);
          v.put(0, 10, 1, "#2d323b");
        }
      } else if (a.hairStyle === "suneo_hair") {
        // Suneo iconic forward-swept pointed crest
        v.box(-4, 3, -5, 4, 7, -4, hairDark);
        if (!fullCover) {
          v.box(-4, 7, -4, 4, 10, 4, hair);
          v.box(-2, 8, 4, 2, 10, 7, hairLight);
          v.box(-1, 9, 6, 1, 10, 8, hair);
        }
      } else if (a.hairStyle === "inu_ears") {
        // Inuyasha long flowing silver hair + fluffy white dog ears!
        v.box(-4, -3, -5, 4, 7, -4, hair);
        v.box(-5, -2, -4, -4, 7, 3, hair);
        v.box(4, -2, -4, 5, 7, 3, hair);
        if (!fullCover) {
          v.box(-4, 7, 3, 4, 8, 5, hair);
          v.box(-4, 8, -4, 4, 9, 4, hairLight);
          v.box(-4, 9, -1, -2, 12, 2, "#fcfaf5");
          v.box(2, 9, -1, 4, 12, 2, "#fcfaf5");
          v.put(-3, 10, 2, "#ec8db0");
          v.put(2, 10, 2, "#ec8db0");
        }
      } else if (a.hairStyle === "moon_crest") {
        // Figarland Garling bold upward crescent hair + crescent beard
        v.box(-4, 3, -5, 4, 7, -4, hairDark);
        if (!fullCover) {
          v.box(-4, 7, 3, 4, 8, 5, hairLight);
          v.box(-4, 8, -4, 4, 10, 4, hair);
          v.box(-5, 9, -1, -3, 13, 2, hairLight);
          v.box(3, 9, -1, 5, 13, 2, hairLight);
        }
        v.box(-5, 0, 2, -4, 3, 4, hairLight);
        v.box(4, 0, 2, 5, 3, 4, hairLight);
        v.box(-4, -1, 3, 4, 0, 5, hair);
      } else if (a.hairStyle === "pompadour") {
        v.box(-4, 3, -5, 4, 7, -4, hairDark);
        if (!fullCover) {
          v.box(-3, 7, -3, 3, 11, 5, hair);
          v.box(-2, 9, 3, 2, 12, 7, hairLight);
        }
      }
    }
  }

  // 3. Hats & Headgear (all sit cleanly at y >= 7 on the front so y[0..6] face stays clear)
  if (a.hatStyle === "cap") {
    v.box(-4, 7, -4, 4, 10, 4, hat);
    v.box(-3, 10, -3, 3, 11, 3, hatLight);
    v.box(-4, 7, 4, 4, 8, 7, hatDark);
    v.box(-1, 8, 4, 1, 9, 5, "#fcfaf5");
  } else if (a.hatStyle === "straw_hat") {
    // Iconic Straw Hat (Luffy Topi Jerami) with bold crimson ribbon
    v.cylinderAxis("y", 0, 0, 7, 8, 7.6, "#f4d06f");
    v.cylinderAxis("y", 0, 0, 8, 9, 4.7, hat);
    v.cylinderAxis("y", 0, 0, 9, 11, 4.3, "#f4d06f");
    v.cylinderAxis("y", 0, 0, 11, 12, 3.3, "#ffe494");
  } else if (a.hatStyle === "shinobi_band") {
    // Konoha shinobi forehead protector with steel plate + back ribbon tails
    v.box(-5, 7, -5, 5, 9, 5, hat);
    v.box(-3, 7, 4, 3, 9, 5, "#cdd6df");
    v.put(-1, 8, 5, "#232730");
    v.put(1, 8, 5, "#232730");
    v.box(-2, 4, -6, -1, 8, -5, hatDark);
    v.box(1, 3, -6, 2, 8, -5, hatDark);
  } else if (a.hatStyle === "moon_tiara") {
    // Golden Sailor Moon tiara & glowing gem
    v.box(-4, 7, 3, 4, 8, 5, "#f4c44e");
    v.box(-2, 8, 4, 2, 10, 5, "#f4c44e");
    v.put(0, 8, 5, "#df5246", 0.9);
    v.box(-5, 7, -4, 5, 8, 3, "#f4c44e");
  } else if (a.hatStyle === "copter_cap") {
    // Doraemon Take-Copter (Bamboo Copter!)
    v.box(-1, 8, -1, 1, 10, 1, "#f4c44e");
    v.box(0, 10, 0, 1, 13, 1, "#d9773b");
    v.box(-5, 12, -1, 5, 13, 1, hat);
    v.box(-1, 12, -5, 1, 13, 5, hatLight);
  } else if (a.hatStyle === "cyber_helmet") {
    // Futuristic Gaming Hero helmet + glowing side fins
    v.box(-5, 6, -5, 5, 11, 5, hat);
    v.box(-4, 10, -4, 4, 12, 4, hatLight);
    v.box(-6, 4, -2, -5, 9, 1, "#5ce6db", 0.85);
    v.box(5, 4, -2, 6, 9, 1, "#5ce6db", 0.85);
  } else if (a.hatStyle === "beanie") {
    v.box(-5, 7, -5, 5, 9, 5, hatDark);
    v.box(-4, 9, -4, 4, 11, 4, hat);
    v.box(-1, 11, -1, 1, 13, 1, "#fcfaf5");
  } else if (a.hatStyle === "sunhat") {
    v.cylinderAxis("y", 0, 0, 7, 8, 7.2, "#ead39c");
    v.cylinderAxis("y", 0, 0, 8, 10, 4.4, "#deb07c");
    v.cylinderAxis("y", 0, 0, 8, 9, 4.6, hat);
    v.cylinderAxis("y", 0, 0, 10, 11, 3.8, "#ead39c");
  } else if (a.hatStyle === "wizard") {
    v.cylinderAxis("y", 0, 0, 7, 8, 6.8, hatDark);
    v.cylinderAxis("y", 0, 0, 8, 9, 4.5, "#f4c44e");
    v.cone(0, 9, 16, 0, 4.2, 0.7, hat);
    v.box(-1, 15, -2, 1, 17, 0, hatLight);
  } else if (a.hatStyle === "crown") {
    const gold = "#f4c44e";
    const goldDark = "#c79428";
    v.box(-4, 8, -4, 4, 10, 4, gold);
    v.clear(-3, 9, -3, 3, 12, 3);
    for (const x of [-4, -1, 3]) {
      v.put(x, 10, 3, gold);
      v.put(x, 10, -4, gold);
    }
    for (const z of [-2, 1]) {
      v.put(-4, 10, z, gold);
      v.put(3, 10, z, gold);
    }
    v.box(-1, 8, 4, 1, 10, 5, hat);
    v.put(-3, 9, 4, goldDark);
    v.put(2, 9, 4, goldDark);
  } else if (a.hatStyle === "cowboy") {
    v.box(-7, 7, -6, 7, 8, 6, hat);
    v.box(-7, 8, -5, -6, 9, 5, hatLight);
    v.box(6, 8, -5, 7, 9, 5, hatLight);
    v.box(-4, 8, -4, 4, 9, 4, "#4a3121");
    v.box(-4, 9, -4, 4, 11, 4, hat);
    v.box(-4, 11, -3, -1, 12, 3, hatLight);
    v.box(1, 11, -3, 4, 12, 3, hatLight);
  } else if (a.hatStyle === "headphones") {
    v.box(-5, 8, -1, 5, 10, 1, "#2d323b");
    v.box(-6, 4, -1, -5, 9, 1, "#2d323b");
    v.box(5, 4, -1, 6, 9, 1, "#2d323b");
    v.box(-7, 1, -2, -5, 6, 2, hat);
    v.box(5, 1, -2, 7, 6, 2, hat);
    v.box(-7, 2, -1, -6, 5, 1, hatLight);
    v.box(6, 2, -1, 7, 5, 1, hatLight);
  } else if (a.hatStyle === "hard_hat") {
    v.box(-5, 7, -5, 5, 9, 5, hat);
    v.box(-4, 9, -4, 4, 11, 4, hatLight);
    v.box(-1, 9, -4, 1, 12, 5, hat);
    v.box(-4, 7, 5, 4, 8, 6, hatDark);
    v.box(-1, 8, 4, 1, 10, 6, "#ffe29a", 0.9);
  } else if (a.hatStyle === "sprout") {
    const baseY = a.hairStyle === "none" ? 8 : 9;
    v.box(0, baseY, 0, 1, baseY + 4, 1, "#3e853b");
    v.box(1, baseY + 3, 0, 4, baseY + 5, 1, "#78c86c");
    v.box(-3, baseY + 2, 0, 0, baseY + 4, 1, "#58ad52");
  } else if (a.hatStyle === "party") {
    v.cone(0, 8, 15, 0, 3.2, 0.6, hat);
    v.put(1, 10, 2, "#fcfaf5");
    v.put(-2, 11, 1, "#f6d55c");
    v.put(0, 12, -2, "#fcfaf5");
    v.box(-1, 15, -1, 1, 17, 1, "#f6d55c");
  } else if (a.hatStyle === "beret") {
    v.box(-4, 7, -4, 4, 8, 4, hatDark);
    v.box(-5, 8, -4, 4, 10, 4, hat);
    v.box(-4, 10, -3, 2, 11, 3, hatLight);
    v.put(-1, 11, 0, hatDark);
  } else if (a.hatStyle === "white_bandana") {
    // Shirohige black pirate bandana + knot tails
    v.box(-5, 7, -5, 5, 10, 5, hat);
    v.box(-4, 9, -4, 4, 11, 4, hatDark);
    v.box(-2, 4, -6, -1, 8, -5, hatLight);
    v.box(1, 5, -6, 2, 8, -5, hatLight);
  } else if (a.hatStyle === "pirate_tricorn") {
    // Big Mom Napoleon giant bicorn/tricorn hat + skull badge
    v.box(-7, 7, -4, 7, 9, 4, hat);
    v.box(-6, 9, -3, 6, 12, 3, hatDark);
    v.box(-4, 12, -2, 4, 13, 2, hatLight);
    v.box(-1, 9, 3, 1, 11, 5, "#fcfaf5");
    v.box(-6, 8, 4, 6, 9, 5, "#f4c44e");
  } else if (a.hatStyle === "cowboy_ace") {
    // Ace orange cowboy hat + crimson beads strap & smiley badges
    v.cylinderAxis("y", 0, 0, 7, 8, 7.2, hat);
    v.box(-4, 8, -4, 4, 9, 4, "#df5246");
    v.box(-4, 9, -4, 4, 11, 4, hat);
    v.box(-3, 11, -3, 3, 12, 3, hatLight);
    v.put(-2, 8, 4, "#4c82d4");
    v.put(2, 8, 4, "#f4c44e");
  } else if (a.hatStyle === "tophat_goggles") {
    // Sabo top hat + brass goggles strapped on crown
    v.cylinderAxis("y", 0, 0, 7, 8, 6.4, hatDark);
    v.box(-4, 8, -4, 4, 13, 4, hat);
    v.box(-4, 8, -4, 4, 9, 5, "#4c82d4");
    v.box(-3, 8, 4, -1, 10, 5, "#5ce6db", 0.7);
    v.box(1, 8, 4, 3, 10, 5, "#5ce6db", 0.7);
  } else if (a.hatStyle === "marine_cap") {
    // Garp white Marine cap / dog ears crest + blue JUSTICE band
    v.box(-5, 7, -5, 5, 10, 5, hat);
    v.box(-4, 7, 4, 4, 8, 6, hatDark);
    v.box(-4, 8, 4, 4, 9, 5, "#2f5696");
    v.box(-5, 10, -2, -3, 12, 1, "#7a4b2a");
    v.box(3, 10, -2, 5, 12, 1, "#7a4b2a");
  } else if (a.hatStyle === "bear_hat") {
    // Bartholomew Kuma rounded white/black bear ears beanie
    v.box(-5, 7, -5, 5, 10, 5, hat);
    v.box(-4, 10, -4, 4, 11, 4, hatLight);
    v.box(-5, 10, -2, -3, 13, 1, hat);
    v.box(3, 10, -2, 5, 13, 1, hat);
    v.put(-4, 11, 1, "#2d323b");
    v.put(3, 11, 1, "#2d323b");
  } else if (a.hatStyle === "chopper_hat") {
    // Tony Tony Chopper fuzzy pink hat + white X + brown antlers!
    v.cylinderAxis("y", 0, 0, 7, 8, 6.4, hat);
    v.box(-4, 8, -4, 4, 11, 4, hat);
    v.box(-1, 8, 4, 1, 10, 5, "#fcfaf5");
    v.box(-6, 9, -1, -4, 13, 1, "#7a4b2a");
    v.box(4, 9, -1, 6, 13, 1, "#7a4b2a");
    v.put(-7, 12, 0, "#7a4b2a");
    v.put(6, 12, 0, "#7a4b2a");
  } else if (a.hatStyle === "perman_helmet") {
    // P-Man bright blue hero helmet + P emblem on forehead
    v.box(-5, 7, -5, 5, 11, 5, hat);
    v.box(-5, 3, -5, -4, 7, 1, hatDark);
    v.box(4, 3, -5, 5, 7, 1, hatDark);
    v.box(-2, 8, 4, 2, 10, 5, "#fcfaf5");
    v.put(0, 9, 5, "#df5246");
  } else if (a.hatStyle === "ninja_hood") {
    // Ninja Hattori full blue cowl + yellow forehead crest
    v.box(-5, 7, -5, 5, 11, 5, hat);
    v.box(-5, 0, -5, -4, 7, 3, hatDark);
    v.box(4, 0, -5, 5, 7, 3, hatDark);
    v.box(-4, 0, -5, 4, 7, -4, hatDark);
    v.box(-1, 8, 4, 1, 10, 5, "#f5b82e");
  }

  // 4. Crisp, High-Contrast Facial Features (ALWAYS sculpted last so nothing can overwrite eyes or mouth!)
  const darkEye = "#12141c";
  const whiteEye = "#ffffff";
  const mouthCol = skinLum < 0.34 ? "#100a0e" : "#26141a";
  const tongueCol = "#e25d5d";
  const browBase = a.hairStyle === "none" ? shadeHex(skin, 0.52) : shadeHex(hair, 0.76);
  const [br, bg, bb] = hexToRgb(browBase);
  const browLum = (0.2126 * br + 0.7152 * bg + 0.0722 * bb) / 255;
  const browCol =
    Math.abs(browLum - skinLum) < 0.14
      ? skinLum < 0.35
        ? "#14161e"
        : shadeHex(browBase, 0.62)
      : browBase;

  v.put(-4, 3, 3, skinWarm);
  v.put(3, 3, 3, skinWarm);

  if (a.eyeStyle === "classic") {
    v.box(-3, 6, 3, -1, 7, 4, browCol);
    v.box(1, 6, 3, 3, 7, 4, browCol);
    v.box(-3, 4, 3, -2, 6, 4, whiteEye);
    v.box(-2, 4, 3, -1, 6, 4, darkEye);
    v.put(-2, 5, 3, whiteEye, 0.4); // Pixar glossy catchlight
    v.box(1, 4, 3, 2, 6, 4, darkEye);
    v.box(2, 4, 3, 3, 6, 4, whiteEye);
    v.put(1, 5, 3, whiteEye, 0.4); // Pixar glossy catchlight
    const cornerCol = skinLum < 0.34 ? "#181015" : mixHex(skin, mouthCol, 0.72);
    v.box(-2, 1, 3, 2, 2, 4, mouthCol);
    v.put(-3, 2, 3, cornerCol);
    v.put(2, 2, 3, cornerCol);
    if (skinLum < 0.34) {
      v.box(-1, 1, 3, 1, 2, 4, tongueCol);
    }
  } else if (a.eyeStyle === "white_stache") {
    // Shirohige giant white crescent mustache + fierce determined eyes
    v.box(-3, 6, 3, -1, 7, 4, "#ffffff");
    v.box(1, 6, 3, 3, 7, 4, "#ffffff");
    v.box(-3, 4, 3, -2, 6, 4, whiteEye);
    v.box(-2, 4, 3, -1, 6, 4, darkEye);
    v.box(1, 4, 3, 2, 6, 4, darkEye);
    v.box(2, 4, 3, 3, 6, 4, whiteEye);
    v.box(-6, 2, 3, -1, 4, 5, "#ffffff");
    v.box(1, 2, 3, 6, 4, 5, "#ffffff");
    v.box(-6, 4, 3, -5, 5, 5, "#ffffff");
    v.box(5, 4, 3, 6, 5, 5, "#ffffff");
    v.box(-2, 0, 3, 2, 2, 4, mouthCol);
  } else if (a.eyeStyle === "dragon_tattoo") {
    // Monkey D. Dragon crimson diamond tattoo down left side of face
    v.box(-3, 6, 3, -1, 7, 4, browCol);
    v.box(1, 6, 3, 3, 7, 4, browCol);
    v.box(-3, 4, 3, -2, 6, 4, whiteEye);
    v.box(-2, 4, 3, -1, 6, 4, darkEye);
    v.box(1, 4, 3, 2, 6, 4, darkEye);
    v.box(2, 4, 3, 3, 6, 4, whiteEye);
    v.box(-4, 2, 3, -3, 6, 4, "#be3438");
    v.put(-3, 3, 3, "#df5246");
    v.box(-2, 1, 3, 2, 2, 4, mouthCol);
  } else if (a.eyeStyle === "shanks_scar") {
    // Shanks iconic 3-line scar over left eye + cool smirk
    v.box(-3, 6, 3, -1, 7, 4, browCol);
    v.box(1, 6, 3, 3, 7, 4, browCol);
    v.box(-3, 4, 3, -2, 6, 4, whiteEye);
    v.box(-2, 4, 3, -1, 6, 4, darkEye);
    v.box(1, 4, 3, 2, 6, 4, darkEye);
    v.box(2, 4, 3, 3, 6, 4, whiteEye);
    v.box(1, 3, 3, 2, 7, 4, "#9e332c");
    v.put(3, 5, 3, "#9e332c");
    v.box(-2, 1, 3, 2, 2, 4, mouthCol);
    v.put(2, 2, 3, whiteEye);
  } else if (a.eyeStyle === "silver_beard") {
    // Rayleigh silver stubble beard + round glasses + right eye scar
    v.box(-3, 4, 3, -2, 6, 4, whiteEye);
    v.box(-2, 4, 3, -1, 6, 4, darkEye);
    v.box(1, 4, 3, 2, 6, 4, darkEye);
    v.box(2, 4, 3, 3, 6, 4, whiteEye);
    v.box(-3, 3, 3, -2, 7, 4, "#9e332c");
    v.box(-4, 5, 4, 4, 6, 5, "#4a515d");
    v.box(-4, 0, 3, 4, 2, 5, "#d8dce3");
    v.box(-2, 1, 3, 2, 2, 4, mouthCol);
  } else if (a.eyeStyle === "sukuna_marks") {
    // Itadori dark eye lines + Sukuna cheek slit markings
    v.box(-3, 6, 3, -1, 7, 4, browCol);
    v.box(1, 6, 3, 3, 7, 4, browCol);
    v.box(-3, 4, 3, -2, 6, 4, whiteEye);
    v.box(-2, 4, 3, -1, 6, 4, darkEye);
    v.box(1, 4, 3, 2, 6, 4, darkEye);
    v.box(2, 4, 3, 3, 6, 4, whiteEye);
    v.box(-4, 3, 3, -3, 4, 4, "#1e2026");
    v.box(3, 3, 3, 4, 4, 4, "#1e2026");
    v.box(-2, 1, 3, 2, 2, 4, mouthCol);
  } else if (a.eyeStyle === "shinchan_face") {
    // Crayon Shin-chan giant thick caterpillar eyebrows + goofy grin
    v.box(-4, 6, 3, -1, 8, 4, "#11131a");
    v.box(1, 6, 3, 4, 8, 4, "#11131a");
    v.box(-3, 4, 3, -2, 6, 4, whiteEye);
    v.box(-2, 4, 3, -1, 6, 4, darkEye);
    v.box(1, 4, 3, 2, 6, 4, darkEye);
    v.box(2, 4, 3, 3, 6, 4, whiteEye);
    v.put(-4, 3, 3, "#f27996");
    v.put(3, 3, 3, "#f27996");
    v.box(-2, 1, 3, 2, 2, 4, mouthCol);
    v.put(-1, 1, 3, tongueCol);
  } else if (a.eyeStyle === "hattori_face") {
    // Ninja Hattori wide eyes + signature red spiral cheek swirls!
    v.box(-3, 4, 3, -1, 6, 4, whiteEye);
    v.put(-2, 5, 3, darkEye);
    v.box(1, 4, 3, 3, 6, 4, whiteEye);
    v.put(2, 5, 3, darkEye);
    v.box(-4, 2, 3, -3, 3, 4, "#df5246");
    v.box(3, 2, 3, 4, 3, 4, "#df5246");
    v.box(-2, 1, 3, 2, 2, 4, mouthCol);
  } else if (a.eyeStyle === "scar_grin") {
    // Determined anime brows, eyes, iconic cheek scar, and wide toothy grin!
    v.box(-3, 6, 3, -1, 7, 4, browCol);
    v.box(1, 6, 3, 3, 7, 4, browCol);
    v.box(-3, 4, 3, -2, 6, 4, whiteEye);
    v.box(-2, 4, 3, -1, 6, 4, darkEye);
    v.box(1, 4, 3, 2, 6, 4, darkEye);
    v.box(2, 4, 3, 3, 6, 4, whiteEye);
    // Cheek scar (-X)
    v.put(-3, 3, 3, "#7a2c24");
    v.put(-2, 2, 3, "#7a2c24");
    // Big cheerful anime grin
    v.box(-3, 1, 3, 3, 3, 4, whiteEye);
    v.box(-3, 1, 3, 3, 2, 4, mouthCol);
    v.box(-2, 2, 3, 2, 3, 4, whiteEye);
  } else if (a.eyeStyle === "kawaii") {
    // Big sparkling shoujo Pixar eyes (Sailor Moon / Hancock / Lili / Shizuka)
    v.box(-3, 6, 3, -1, 7, 4, browCol);
    v.box(1, 6, 3, 3, 7, 4, browCol);
    v.box(-3, 4, 3, -1, 6, 4, "#24479b");
    v.box(1, 4, 3, 3, 6, 4, "#24479b");
    v.put(-3, 5, 3, whiteEye, 0.9);
    v.put(2, 5, 3, whiteEye, 0.9);
    v.put(-4, 3, 3, "#f27996");
    v.put(3, 3, 3, "#f27996");
    v.box(-2, 1, 3, 2, 2, 4, "#df5268");
  } else if (a.eyeStyle === "blindfold") {
    // Iconic Gojo JJK opaque black blindfold + confident grin
    v.box(-5, 4, 3, 5, 7, 5, "#11131a");
    v.box(-4, 4, -4, 4, 7, 3, "#11131a");
    v.box(-2, 1, 3, 2, 2, 4, mouthCol);
    v.put(1, 2, 3, whiteEye);
    v.put(2, 2, 3, mouthCol);
  } else if (a.eyeStyle === "sharingan") {
    // Fierce crimson anime eyes
    v.box(-3, 6, 3, -1, 7, 4, browCol);
    v.box(1, 6, 3, 3, 7, 4, browCol);
    v.box(-3, 4, 3, -1, 6, 4, "#df2929", 0.95);
    v.box(1, 4, 3, 3, 6, 4, "#df2929", 0.95);
    v.put(-2, 5, 3, darkEye);
    v.put(2, 5, 3, darkEye);
    v.box(-2, 1, 3, 2, 2, 4, mouthCol);
  } else if (a.eyeStyle === "happy") {
    const happyEyeCol = skinLum < 0.34 ? "#0b0d13" : darkEye;
    if (skinLum < 0.36) {
      const lidHighlight = shadeHex(skin, 1.36);
      v.box(-3, 6, 3, -1, 7, 4, lidHighlight);
      v.box(1, 6, 3, 3, 7, 4, lidHighlight);
    }
    v.box(-3, 5, 3, -1, 6, 4, happyEyeCol);
    v.put(-4, 4, 3, happyEyeCol);
    v.put(-1, 4, 3, mixHex(skin, happyEyeCol, 0.55));
    v.box(1, 5, 3, 3, 6, 4, happyEyeCol);
    v.put(0, 4, 3, mixHex(skin, happyEyeCol, 0.55));
    v.put(3, 4, 3, happyEyeCol);
    v.box(-2, 2, 3, 2, 3, 4, whiteEye);
    v.box(-2, 1, 3, 2, 2, 4, mouthCol);
    v.box(-1, 1, 3, 1, 2, 4, tongueCol);
  } else if (a.eyeStyle === "wink") {
    v.box(-3, 6, 3, -1, 7, 4, browCol);
    v.box(-3, 4, 3, -1, 5, 4, darkEye);
    v.put(-3, 5, 3, darkEye);
    v.box(1, 6, 3, 3, 7, 4, browCol);
    v.box(1, 4, 3, 2, 6, 4, darkEye);
    v.box(2, 4, 3, 3, 6, 4, whiteEye);
    v.box(-2, 1, 3, 2, 2, 4, mouthCol);
    v.put(1, 2, 3, whiteEye);
    v.put(2, 2, 3, mouthCol);
  } else if (a.eyeStyle === "shades") {
    v.box(-4, 5, 4, 4, 6, 5, "#15171d");
    v.box(-4, 4, 4, -1, 6, 5, "#232730");
    v.box(1, 4, 4, 4, 6, 5, "#232730");
    v.put(-3, 5, 4, "#6fb7f0");
    v.put(2, 5, 4, "#6fb7f0");
    v.box(-5, 5, 0, -4, 6, 5, "#15171d");
    v.box(4, 5, 0, 5, 6, 5, "#15171d");
    v.box(-2, 1, 3, 2, 2, 4, mouthCol);
    v.put(1, 2, 3, whiteEye);
    v.put(2, 2, 3, mouthCol);
  } else if (a.eyeStyle === "glasses") {
    v.box(-3, 4, 3, -2, 6, 4, whiteEye);
    v.box(-2, 4, 3, -1, 6, 4, darkEye);
    v.box(1, 4, 3, 2, 6, 4, darkEye);
    v.box(2, 4, 3, 3, 6, 4, whiteEye);
    const frameCol = "#2c313b";
    v.box(-4, 6, 4, -1, 7, 5, frameCol);
    v.box(1, 6, 4, 4, 7, 5, frameCol);
    v.box(-1, 5, 4, 1, 6, 5, frameCol);
    v.box(-4, 4, 4, -3, 6, 5, frameCol);
    v.box(3, 4, 4, 4, 6, 5, frameCol);
    v.box(-5, 5, 0, -4, 6, 5, frameCol);
    v.box(4, 5, 0, 5, 6, 5, frameCol);
    const cornerCol = skinLum < 0.34 ? "#181015" : mixHex(skin, mouthCol, 0.72);
    v.box(-2, 1, 3, 2, 2, 4, mouthCol);
    v.put(-3, 2, 3, cornerCol);
    v.put(2, 2, 3, cornerCol);
    if (skinLum < 0.34) {
      v.box(-1, 1, 3, 1, 2, 4, tongueCol);
    }
  } else if (a.eyeStyle === "visor") {
    v.box(-5, 4, 2, 5, 6, 5, "#232730");
    v.box(-4, 4, 4, 4, 6, 5, "#5ce6db", 1.15);
    v.box(-3, 5, 4, 2, 6, 5, "#ffffff", 1.25);
    v.box(-2, 1, 3, 2, 2, 4, mouthCol);
    v.box(-1, 2, 3, 1, 3, 4, whiteEye);
    v.put(-2, 2, 3, mouthCol);
    v.put(1, 2, 3, mouthCol);
  } else if (a.eyeStyle === "starry") {
    v.box(-3, 6, 3, -1, 7, 4, browCol);
    v.box(1, 6, 3, 3, 7, 4, browCol);
    v.box(-3, 4, 3, -1, 6, 4, "#1b1f33");
    v.box(1, 4, 3, 3, 6, 4, "#1b1f33");
    v.put(-2, 5, 3, "#f6d55c", 0.9);
    v.put(-3, 4, 3, whiteEye, 0.85);
    v.put(1, 5, 3, "#f6d55c", 0.9);
    v.put(2, 4, 3, whiteEye, 0.85);
    v.box(-2, 2, 3, 2, 3, 4, whiteEye);
    v.box(-2, 1, 3, 2, 2, 4, mouthCol);
    v.box(-1, 1, 3, 1, 2, 4, tongueCol);
  }

  return v;
}

function sculptArmVox(a, isLeft) {
  const v = new Vox(isLeft ? 503 : 509);
  const top = a.topColor;
  const topDark = shadeHex(top, 0.84);
  const skin = a.skin;
  const x0 = isLeft ? -1 : -2;
  const x1 = isLeft ? 2 : 1;

  if (
    a.topStyle === "tee" ||
    a.topStyle === "overalls" ||
    a.topStyle === "pirate_vest" ||
    a.topStyle === "beads_chest" ||
    a.topStyle === "giant_tee"
  ) {
    const sleeveCol =
      a.topStyle === "pirate_vest" || a.topStyle === "beads_chest"
        ? skin
        : a.topStyle === "overalls" && top.toLowerCase() === a.bottomColor.toLowerCase()
          ? "#fcfaf5"
          : top;
    v.box(x0, -4, -1, x1, 1, 2, sleeveCol);
    v.box(x0, -8, -1, x1, -4, 2, skin);
  } else if (a.topStyle === "sailor_uniform" || a.topStyle === "empress_gown") {
    v.box(x0, -3, -1, x1, 1, 2, a.topStyle === "empress_gown" ? top : "#fcfaf5");
    v.box(x0, -8, -1, x1, -3, 2, skin);
  } else if (a.topStyle === "inuyasha_haori") {
    v.box(x0, -5, -1, x1, 1, 2, "#be3438");
    v.box(x0, -6, -1, x1, -5, 2, "#fcfaf5");
    v.box(x0, -8, -1, x1, -6, 2, skin);
  } else if (a.topStyle === "robo_pocket") {
    v.box(x0, -6, -1, x1, 1, 2, top);
    v.box(x0, -8, -1, x1, -6, 2, "#fcfaf5");
  } else if (a.topStyle === "striped") {
    const stripeAlt = top === "#fcfaf5" ? "#2f5696" : "#fcfaf5";
    v.box(x0, -5, -1, x1, 1, 2, top);
    v.box(x0, -4, -1, x1, -3, 2, stripeAlt);
    v.box(x0, -2, -1, x1, -1, 2, stripeAlt);
    v.box(x0, -8, -1, x1, -5, 2, skin);
  } else if (a.topStyle === "suit") {
    v.box(x0, -5, -1, x1, 1, 2, top);
    v.box(x0, -6, -1, x1, -5, 2, "#fcfaf5");
    v.box(x0, -8, -1, x1, -6, 2, skin);
  } else if (a.topStyle === "tunic") {
    v.box(x0, -5, -1, x1, 1, 2, top);
    v.box(x0, -6, -1, x1, -5, 2, topDark);
    v.box(x0, -8, -1, x1, -6, 2, skin);
  } else {
    // hoodie, jacket, shinobi_cloak, sorcerer_coat, captain_coat, noble_coat, marine_coat, dragon_cloak, kuma_coat, toman_coat
    v.box(x0, -5, -1, x1, 1, 2, top);
    v.box(x0, -6, -1, x1, -5, 2, topDark);
    v.box(x0, -8, -1, x1, -6, 2, skin);
  }

  return v;
}

function sculptLegVox(a, isLeft) {
  const v = new Vox(isLeft ? 607 : 613);
  const pants = a.bottomColor;
  const pantsDark = shadeHex(pants, 0.84);
  const pantsLight = shadeHex(pants, 1.18);
  const shoe = a.shoeColor;
  const shoeSole = shoe === "#fcfaf5" ? "#2d323b" : "#f2eadb";

  // Leg spans x[-1..2] (width 3), y[-8..0], z[-2..2]
  if (a.bottomStyle === "shorts") {
    v.box(-1, -3, -2, 2, 0, 2, pants);
    v.box(-1, -5, -1, 2, -3, 2, a.skin);
    v.box(-1, -6, -1, 2, -5, 2, "#fcfaf5");
  } else if (a.bottomStyle === "skirt") {
    v.box(-2, -3, -2, 3, 0, 3, pants);
    v.box(-1, -6, -1, 2, -3, 2, a.skin);
  } else if (a.bottomStyle === "cuffed") {
    v.box(-1, -4, -2, 2, 0, 2, pants);
    v.box(-1, -6, -2, 2, -4, 2, pantsLight);
  } else if (a.bottomStyle === "cargo") {
    v.box(-1, -6, -2, 2, 0, 2, pants);
    if (isLeft) {
      v.box(2, -4, -1, 3, -1, 1, pantsDark);
    } else {
      v.box(-2, -4, -1, -1, -1, 1, pantsDark);
    }
  } else {
    // jeans
    v.box(-1, -6, -2, 2, 0, 2, pants);
    v.box(-1, -1, -2, 2, 0, 2, pantsDark);
  }

  // Crisp sneaker/boot extending forward (+Z)
  v.box(-1, -7, -2, 2, -5, 3, shoe);
  v.put(0, -6, 2, "#fcfaf5");
  v.box(-1, -8, -2, 2, -7, 4, shoeSole);

  return v;
}

function buildVoxelHeldFoodMesh(spec, vs) {
  const v = new Vox(701);
  const idLower = String(spec.id || spec.name || "").toLowerCase();

  if (spec.category === "minuman") {
    const liquid = idLower.includes("matcha")
      ? "#5fd17a"
      : idLower.includes("mojito")
        ? "#ffb347"
        : idLower.includes("boba")
          ? "#d49b63"
          : "#a8683b";
    v.box(-1, 0, -1, 2, 4, 2, "#f2f7fa");
    v.box(-1, 1, -1, 2, 3, 2, liquid);
    v.box(-1, 4, -1, 2, 5, 2, "#ffffff");
    v.box(0, 5, 0, 1, 7, 1, "#38bdf8", 0.55);
  } else if (idLower.includes("burger")) {
    v.box(-2, 0, -2, 2, 1, 2, "#e5b064");
    v.box(-2, 1, -2, 2, 2, 2, "#5c341e");
    v.box(-2, 2, -2, 2, 3, 2, "#ffd166");
    v.box(-2, 3, -2, 2, 4, 2, "#e89f48");
    v.put(0, 4, 0, "#fcfaf5");
  } else {
    // Voxel ramen / rice bowl + garnish + chopsticks
    v.box(-2, 0, -2, 2, 2, 2, "#fcfaf5");
    v.box(-2, 2, -2, 2, 3, 2, idLower.includes("ramen") ? "#ffcf5c" : "#df8b46");
    v.put(-1, 3, 0, "#58ad52");
    v.put(1, 3, -1, "#df5246");
    v.box(1, 3, -2, 2, 5, -1, "#c9935b");
  }

  const mesh = buildVoxelMesh(v, {
    scale: vs * 0.72,
    jitter: 0.02,
    ao: true,
    castShadow: false,
    receiveShadow: false,
  });
  return mesh;
}

function buildVoxelFishingRod(vs) {
  const v = new Vox(733);
  const rodScale = vs * 0.8;

  // Cork grip + gold reel + stepped bamboo-teal Lego rod extending forward (+Z) & upward (+Y)
  v.box(-1, 0, 0, 1, 1, 3, "#8f5e36");
  v.box(-1, -1, 2, 1, 1, 4, "#f4c44e");

  const segments = [
    [0, 1, 4, 6],
    [0, 2, 6, 9],
    [0, 3, 8, 12],
    [0, 4, 11, 15],
    [0, 5, 14, 17],
    [0, 6, 16, 19],
    [0, 7, 18, 21],
    [0, 8, 20, 22],
    [0, 9, 21, 24],
  ];
  for (const [x, y, z0, z1] of segments) {
    v.box(x, y, z0, x + 1, y + 1, z1, "#47b0a3");
  }
  v.put(0, 10, 23, "#47b0a3");
  v.put(0, 10, 24, "#df5246", 0.9);

  const mesh = buildVoxelMesh(v, {
    scale: rodScale,
    jitter: 0.015,
    ao: true,
    castShadow: false,
    receiveShadow: false,
  });
  return {
    mesh,
    tipLocal: new THREE.Vector3(0.5 * rodScale, 10.5 * rodScale, 24.5 * rodScale),
  };
}

// ---------------- Articulated Voxel Character Rig ----------------

function disposeObjectGeometries(group) {
  group.traverse((obj) => {
    if (obj.isMesh && obj.geometry && !obj.userData?.sharedGeo) {
      obj.geometry.dispose();
    }
  });
  while (group.children.length > 0) {
    group.remove(group.children[0]);
  }
}

export function buildCharacterAvatarRig(appearance, options = {}) {
  const {
    isLocalPlayer = false,
    scale = 0.145,
    castShadow = true,
  } = options;

  const s = scale;
  const vs = s * 0.5; // Fine half-voxel resolution while matching exact world proportions

  const root = new THREE.Group();
  root.name = isLocalPlayer ? "local-avatar-rig" : "remote-avatar-rig";

  const bodyPivot = new THREE.Group();
  bodyPivot.name = "bodyPivot";
  root.add(bodyPivot);

  const torsoPivot = new THREE.Group();
  torsoPivot.name = "torsoPivot";
  torsoPivot.position.set(0, 4.0 * s, 0);
  bodyPivot.add(torsoPivot);

  const headPivot = new THREE.Group();
  headPivot.name = "headPivot";
  headPivot.position.set(0, 9.2 * s, 0);
  bodyPivot.add(headPivot);

  const leftArm = new THREE.Group();
  leftArm.name = "leftArm";
  leftArm.position.set(2.35 * s, 8.7 * s, 0);
  bodyPivot.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.name = "rightArm";
  rightArm.position.set(-2.35 * s, 8.7 * s, 0);
  bodyPivot.add(rightArm);

  const leftLeg = new THREE.Group();
  leftLeg.name = "leftLeg";
  leftLeg.position.set(1.12 * s, 4.1 * s, 0);
  bodyPivot.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.name = "rightLeg";
  rightLeg.position.set(-1.12 * s, 4.1 * s, 0);
  bodyPivot.add(rightLeg);

  let currentAppearance = sanitizeAppearance(appearance);
  let currentSig = "";
  let fpMode = false;
  let gaitPhase = 0;
  let smoothBodyLift = 0;
  let smoothBodyPitch = 0;
  let smoothTorsoRx = 0;
  let smoothTorsoRy = 0;
  let smoothLeftLegRx = 0;
  let smoothRightLegRx = 0;
  let smoothLeftArmRx = 0;
  let smoothLeftArmRz = 0;
  let smoothRightArmRx = 0;
  let smoothRightArmRy = 0;
  let smoothRightArmRz = 0;

  const heldItemMount = new THREE.Group();
  heldItemMount.name = "heldItemMount";
  heldItemMount.position.set(-0.5 * vs, -6.4 * vs, 1.0 * vs);
  rightArm.add(heldItemMount);
  let heldItemKey = "";

  function setHeldFoodItem(spec = null) {
    const key = spec ? `${spec.category || ""}|${spec.id || ""}|${spec.name || ""}` : "";
    if (key === heldItemKey) return;
    heldItemKey = key;
    disposeObjectGeometries(heldItemMount);
    if (!spec) return;

    const mesh = buildVoxelHeldFoodMesh(spec, vs);
    heldItemMount.add(mesh);
  }

  const rodTipLocal = new THREE.Vector3(-0.5 * vs, -6.4 * vs, 1.0 * vs);
  let fishingRodMesh = null;

  function setHeldFishingRod(active = false) {
    const key = active ? "__fishing_rod__" : "";
    if (key === heldItemKey) return;
    heldItemKey = key;
    disposeObjectGeometries(heldItemMount);
    fishingRodMesh = null;
    if (!active) return;

    const built = buildVoxelFishingRod(vs);
    fishingRodMesh = built.mesh;
    heldItemMount.add(built.mesh);
    rodTipLocal.copy(built.tipLocal);
  }

  function getFishingRodTipWorld(outVec) {
    if (!fishingRodMesh) return null;
    fishingRodMesh.updateMatrixWorld(true);
    outVec.copy(rodTipLocal);
    fishingRodMesh.localToWorld(outVec);
    return outVec;
  }

  function rebuildParts(cleanApp) {
    disposeObjectGeometries(torsoPivot);
    disposeObjectGeometries(headPivot);
    disposeObjectGeometries(leftArm);
    disposeObjectGeometries(rightArm);
    disposeObjectGeometries(leftLeg);
    disposeObjectGeometries(rightLeg);

    const limbCast = Boolean(castShadow && isLocalPlayer);
    const baseOpts = {
      scale: vs,
      jitter: 0.028,
      ao: true,
      receiveShadow: false,
    };

    const torsoMesh = buildVoxelMesh(sculptTorsoVox(cleanApp), {
      ...baseOpts,
      castShadow: Boolean(castShadow),
    });
    torsoMesh.position.set(0, 0, -0.5 * vs);
    torsoPivot.add(torsoMesh);

    const headMesh = buildVoxelMesh(sculptHeadVox(cleanApp), {
      ...baseOpts,
      castShadow: Boolean(castShadow),
      depthLayer: 1,
    });
    headPivot.add(headMesh);

    const lArmMesh = buildVoxelMesh(sculptArmVox(cleanApp, true), {
      ...baseOpts,
      castShadow: limbCast,
    });
    lArmMesh.position.set(0, 0, -0.5 * vs);
    leftArm.add(lArmMesh);

    const rArmMesh = buildVoxelMesh(sculptArmVox(cleanApp, false), {
      ...baseOpts,
      castShadow: limbCast,
    });
    rArmMesh.position.set(0, 0, -0.5 * vs);
    rightArm.add(rArmMesh);
    rightArm.add(heldItemMount);

    const lLegMesh = buildVoxelMesh(sculptLegVox(cleanApp, true), {
      ...baseOpts,
      castShadow: limbCast,
    });
    lLegMesh.position.set(-0.5 * vs, 0, 0);
    leftLeg.add(lLegMesh);

    const rLegMesh = buildVoxelMesh(sculptLegVox(cleanApp, false), {
      ...baseOpts,
      castShadow: limbCast,
    });
    rLegMesh.position.set(-0.5 * vs, 0, 0);
    rightLeg.add(rLegMesh);
  }

  function setAppearance(nextAppearance) {
    const clean = sanitizeAppearance(nextAppearance);
    currentAppearance = clean;
    const nextSig = appearanceSignature(clean);
    if (nextSig !== currentSig) {
      currentSig = nextSig;
      rebuildParts(clean);
    }
    return clean;
  }

  function setFirstPersonMode(isFp) {
    fpMode = Boolean(isFp);
    headPivot.visible = !fpMode;
    const legZ = fpMode ? 0.05 * (s / 0.145) : 0;
    leftLeg.position.z = legZ;
    rightLeg.position.z = legZ;
    if (fpMode) {
      bodyPivot.position.set(0, -0.05 + smoothBodyLift, -0.22);
    } else {
      bodyPivot.position.set(0, smoothBodyLift, 0);
    }
  }

  function applyPose({
    dt = 0.016,
    t = 0,
    yaw = 0,
    pitch = 0,
    speed = 0,
    anim = "idle",
    jumpY = 0,
    waveTimer = 0,
    emoteKind = "",
    emoteProgress = 0,
    thrillHandsUp = false,
    isFirstPerson,
  } = {}) {
    const safeDt = Math.max(0.0005, Math.min(0.1, Number(dt) || 0.016));
    if (typeof isFirstPerson === "boolean" && isFirstPerson !== fpMode) {
      setFirstPersonMode(isFirstPerson);
    }

    // Characters face local +Z; fpCamera looks along -Z, so add PI!
    root.rotation.y = (Number(yaw) || 0) + Math.PI;

    if (!fpMode) {
      headPivot.rotation.x = Math.max(-0.55, Math.min(0.55, -(Number(pitch) || 0) * 0.65));
    } else {
      headPivot.rotation.x = 0;
    }

    const activeAnim = emoteKind || anim;
    const isFishing = activeAnim === "fish_idle" || activeAnim === "fish_cast" || activeAnim === "fish_reel";
    const isSeated = activeAnim === "sit" || activeAnim === "ride" || activeAnim === "eat" || activeAnim === "drink";
    const isJumping = !isSeated && !isFishing && (activeAnim === "jump" || jumpY > 0.03);
    const isWaving = waveTimer > 0 || activeAnim === "wave";
    const effSpeed = isSeated || isFishing
      ? 0
      : Math.max(0, Number(speed) || (activeAnim === "run" ? 8.2 : activeAnim === "walk" ? 4.6 : 0));
    const moveFactor = Math.min(1.35, effSpeed / 5.4);
    const isSprinting = !isSeated && !isFishing && (activeAnim === "run" || effSpeed > 6.4);

    if (moveFactor > 0.04 && !isJumping) {
      gaitPhase += safeDt * (6.8 + effSpeed * 0.85);
    }

    let goalBodyLift = 0;
    let goalBodyPitch = 0;
    let goalTorsoRx = 0;
    let goalTorsoRy = 0;
    let goalLLegRx = 0;
    let goalRLegRx = 0;
    let goalLArmRx = 0;
    let goalLArmRz = 0.04;
    let goalRArmRx = 0;
    let goalRArmRy = 0;
    let goalRArmRz = -0.04;

    if (isFishing) {
      goalBodyLift = 0;
      goalLLegRx = -0.08;
      goalRLegRx = 0.1;
      goalLArmRx = -0.25;
      goalLArmRz = 0.08;
      if (activeAnim === "fish_cast") {
        goalRArmRx = -1.65 + Math.sin(t * 8) * 0.18;
        goalTorsoRx = 0.14;
      } else if (activeAnim === "fish_reel") {
        const pull = Math.sin(t * 16.0);
        goalRArmRx = -0.95 - pull * 0.36;
        goalRArmRy = 0.16;
        goalTorsoRx = -0.14 + pull * 0.08;
        goalLArmRx = -0.78 + pull * 0.28;
      } else {
        goalRArmRx = -0.45 + Math.sin(t * 2.2) * 0.04;
        goalTorsoRx = 0.04;
      }
    } else if (activeAnim === "eat" || activeAnim === "drink") {
      // Dining seat pose: seated comfortably, right arm brings food/drink to mouth
      const biteWave = Math.max(0, Math.sin(t * 9.0));
      goalBodyLift = -1.15 * s;
      goalLLegRx = -1.35;
      goalRLegRx = -1.35;
      goalLArmRx = -0.45;
      goalLArmRz = 0.08;
      if (fpMode) {
        goalRArmRx = activeAnim === "drink" ? -1.45 - biteWave * 0.32 : -1.25 - biteWave * 0.45;
        goalRArmRy = 0.25;
        goalRArmRz = 0.14;
      } else {
        goalRArmRx = activeAnim === "drink" ? -1.72 - biteWave * 0.28 : -1.45 - biteWave * 0.38;
        goalRArmRy = 0.22;
        goalRArmRz = 0.18;
      }
      goalTorsoRx = activeAnim === "drink" ? -0.1 * biteWave : 0.08 * biteWave;
    } else if (isSeated) {
      goalBodyLift = -1.15 * s;
      goalLLegRx = -1.35;
      goalRLegRx = -1.35;
      if (thrillHandsUp) {
        goalLArmRx = -2.65 + Math.sin(t * 10) * 0.14;
        goalRArmRx = -2.65 + Math.cos(t * 10) * 0.14;
        goalLArmRz = 0.34;
        goalRArmRz = -0.34;
      } else {
        goalLArmRx = -0.42;
        goalRArmRx = -0.42;
        goalLArmRz = 0.06;
        goalRArmRz = -0.06;
      }
    } else if (activeAnim === "dance") {
      // Energetic gaming groove dance
      const beat = t * 9.5;
      const groove = Math.sin(beat);
      goalBodyLift = Math.abs(Math.cos(beat)) * 0.085;
      goalTorsoRx = 0.08 * Math.sin(beat * 2);
      goalTorsoRy = 0.24 * groove;
      goalLLegRx = groove * 0.45;
      goalRLegRx = -groove * 0.45;
      goalLArmRx = -1.6 + groove * 0.65;
      goalRArmRx = -1.6 - groove * 0.65;
      goalLArmRz = 0.38 + groove * 0.18;
      goalRArmRz = -0.38 + groove * 0.18;
    } else if (activeAnim === "cheer") {
      const pump = Math.sin(t * 14);
      goalBodyLift = Math.max(0, pump) * 0.09;
      goalLArmRx = -2.55 + pump * 0.35;
      goalRArmRx = -2.55 - pump * 0.35;
      goalLArmRz = 0.3;
      goalRArmRz = -0.3;
      goalLLegRx = -0.22;
      goalRLegRx = 0.22;
    } else if (activeAnim === "flip") {
      // 360-degree celebratory front flip!
      const prog = Math.max(0, Math.min(1, Number(emoteProgress) || ((t * 1.4) % 1)));
      goalBodyLift = Math.sin(prog * Math.PI) * 0.92;
      goalBodyPitch = prog * Math.PI * 2;
      goalLLegRx = -1.15;
      goalRLegRx = -1.15;
      goalLArmRx = -2.2;
      goalRArmRx = -2.2;
    } else if (activeAnim === "powerup") {
      // Heroic Anime / Domain Expansion levitating power aura stance!
      const tremble = Math.sin(t * 28) * 0.04;
      goalBodyLift = 0.18 + Math.sin(t * 4.5) * 0.04;
      goalTorsoRx = -0.16;
      goalLLegRx = 0.22;
      goalRLegRx = -0.18;
      goalLArmRx = -1.1 + tremble;
      goalRArmRx = -1.1 - tremble;
      goalLArmRz = 0.68;
      goalRArmRz = -0.68;
    } else if (isJumping) {
      goalBodyLift = 0.02;
      goalTorsoRx = 0.06;
      goalLLegRx = -0.58;
      goalRLegRx = 0.34;
      if (fpMode) {
        goalLArmRx = -1.08;
        goalRArmRx = -1.08;
        goalLArmRz = 0.14;
        goalRArmRz = -0.14;
      } else {
        goalLArmRx = -0.95;
        goalRArmRx = -0.95;
        goalLArmRz = 0.22;
        goalRArmRz = -0.22;
      }
    } else if (moveFactor > 0.04) {
      const strideAmp = (isSprinting ? 0.86 : 0.64) * Math.min(1.15, moveFactor);
      const sWave = Math.sin(gaitPhase);
      goalLLegRx = sWave * strideAmp;
      goalRLegRx = -sWave * strideAmp;

      const armSwing = -sWave * strideAmp * (isSprinting ? 0.96 : 0.82);
      const fpForwardBias = fpMode && isSprinting ? -0.44 : fpMode ? -0.14 : 0;
      goalLArmRx = armSwing + fpForwardBias;
      goalRArmRx = -armSwing + fpForwardBias;
      goalLArmRz = 0.06;
      goalRArmRz = -0.06;
      goalTorsoRx = isSprinting ? 0.09 : 0.03 * moveFactor;
      goalBodyLift = fpMode ? 0 : Math.abs(Math.cos(gaitPhase)) * 0.055 * Math.min(1, moveFactor);
    } else {
      const breathe = Math.sin(t * 2.1);
      goalBodyLift = fpMode ? 0 : breathe * 0.008;
      goalLArmRz = 0.05 + breathe * 0.02;
      goalRArmRz = -0.05 - breathe * 0.02;
      goalLArmRx = Math.sin(t * 1.4) * 0.025;
      goalRArmRx = -Math.sin(t * 1.4) * 0.025;
    }

    if (isWaving && activeAnim !== "eat" && activeAnim !== "drink" && activeAnim !== "flip" && activeAnim !== "powerup") {
      const waveOsc = Math.sin(t * 11.5);
      if (fpMode) {
        const pitchFollow = Math.max(-0.45, Math.min(0.45, Number(pitch) || 0)) * 0.65;
        goalRArmRx = -1.92 - pitchFollow + Math.cos(t * 11.5) * 0.06;
        goalRArmRy = 0.28 + waveOsc * 0.22;
        goalRArmRz = -0.08 + waveOsc * 0.22;
      } else {
        goalRArmRx = -2.55;
        goalRArmRz = -0.3 + waveOsc * 0.32;
      }
    }

    const blend = 1 - Math.exp(-safeDt * 17);
    smoothBodyLift += (goalBodyLift - smoothBodyLift) * blend;
    smoothBodyPitch += (goalBodyPitch - smoothBodyPitch) * blend;
    smoothTorsoRx += (goalTorsoRx - smoothTorsoRx) * blend;
    smoothTorsoRy += (goalTorsoRy - smoothTorsoRy) * blend;
    smoothLeftLegRx += (goalLLegRx - smoothLeftLegRx) * blend;
    smoothRightLegRx += (goalRLegRx - smoothRightLegRx) * blend;
    smoothLeftArmRx += (goalLArmRx - smoothLeftArmRx) * blend;
    smoothLeftArmRz += (goalLArmRz - smoothLeftArmRz) * blend;
    smoothRightArmRx += (goalRArmRx - smoothRightArmRx) * blend;
    smoothRightArmRy += (goalRArmRy - smoothRightArmRy) * blend;
    smoothRightArmRz += (goalRArmRz - smoothRightArmRz) * blend;

    torsoPivot.rotation.set(smoothTorsoRx, smoothTorsoRy, 0);
    leftLeg.rotation.x = smoothLeftLegRx;
    rightLeg.rotation.x = smoothRightLegRx;
    leftArm.rotation.set(smoothLeftArmRx, 0, smoothLeftArmRz);
    rightArm.rotation.set(smoothRightArmRx, smoothRightArmRy, smoothRightArmRz);

    const legZ = fpMode ? 0.05 * (s / 0.145) : 0;
    leftLeg.position.z = legZ;
    rightLeg.position.z = legZ;
    bodyPivot.rotation.x = fpMode ? 0 : smoothBodyPitch;
    if (fpMode) {
      bodyPivot.position.set(0, -0.05 + smoothBodyLift, -0.22);
    } else {
      bodyPivot.position.set(0, smoothBodyLift, 0);
    }
  }

  function dispose() {
    disposeObjectGeometries(heldItemMount);
    disposeObjectGeometries(torsoPivot);
    disposeObjectGeometries(headPivot);
    disposeObjectGeometries(leftArm);
    disposeObjectGeometries(rightArm);
    disposeObjectGeometries(leftLeg);
    disposeObjectGeometries(rightLeg);
  }

  setAppearance(currentAppearance);
  root.userData.dispose = dispose;

  return {
    root,
    bodyPivot,
    torsoPivot,
    headPivot,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    getAppearance: () => ({ ...currentAppearance }),
    setAppearance,
    setHeldFoodItem,
    setHeldFishingRod,
    getFishingRodTipWorld,
    setFirstPersonMode,
    applyPose,
    dispose,
  };
}

// ---------------- Multiplayer Remote Avatar Manager ----------------

function wrapPi(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function lerpAngle(from, to, alpha) {
  return from + wrapPi(to - from) * alpha;
}

function drawRoundedPill(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function createNameplateSprite(rawName) {
  if (typeof document === "undefined") {
    return null;
  }
  const canvas = document.createElement("canvas");
  canvas.width = 160;
  canvas.height = 56;
  const ctx = canvas.getContext("2d");
  const labelFont = "700 26px 'Fredoka', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif";

  let tex = null;
  const mat = new THREE.SpriteMaterial({
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.center.set(0.5, 0.0);
  sprite.raycast = () => {};

  function renderLabel(nameStr) {
    const clean = sanitizeName(nameStr);
    const label = clean || "Explorer";
    const isCustom = Boolean(clean);

    ctx.font = labelFont;
    const textWidth = Math.ceil(ctx.measureText(label).width);
    const dotSpace = 22;
    const padX = 22;
    const pillW = Math.min(340, Math.max(92, textWidth + dotSpace + padX * 2));
    const pillH = 50;
    const nextW = Math.ceil(pillW + 6);
    const nextH = pillH + 6;
    const dimsChanged = canvas.width !== nextW || canvas.height !== nextH || !tex;

    if (canvas.width !== nextW) canvas.width = nextW;
    if (canvas.height !== nextH) canvas.height = nextH;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const pillX = 3;
    const pillY = 3;

    drawRoundedPill(ctx, pillX, pillY, pillW, pillH, pillH * 0.5);
    ctx.fillStyle = isCustom ? "rgba(18, 36, 54, 0.90)" : "rgba(18, 36, 54, 0.78)";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "rgba(255, 224, 150, 0.62)";
    ctx.stroke();

    // Live human-player indicator dot
    const dotX = pillX + padX + 5;
    const dotY = pillY + pillH * 0.5;
    ctx.beginPath();
    ctx.arc(dotX, dotY, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = "#4ade80";
    ctx.fill();

    ctx.font = labelFont;
    ctx.fillStyle = isCustom ? "#fffdf7" : "rgba(255, 253, 247, 0.9)";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText(label, dotX + 14, dotY + 1);

    if (dimsChanged) {
      if (tex) tex.dispose();
      tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      mat.map = tex;
      mat.needsUpdate = true;
    } else {
      tex.needsUpdate = true;
    }

    const worldH = 0.22;
    const worldW = worldH * (canvas.width / canvas.height);
    sprite.scale.set(worldW, worldH, 1);
  }

  let currentRendered = null;
  sprite.userData.setLabel = (nextName) => {
    const key = sanitizeName(nextName);
    if (key === currentRendered) return;
    currentRendered = key;
    renderLabel(key);
  };
  sprite.userData.dispose = () => {
    if (tex) {
      tex.dispose();
      tex = null;
    }
    mat.dispose();
  };

  sprite.userData.setLabel(rawName);
  return sprite;
}

export function computeNameplateHeight(app, scale = 0.145) {
  const ratio = scale / 0.145;
  const hat = app?.hatStyle || "none";
  const hair = app?.hairStyle || "short";
  if (hat === "wizard" || hat === "party") {
    return 2.76 * ratio;
  }
  if (
    hat === "sprout" ||
    hat === "crown" ||
    hat === "cowboy" ||
    hat === "sunhat" ||
    hat === "hard_hat" ||
    hat === "beanie" ||
    hat === "beret" ||
    (hat === "none" &&
      (hair === "mohawk" || hair === "buns" || hair === "spiky" || hair === "curly"))
  ) {
    return 2.58 * ratio;
  }
  return 2.44 * ratio;
}

export class RemotePlayerManager {
  constructor(options = {}) {
    this.options = options;
    this.group = new THREE.Group();
    this.group.name = "remote-player-group";
    this.peers = new Map();
  }

  upsertPeer(peerData) {
    if (!peerData || !peerData.id) return null;
    const id = String(peerData.id);
    let peer = this.peers.get(id);

    const cleanName = sanitizeName(peerData.name ?? peerData.appearance?.name ?? "");
    const cleanApp = sanitizeAppearance({
      ...(peerData.appearance || {}),
      name: cleanName,
    });

    const tx = Number.isFinite(peerData.x) ? Number(peerData.x) : 0;
    const ty = Number.isFinite(peerData.y) ? Number(peerData.y) : 0;
    const tz = Number.isFinite(peerData.z) ? Number(peerData.z) : 0;
    const tyaw = Number.isFinite(peerData.yaw) ? Number(peerData.yaw) : 0;
    const tpitch = Number.isFinite(peerData.pitch) ? Number(peerData.pitch) : 0;
    const vx = Number.isFinite(peerData.vx) ? Number(peerData.vx) : 0;
    const vz = Number.isFinite(peerData.vz) ? Number(peerData.vz) : 0;

    if (!peer) {
      const scale = this.options.scale ?? 0.145;
      const rig = buildCharacterAvatarRig(cleanApp, {
        isLocalPlayer: false,
        scale,
        castShadow: true,
      });

      const nameplate = createNameplateSprite(cleanName);
      if (nameplate) {
        nameplate.position.set(0, computeNameplateHeight(cleanApp, scale), 0);
        rig.root.add(nameplate);
      }

      peer = {
        id,
        scale,
        name: cleanName,
        villagerId: typeof peerData.villagerId === "string" && peerData.villagerId ? peerData.villagerId : null,
        appearance: cleanApp,
        rig,
        nameplate,
        mode: peerData.mode === "aerial" ? "aerial" : "walk",
        tx,
        ty,
        tz,
        tyaw,
        tpitch,
        vx,
        vz,
        anim: typeof peerData.anim === "string" ? peerData.anim : "idle",
        ride: peerData.ride || null,
        seat: Number.isInteger(peerData.seat) ? peerData.seat : 0,
        room: peerData.room || null,
        curX: tx,
        curY: ty,
        curZ: tz,
        curYaw: tyaw,
        curPitch: tpitch,
        packetAge: 0,
        waveTimer: 0,
        emoteKind: "",
        emoteTimer: 0,
        emoteDuration: 1,
        emoteJumpY: 0,
        emoteJumpVy: 0,
        needsSnap: true,
        phaseOffset: (this.peers.size * 1.618) % (Math.PI * 2),
      };

      rig.root.position.set(tx, ty, tz);
      this.group.add(rig.root);
      this.peers.set(id, peer);
      return peer;
    }

    if (peerData.appearance || typeof peerData.name === "string") {
      this.updatePeerProfile(id, cleanName, cleanApp);
    }
    this.updatePeerPose(peerData);
    return peer;
  }

  updatePeerPose(poseMsg) {
    if (!poseMsg || !poseMsg.id) return;
    const id = String(poseMsg.id);
    let peer = this.peers.get(id);
    if (!peer) {
      this.upsertPeer(poseMsg);
      return;
    }

    const nextRoom = poseMsg.room || null;
    const nextRide = poseMsg.ride || null;
    const nextMode = poseMsg.mode === "aerial" ? "aerial" : "walk";
    const nx = Number.isFinite(poseMsg.x) ? Number(poseMsg.x) : peer.tx;
    const ny = Number.isFinite(poseMsg.y) ? Number(poseMsg.y) : peer.ty;
    const nz = Number.isFinite(poseMsg.z) ? Number(poseMsg.z) : peer.tz;

    const jumpedFar = Math.hypot(nx - peer.tx, nz - peer.tz) > 18;
    if (nextRoom !== peer.room || nextRide !== peer.ride || nextMode !== peer.mode || jumpedFar) {
      peer.needsSnap = true;
    }

    peer.mode = nextMode;
    peer.tx = nx;
    peer.ty = ny;
    peer.tz = nz;
    if (Number.isFinite(poseMsg.yaw)) peer.tyaw = Number(poseMsg.yaw);
    if (Number.isFinite(poseMsg.pitch)) peer.tpitch = Number(poseMsg.pitch);
    peer.vx = Number.isFinite(poseMsg.vx) ? Number(poseMsg.vx) : 0;
    peer.vz = Number.isFinite(poseMsg.vz) ? Number(poseMsg.vz) : 0;
    if (typeof poseMsg.anim === "string") peer.anim = poseMsg.anim;
    peer.ride = nextRide;
    peer.seat = Number.isInteger(poseMsg.seat) ? poseMsg.seat : 0;
    peer.room = nextRoom;
    peer.packetAge = 0;

    if (peer.anim === "wave" && peer.waveTimer <= 0.1) {
      peer.waveTimer = 0.35;
    }
  }

  updatePeerProfile(idOrObj, name, appearance) {
    const isObj = idOrObj && typeof idOrObj === "object";
    const id = String(isObj ? idOrObj.id : idOrObj || "");
    if (!id) return;
    const nextName = isObj ? idOrObj.name : name;
    const nextApp = isObj ? idOrObj.appearance : appearance;

    const peer = this.peers.get(id);
    if (!peer) {
      this.upsertPeer({ id, name: nextName, appearance: nextApp });
      return;
    }

    if (isObj && idOrObj.villagerId !== undefined) {
      peer.villagerId = typeof idOrObj.villagerId === "string" && idOrObj.villagerId ? idOrObj.villagerId : null;
    }

    if (typeof nextName === "string") {
      peer.name = sanitizeName(nextName);
      peer.nameplate?.userData?.setLabel?.(peer.name);
    }
    if (nextApp && typeof nextApp === "object") {
      peer.appearance = peer.rig.setAppearance({
        ...peer.appearance,
        ...nextApp,
        name: peer.name,
      });
      if (peer.nameplate) {
        peer.nameplate.position.y = computeNameplateHeight(
          peer.appearance,
          peer.scale ?? this.options.scale ?? 0.145,
        );
      }
    }
  }

  triggerPeerEmote(idOrObj, kindArg) {
    const isObj = idOrObj && typeof idOrObj === "object";
    const id = String(isObj ? idOrObj.id : idOrObj || "");
    const kind = isObj ? idOrObj.kind : kindArg;
    const peer = this.peers.get(id);
    if (!peer) return;

    if (kind === "wave") {
      peer.waveTimer = 2.2;
    } else if (kind === "jump") {
      peer.emoteJumpVy = 5.4;
      peer.emoteJumpY = Math.max(peer.emoteJumpY, 0.02);
    } else if (kind === "cheer") {
      peer.emoteKind = "cheer";
      peer.emoteDuration = 2.4;
      peer.emoteTimer = 2.4;
      peer.emoteJumpVy = 5.0;
      peer.emoteJumpY = Math.max(peer.emoteJumpY, 0.02);
    } else if (kind === "dance" || kind === "powerup" || kind === "flip" || kind === "eat" || kind === "drink") {
      peer.emoteKind = kind;
      peer.emoteDuration = kind === "flip" ? 0.85 : kind === "dance" ? 3.2 : 2.6;
      peer.emoteTimer = peer.emoteDuration;
    }
  }

  removePeer(idOrObj) {
    const key = String(idOrObj && typeof idOrObj === "object" ? idOrObj.id : idOrObj || "");
    const peer = this.peers.get(key);
    if (!peer) return;
    if (peer.nameplate) {
      peer.rig.root.remove(peer.nameplate);
      peer.nameplate.userData?.dispose?.();
    }
    this.group.remove(peer.rig.root);
    peer.rig.dispose();
    this.peers.delete(key);
  }

  clear() {
    for (const id of Array.from(this.peers.keys())) {
      this.removePeer(id);
    }
  }

  getPeerCount() {
    return this.peers.size;
  }

  getControlledVillagerIds() {
    const ids = new Set();
    for (const peer of this.peers.values()) {
      if (peer.villagerId) ids.add(peer.villagerId);
    }
    return ids;
  }

  step(dt = 0.016, t = 0, ctx = {}) {
    const safeDt = Math.max(0.0005, Math.min(0.1, Number(dt) || 0.016));
    const localRoomId = ctx.localRoomId || null;
    const io = ctx.interiorOrigin || { x: 0, y: 520, z: 0 };
    const resolveRidePose = ctx.resolveRidePose || null;
    const getGroundHeight = ctx.getGroundHeight || null;

    for (const peer of this.peers.values()) {
      peer.packetAge = Math.min(2.0, peer.packetAge + safeDt);
      peer.waveTimer = Math.max(0, peer.waveTimer - safeDt);
      if (peer.emoteTimer > 0) {
        peer.emoteTimer = Math.max(0, peer.emoteTimer - safeDt);
        if (peer.emoteTimer === 0) peer.emoteKind = "";
      }

      if (peer.emoteJumpY > 0 || peer.emoteJumpVy > 0) {
        peer.emoteJumpY += peer.emoteJumpVy * safeDt;
        peer.emoteJumpVy -= 15.5 * safeDt;
        if (peer.emoteJumpY <= 0) {
          peer.emoteJumpY = 0;
          peer.emoteJumpVy = 0;
        }
      }

      // Visibility gating by room vs exterior
      if (peer.room) {
        const vis = localRoomId === peer.room;
        peer.rig.root.visible = vis;
        if (!vis) continue;
      } else {
        const vis = localRoomId === null;
        peer.rig.root.visible = vis;
        if (!vis) continue;
      }

      // 1. Riding an island transit vehicle
      if (!peer.room && peer.ride && typeof resolveRidePose === "function") {
        const rPose = resolveRidePose(peer.ride, peer.seat || 0);
        if (rPose && Number.isFinite(rPose.x) && Number.isFinite(rPose.z)) {
          const ry = Number.isFinite(rPose.y) ? rPose.y : 0.45;
          const rideBlend = peer.needsSnap ? 1 : 1 - Math.exp(-safeDt * 28);
          peer.curX += (rPose.x - peer.curX) * rideBlend;
          peer.curY += (ry - peer.curY) * rideBlend;
          peer.curZ += (rPose.z - peer.curZ) * rideBlend;
          const targetYaw = Number.isFinite(peer.tyaw) ? peer.tyaw : (rPose.yaw || 0);
          peer.curYaw = peer.needsSnap
            ? targetYaw
            : lerpAngle(peer.curYaw, targetYaw, 1 - Math.exp(-safeDt * 18));
          peer.curPitch += (peer.tpitch - peer.curPitch) * (1 - Math.exp(-safeDt * 16));
          peer.needsSnap = false;

          peer.rig.root.position.set(peer.curX, peer.curY, peer.curZ);
          peer.rig.applyPose({
            dt: safeDt,
            t: t + peer.phaseOffset,
            yaw: peer.curYaw,
            pitch: peer.curPitch,
            speed: 0,
            anim: "ride",
            jumpY: 0,
            waveTimer: peer.waveTimer,
            isFirstPerson: false,
          });
          continue;
        }
      }

      // 2. Short dead-reckoning velocity projection (<= 0.14s) + exponential smoothing
      const projSec = Math.min(0.14, peer.packetAge) * Math.exp(-peer.packetAge * 2.4);
      let goalX = peer.tx + peer.vx * projSec;
      let goalY = peer.ty;
      let goalZ = peer.tz + peer.vz * projSec;

      if (peer.room) {
        if (Math.abs(goalY - io.y) > 40) {
          goalX += io.x;
          goalY += io.y;
          goalZ += io.z;
        }
      } else if (typeof getGroundHeight === "function") {
        const gy = getGroundHeight(goalX, goalZ);
        if (peer.mode === "aerial") {
          goalY = gy;
        } else if (peer.anim !== "sit" && peer.anim !== "ride") {
          goalY = Math.max(gy, goalY);
        }
      }

      const prevX = peer.curX;
      const prevZ = peer.curZ;

      if (peer.needsSnap) {
        peer.curX = goalX;
        peer.curY = goalY;
        peer.curZ = goalZ;
        peer.curYaw = peer.tyaw;
        peer.curPitch = peer.tpitch;
        peer.needsSnap = false;
      } else {
        const posAlpha = 1 - Math.exp(-safeDt * 15);
        const rotAlpha = 1 - Math.exp(-safeDt * 16);
        peer.curX += (goalX - peer.curX) * posAlpha;
        peer.curY += (goalY - peer.curY) * posAlpha;
        peer.curZ += (goalZ - peer.curZ) * posAlpha;
        peer.curYaw = lerpAngle(peer.curYaw, peer.tyaw, rotAlpha);
        peer.curPitch += (peer.tpitch - peer.curPitch) * rotAlpha;
      }

      const movedSpeed = Math.hypot(peer.curX - prevX, peer.curZ - prevZ) / safeDt;
      const netSpeed = Math.hypot(peer.vx, peer.vz);
      const effSpeed = peer.mode === "aerial" ? 0 : Math.max(movedSpeed * 0.7 + netSpeed * 0.3, 0);

      let effAnim = peer.mode === "aerial" ? "idle" : peer.anim;
      if (peer.emoteTimer > 0 && peer.emoteKind) {
        effAnim = peer.emoteKind;
      } else if (peer.emoteJumpY > 0.03 && effAnim !== "sit" && effAnim !== "ride") {
        effAnim = "jump";
      } else if (effAnim !== "sit" && effAnim !== "ride" && effAnim !== "jump" && effAnim !== "dance" && effAnim !== "powerup" && effAnim !== "cheer" && effAnim !== "flip" && effAnim !== "eat" && effAnim !== "drink") {
        if (effSpeed > 6.5) effAnim = "run";
        else if (effSpeed > 0.35) effAnim = "walk";
        else if (effAnim === "walk" || effAnim === "run") effAnim = "idle";
      }

      peer.rig.root.position.set(peer.curX, peer.curY + peer.emoteJumpY, peer.curZ);
      peer.rig.applyPose({
        dt: safeDt,
        t: t + peer.phaseOffset,
        yaw: peer.curYaw,
        pitch: peer.curPitch,
        speed: effSpeed,
        anim: effAnim,
        jumpY: Math.max(0, peer.emoteJumpY),
        waveTimer: peer.waveTimer,
        emoteKind: peer.emoteTimer > 0 ? peer.emoteKind : "",
        emoteProgress: peer.emoteDuration > 0 ? 1 - peer.emoteTimer / peer.emoteDuration : 0,
        isFirstPerson: false,
      });
    }
  }

  dispose() {
    this.clear();
  }
}
