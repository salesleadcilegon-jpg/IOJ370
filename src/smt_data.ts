import fs from "node:fs";
import path from "node:path";
import url from "node:url";
import { sanitizePlainText } from "./security.js";
import type {
  ManagerAnnouncement,
  ManagerDeptAchievementItem,
  ManagerMix8020Item,
  ManagerResumeSummary,
  ManagerWeeklyRanking,
  SmtAccountProfile,
  SmtAvatarAppearance,
  SmtDeptTarget,
  SmtMainTarget,
  SmtWeeklySalesEntry,
  TopSmtPerformer,
} from "./types.js";

export const ISLAND_LOGO_TITLE = "ISLAND OF J370";
export const DEFAULT_SPREADSHEET_ID = "1IYmMuAvt0JItSuyYkU1gHkAqxPUvssrznUNp06JBg38";
export const SMT_FURNIPRO_TARGET = 40;
export const SMT_COMMSER_TARGET = 1_000_000;

export const DEFAULT_CLUSTER_TARGETS: Record<string, number> = {
  REGULER: 255_000_000,
  APS: 235_000_000,
  "NEW COMER": 220_000_000,
  "RUPA-RUPA": 220_000_000,
};

export function normalizeSmtCluster(raw: unknown): string | null {
  const s = String(raw ?? "")
    .trim()
    .toUpperCase()
    .replace(/[_]+/g, " ")
    .replace(/\s+/g, " ");
  if (!s) return null;
  if (s.includes("REGULER") || s === "REG") return "REGULER";
  if (s === "APS" || s.includes(" APS") || s.includes("APS ")) return "APS";
  if (s.includes("NEW COMER") || s.includes("NEWCOMER")) return "NEW COMER";
  if (s.includes("RUPA")) return "RUPA-RUPA";
  return s.slice(0, 24);
}

export function extractClusterTargetsFromMainTargets(
  smtMainTargets: readonly SmtMainTarget[] = [],
  existing?: Record<string, number> | null,
): Record<string, number> {
  const out: Record<string, number> = {};
  if (existing && typeof existing === "object") {
    for (const [k, v] of Object.entries(existing)) {
      const ck = normalizeSmtCluster(k);
      const num = Number(v);
      if (ck && Number.isFinite(num) && num > 0) {
        out[ck] = Math.round(num);
      }
    }
  }
  for (const row of smtMainTargets) {
    const lbl = String(row?.label || "").toUpperCase();
    const val = Number(row?.value || 0);
    if (!Number.isFinite(val) || val <= 0) continue;
    if (lbl.includes("STORE") || lbl.includes("TOKO") || lbl.includes("PERIOD") || lbl.includes("BULAN")) continue;
    const ck = normalizeSmtCluster(lbl.replace(/^TARGET[\s_:-]+/i, ""));
    if (ck && (ck === "REGULER" || ck === "APS" || ck === "NEW COMER" || ck === "RUPA-RUPA")) {
      out[ck] = Math.round(val);
    }
  }
  return out;
}

export function resolveSmtClusterTarget(
  cluster: string | null | undefined,
  explicitTarget: number | null | undefined,
  clusterTargets?: Record<string, number> | null,
): number | null {
  if (typeof explicitTarget === "number" && Number.isFinite(explicitTarget) && explicitTarget > 0) {
    return Math.round(explicitTarget);
  }
  const norm = normalizeSmtCluster(cluster);
  if (norm && clusterTargets && typeof clusterTargets[norm] === "number" && clusterTargets[norm] > 0) {
    return Math.round(clusterTargets[norm]);
  }
  if (norm && DEFAULT_CLUSTER_TARGETS[norm]) {
    return DEFAULT_CLUSTER_TARGETS[norm];
  }
  return null;
}

export interface SmtAuthAccountEntry {
  nik: string;
  name: string;
  aliases: string[];
}

export interface SmtRemoteMetricEntry {
  nik: string;
  name: string;
  aliases?: string[];
  cluster?: string | null;
  clusterTarget?: number | null;
  clusterSales?: number | null;
  furnipro: number | null;
  commser: number | null;
  furniture: number | null;
  accessoris: number | null;
  photoUrl: string | null;
  weeks: SmtWeeklySalesEntry[];
  weeklyTargets?: number[];
  totalWeeklySales: number;
  activeWeeksCount: number;
  bestWeekLabel: string | null;
  bestWeekSales: number;
  deptSales: Record<string, number>;
}

export interface SmtDashboardData {
  islandName: string;
  accounts: SmtAccountProfile[];
  authAccounts?: SmtAuthAccountEntry[];
  remoteAccounts?: Array<{ nik: string; name: string }>;
  managerConfigured?: boolean;
  masterPenjualanSynced?: boolean;
  deptTargets: SmtDeptTarget[];
  smtMainTargets: SmtMainTarget[];
  clusterTargets?: Record<string, number>;
  deptAchievements?: ManagerDeptAchievementItem[];
  storeTarget?: number;
  weeklyTargets: number[];
  weeklyStoreTargets?: number[];
  furniproTarget: number;
  commserTarget: number;
  deptSalesByNik?: Record<string, Record<string, number>>;
  smtStatsByNik?: Record<string, SmtRemoteMetricEntry>;
  topPerformers: TopSmtPerformer[];
  managerResume: ManagerResumeSummary;
  avatarOverrides?: Record<string, SmtAvatarAppearance>;
  avatarOverrideNames?: Record<string, string>;
  announcement?: ManagerAnnouncement | null;
  announcementProvided?: boolean;
}

const ALLOWED_HAIR_STYLES = new Set([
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
]);
const ALLOWED_HAT_STYLES = new Set([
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
]);
const ALLOWED_EYE_STYLES = new Set([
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
]);
const ALLOWED_ACCESSORIES = new Set([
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
]);
const ALLOWED_TOP_STYLES = new Set([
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
]);
const ALLOWED_BOTTOM_STYLES = new Set([
  "jeans",
  "shorts",
  "cuffed",
  "skirt",
  "cargo",
]);
const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;

function sanitizeHexColor(raw: unknown, fallback: string): string {
  if (typeof raw !== "string") return fallback;
  const clean = raw.trim().toLowerCase();
  if (HEX_COLOR_RE.test(clean)) return clean;
  if (/^#[0-9a-f]{3}$/.test(clean)) {
    return `#${clean[1]}${clean[1]}${clean[2]}${clean[2]}${clean[3]}${clean[3]}`;
  }
  return fallback;
}

function sanitizeEnumVal(raw: unknown, allowed: Set<string>, fallback: string): string {
  if (typeof raw === "string" && allowed.has(raw.trim())) {
    return raw.trim();
  }
  return fallback;
}

export function sanitizeSmtAvatarAppearance(
  raw: unknown,
  fallback?: Partial<SmtAvatarAppearance>,
): SmtAvatarAppearance {
  const src = raw && typeof raw === "object" && !Array.isArray(raw)
    ? (raw as Record<string, unknown>)
    : {};
  const nameRaw = typeof src.name === "string"
    ? src.name.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 16)
    : typeof fallback?.name === "string"
      ? fallback.name.slice(0, 16)
      : "";
  return {
    ...(nameRaw ? { name: nameRaw } : {}),
    skin: sanitizeHexColor(src.skin, fallback?.skin || "#eab586"),
    hairStyle: sanitizeEnumVal(src.hairStyle, ALLOWED_HAIR_STYLES, fallback?.hairStyle || "short"),
    hairColor: sanitizeHexColor(src.hairColor, fallback?.hairColor || "#242024"),
    hatStyle: sanitizeEnumVal(src.hatStyle, ALLOWED_HAT_STYLES, fallback?.hatStyle || "none"),
    hatColor: sanitizeHexColor(src.hatColor, fallback?.hatColor || "#4c82d4"),
    eyeStyle: sanitizeEnumVal(src.eyeStyle, ALLOWED_EYE_STYLES, fallback?.eyeStyle || "classic"),
    accessory: sanitizeEnumVal(src.accessory, ALLOWED_ACCESSORIES, fallback?.accessory || "none"),
    accessoryColor: sanitizeHexColor(src.accessoryColor, fallback?.accessoryColor || "#d9773b"),
    topStyle: sanitizeEnumVal(src.topStyle, ALLOWED_TOP_STYLES, fallback?.topStyle || "hoodie"),
    topColor: sanitizeHexColor(src.topColor, fallback?.topColor || "#4c82d4"),
    bottomStyle: sanitizeEnumVal(src.bottomStyle, ALLOWED_BOTTOM_STYLES, fallback?.bottomStyle || "jeans"),
    bottomColor: sanitizeHexColor(src.bottomColor, fallback?.bottomColor || "#364d73"),
    shoeColor: sanitizeHexColor(src.shoeColor, fallback?.shoeColor || "#262930"),
  };
}

export function normalizeSmtUsername(raw: string | undefined): string {
  return String(raw ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .toUpperCase();
}

export function normalizeSmtLooseKey(raw: string | undefined): string {
  const strippedPrefix = String(raw ?? "")
    .trim()
    .replace(/^\d+\s*[·\-|:]\s*/, "");
  return strippedPrefix
    .replace(/[.,'"()]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

export function smtNamesMatch(
  inputUsername: string,
  accountName: string,
  aliases?: readonly string[],
): boolean {
  const cleanIn = normalizeSmtUsername(inputUsername);
  const looseIn = normalizeSmtLooseKey(inputUsername);
  if (!cleanIn && !looseIn) return false;

  const candidates = [accountName, ...(aliases ?? [])];
  for (const cand of candidates) {
    if (!cand) continue;
    const normCand = normalizeSmtUsername(cand);
    const looseCand = normalizeSmtLooseKey(cand);
    const baseCand = normalizeSmtLooseKey(cand.split(",")[0]);
    if (normCand && normCand === cleanIn) return true;
    if (looseCand && looseIn && looseCand === looseIn) return true;
    if (baseCand && looseIn && baseCand === looseIn) return true;
  }
  return false;
}

export function validateAppsScriptUrl(raw: string | undefined): string | null {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    if (host !== "script.google.com" && host !== "script.googleusercontent.com") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

async function fetchGvizSheetRows(
  spreadsheetId: string,
  sheetName: string,
): Promise<string[][] | null> {
  const cleanId = spreadsheetId.trim();
  if (!cleanId) return null;
  const gvizUrl = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(cleanId)}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 8_000);
  try {
    const res = await fetch(gvizUrl, {
      method: "GET",
      headers: { accept: "text/csv,text/plain,*/*" },
      redirect: "follow",
      signal: ac.signal,
    });
    if (!res.ok) return null;
    const text = await res.text();
    if (!text || text.trim().startsWith("<")) return null;
    const rows = parseCsvRows(text);
    return rows.length > 0 ? rows : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function parseIndoPercent(raw: string | undefined): { display: string; pct: number } {
  const s = String(raw ?? "").trim();
  if (!s) return { display: "0,00%", pct: 0 };
  const cleaned = s.replace(/%/g, "").replace(/\s+/g, "").replace(",", ".");
  const n = Number(cleaned);
  const pct = Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
  const display = s.includes("%") ? s : `${pct.toFixed(2).replace(".", ",")}%`;
  return { display, pct };
}

function parseAkunMgrDeptAchievements(rows: string[][] | null): ManagerDeptAchievementItem[] {
  if (!rows || rows.length < 2) return [];
  const items: ManagerDeptAchievementItem[] = [];
  for (let r = 1; r < rows.length; r++) {
    const cols = rows[r];
    const deptCode = sanitizePlainText(cols[7], 16, true).toUpperCase();
    const deptName = sanitizePlainText(cols[8], 80, true);
    if (!deptCode || deptCode === "DEPT CODE" || deptCode === "TOTAL") continue;
    const colJ = parseIndoInteger(cols[9]) ?? 0;
    const colK = parseIndoPercent(cols[10]);
    const mtdActual = parseIndoInteger(cols[11]) ?? 0;
    const target = parseIndoInteger(cols[12]) ?? 0;
    const mtdPct = target > 0 ? Math.round((mtdActual / target) * 1000) / 10 : 0;
    items.push({
      deptCode,
      deptName: deptName || deptCode,
      colJ,
      colKDisplay: colK.display,
      colKPct: colK.pct,
      mtdActual,
      target,
      mtdPct,
    });
  }
  return items;
}

export async function fetchLiveSpreadsheetGviz(
  spreadsheetId = DEFAULT_SPREADSHEET_ID,
  seedAccounts: readonly SmtAccountProfile[] = [],
): Promise<Partial<SmtDashboardData> | null> {
  const [
    masterPenjualanRows,
    dataAkunRows,
    apiMasterRows,
    targetWeeklyRows,
    regulerRows,
    rupaRupaRows,
    newComerRows,
    apsRows,
    akunMgrRows,
  ] = await Promise.all([
    fetchGvizSheetRows(spreadsheetId, "MASTER PENJUALAN SMT"),
    fetchGvizSheetRows(spreadsheetId, "DATA AKUN"),
    fetchGvizSheetRows(spreadsheetId, "API_MASTER"),
    fetchGvizSheetRows(spreadsheetId, "TARGET WEEKLY"),
    fetchGvizSheetRows(spreadsheetId, "REGULER"),
    fetchGvizSheetRows(spreadsheetId, "RUPA-RUPA"),
    fetchGvizSheetRows(spreadsheetId, "NEW COMER"),
    fetchGvizSheetRows(spreadsheetId, "APS"),
    fetchGvizSheetRows(spreadsheetId, "AKUN MGR"),
  ]);

  if (
    !masterPenjualanRows &&
    !dataAkunRows &&
    !apiMasterRows &&
    !targetWeeklyRows &&
    !regulerRows &&
    !rupaRupaRows &&
    !newComerRows &&
    !apsRows &&
    !akunMgrRows
  ) {
    return null;
  }

  const statByNik = new Map<string, SmtRemoteMetricEntry>();
  const remoteAccountsMap = new Map<string, { nik: string; name: string }>();

  const ensureStat = (nik: string, name = ""): SmtRemoteMetricEntry => {
    let existing = statByNik.get(nik);
    if (!existing) {
      existing = {
        nik,
        name: name || nik,
        aliases: name ? [name] : [],
        cluster: null,
        clusterTarget: null,
        clusterSales: null,
        furnipro: null,
        commser: null,
        furniture: null,
        accessoris: null,
        photoUrl: null,
        weeks: Array.from({ length: 6 }, (_, idx) => ({
          week: idx + 1,
          label: `Week ${idx + 1}`,
          dept: "All Dept",
          sales: null,
        })),
        weeklyTargets: [0, 0, 0, 0, 0, 0],
        totalWeeklySales: 0,
        activeWeeksCount: 0,
        bestWeekLabel: null,
        bestWeekSales: 0,
        deptSales: {},
      };
      statByNik.set(nik, existing);
    } else if (name && (!existing.name || existing.name === nik)) {
      existing.name = name;
    }
    if (name && existing.aliases && !existing.aliases.some((a) => normalizeSmtUsername(a) === normalizeSmtUsername(name))) {
      existing.aliases.push(name);
    }
    return existing;
  };

  for (const seed of seedAccounts) {
    const cleanNik = normalizeNik(seed.nik);
    if (!cleanNik) continue;
    const st = ensureStat(cleanNik, seed.name);
    if (seed.aliases) {
      for (const al of seed.aliases) {
        if (al && st.aliases && !st.aliases.some((x) => normalizeSmtUsername(x) === normalizeSmtUsername(al))) {
          st.aliases.push(al);
        }
      }
    }
    if (seed.cluster) st.cluster = normalizeSmtCluster(seed.cluster);
    if (typeof seed.clusterTarget === "number" && seed.clusterTarget > 0) st.clusterTarget = seed.clusterTarget;
    if (typeof seed.clusterSales === "number") st.clusterSales = seed.clusterSales;
    if (seed.photoUrl && !st.photoUrl) st.photoUrl = seed.photoUrl;
    st.furnipro = seed.furnipro;
    st.commser = seed.commser;
    st.furniture = seed.furniture;
    st.accessoris = seed.accessoris;
  }

  // 1. Parse DATA AKUN (A=NIK, B=NAMA, C..F=metrics, G=FOTO, H-L..AH-AL=W1..W6, AO:AQ=26 Dept Targets)
  const dataAkunDeptTargets: SmtDeptTarget[] = [];
  if (dataAkunRows && dataAkunRows.length > 1) {
    const weekDefs = [
      { week: 1, label: "Week 1", nikCol: 8, nameCol: 9, deptCol: 10, valCol: 11 },
      { week: 2, label: "Week 2", nikCol: 14, nameCol: 15, deptCol: 16, valCol: 17 },
      { week: 3, label: "Week 3", nikCol: 19, nameCol: 20, deptCol: 21, valCol: 22 },
      { week: 4, label: "Week 4", nikCol: 24, nameCol: 25, deptCol: 26, valCol: 27 },
      { week: 5, label: "Week 5", nikCol: 29, nameCol: 30, deptCol: 31, valCol: 32 },
      { week: 6, label: "Week 6", nikCol: 34, nameCol: 35, deptCol: 36, valCol: 37 },
    ];

    for (let r = 1; r < dataAkunRows.length; r++) {
      const cols = dataAkunRows[r];
      const nik = normalizeNik(cols[0]);
      const name = sanitizePlainText(cols[1], 80, true);
      if (nik && name) {
        remoteAccountsMap.set(nik, { nik, name });
        const st = ensureStat(nik, name);
        const f = parseIndoInteger(cols[2]);
        const c = parseIndoInteger(cols[3]);
        const fu = parseIndoInteger(cols[4]);
        const ac = parseIndoInteger(cols[5]);
        const ph = sanitizePhotoUrl(cols[6]);
        if (f !== null) st.furnipro = f;
        if (c !== null) st.commser = c;
        if (fu !== null) st.furniture = fu;
        if (ac !== null) st.accessoris = ac;
        if (ph) st.photoUrl = ph;
      }

      const code = String(cols[40] ?? "").trim().toUpperCase().slice(0, 16);
      if (code && code !== "KODE DEPT") {
        const totalValue = parseIndoInteger(cols[41]) ?? 0;
        const targetPerSmt = parseIndoInteger(cols[42]) ?? 0;
        if (totalValue > 0 || targetPerSmt > 0 || !dataAkunDeptTargets.some((d) => d.code === code)) {
          dataAkunDeptTargets.push({
            label: code,
            code,
            totalValue,
            targetPerSmt,
          });
        }
      }
    }

    // Reset week buckets before filling live W1-W6 from DATA AKUN
    for (const st of statByNik.values()) {
      for (const wk of st.weeks) {
        wk.sales = null;
        wk.dept = "All Dept";
      }
    }

    for (let r = 1; r < dataAkunRows.length; r++) {
      const cols = dataAkunRows[r];
      for (const wd of weekDefs) {
        const wNik = normalizeNik(cols[wd.nikCol]);
        const wNameRaw = sanitizePlainText(cols[wd.nameCol], 80, true);
        const wNameUpper = wNameRaw.toUpperCase();
        const wDept = sanitizePlainText(cols[wd.deptCol], 32, true) || "All Dept";
        const wVal = parseIndoInteger(cols[wd.valCol]);

        let target: SmtRemoteMetricEntry | undefined = wNik ? statByNik.get(wNik) : undefined;
        if (!target && wNameRaw && wNameUpper !== "NONAME" && wNameUpper !== "DEFAULT") {
          for (const candidate of statByNik.values()) {
            if (smtNamesMatch(wNameRaw, candidate.name, candidate.aliases)) {
              target = candidate;
              break;
            }
          }
        }
        if (!target) continue;
        if (wNameRaw && wNameUpper !== "NONAME" && wNameUpper !== "DEFAULT" && target.aliases) {
          if (!target.aliases.some((a) => normalizeSmtUsername(a) === wNameUpper)) {
            target.aliases.push(wNameRaw);
          }
        }
        if (wVal !== null) {
          const entry = target.weeks[wd.week - 1];
          entry.dept = wDept;
          entry.sales = (entry.sales ?? 0) + wVal;
        }
      }
    }
  }

  // 2. Parse API_MASTER (A=NIK, B=NAME, C=CLUSTER, H=TOTAL SALES, J..O=TARGET W1..W6, Q..U=metrics/photo, V..Y=cluster targets, AA..AC=parameters/deptTargets)
  const smtMainTargets: SmtMainTarget[] = [];
  const clusterTargets: Record<string, number> = {};
  const apiDeptTargets: SmtDeptTarget[] = [];
  let storeTargetFromApi = 0;
  const rowClusterTargetsByNik = new Map<string, Record<string, number>>();

  if (apiMasterRows && apiMasterRows.length > 1) {
    for (let r = 1; r < apiMasterRows.length; r++) {
      const cols = apiMasterRows[r];
      const nik = normalizeNik(cols[0]);
      const name = sanitizePlainText(cols[1], 80, true);
      const isSummaryFooter = !nik && /\bemployees?\b/i.test(name);

      if (!isSummaryFooter && (nik || name)) {
        // Match carefully: avoid clobbering an account on duplicate-NIK typos (e.g. Alfito vs Diki 193931)
        const byNik = nik ? statByNik.get(nik) : undefined;
        let st: SmtRemoteMetricEntry | undefined;
        if (byNik && (!name || smtNamesMatch(name, byNik.name, byNik.aliases))) {
          st = byNik;
        } else if (name) {
          for (const cand of statByNik.values()) {
            if (smtNamesMatch(name, cand.name, cand.aliases)) {
              st = cand;
              break;
            }
          }
        }
        if (!st && byNik) {
          st = byNik;
        }
        if (!st && nik && name) {
          if (!remoteAccountsMap.has(nik)) remoteAccountsMap.set(nik, { nik, name });
          st = ensureStat(nik, name);
        }

        if (st) {
          const cluster = normalizeSmtCluster(cols[2]);
          if (cluster) st.cluster = cluster;
          const totalClusterSales = parseIndoInteger(cols[7]);
          if (totalClusterSales !== null) st.clusterSales = totalClusterSales;

          const rowCt: Record<string, number> = {};
          const tReg = parseIndoInteger(cols[21]);
          const tAps = parseIndoInteger(cols[22]);
          const tNew = parseIndoInteger(cols[23]);
          const tRupa = parseIndoInteger(cols[24]);
          if (tReg && tReg > 0) rowCt["REGULER"] = tReg;
          if (tAps && tAps > 0) rowCt["APS"] = tAps;
          if (tNew && tNew > 0) rowCt["NEW COMER"] = tNew;
          if (tRupa && tRupa > 0) rowCt["RUPA-RUPA"] = tRupa;
          if (Object.keys(rowCt).length > 0) {
            rowClusterTargetsByNik.set(st.nik, rowCt);
            for (const [ck, cv] of Object.entries(rowCt)) {
              if (!clusterTargets[ck]) clusterTargets[ck] = cv;
            }
          }

          // Fallback weekly targets from API_MASTER cols J..O (9..14)
          const apiWeekly: number[] = [];
          let apiWeeklyHasPositive = false;
          for (let wi = 0; wi < 6; wi++) {
            const wt = Math.max(0, parseIndoInteger(cols[9 + wi]) ?? 0);
            apiWeekly.push(wt);
            if (wt > 0) apiWeeklyHasPositive = true;
          }
          if (apiWeeklyHasPositive && (!st.weeklyTargets || !st.weeklyTargets.some((v) => v > 0))) {
            st.weeklyTargets = apiWeekly;
          }

          const f = parseIndoInteger(cols[16]);
          const c = parseIndoInteger(cols[17]);
          const fu = parseIndoInteger(cols[18]);
          const ac = parseIndoInteger(cols[19]);
          const ph = sanitizePhotoUrl(cols[20]);
          if (f !== null) st.furnipro = f;
          if (c !== null) st.commser = c;
          if (fu !== null) st.furniture = fu;
          if (ac !== null) st.accessoris = ac;
          if (ph) st.photoUrl = ph;
        }
      }

      // Parameter block AA1:AC10 (0-indexed r=1..10): TARGET_REGULER, TARGET_APS, TARGET_NEW_COMER, TARGET_RUPA_RUPA, TARGET_STORE
      if (r >= 1 && r <= 10) {
        const paramName = sanitizePlainText(cols[26], 48, true);
        const paramUpper = paramName.toUpperCase();
        const paramVal = parseIndoInteger(cols[27]);
        if (paramUpper && paramVal !== null && paramVal > 0) {
          if (paramUpper.includes("PERIOD") || paramUpper.includes("BULAN") || paramUpper.includes("LOGO")) {
            // Non-monetary metadata row (e.g. TARGET_PERIOD = "November 2026")
          } else if (paramUpper.includes("STORE") || paramUpper.includes("TOKO")) {
            if (paramVal > storeTargetFromApi) storeTargetFromApi = paramVal;
          } else if (/^TARGET/i.test(paramUpper)) {
            const ck = normalizeSmtCluster(paramUpper.replace(/^TARGET[\s_:-]+/i, ""));
            if (ck && (ck === "REGULER" || ck === "APS" || ck === "NEW COMER" || ck === "RUPA-RUPA")) {
              clusterTargets[ck] = paramVal;
              if (!smtMainTargets.some((m) => normalizeSmtCluster(m.label.replace(/^TARGET[\s_:-]+/i, "")) === ck)) {
                smtMainTargets.push({ label: ck, value: paramVal });
              }
            }
          }
        }
      }

      // Rows 10..36 (0-indexed r=9..35): AA..AC deptTargets if filled
      if (r >= 9 && r <= 36) {
        const rawCode = String(cols[26] ?? "").trim().toUpperCase().slice(0, 16);
        const valB = parseIndoInteger(cols[27]) ?? 0;
        const valC = parseIndoInteger(cols[28]) ?? 0;
        if (rawCode && !rawCode.includes("KODE") && !rawCode.includes("PARAM") && (valB > 0 || valC > 0)) {
          apiDeptTargets.push({
            label: rawCode,
            code: rawCode,
            totalValue: valB,
            targetPerSmt: valC,
          });
        }
      }
    }

    // Populate smtMainTargets from clusterTargets if AA parameters didn't explicitly push them
    for (const key of ["REGULER", "APS", "NEW COMER", "RUPA-RUPA"] as const) {
      if (clusterTargets[key] && !smtMainTargets.some((m) => normalizeSmtCluster(m.label) === key)) {
        smtMainTargets.push({ label: key, value: clusterTargets[key] });
      }
    }

    // Assign resolved clusterTarget on each SMT stat entry
    for (const st of statByNik.values()) {
      const rowCt = rowClusterTargetsByNik.get(st.nik);
      const resolved = resolveSmtClusterTarget(st.cluster, st.clusterTarget, {
        ...clusterTargets,
        ...(rowCt ?? {}),
      });
      if (resolved !== null) {
        st.clusterTarget = resolved;
      }
    }
  }

  // 3. Parse TARGET WEEKLY (A=NIP, B=NAMA, C..H=WEEK 1..WEEK 6)
  const weeklyStoreTargets = [0, 0, 0, 0, 0, 0];
  const weeklyTargets = [0, 0, 0, 0, 0, 0];
  if (targetWeeklyRows && targetWeeklyRows.length > 1) {
    let smtWeeklyRowCount = 0;
    for (let r = 1; r < targetWeeklyRows.length; r++) {
      const cols = targetWeeklyRows[r];
      const wNik = normalizeNik(cols[0]);
      const wName = sanitizePlainText(cols[1], 80, true);
      const rowTargets: number[] = [];
      let rowHasTarget = false;
      for (let wi = 0; wi < 6; wi++) {
        const val = Math.max(0, parseIndoInteger(cols[2 + wi]) ?? 0);
        rowTargets.push(val);
        if (val > 0) rowHasTarget = true;
      }
      if (!rowHasTarget) continue;

      smtWeeklyRowCount++;
      for (let wi = 0; wi < 6; wi++) {
        weeklyStoreTargets[wi] += rowTargets[wi];
      }

      let targetStat = wNik ? statByNik.get(wNik) : undefined;
      if (!targetStat && wName) {
        for (const cand of statByNik.values()) {
          if (smtNamesMatch(wName, cand.name, cand.aliases)) {
            targetStat = cand;
            break;
          }
        }
      }
      if (targetStat) {
        targetStat.weeklyTargets = rowTargets;
      }
    }
    if (smtWeeklyRowCount > 0) {
      for (let wi = 0; wi < 6; wi++) {
        weeklyTargets[wi] = Math.round(weeklyStoreTargets[wi] / smtWeeklyRowCount);
      }
    }
  }

  // 4. Parse MASTER PENJUALAN SMT (Cols Q..T => 0-indexed 16..19: NIK, NAME, DEPT, TOTAL VALUE)
  const deptSalesByNik: Record<string, Record<string, number>> = {};
  let masterPenjualanSynced = false;
  if (masterPenjualanRows && masterPenjualanRows.length > 1) {
    for (const st of statByNik.values()) {
      deptSalesByNik[st.nik] = {};
      st.deptSales = {};
    }

    for (let r = 1; r < masterPenjualanRows.length; r++) {
      const cols = masterPenjualanRows[r];
      const rawNik = normalizeNik(cols[16]);
      const rawName = sanitizePlainText(cols[17], 80, true);
      const upperName = rawName.toUpperCase();
      const deptCode = String(cols[18] ?? "").trim().toUpperCase().slice(0, 16);
      const saleVal = parseIndoInteger(cols[19]);

      if (!deptCode || deptCode === "DEPT" || saleVal === null) continue;
      if ((!rawNik || rawNik === "0") && (!upperName || upperName === "NONAME" || upperName === "DEFAULT")) {
        continue;
      }

      let target: SmtRemoteMetricEntry | undefined =
        rawNik && rawNik !== "0" ? statByNik.get(rawNik) : undefined;
      if (!target && rawName && upperName !== "NONAME" && upperName !== "DEFAULT") {
        for (const cand of statByNik.values()) {
          if (smtNamesMatch(rawName, cand.name, cand.aliases)) {
            target = cand;
            break;
          }
        }
      }
      if (!target) continue;

      masterPenjualanSynced = true;
      const nikMap = deptSalesByNik[target.nik] ?? (deptSalesByNik[target.nik] = {});
      nikMap[deptCode] = (nikMap[deptCode] ?? 0) + saleVal;
      target.deptSales[deptCode] = nikMap[deptCode];
    }
  }

  // Recompute weekly summary fields for every stat entry
  for (const st of statByNik.values()) {
    let total = 0;
    let activeCount = 0;
    let bestLabel: string | null = null;
    let bestVal = -Infinity;
    for (const wk of st.weeks) {
      if (wk.sales !== null) {
        total += wk.sales;
        activeCount++;
        if (wk.sales > bestVal) {
          bestVal = wk.sales;
          bestLabel = wk.label;
        }
      }
    }
    st.totalWeeklySales = total;
    st.activeWeeksCount = activeCount;
    st.bestWeekLabel = bestLabel;
    st.bestWeekSales = bestLabel ? bestVal : 0;
  }

  // 5. Authoritative Cluster Monthly Targets from sheet F2 (REGULER, RUPA-RUPA, NEW COMER, APS)
  const clusterSheetSpecs: Array<{ cluster: "REGULER" | "RUPA-RUPA" | "NEW COMER" | "APS"; rows: string[][] | null }> = [
    { cluster: "REGULER", rows: regulerRows },
    { cluster: "RUPA-RUPA", rows: rupaRupaRows },
    { cluster: "NEW COMER", rows: newComerRows },
    { cluster: "APS", rows: apsRows },
  ];
  for (const spec of clusterSheetSpecs) {
    if (!spec.rows || spec.rows.length < 2) continue;
    const f2Target = parseIndoInteger(spec.rows[1]?.[5]);
    if (f2Target !== null && f2Target > 0) {
      clusterTargets[spec.cluster] = f2Target;
      const existingMain = smtMainTargets.find((m) => normalizeSmtCluster(m.label) === spec.cluster);
      if (existingMain) {
        existingMain.value = f2Target;
      } else {
        smtMainTargets.push({ label: spec.cluster, value: f2Target });
      }
    }
    const effectiveClusterTarget =
      f2Target !== null && f2Target > 0
        ? f2Target
        : resolveSmtClusterTarget(spec.cluster, null, clusterTargets);

    for (let r = 1; r < spec.rows.length; r++) {
      const cols = spec.rows[r];
      const rowNik = normalizeNik(cols[0]);
      const rowName = sanitizePlainText(cols[1], 80, true);
      const upperName = rowName.toUpperCase();
      if (!rowNik && (!rowName || upperName === "NAME" || upperName === "TOTAL" || upperName.endsWith(" TOTAL"))) {
        continue;
      }

      const byNik = rowNik ? statByNik.get(rowNik) : undefined;
      let matched: SmtRemoteMetricEntry | undefined;
      if (byNik && (!rowName || smtNamesMatch(rowName, byNik.name, byNik.aliases))) {
        matched = byNik;
      } else if (rowName) {
        for (const cand of statByNik.values()) {
          if (smtNamesMatch(rowName, cand.name, cand.aliases)) {
            matched = cand;
            break;
          }
        }
      }
      if (!matched && byNik) matched = byNik;
      if (matched) {
        matched.cluster = spec.cluster;
        if (effectiveClusterTarget !== null && effectiveClusterTarget > 0) {
          matched.clusterTarget = effectiveClusterTarget;
        }
      }
    }
  }

  // Re-ensure every SMT with a cluster picks up F2 target
  for (const st of statByNik.values()) {
    if (st.cluster && clusterTargets[st.cluster] > 0) {
      st.clusterTarget = clusterTargets[st.cluster];
    }
  }

  // 6. Parse AKUN MGR columns H..M (indices 7..12) for Department Achievements
  const deptAchievements = parseAkunMgrDeptAchievements(akunMgrRows);

  const finalDeptTargets = apiDeptTargets.length > 0 ? apiDeptTargets : dataAkunDeptTargets;
  const smtStatsObj: Record<string, SmtRemoteMetricEntry> = {};
  for (const [nik, st] of statByNik.entries()) {
    smtStatsObj[nik] = st;
  }

  return {
    islandName: ISLAND_LOGO_TITLE,
    furniproTarget: SMT_FURNIPRO_TARGET,
    commserTarget: SMT_COMMSER_TARGET,
    deptSalesByNik,
    masterPenjualanSynced,
    ...(remoteAccountsMap.size > 0 ? { remoteAccounts: Array.from(remoteAccountsMap.values()) } : {}),
    ...(Object.keys(smtStatsObj).length > 0 ? { smtStatsByNik: smtStatsObj } : {}),
    ...(finalDeptTargets.length > 0 ? { deptTargets: finalDeptTargets } : {}),
    ...(smtMainTargets.length > 0 ? { smtMainTargets } : {}),
    ...(Object.keys(clusterTargets).length > 0 ? { clusterTargets } : {}),
    ...(deptAchievements.length > 0 ? { deptAchievements } : {}),
    ...(storeTargetFromApi > 0 ? { storeTarget: storeTargetFromApi } : {}),
    ...(weeklyTargets.some((n) => n > 0) ? { weeklyTargets } : {}),
    ...(weeklyStoreTargets.some((n) => n > 0) ? { weeklyStoreTargets } : {}),
  };
}

export async function fetchLiveSmtFromAppsScript(
  appsScriptUrl: string | undefined,
  seedAccounts: readonly SmtAccountProfile[] = [],
  spreadsheetId = DEFAULT_SPREADSHEET_ID,
): Promise<Partial<SmtDashboardData> | null> {
  const safeUrl = validateAppsScriptUrl(appsScriptUrl);

  const fetchGasPromise = (async (): Promise<Partial<SmtDashboardData> | null> => {
    if (!safeUrl) return null;
    const endpoint = new URL(safeUrl);
    endpoint.searchParams.set("action", "api");

    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 6_000);
    try {
      const res = await fetch(endpoint.toString(), {
        method: "GET",
        headers: { accept: "application/json" },
        redirect: "follow",
        signal: ac.signal,
      });
      if (!res.ok) return null;
      const data = (await res.json()) as Record<string, unknown>;
      if (!data || data.ok !== true) return null;

      const overrides: Record<string, SmtAvatarAppearance> = {};
      if (data.avatars && typeof data.avatars === "object" && !Array.isArray(data.avatars)) {
        for (const [k, v] of Object.entries(data.avatars as Record<string, unknown>)) {
          const cleanNik = normalizeNik(k);
          if (cleanNik) {
            overrides[cleanNik] = sanitizeSmtAvatarAppearance(v);
          }
        }
      }

      const deptSalesByNik: Record<string, Record<string, number>> = {};
      if (
        data.deptSalesByNik &&
        typeof data.deptSalesByNik === "object" &&
        !Array.isArray(data.deptSalesByNik)
      ) {
        for (const [rawNik, rawMap] of Object.entries(
          data.deptSalesByNik as Record<string, unknown>,
        )) {
          const cleanNik = normalizeNik(rawNik);
          if (!cleanNik || !rawMap || typeof rawMap !== "object" || Array.isArray(rawMap)) continue;
          const cleanDeptMap: Record<string, number> = {};
          for (const [deptCodeRaw, val] of Object.entries(rawMap as Record<string, unknown>)) {
            const code = String(deptCodeRaw || "").trim().toUpperCase().slice(0, 16);
            const num = typeof val === "number" ? val : Number(val);
            if (code && Number.isFinite(num)) {
              cleanDeptMap[code] = Math.round(num);
            }
          }
          deptSalesByNik[cleanNik] = cleanDeptMap;
        }
      }

      const parsedTargets: SmtDeptTarget[] = [];
      if (Array.isArray(data.deptTargets)) {
        for (const rawT of data.deptTargets) {
          if (!rawT || typeof rawT !== "object") continue;
          const rec = rawT as Record<string, unknown>;
          const code = String(rec.code || "").trim().toUpperCase().slice(0, 16);
          if (!code) continue;
          const label = String(rec.label || code).trim().slice(0, 32) || code;
          const totalValue = Number(rec.totalValue);
          const targetPerSmt = Number(rec.targetPerSmt);
          parsedTargets.push({
            label,
            code,
            totalValue: Number.isFinite(totalValue) ? Math.round(totalValue) : 0,
            targetPerSmt: Number.isFinite(targetPerSmt) ? Math.round(targetPerSmt) : 0,
          });
        }
      }

      const furniproTargetRaw = Number(data.furniproTarget);
      const commserTargetRaw = Number(data.commserTarget);

      let parsedAnnouncement: ManagerAnnouncement | null | undefined;
      let announcementProvided = false;
      if ("announcement" in data) {
        announcementProvided = true;
        if (data.announcement && typeof data.announcement === "object" && !Array.isArray(data.announcement)) {
          const aRec = data.announcement as Record<string, unknown>;
          const title = sanitizePlainText(aRec.title, 80, true) || "Informasi Manager J370";
          const message = sanitizePlainText(aRec.message, 600, false);
          if (message) {
            parsedAnnouncement = {
              id: sanitizePlainText(aRec.id, 48, true) || `ann-${Date.now()}`,
              title,
              message,
              gatherRequired: Boolean(aRec.gatherRequired),
              updatedBy: sanitizePlainText(aRec.updatedBy, 40, true) || "Manager J370",
              updatedAt:
                typeof aRec.updatedAt === "number" && Number.isFinite(aRec.updatedAt)
                  ? aRec.updatedAt
                  : Date.now(),
            };
          } else {
            parsedAnnouncement = null;
          }
        } else {
          parsedAnnouncement = null;
        }
      }

      const remoteAccounts: Array<{ nik: string; name: string }> = [];
      if (Array.isArray(data.accounts)) {
        for (const rawAcct of data.accounts) {
          if (!rawAcct || typeof rawAcct !== "object") continue;
          const rec = rawAcct as Record<string, unknown>;
          const nik = normalizeNik(typeof rec.nik === "string" || typeof rec.nik === "number" ? String(rec.nik) : "");
          const name = sanitizePlainText(rec.name, 80, true);
          if (nik && name) {
            remoteAccounts.push({ nik, name });
          }
        }
      }

      const smtMainTargets: SmtMainTarget[] = [];
      if (Array.isArray(data.smtMainTargets)) {
        for (const rawM of data.smtMainTargets) {
          if (!rawM || typeof rawM !== "object") continue;
          const rec = rawM as Record<string, unknown>;
          const label = sanitizePlainText(rec.label, 48, true);
          const valNum = Number(rec.value);
          if (label || Number.isFinite(valNum)) {
            smtMainTargets.push({
              label: label || `Target ${smtMainTargets.length + 1}`,
              value: Number.isFinite(valNum) ? Math.round(valNum) : 0,
            });
          }
        }
      }

      const weeklyTargets: number[] = [];
      if (Array.isArray(data.weeklyTargets)) {
        for (let i = 0; i < 6; i++) {
          const n = Number(data.weeklyTargets[i]);
          weeklyTargets.push(Number.isFinite(n) ? Math.round(n) : 0);
        }
      }

      const weeklyStoreTargets: number[] = [];
      if (Array.isArray(data.weeklyStoreTargets)) {
        for (let i = 0; i < 6; i++) {
          const n = Number(data.weeklyStoreTargets[i]);
          weeklyStoreTargets.push(Number.isFinite(n) ? Math.round(n) : 0);
        }
      }

      const clusterTargets = extractClusterTargetsFromMainTargets(
        smtMainTargets,
        data.clusterTargets && typeof data.clusterTargets === "object" && !Array.isArray(data.clusterTargets)
          ? (data.clusterTargets as Record<string, number>)
          : null,
      );

      const smtStatsByNik: Record<string, SmtRemoteMetricEntry> = {};
      if (data.smtStatsByNik && typeof data.smtStatsByNik === "object" && !Array.isArray(data.smtStatsByNik)) {
        for (const [rawNik, rawStat] of Object.entries(data.smtStatsByNik as Record<string, unknown>)) {
          const cleanNik = normalizeNik(rawNik);
          if (!cleanNik || !rawStat || typeof rawStat !== "object" || Array.isArray(rawStat)) continue;
          const rec = rawStat as Record<string, unknown>;
          const toOptInt = (v: unknown): number | null => {
            if (v === null || v === undefined || v === "") return null;
            const n = Number(v);
            return Number.isFinite(n) ? Math.round(n) : null;
          };
          const rawWeeks = Array.isArray(rec.weeks) ? rec.weeks : [];
          const weeks: SmtWeeklySalesEntry[] = [];
          for (let wi = 0; wi < 6; wi++) {
            const rw = (rawWeeks[wi] && typeof rawWeeks[wi] === "object" ? rawWeeks[wi] : {}) as Record<string, unknown>;
            const sNum = rw.sales === null || rw.sales === undefined ? null : Number(rw.sales);
            weeks.push({
              week: wi + 1,
              label: sanitizePlainText(rw.label, 20, true) || `Week ${wi + 1}`,
              dept: sanitizePlainText(rw.dept, 32, true) || "All Dept",
              sales: sNum !== null && Number.isFinite(sNum) ? Math.round(sNum) : null,
            });
          }
          const statWeeklyTargets: number[] = [];
          if (Array.isArray(rec.weeklyTargets)) {
            for (let wi = 0; wi < 6; wi++) {
              const wt = Number(rec.weeklyTargets[wi]);
              statWeeklyTargets.push(Number.isFinite(wt) ? Math.round(wt) : 0);
            }
          }
          const totalWeeklySalesNum = Number(rec.totalWeeklySales);
          const activeWeeksNum = Number(rec.activeWeeksCount);
          const bestWeekSalesNum = Number(rec.bestWeekSales);
          const cleanDeptMap: Record<string, number> = {};
          if (rec.deptSales && typeof rec.deptSales === "object" && !Array.isArray(rec.deptSales)) {
            for (const [dc, dv] of Object.entries(rec.deptSales as Record<string, unknown>)) {
              const code = String(dc || "").trim().toUpperCase().slice(0, 16);
              const num = Number(dv);
              if (code && Number.isFinite(num)) cleanDeptMap[code] = Math.round(num);
            }
          }
          const aliases = Array.isArray(rec.aliases)
            ? rec.aliases.map((a) => sanitizePlainText(a, 80, true)).filter(Boolean)
            : [];
          const cluster = normalizeSmtCluster(rec.cluster);
          const explicitCt = toOptInt(rec.clusterTarget);
          const resolvedCt = resolveSmtClusterTarget(cluster, explicitCt, clusterTargets);

          smtStatsByNik[cleanNik] = {
            nik: cleanNik,
            name: sanitizePlainText(rec.name, 80, true) || cleanNik,
            aliases,
            cluster,
            clusterTarget: resolvedCt,
            clusterSales: toOptInt(rec.clusterSales),
            furnipro: toOptInt(rec.furnipro),
            commser: toOptInt(rec.commser),
            furniture: toOptInt(rec.furniture),
            accessoris: toOptInt(rec.accessoris),
            photoUrl: typeof rec.photoUrl === "string" ? sanitizePhotoUrl(rec.photoUrl) : null,
            weeks,
            ...(statWeeklyTargets.some((n) => n > 0) ? { weeklyTargets: statWeeklyTargets } : {}),
            totalWeeklySales: Number.isFinite(totalWeeklySalesNum) ? Math.round(totalWeeklySalesNum) : 0,
            activeWeeksCount: Number.isFinite(activeWeeksNum) ? Math.round(activeWeeksNum) : 0,
            bestWeekLabel: typeof rec.bestWeekLabel === "string" ? sanitizePlainText(rec.bestWeekLabel, 24, true) || null : null,
            bestWeekSales: Number.isFinite(bestWeekSalesNum) ? Math.round(bestWeekSalesNum) : 0,
            deptSales: cleanDeptMap,
          };
        }
      }

      const topPerformers: TopSmtPerformer[] = [];
      if (Array.isArray(data.topPerformers)) {
        for (const rawTop of data.topPerformers) {
          if (!rawTop || typeof rawTop !== "object") continue;
          const rec = rawTop as Record<string, unknown>;
          const nik = normalizeNik(typeof rec.nik === "string" || typeof rec.nik === "number" ? String(rec.nik) : "");
          const name = sanitizePlainText(rec.name, 80, true);
          if (!nik || !name) continue;
          const rankNum = Number(rec.rank);
          const totalNum = Number(rec.totalSales);
          const furniNum = rec.furnipro === null || rec.furnipro === undefined ? null : Number(rec.furnipro);
          const commNum = rec.commser === null || rec.commser === undefined ? null : Number(rec.commser);
          topPerformers.push({
            rank: Number.isFinite(rankNum) && rankNum > 0 ? Math.round(rankNum) : topPerformers.length + 1,
            nik,
            name,
            photoUrl: typeof rec.photoUrl === "string" ? sanitizePhotoUrl(rec.photoUrl) : null,
            totalSales: Number.isFinite(totalNum) ? Math.round(totalNum) : 0,
            furnipro: furniNum !== null && Number.isFinite(furniNum) ? Math.round(furniNum) : null,
            commser: commNum !== null && Number.isFinite(commNum) ? Math.round(commNum) : null,
          });
        }
      }

      let managerResume: ManagerResumeSummary | undefined;
      if (data.managerResume && typeof data.managerResume === "object" && !Array.isArray(data.managerResume)) {
        const mr = data.managerResume as Record<string, unknown>;
        const rawMix = (mr.mix8020 && typeof mr.mix8020 === "object" ? mr.mix8020 : {}) as Record<string, unknown>;
        const rawItems = Array.isArray(rawMix.items) ? rawMix.items : [];
        const items: ManagerMix8020Item[] = rawItems
          .filter((it): it is Record<string, unknown> => Boolean(it && typeof it === "object"))
          .map((it) => ({
            nik: normalizeNik(String(it.nik || "")),
            name: sanitizePlainText(it.name, 80, true) || "-",
            furniture: Math.round(Number(it.furniture) || 0),
            accessoris: Math.round(Number(it.accessoris) || 0),
            furnPct: Math.round(Number(it.furnPct) || 0),
            accPct: Math.round(Number(it.accPct) || 0),
            status: it.status === "Tercapai" ? "Tercapai" : "Belum Tercapai",
          }));

        const rawStdList = Array.isArray(mr.stdCompliantList) ? mr.stdCompliantList : [];
        const stdCompliantList = rawStdList
          .filter((it): it is Record<string, unknown> => Boolean(it && typeof it === "object"))
          .map((it) => ({
            nik: normalizeNik(String(it.nik || "")),
            name: sanitizePlainText(it.name, 80, true) || "-",
            cluster: normalizeSmtCluster(it.cluster),
            target: Number.isFinite(Number(it.target)) ? Math.round(Number(it.target)) : undefined,
            actual: Math.round(Number(it.actual) || 0),
          }));

        const rawWeeklyRankings = Array.isArray(mr.weeklyRankings) ? mr.weeklyRankings : [];
        const weeklyRankings: ManagerWeeklyRanking[] = rawWeeklyRankings
          .filter((it): it is Record<string, unknown> => Boolean(it && typeof it === "object"))
          .map((wRec) => ({
            week: Math.round(Number(wRec.week) || 1),
            label: sanitizePlainText(wRec.label, 24, true) || `Week ${Math.round(Number(wRec.week) || 1)}`,
            target: Math.round(Number(wRec.target) || 0),
            totalActual: Math.round(Number(wRec.totalActual) || 0),
            achieversCount: Math.round(Number(wRec.achieversCount) || 0),
            ranking: Array.isArray(wRec.ranking)
              ? wRec.ranking
                  .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === "object"))
                  .map((r) => ({
                    nik: normalizeNik(String(r.nik || "")),
                    name: sanitizePlainText(r.name, 80, true) || "-",
                    sales: Math.round(Number(r.sales) || 0),
                    achieved: Boolean(r.achieved),
                  }))
              : [],
          }));

        const mrClusterTargets = extractClusterTargetsFromMainTargets(
          smtMainTargets,
          mr.clusterTargets && typeof mr.clusterTargets === "object" && !Array.isArray(mr.clusterTargets)
            ? (mr.clusterTargets as Record<string, number>)
            : clusterTargets,
        );

        const rawDeptAch = Array.isArray(mr.deptAchievements) ? mr.deptAchievements : [];
        const deptAchievements: ManagerDeptAchievementItem[] = rawDeptAch
          .filter((it): it is Record<string, unknown> => Boolean(it && typeof it === "object"))
          .map((it) => {
            const deptCode = sanitizePlainText(it.deptCode, 16, true).toUpperCase();
            const deptName = sanitizePlainText(it.deptName, 80, true) || deptCode;
            const colJ = Math.round(Number(it.colJ) || 0);
            const colKPct = Math.round((Number(it.colKPct) || 0) * 100) / 100;
            const colKDisplay = sanitizePlainText(it.colKDisplay, 20, true) || `${colKPct.toFixed(2).replace(".", ",")}%`;
            const mtdActual = Math.round(Number(it.mtdActual) || 0);
            const target = Math.round(Number(it.target) || 0);
            const mtdPct = Number.isFinite(Number(it.mtdPct))
              ? Math.round(Number(it.mtdPct) * 10) / 10
              : target > 0
                ? Math.round((mtdActual / target) * 1000) / 10
                : 0;
            return { deptCode, deptName, colJ, colKDisplay, colKPct, mtdActual, target, mtdPct };
          })
          .filter((it) => Boolean(it.deptCode));

        managerResume = {
          targetStore: Math.round(Number(mr.targetStore) || 0),
          mtdStore: Math.round(Number(mr.mtdStore) || 0),
          stdTargetPerSmt: Math.round(Number(mr.stdTargetPerSmt) || 0),
          ...(Object.keys(mrClusterTargets).length > 0 ? { clusterTargets: mrClusterTargets } : {}),
          stdCompliantCount: Math.round(Number(mr.stdCompliantCount) || 0),
          totalSmtCount: Math.round(Number(mr.totalSmtCount) || 0),
          stdCompliantActualTotal: Math.round(Number(mr.stdCompliantActualTotal) || 0),
          stdCompliantList,
          weeklyRankings,
          ...(deptAchievements.length > 0 ? { deptAchievements } : {}),
          mix8020: {
            furnitureTarget80: Math.round(Number(rawMix.furnitureTarget80) || 0),
            accessorisTarget20: Math.round(Number(rawMix.accessorisTarget20) || 0),
            achievedCount: Math.round(Number(rawMix.achievedCount) || 0),
            notAchievedCount: Math.round(Number(rawMix.notAchievedCount) || 0),
            achievedActualTotal: Math.round(Number(rawMix.achievedActualTotal) || 0),
            items,
          },
        };
      }

      return {
        islandName: typeof data.islandName === "string" && data.islandName.trim()
          ? data.islandName.trim()
          : ISLAND_LOGO_TITLE,
        furniproTarget:
          Number.isFinite(furniproTargetRaw) && furniproTargetRaw > 0
            ? Math.round(furniproTargetRaw)
            : SMT_FURNIPRO_TARGET,
        commserTarget:
          Number.isFinite(commserTargetRaw) && commserTargetRaw > 0
            ? Math.round(commserTargetRaw)
            : SMT_COMMSER_TARGET,
        deptSalesByNik,
        avatarOverrides: overrides,
        ...(typeof data.masterPenjualanSynced === "boolean"
          ? { masterPenjualanSynced: data.masterPenjualanSynced }
          : {}),
        ...(typeof data.managerConfigured === "boolean" ? { managerConfigured: data.managerConfigured } : {}),
        ...(remoteAccounts.length > 0 ? { remoteAccounts } : {}),
        ...(Object.keys(smtStatsByNik).length > 0 ? { smtStatsByNik } : {}),
        ...(smtMainTargets.length > 0 ? { smtMainTargets } : {}),
        ...(Object.keys(clusterTargets).length > 0 ? { clusterTargets } : {}),
        ...(weeklyTargets.length > 0 ? { weeklyTargets } : {}),
        ...(weeklyStoreTargets.length > 0 ? { weeklyStoreTargets } : {}),
        ...(topPerformers.length > 0 ? { topPerformers } : {}),
        ...(managerResume ? { managerResume } : {}),
        ...(announcementProvided ? { announcement: parsedAnnouncement, announcementProvided: true } : {}),
        ...(parsedTargets.length > 0 ? { deptTargets: parsedTargets } : {}),
      };
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  })();

  const [gasResult, gviz] = await Promise.all([
    fetchGasPromise,
    fetchLiveSpreadsheetGviz(spreadsheetId, seedAccounts).catch(() => null),
  ]);

  if (!gasResult) return gviz;

  const gasHasDeptSales = Boolean(
    gasResult.masterPenjualanSynced &&
      gasResult.deptSalesByNik &&
      Object.values(gasResult.deptSalesByNik).some((m) => Object.keys(m || {}).length > 0),
  );
  const gasHasSmtStats = Boolean(
    gasResult.smtStatsByNik && Object.keys(gasResult.smtStatsByNik).length > 0,
  );
  const gasHasDeptTargets = Boolean(gasResult.deptTargets && gasResult.deptTargets.length > 0);
  const gasHasWeeklyTargets = Boolean(
    gasResult.weeklyTargets && gasResult.weeklyTargets.some((n) => n > 0),
  );
  const gasHasClusters = Boolean(
    gasResult.smtStatsByNik &&
      Object.values(gasResult.smtStatsByNik).some((st) => Boolean(st.cluster && st.clusterTarget)),
  );

  const gasHasDeptAchievements = Boolean(
    gasResult.managerResume?.deptAchievements && gasResult.managerResume.deptAchievements.length > 0,
  );

  if (
    gviz &&
    (!gasHasDeptSales ||
      !gasHasSmtStats ||
      !gasHasDeptTargets ||
      !gasHasWeeklyTargets ||
      !gasHasClusters ||
      !gasHasDeptAchievements)
  ) {
    const mergedClusterTargets = extractClusterTargetsFromMainTargets(
      gviz.smtMainTargets && gviz.smtMainTargets.length > 0
        ? gviz.smtMainTargets
        : gasResult.smtMainTargets || [],
      { ...(gasResult.clusterTargets ?? {}), ...(gviz.clusterTargets ?? {}) },
    );
    const mergedMainTargets =
      gviz.smtMainTargets && gviz.smtMainTargets.length > 0
        ? gviz.smtMainTargets
        : gasResult.smtMainTargets || [];
    const baseStats = gasHasSmtStats ? gasResult.smtStatsByNik! : (gviz.smtStatsByNik ?? {});
    const enrichedStats: Record<string, SmtRemoteMetricEntry> = {};
    for (const [nikKey, entry] of Object.entries(baseStats)) {
      const gz = gviz.smtStatsByNik?.[nikKey];
      const cluster = normalizeSmtCluster(gz?.cluster ?? entry.cluster);
      const clusterTarget = resolveSmtClusterTarget(
        cluster,
        gz?.clusterTarget ?? entry.clusterTarget,
        mergedClusterTargets,
      );
      enrichedStats[nikKey] = {
        ...entry,
        cluster,
        clusterTarget,
        clusterSales: entry.clusterSales ?? gz?.clusterSales ?? null,
        // Also ensure Alfito/duplicate-NIK metrics from API_MASTER stay accurate if GAS hit old mapping
        ...(gz && !entry.cluster && gz.furnipro !== null ? {
          furnipro: gz.furnipro,
          commser: gz.commser,
          furniture: gz.furniture,
          accessoris: gz.accessoris,
        } : {}),
      };
    }

    const useGasSummary = gasHasDeptSales && gasHasSmtStats && gasHasWeeklyTargets && gasHasClusters;
    const mergedManagerResume =
      useGasSummary && gasResult.managerResume
        ? {
            ...gasResult.managerResume,
            clusterTargets: mergedClusterTargets,
            ...(gviz.deptAchievements && gviz.deptAchievements.length > 0 && !gasHasDeptAchievements
              ? { deptAchievements: gviz.deptAchievements }
              : {}),
          }
        : undefined;

    return {
      ...gviz,
      ...gasResult,
      masterPenjualanSynced: gasHasDeptSales
        ? gasResult.masterPenjualanSynced
        : Boolean(gviz.masterPenjualanSynced),
      deptSalesByNik: gasHasDeptSales ? gasResult.deptSalesByNik : gviz.deptSalesByNik,
      smtStatsByNik: enrichedStats,
      deptTargets: gasHasDeptTargets ? gasResult.deptTargets : gviz.deptTargets,
      smtMainTargets: mergedMainTargets,
      clusterTargets: mergedClusterTargets,
      ...(gviz.deptAchievements && gviz.deptAchievements.length > 0
        ? { deptAchievements: gviz.deptAchievements }
        : {}),
      weeklyTargets: gasHasWeeklyTargets ? gasResult.weeklyTargets : gviz.weeklyTargets,
      weeklyStoreTargets:
        gasResult.weeklyStoreTargets && gasResult.weeklyStoreTargets.some((n) => n > 0)
          ? gasResult.weeklyStoreTargets
          : gviz.weeklyStoreTargets,
      remoteAccounts:
        gasResult.remoteAccounts && gasResult.remoteAccounts.length > 0
          ? gasResult.remoteAccounts
          : gviz.remoteAccounts,
      ...(mergedManagerResume ? { managerResume: mergedManagerResume } : { topPerformers: undefined, managerResume: undefined }),
    };
  }

  return gasResult;
}

export async function verifySmtViaAppsScript(
  appsScriptUrl: string,
  username: string,
  passwordNik: string,
): Promise<
  | {
      ok: true;
      nik: string;
      name: string;
      avatar?: SmtAvatarAppearance;
    }
  | {
      ok: false;
      error?: string;
    }
  | null
> {
  const safeUrl = validateAppsScriptUrl(appsScriptUrl);
  if (!safeUrl) return null;
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 8_000);
  try {
    const res = await fetch(safeUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      redirect: "follow",
      body: JSON.stringify({
        action: "login",
        username,
        password: passwordNik,
      }),
      signal: ac.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    if (!data || typeof data.ok !== "boolean") return null;
    if (!data.ok) {
      return {
        ok: false,
        error: typeof data.error === "string" ? data.error : undefined,
      };
    }
    const nik = normalizeNik(typeof data.nik === "string" || typeof data.nik === "number" ? String(data.nik) : "");
    const name = sanitizePlainText(data.name, 80, true);
    if (!nik || !name) return null;
    return {
      ok: true,
      nik,
      name,
      ...(data.avatar && typeof data.avatar === "object"
        ? { avatar: sanitizeSmtAvatarAppearance(data.avatar, { name: name.slice(0, 16) }) }
        : {}),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function saveAvatarToAppsScript(
  appsScriptUrl: string,
  nik: string,
  username: string,
  appearance: SmtAvatarAppearance,
): Promise<boolean> {
  const safeUrl = validateAppsScriptUrl(appsScriptUrl);
  if (!safeUrl) return false;
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 8_000);
  try {
    const res = await fetch(safeUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      redirect: "follow",
      body: JSON.stringify({
        action: "save_avatar",
        username,
        password: nik,
        avatar: appearance,
      }),
      signal: ac.signal,
    });
    if (!res.ok) return false;
    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    return Boolean(data?.ok);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function saveAnnouncementToAppsScript(
  appsScriptUrl: string,
  announcement: ManagerAnnouncement | null,
  managerPasscode?: string,
): Promise<boolean> {
  const safeUrl = validateAppsScriptUrl(appsScriptUrl);
  if (!safeUrl) return false;
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 8_000);
  try {
    const res = await fetch(safeUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      redirect: "follow",
      body: JSON.stringify({
        action: "save_announcement",
        announcement,
        ...(managerPasscode ? { passcode: managerPasscode } : {}),
      }),
      signal: ac.signal,
    });
    if (!res.ok) return false;
    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    return Boolean(data?.ok);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function verifyManagerViaAppsScript(
  appsScriptUrl: string,
  username: string,
  passcode: string,
): Promise<{ ok: boolean; name?: string } | null> {
  const safeUrl = validateAppsScriptUrl(appsScriptUrl);
  if (!safeUrl) return null;
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 8_000);
  try {
    const res = await fetch(safeUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      redirect: "follow",
      body: JSON.stringify({
        action: "verify_manager",
        username,
        passcode,
      }),
      signal: ac.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    if (!data || typeof data.ok !== "boolean") return null;
    return {
      ok: data.ok,
      name: typeof data.name === "string" ? data.name : undefined,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function parseCsvRows(raw: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (inQuotes) {
      if (ch === '"') {
        if (raw[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch === "\r") {
      // Ignore CR
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function parseIndoInteger(raw: string | undefined): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "#N/A" || trimmed === "-" || trimmed === "NA") return null;
  const neg = trimmed.startsWith("-");
  const digits = trimmed.replace(/[^0-9]/g, "");
  if (!digits) return null;
  const val = Number(digits);
  if (!Number.isFinite(val)) return null;
  return neg ? -val : val;
}

function normalizeNik(raw: string | undefined): string {
  if (!raw) return "";
  return raw.replace(/[^0-9]/g, "").trim();
}

function sanitizePhotoUrl(raw: string | undefined): string | null {
  const trimmed = (raw ?? "").trim();
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) return null;
  return trimmed.replace(
    /^https:\/\/lh3\.googleusercontent\.comd\//i,
    "https://lh3.googleusercontent.com/d/",
  );
}

function getSafeCurrentDir(): string {
  try {
    const metaUrl = import.meta?.url;
    if (typeof metaUrl === "string" && metaUrl.startsWith("file:")) {
      return path.dirname(url.fileURLToPath(metaUrl));
    }
  } catch {
    // Ignore when bundled to CJS (e.g. Vercel serverless) where import.meta.url is undefined
  }
  if (typeof __dirname === "string" && __dirname) {
    return __dirname;
  }
  return process.cwd();
}

function resolveDashboardCsvPath(): string | null {
  const currentDir = getSafeCurrentDir();
  const candidates = [
    path.resolve(process.cwd(), "public", "assets", "aistudio", "DASHBOARD_SMT_J370_86dbbb2b"),
    path.resolve(currentDir, "..", "public", "assets", "aistudio", "DASHBOARD_SMT_J370_86dbbb2b"),
    path.resolve(currentDir, "public", "assets", "aistudio", "DASHBOARD_SMT_J370_86dbbb2b"),
    path.resolve(process.cwd(), "dist", "assets", "aistudio", "DASHBOARD_SMT_J370_86dbbb2b"),
  ];
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) return p;
    } catch {
      // Try next
    }
  }
  return null;
}

export function computeManagerResumeAndTop3(
  accounts: SmtAccountProfile[],
  smtMainTargets: SmtMainTarget[],
  deptTargets: SmtDeptTarget[],
  weeklyTargets: number[],
  explicitClusterTargets?: Record<string, number>,
  explicitStoreTarget = 0,
  deptAchievements?: ManagerDeptAchievementItem[],
): { topPerformers: TopSmtPerformer[]; managerResume: ManagerResumeSummary } {
  let targetStore = Number(explicitStoreTarget || 0);
  let stdTargetPerSmt = 0;
  let explicitFurnTarget = 0;
  let explicitAccTarget = 0;

  const clusterTargets = extractClusterTargetsFromMainTargets(smtMainTargets, explicitClusterTargets);

  for (const row of smtMainTargets) {
    const lbl = String(row.label || "").toUpperCase();
    const val = Number(row.value || 0);
    if (lbl.includes("STORE") || lbl.includes("TOKO")) {
      if (val > targetStore) targetStore = val;
    }
    if (lbl.includes("STD") || lbl.includes("TARGET SMT") || lbl.includes("STANDAR")) {
      if (val > 0) stdTargetPerSmt = val;
    }
    if (lbl.includes("FURN") && !lbl.includes("PRO") && val > 0) {
      explicitFurnTarget = val;
    }
    if (lbl.includes("ACC") && val > 0) {
      explicitAccTarget = val;
    }
  }

  let deptTotalValueSum = 0;
  let deptPerSmtSum = 0;
  for (const dt of deptTargets) {
    deptTotalValueSum += Number(dt.totalValue || 0);
    deptPerSmtSum += Number(dt.targetPerSmt || 0);
  }
  if (targetStore <= 0) {
    if (deptTotalValueSum > 0) {
      targetStore = deptTotalValueSum;
    } else {
      for (const row of smtMainTargets) {
        if (!normalizeSmtCluster(row.label.replace(/^TARGET[\s_:-]+/i, ""))) {
          targetStore += Number(row.value || 0);
        }
      }
    }
  }

  const weeklyTargetSum = weeklyTargets.reduce((s, n) => s + Number(n || 0), 0);
  const clusterVals = Object.values(clusterTargets).filter((v) => v > 0);
  const avgClusterTarget =
    clusterVals.length > 0
      ? Math.round(clusterVals.reduce((s, v) => s + v, 0) / clusterVals.length)
      : 0;
  if (stdTargetPerSmt <= 0) {
    stdTargetPerSmt =
      avgClusterTarget > 0
        ? avgClusterTarget
        : deptPerSmtSum > 0
          ? deptPerSmtSum
          : weeklyTargetSum;
  }

  const furnTarget80 = explicitFurnTarget > 0 ? explicitFurnTarget : Math.round(stdTargetPerSmt * 0.8);
  const accTarget20 = explicitAccTarget > 0 ? explicitAccTarget : Math.round(stdTargetPerSmt * 0.2);

  let mtdWeeklyTotal = 0;
  let mtdDeptTotal = 0;
  let mtdFurnAccTotal = 0;
  const stdCompliantList: Array<{
    nik: string;
    name: string;
    cluster?: string | null;
    target?: number;
    actual: number;
  }> = [];
  let stdCompliantActualTotal = 0;
  const mixItems: ManagerMix8020Item[] = [];
  let mixAchievedCount = 0;
  let mixAchievedActualTotal = 0;
  const rankedAll: TopSmtPerformer[] = [];

  for (const st of accounts) {
    const wSum = Number(st.totalWeeklySales || 0);
    let dSum = 0;
    for (const v of Object.values(st.deptSales ?? {})) {
      dSum += Number(v || 0);
    }
    const furn = Number(st.furniture || 0);
    const acc = Number(st.accessoris || 0);
    const furnAccSum = furn + acc;

    mtdWeeklyTotal += wSum;
    mtdDeptTotal += dSum;
    mtdFurnAccTotal += furnAccSum;

    const smtActual = Math.max(wSum, dSum) || Number(st.clusterSales || 0);
    const smtCluster = normalizeSmtCluster(st.cluster);
    const smtTarget =
      resolveSmtClusterTarget(smtCluster, st.clusterTarget, clusterTargets) ?? stdTargetPerSmt;

    rankedAll.push({
      rank: 0,
      nik: st.nik,
      name: st.name,
      photoUrl: st.photoUrl ?? null,
      totalSales: smtActual,
      furnipro: st.furnipro ?? null,
      commser: st.commser ?? null,
    });

    if (smtTarget > 0 ? smtActual >= smtTarget : smtActual > 0) {
      stdCompliantList.push({
        nik: st.nik,
        name: st.name,
        cluster: smtCluster,
        target: smtTarget,
        actual: smtActual,
      });
      stdCompliantActualTotal += smtActual;
    }

    const perSmtFurn80 = explicitFurnTarget > 0 ? explicitFurnTarget : Math.round(smtTarget * 0.8);
    const perSmtAcc20 = explicitAccTarget > 0 ? explicitAccTarget : Math.round(smtTarget * 0.2);
    let mixMet = false;
    if (perSmtFurn80 > 0 && perSmtAcc20 > 0) {
      mixMet = furn >= perSmtFurn80 && acc >= perSmtAcc20;
    } else if (furn > 0 && acc > 0) {
      const mixTotal = furn + acc;
      mixMet = furn / mixTotal >= 0.8 || acc / mixTotal >= 0.2;
    }
    if (mixMet) {
      mixAchievedCount++;
      mixAchievedActualTotal += furnAccSum;
    }
    const posMix = Math.max(0, furn) + Math.max(0, acc);
    mixItems.push({
      nik: st.nik,
      name: st.name,
      furniture: furn,
      accessoris: acc,
      furnPct: posMix > 0 ? Math.round((Math.max(0, furn) / posMix) * 100) : 0,
      accPct: posMix > 0 ? Math.round((Math.max(0, acc) / posMix) * 100) : 0,
      status: mixMet ? "Tercapai" : "Belum Tercapai",
    });
  }

  stdCompliantList.sort((x, y) => y.actual - x.actual);
  rankedAll.sort((x, y) => y.totalSales - x.totalSales);
  const topPerformers = rankedAll.slice(0, 3).map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));

  const weeklyRankings: ManagerWeeklyRanking[] = [];
  for (let wi = 0; wi < 6; wi++) {
    const wTarget = Number(weeklyTargets[wi] || 0);
    let wTotalActual = 0;
    let wAchievers = 0;
    const wRows: Array<{ nik: string; name: string; sales: number; achieved: boolean }> = [];
    for (const acct of accounts) {
      const wEntry = acct.weeks?.[wi];
      const wSales = wEntry && wEntry.sales !== null ? Number(wEntry.sales) : 0;
      const acctTarget = Number(acct.weeklyTargets?.[wi] || wTarget || 0);
      if (wSales > 0) wTotalActual += wSales;
      const isHit = acctTarget > 0 ? wSales >= acctTarget : wSales > 0;
      if (isHit) wAchievers++;
      if (wSales > 0) {
        wRows.push({
          nik: acct.nik,
          name: acct.name,
          sales: wSales,
          achieved: isHit,
        });
      }
    }
    wRows.sort((x, y) => y.sales - x.sales);
    weeklyRankings.push({
      week: wi + 1,
      label: `Week ${wi + 1}`,
      target: wTarget,
      totalActual: wTotalActual,
      achieversCount: wAchievers,
      ranking: wRows,
    });
  }
  weeklyRankings.sort((x, y) => {
    if (y.totalActual !== x.totalActual) return y.totalActual - x.totalActual;
    return x.week - y.week;
  });

  const mtdStore = mtdDeptTotal > 0 ? mtdDeptTotal : mtdWeeklyTotal > 0 ? mtdWeeklyTotal : mtdFurnAccTotal;

  return {
    topPerformers,
    managerResume: {
      targetStore,
      mtdStore,
      stdTargetPerSmt,
      ...(Object.keys(clusterTargets).length > 0 ? { clusterTargets } : {}),
      stdCompliantCount: stdCompliantList.length,
      totalSmtCount: accounts.length,
      stdCompliantActualTotal,
      stdCompliantList,
      weeklyRankings,
      ...(deptAchievements && deptAchievements.length > 0 ? { deptAchievements } : {}),
      mix8020: {
        furnitureTarget80: furnTarget80,
        accessorisTarget20: accTarget20,
        achievedCount: mixAchievedCount,
        notAchievedCount: Math.max(0, accounts.length - mixAchievedCount),
        achievedActualTotal: mixAchievedActualTotal,
        items: mixItems,
      },
    },
  };
}

let cachedDashboardData: SmtDashboardData | null = null;

export function loadSmtDashboardData(): SmtDashboardData {
  if (cachedDashboardData) return cachedDashboardData;

  const emptyWeeklyTargets = [0, 0, 0, 0, 0, 0];
  const emptyResume = computeManagerResumeAndTop3([], [], [], emptyWeeklyTargets);

  const csvPath = resolveDashboardCsvPath();
  if (!csvPath) {
    cachedDashboardData = {
      islandName: ISLAND_LOGO_TITLE,
      accounts: [],
      deptTargets: [],
      smtMainTargets: [],
      weeklyTargets: emptyWeeklyTargets,
      furniproTarget: SMT_FURNIPRO_TARGET,
      commserTarget: SMT_COMMSER_TARGET,
      topPerformers: emptyResume.topPerformers,
      managerResume: emptyResume.managerResume,
    };
    return cachedDashboardData;
  }

  const raw = fs.readFileSync(csvPath, "utf8");
  const rows = parseCsvRows(raw);
  if (rows.length < 2) {
    cachedDashboardData = {
      islandName: ISLAND_LOGO_TITLE,
      accounts: [],
      deptTargets: [],
      smtMainTargets: [],
      weeklyTargets: emptyWeeklyTargets,
      furniproTarget: SMT_FURNIPRO_TARGET,
      commserTarget: SMT_COMMSER_TARGET,
      topPerformers: emptyResume.topPerformers,
      managerResume: emptyResume.managerResume,
    };
    return cachedDashboardData;
  }

  const weekDefs = [
    { week: 1, label: "Week 1", nikCol: 8, nameCol: 9, deptCol: 10, valCol: 11 },
    { week: 2, label: "Week 2", nikCol: 14, nameCol: 15, deptCol: 16, valCol: 17 },
    { week: 3, label: "Week 3", nikCol: 19, nameCol: 20, deptCol: 21, valCol: 22 },
    { week: 4, label: "Week 4", nikCol: 24, nameCol: 25, deptCol: 26, valCol: 27 },
    { week: 5, label: "Week 5", nikCol: 29, nameCol: 30, deptCol: 31, valCol: 32 },
    { week: 6, label: "Week 6", nikCol: 34, nameCol: 35, deptCol: 36, valCol: 37 },
  ];

  // 1. Parse base API_MASTER / DATA AKUN columns (A..G)
  const accountsByNik = new Map<string, SmtAccountProfile>();
  const authAccountsByNik = new Map<string, SmtAuthAccountEntry>();
  const accountsList: SmtAccountProfile[] = [];

  for (let r = 1; r < rows.length; r++) {
    const cols = rows[r];
    const nik = normalizeNik(cols[0]);
    const name = (cols[1] ?? "").trim();
    if (!nik || !name) continue;

    if (!authAccountsByNik.has(nik)) {
      authAccountsByNik.set(nik, { nik, name, aliases: [name] });
    }

    const furnipro = parseIndoInteger(cols[2]);
    const commser = parseIndoInteger(cols[3]);
    const furniture = parseIndoInteger(cols[4]);
    const accessoris = parseIndoInteger(cols[5]);

    const hasAnyMetric =
      (furnipro !== null && furnipro > 0) ||
      commser !== null ||
      furniture !== null ||
      accessoris !== null;
    if (!hasAnyMetric) continue;

    const buildingId = `smt-bldg-${nik}`;
    const villagerId = `smt-char-${nik}`;
    const acct: SmtAccountProfile = {
      nik,
      name,
      displayName: `${nik} · ${name}`,
      furnipro,
      commser,
      furniture,
      accessoris,
      photoUrl: sanitizePhotoUrl(cols[6]),
      weeks: weekDefs.map((wd) => ({
        week: wd.week,
        label: wd.label,
        dept: "All Dept",
        sales: null,
      })),
      totalWeeklySales: 0,
      activeWeeksCount: 0,
      bestWeekLabel: null,
      bestWeekSales: 0,
      buildingId,
      villagerId,
      aliases: [name],
      deptSales: {},
    };

    accountsByNik.set(nik, acct);
    accountsList.push(acct);
  }

  // 2. Attach weekly sales achievements from columns H..AL matched by NIK (or exact/prefix name)
  //    Also record full-name aliases when Week 1..6 uses a fuller NAMA SMT for the same NIK.
  for (let r = 1; r < rows.length; r++) {
    const cols = rows[r];
    for (const wd of weekDefs) {
      const wNik = normalizeNik(cols[wd.nikCol]);
      const wNameRaw = (cols[wd.nameCol] ?? "").trim();
      const wName = wNameRaw.toUpperCase();
      const wDept = (cols[wd.deptCol] ?? "All Dept").trim() || "All Dept";
      const wVal = parseIndoInteger(cols[wd.valCol]);

      if (wNik && wNameRaw && wName !== "NONAME" && wName !== "DEFAULT") {
        const authEntry = authAccountsByNik.get(wNik);
        if (authEntry && !authEntry.aliases.some((a) => normalizeSmtUsername(a) === wName)) {
          authEntry.aliases.push(wNameRaw);
        }
        const acctAliasTarget = accountsByNik.get(wNik);
        if (
          acctAliasTarget &&
          acctAliasTarget.aliases &&
          !acctAliasTarget.aliases.some((a) => normalizeSmtUsername(a) === wName)
        ) {
          acctAliasTarget.aliases.push(wNameRaw);
        }
      }

      if (wVal === null) continue;

      let target: SmtAccountProfile | undefined = wNik ? accountsByNik.get(wNik) : undefined;
      if (!target && wName && wName !== "NONAME" && wName !== "DEFAULT") {
        target = accountsList.find(
          (a) =>
            a.name.toUpperCase() === wName ||
            wName.startsWith(a.name.toUpperCase()) ||
            a.name.toUpperCase().startsWith(wName),
        );
      }
      if (!target) continue;

      const entry: SmtWeeklySalesEntry = target.weeks[wd.week - 1];
      entry.dept = wDept;
      entry.sales = (entry.sales ?? 0) + wVal;
    }
  }

  // Recompute summary totals & best week
  for (const acct of accountsList) {
    let total = 0;
    let activeCount = 0;
    let bestLabel: string | null = null;
    let bestVal = -Infinity;

    for (const wk of acct.weeks) {
      if (wk.sales !== null) {
        total += wk.sales;
        activeCount++;
        if (wk.sales > bestVal) {
          bestVal = wk.sales;
          bestLabel = wk.label;
        }
      }
    }

    acct.totalWeeklySales = total;
    acct.activeWeeksCount = activeCount;
    acct.bestWeekLabel = bestLabel;
    acct.bestWeekSales = bestLabel ? bestVal : 0;
  }

  // 3. Parse Target Value SMT & Department Monthly Targets (API_MASTER cols AA..AC -> CSV cols AN..AQ)
  const smtMainTargets: SmtMainTarget[] = [];
  const deptTargets: SmtDeptTarget[] = [];
  for (let r = 1; r < rows.length; r++) {
    const cols = rows[r];
    const mainRaw = (cols[39] ?? "").trim();
    if (mainRaw) {
      const mMatch = mainRaw.match(/^([0-9.,]+)\s+(.+)$/);
      if (mMatch) {
        const val = parseIndoInteger(mMatch[1]) ?? 0;
        const lbl = mMatch[2].trim();
        if (lbl) smtMainTargets.push({ label: lbl, value: val });
      }
    }
    const label = (cols[39] ?? "").trim();
    const code = (cols[40] ?? "").trim();
    const totalValue = parseIndoInteger(cols[41]) ?? 0;
    const targetPerSmt = parseIndoInteger(cols[42]) ?? 0;
    if (code) {
      deptTargets.push({ label: label || code, code, totalValue, targetPerSmt });
    }
  }

  const weeklyTargets = [0, 0, 0, 0, 0, 0];
  const clusterTargets = extractClusterTargetsFromMainTargets(smtMainTargets, DEFAULT_CLUSTER_TARGETS);
  const effectiveMainTargets =
    smtMainTargets.length > 0
      ? smtMainTargets
      : (["REGULER", "APS", "NEW COMER", "RUPA-RUPA"] as const).map((k) => ({
          label: k,
          value: clusterTargets[k],
        }));

  const resumePkg = computeManagerResumeAndTop3(
    accountsList,
    effectiveMainTargets,
    deptTargets,
    weeklyTargets,
    clusterTargets,
  );

  cachedDashboardData = {
    islandName: ISLAND_LOGO_TITLE,
    accounts: accountsList,
    authAccounts: Array.from(authAccountsByNik.values()),
    deptTargets,
    smtMainTargets: effectiveMainTargets,
    clusterTargets,
    weeklyTargets,
    furniproTarget: SMT_FURNIPRO_TARGET,
    commserTarget: SMT_COMMSER_TARGET,
    topPerformers: resumePkg.topPerformers,
    managerResume: resumePkg.managerResume,
  };
  return cachedDashboardData;
}
