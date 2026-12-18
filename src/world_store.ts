import nodeCrypto from "node:crypto";
import fs from "node:fs";
import fsPromises from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  approveBuildQueryWithOrchestrator,
  approveSculptedCreationWithOrchestrator,
  buildInitialIntegration,
  CITY_SIGN_POS,
  integrateCreationWithArgon,
  needsMobilityAmendment,
  weaveWorldCronWithArgon,
  type WorldPatch,
} from "./argon_director.js";
import { sculptWithArgon } from "./argon_sculptor.js";
import {
  checkIslandContentPolicy,
  DISALLOWED_CREATION_IDS,
  filterWorldCollectionsByPolicy,
  isCreationAllowedOnIsland,
} from "./content_policy.js";
import type { AppEnv } from "./env_types.js";
import {
  type BuildComplexityBucket,
  type BuildEtaTelemetrySummary,
  type BuildTelemetrySample,
  classifyBuildFeatures,
  estimateInitialBuildMs,
  estimateMultiSlotQueueEtaMs,
  estimateRemainingBuildMs,
  summarizeTelemetryStats,
} from "./eta_estimator.js";
import { buildGeminiModelCascade } from "./gemini_models.js";
import {
  formatDayKeyInTz,
  hashManagerPasscode,
  redactSecrets,
  safeEqualStrings,
  safeLogError,
  sanitizePlainText,
  verifyManagerPasscodeHash,
} from "./security.js";
import {
  computeManagerResumeAndTop3,
  DEFAULT_CLUSTER_TARGETS,
  extractClusterTargetsFromMainTargets,
  fetchLiveSmtFromAppsScript,
  ISLAND_LOGO_TITLE,
  loadSmtDashboardData,
  normalizeSmtCluster,
  normalizeSmtUsername,
  resolveSmtClusterTarget,
  sanitizeSmtAvatarAppearance,
  saveAnnouncementToAppsScript,
  saveAvatarToAppsScript,
  SMT_COMMSER_TARGET,
  SMT_FURNIPRO_TARGET,
  type SmtAuthAccountEntry,
  smtNamesMatch,
  verifyManagerViaAppsScript,
  verifySmtViaAppsScript,
} from "./smt_data.js";
import { buildSeedWorld } from "./seed_world.js";
import {
  analyzeWorldTrafficCongestion,
  chooseLeastCongestedRoad,
  chooseSimCityPlot,
  computeIntelligentBuildingYaw,
  decongestWorldTraffic,
  getIslandInlandMargin,
  normalizeFactualDescription,
  nudgeWanderPointClearOfWorld,
  resolveTrafficIncidentsWithObserver,
  sanitizeWanderTargetsForWorld,
} from "./town_planner.js";
import type {
  BuildQueueJobInfo,
  IslandVenueId,
  ManagerAnnouncement,
  ManagerDeptAchievementItem,
  ManagerResumeSummary,
  SmtAccountProfile,
  SmtAvatarAppearance,
  SmtMainTarget,
  TopSmtPerformer,
  TrafficIncidentReason,
  TrafficIncidentRecord,
  VenuePurchaseRecord,
  WorldCreation,
  WorldPath,
  WorldProp,
  WorldStateSnapshot,
  WorldTerrainZone,
  WorldVillager,
} from "./types.js";
import {
  auditAndRepairWorldSpatial,
  auditBlueprintOverlaps,
  autoRepairBlueprintOverlaps,
  detectPathCrossings,
  distPointToPolyline2D,
  sampleCatmullRom2D,
} from "./voxel_audit.js";
import {
  applyBlueprintAmendment,
  getCreationFootprintRadius,
  normalizeAndGroundBlueprint,
} from "./voxel_dsl.js";
import { buildCompanionVehicleBlueprint } from "./world_landmarks_v16.js";

const MAX_CONCURRENT_SCULPTS = 3;
const MAX_QUEUE_DEPTH = 40;
const MIN_FURNIPRO_FOR_VENUES = 5;

export interface IslandVenueCatalogItem {
  id: string;
  venueId: IslandVenueId;
  name: string;
  category: "makanan" | "minuman" | "wahana";
  price: number;
  desc: string;
}

export const ISLAND_VENUE_CATALOG: Record<IslandVenueId, IslandVenueCatalogItem[]> = {
  "food-court-j370": [
    {
      id: "nasi-goreng-j370",
      venueId: "food-court-j370",
      name: "Nasi Goreng Spesial J370",
      category: "makanan",
      price: 350_000,
      desc: "Nasi goreng hangat khas Food Court J370 dengan telur & sate ayam.",
    },
    {
      id: "ramen-ayam-j370",
      venueId: "food-court-j370",
      name: "Ramen Katsu Hangat",
      category: "makanan",
      price: 450_000,
      desc: "Mie kuah kaldu gurih dengan chicken katsu renyah.",
    },
    {
      id: "burger-grill-j370",
      venueId: "food-court-j370",
      name: "Double Grill Burger",
      category: "makanan",
      price: 400_000,
      desc: "Roti brioche panggang dengan double patty keju leleh.",
    },
    {
      id: "rice-bowl-j370",
      venueId: "food-court-j370",
      name: "Beef Teriyaki Bowl",
      category: "makanan",
      price: 500_000,
      desc: "Daging panggang saus teriyaki manis gurih & wijen.",
    },
    {
      id: "es-kopi-gula-aren",
      venueId: "food-court-j370",
      name: "Es Kopi Susu Gula Aren",
      category: "minuman",
      price: 250_000,
      desc: "Kopi espresso segar dengan susu creamy & gula aren.",
    },
    {
      id: "matcha-latte-j370",
      venueId: "food-court-j370",
      name: "Matcha Creamy Latte",
      category: "minuman",
      price: 300_000,
      desc: "Teh hijau matcha premium dingin menyegarkan.",
    },
    {
      id: "boba-brown-sugar",
      venueId: "food-court-j370",
      name: "Boba Brown Sugar Milk",
      category: "minuman",
      price: 320_000,
      desc: "Susu segar dengan mutiara boba karamel lembut.",
    },
    {
      id: "mojito-jeruk-mint",
      venueId: "food-court-j370",
      name: "Mojito Jeruk Mint Segar",
      category: "minuman",
      price: 250_000,
      desc: "Soda dingin perasan jeruk nipis & daun mint.",
    },
  ],
  "kuda-putar-j370": [
    {
      id: "kuda-putar-reguler",
      venueId: "kuda-putar-j370",
      name: "Tiket Kuda Putar (1 Sesi)",
      category: "wahana",
      price: 500_000,
      desc: "Naik wahana Kuda Putar klasik di Taman Tengah J370.",
    },
    {
      id: "kuda-putar-vip",
      venueId: "kuda-putar-j370",
      name: "Tiket Kuda Putar Express + Lampu",
      category: "wahana",
      price: 1_000_000,
      desc: "Putaran ekstra cepat & atraksi lampu karnaval J370.",
    },
  ],
  "roller-coaster-j370": [
    {
      id: "coaster-reguler",
      venueId: "roller-coaster-j370",
      name: "Tiket Roller Coaster (1 Putaran)",
      category: "wahana",
      price: 1_000_000,
      desc: "Meluncur cepat di lintasan puncak Roller Coaster J370.",
    },
    {
      id: "coaster-turbo",
      venueId: "roller-coaster-j370",
      name: "Tiket Roller Coaster Turbo VIP",
      category: "wahana",
      price: 2_000_000,
      desc: "Kecepatan turbo penuh & selebrasi kembang api stasiun.",
    },
  ],
  "wahana-mancing-j370": [
    {
      id: "mancing-reguler",
      venueId: "wahana-mancing-j370",
      name: "Sewa Joran & Umpan Danau J370",
      category: "wahana",
      price: 400_000,
      desc: "Memancing santai di Dermaga Kayu J370 dengan peluang Koi & Kakap.",
    },
    {
      id: "mancing-vip",
      venueId: "wahana-mancing-j370",
      name: "Paket Joran Emas & Umpan Sultan",
      category: "wahana",
      price: 900_000,
      desc: "Peluang tarikan ikan legendaris & spot terbaik di ujung dermaga.",
    },
  ],
};

export interface WorldCreationAuditEntry {
  id: string;
  name: string;
  clean: boolean;
  overlapCells: number;
  coplanarFaces: number;
  groundClips: number;
  partsCount: number;
}

export interface WorldAuditSummary {
  ok: true;
  clean: boolean;
  creationsChecked: number;
  blueprintConflicts: number;
  spatialConflicts: number;
  pathCrossings: number;
  totalAutoRepairs: number;
  lastAuditAt: number;
  lastAuditNote: string;
  creations: WorldCreationAuditEntry[];
}

export interface PlaceCreationInput {
  ipHash: string;
  cookieId: string;
  dayKey: string;
  creatorPrompt?: string;
  blueprintRaw: Record<string, unknown>;
  x?: number | null;
  z?: number | null;
  yaw?: number | null;
}

export type PlaceCreationResult =
  | { ok: true; creation: WorldCreation; world: WorldStateSnapshot }
  | { ok: false; alreadyPlaced?: boolean; myCreationId?: string; error: string };

export interface EnqueueBuildInput {
  ipHash: string;
  cookieId: string;
  dayKey: string;
  prompt: string;
  imageBase64?: string;
  imageMimeType?: string;
  x?: number | null;
  z?: number | null;
  yaw?: number | null;
}

export type EnqueueBuildResult =
  | { ok: true; queued: true; job: BuildQueueJobInfo }
  | {
      ok: false;
      status: 400 | 403 | 429 | 503;
      alreadyPlaced?: boolean;
      myCreationId?: string;
      retryAfterSec?: number;
      error: string;
    };

interface BuildJobRecord {
  jobId: string;
  cookieId: string;
  ipHash: string;
  dayKey: string;
  status: "queued" | "sculpting" | "done" | "failed";
  phase: "queued" | "approving" | "sculpting" | "reviewing" | "refining" | "placing";
  round1Ms: number | null;
  hasImage: boolean;
  retryCount: number;
  nextRetryAt: number;
  prompt: string;
  imageBase64: string | null;
  imageMime: string | null;
  reqX: number | null;
  reqZ: number | null;
  reqYaw: number | null;
  simDelayMs: number | null;
  createdAt: number;
  startedAt: number | null;
  finishedAt: number | null;
  creationId: string | null;
  modelUsed: string | null;
  errorMsg: string | null;
  errorDetail: string | null;
}

export interface SanitizedBuildJobDiagnostic {
  jobId: string;
  status: "done" | "failed";
  phase: string;
  hasImage: boolean;
  complexity: BuildComplexityBucket;
  round1Ms: number | null;
  durationMs: number | null;
  createdAt: number;
  startedAt: number | null;
  finishedAt: number | null;
  modelUsed: string | null;
  failureKind?: "safety_policy" | "upstream_or_timeout";
  errorMsg?: string | null;
  errorDetail?: string | null;
}

export interface BuildDiagnosticsSummary {
  modelCascade: string[];
  fallbackRate: number;
  countsLast36h: {
    done: number;
    failed: number;
    active: number;
    queued: number;
  };
  recentFailures: SanitizedBuildJobDiagnostic[];
  recentCompleted: SanitizedBuildJobDiagnostic[];
}

interface CreatorBuildRecord {
  creationId: string;
  cookieId: string;
  dayKey: string;
  createdAt: number;
}

interface PersistedWorldFile {
  version: number;
  creations: WorldCreation[];
  paths: WorldPath[];
  props: WorldProp[];
  terrainZones: WorldTerrainZone[];
  villagers: WorldVillager[];
  contributorCount: number;
  lastWeaveNote: string;
  lastWeaveAt: number;
  lastWeaveCount: number;
  lastAuditAt: number;
  lastAuditNote: string;
  totalAutoRepairs: number;
  creatorBuilds: CreatorBuildRecord[];
  telemetry: BuildTelemetrySample[];
  avatarOverrides?: Record<string, SmtAvatarAppearance>;
  announcement?: ManagerAnnouncement | null;
  claimedManagerHash?: string | null;
  venuePurchasesByNik?: Record<string, VenuePurchaseRecord[]>;
}

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const len2 = vx * vx + vz * vz;
  if (len2 < 0.001) return Math.hypot(px - ax, pz - az);
  const t = Math.max(0, Math.min(1, (wx * vx + wz * vz) / len2));
  return Math.hypot(px - (ax + t * vx), pz - (az + t * vz));
}

export class WorldStore {
  private envGetter: () => AppEnv;
  private onBroadcast: (payload: unknown) => void;
  private persistPath: string;
  private saveTimer: ReturnType<typeof setTimeout> | null = null;
  private saveInFlight = false;
  private savePending = false;

  private version = 100;
  private creations: WorldCreation[] = [];
  private paths: WorldPath[] = [];
  private props: WorldProp[] = [];
  private terrainZones: WorldTerrainZone[] = [];
  private villagers: WorldVillager[] = [];
  private islandTitle = ISLAND_LOGO_TITLE;
  private smtTargets = loadSmtDashboardData().deptTargets;
  private smtMainTargets: SmtMainTarget[] = loadSmtDashboardData().smtMainTargets;
  private clusterTargets: Record<string, number> =
    loadSmtDashboardData().clusterTargets ?? { ...DEFAULT_CLUSTER_TARGETS };
  private storeTarget = loadSmtDashboardData().storeTarget ?? 0;
  private weeklyTargets: number[] = loadSmtDashboardData().weeklyTargets;
  private topPerformers: TopSmtPerformer[] = loadSmtDashboardData().topPerformers;
  private managerResume: ManagerResumeSummary = loadSmtDashboardData().managerResume;
  private deptAchievements: ManagerDeptAchievementItem[] =
    loadSmtDashboardData().deptAchievements ?? loadSmtDashboardData().managerResume.deptAchievements ?? [];
  private furniproTarget = SMT_FURNIPRO_TARGET;
  private commserTarget = SMT_COMMSER_TARGET;
  private masterPenjualanSynced = false;
  private baseContributorCount = 34;
  private lastWeaveNote = `${ISLAND_LOGO_TITLE} · 34 Gedung & 34 Akun SMT aktif.`;
  private lastWeaveAt = Date.now();
  private lastWeaveCount = 0;
  private lastAuditAt = Date.now();
  private lastAuditNote = "Verified clean";
  private totalAutoRepairs = 0;

  private creatorBuilds: CreatorBuildRecord[] = [];
  private telemetry: BuildTelemetrySample[] = [];
  private jobs: BuildJobRecord[] = [];
  private activeJobPromises = new Map<string, Promise<void>>();
  private integrationQueue = new Set<string>();
  private integrationRunning = false;
  private rateLimits = new Map<string, { count: number; windowStart: number }>();
  private trafficIncidents = new Map<string, TrafficIncidentRecord>();
  private observerWeaveTimer: ReturnType<typeof setTimeout> | null = null;
  private lastObserverWeaveAt = 0;
  private avatarOverrides: Record<string, SmtAvatarAppearance> = {};
  private announcement: ManagerAnnouncement | null = null;
  private claimedManagerHash: string | null = null;
  private venuePurchasesByNik: Record<string, VenuePurchaseRecord[]> = {};
  private authAccountsByNik = new Map<string, SmtAuthAccountEntry>();
  private gasManagerConfigured = false;
  private lastGasSyncAt = 0;
  private hasSyncedOnce = false;
  private gasSyncPromise: Promise<void> | null = null;

  constructor(opts: {
    getEnv: () => AppEnv;
    onBroadcast: (payload: unknown) => void;
    persistPath?: string;
  }) {
    this.envGetter = opts.getEnv;
    this.onBroadcast = opts.onBroadcast;
    this.persistPath =
      opts.persistPath ||
      opts.getEnv().WORLD_STATE_PATH ||
      path.join(os.tmpdir(), "island-j370-smt-v2.json");

    this.initFromSeedAndDisk();
    queueMicrotask(() => {
      void this.syncFromAppsScriptIfNeeded(true).catch(() => {});
    });
  }

  private get env(): AppEnv {
    return this.envGetter();
  }

  private initFromSeedAndDisk(): void {
    const dashboardData = loadSmtDashboardData();
    const cleanSeed = buildSeedWorld();
    this.version = cleanSeed.version;
    this.creations = cleanSeed.creations;
    this.paths = cleanSeed.paths;
    this.props = cleanSeed.props;
    this.terrainZones = cleanSeed.terrainZones;
    this.villagers = cleanSeed.villagers;
    this.islandTitle = cleanSeed.islandTitle ?? ISLAND_LOGO_TITLE;
    this.smtTargets = cleanSeed.smtTargets ?? dashboardData.deptTargets;
    this.smtMainTargets = cleanSeed.smtMainTargets ?? dashboardData.smtMainTargets;
    this.clusterTargets =
      cleanSeed.clusterTargets ?? dashboardData.clusterTargets ?? { ...DEFAULT_CLUSTER_TARGETS };
    this.storeTarget = dashboardData.storeTarget ?? cleanSeed.managerResume?.targetStore ?? 0;
    this.weeklyTargets = cleanSeed.weeklyTargets ?? dashboardData.weeklyTargets;
    this.topPerformers = cleanSeed.topPerformers ?? dashboardData.topPerformers;
    this.managerResume = cleanSeed.managerResume ?? dashboardData.managerResume;
    this.deptAchievements =
      cleanSeed.managerResume?.deptAchievements ??
      dashboardData.deptAchievements ??
      dashboardData.managerResume.deptAchievements ??
      [];
    this.furniproTarget = cleanSeed.furniproTarget ?? SMT_FURNIPRO_TARGET;
    this.commserTarget = cleanSeed.commserTarget ?? SMT_COMMSER_TARGET;
    this.lastWeaveNote = cleanSeed.lastWeaveNote;
    this.baseContributorCount = cleanSeed.contributorCount;
    this.lastWeaveCount = this.creations.length;

    this.authAccountsByNik.clear();
    for (const entry of dashboardData.authAccounts ?? []) {
      this.authAccountsByNik.set(entry.nik, {
        nik: entry.nik,
        name: entry.name,
        aliases: [...entry.aliases],
      });
    }
    for (const v of this.villagers) {
      const acct = v.smtAccount;
      if (acct && !this.authAccountsByNik.has(acct.nik)) {
        this.authAccountsByNik.set(acct.nik, {
          nik: acct.nik,
          name: acct.name,
          aliases: [...(acct.aliases ?? [acct.name])],
        });
      }
    }

    // Enforce island content policy & clean spatial layout
    const policyFiltered = filterWorldCollectionsByPolicy({
      creations: this.creations,
      paths: this.paths,
      props: this.props,
    });
    this.creations = policyFiltered.creations;
    this.paths = policyFiltered.paths;
    this.props = policyFiltered.props;

    // Restore persisted per-NIK character customizations from disk when available
    try {
      if (fs.existsSync(this.persistPath)) {
        const rawDisk = fs.readFileSync(this.persistPath, "utf8");
        const parsed = JSON.parse(rawDisk) as Partial<PersistedWorldFile>;
        if (parsed?.avatarOverrides && typeof parsed.avatarOverrides === "object") {
          for (const [nik, rawAv] of Object.entries(parsed.avatarOverrides)) {
            this.applyAvatarOverrideInMemory(nik, rawAv);
          }
        }
        if (parsed?.announcement && typeof parsed.announcement === "object") {
          const rawAnn = parsed.announcement;
          const title = sanitizePlainText(rawAnn.title, 80, true);
          const message = sanitizePlainText(rawAnn.message, 600, false);
          if (title && message) {
            this.announcement = {
              id: sanitizePlainText(rawAnn.id, 48, true) || `ann-${Date.now()}`,
              title,
              message,
              gatherRequired: Boolean(rawAnn.gatherRequired),
              updatedBy: sanitizePlainText(rawAnn.updatedBy, 40, true) || "MANAGER",
              updatedAt:
                typeof rawAnn.updatedAt === "number" && Number.isFinite(rawAnn.updatedAt)
                  ? rawAnn.updatedAt
                  : Date.now(),
            };
          }
        }
        if (typeof parsed?.claimedManagerHash === "string" && parsed.claimedManagerHash.startsWith("scrypt$")) {
          this.claimedManagerHash = parsed.claimedManagerHash;
        }
        if (parsed?.venuePurchasesByNik && typeof parsed.venuePurchasesByNik === "object") {
          for (const [nikKey, rawList] of Object.entries(parsed.venuePurchasesByNik)) {
            if (!Array.isArray(rawList)) continue;
            const cleanKey = sanitizePlainText(nikKey, 24, true);
            if (!cleanKey) continue;
            const cleaned: VenuePurchaseRecord[] = [];
            for (const rec of rawList.slice(0, 50)) {
              if (!rec || typeof rec !== "object") continue;
              const vId = rec.venueId as IslandVenueId;
              if (!(vId in ISLAND_VENUE_CATALOG)) continue;
              const price = Number(rec.price);
              if (!Number.isFinite(price) || price < 0) continue;
              cleaned.push({
                id: sanitizePlainText(rec.id, 48, true) || `vp-${Date.now()}`,
                venueId: vId,
                itemId: sanitizePlainText(rec.itemId, 48, true) || "item",
                itemName: sanitizePlainText(rec.itemName, 64, true) || "Item J370",
                category:
                  rec.category === "makanan" || rec.category === "minuman" ? rec.category : "wahana",
                price: Math.round(price),
                purchasedAt:
                  typeof rec.purchasedAt === "number" && Number.isFinite(rec.purchasedAt)
                    ? rec.purchasedAt
                    : Date.now(),
              });
            }
            if (cleaned.length > 0) {
              this.venuePurchasesByNik[cleanKey] = cleaned;
            }
          }
        }
      }
    } catch {
      // Ignore corrupt/absent local cache file
    }

    this.auditAndRepairWorld();
  }

  private applyAvatarOverrideInMemory(nik: string, rawAvatar: unknown): SmtAvatarAppearance | null {
    const cleanNik = String(nik || "").replace(/[^0-9]/g, "").trim();
    if (!cleanNik) return null;
    const villager = this.villagers.find((v) => v.smtAccount?.nik === cleanNik);
    const authEntry = this.authAccountsByNik.get(cleanNik);
    if (!villager && !authEntry) return null;

    const clean = sanitizeSmtAvatarAppearance(rawAvatar, {
      ...(villager?.avatar ?? this.avatarOverrides[cleanNik] ?? {}),
      name: (villager?.name || authEntry?.name || "SMT").slice(0, 16),
    });
    this.avatarOverrides[cleanNik] = clean;
    if (villager) {
      villager.avatar = clean;
      villager.skinColor = clean.skin;
      villager.hatColor = clean.hatColor;
      villager.shirtColor = clean.topColor;
      villager.pantsColor = clean.bottomColor;
      if (villager.smtAccount) {
        villager.smtAccount.avatar = clean;
      }
    }
    const creation = this.creations.find((c) => c.smtAccount?.nik === cleanNik);
    if (creation?.smtAccount) {
      creation.smtAccount.avatar = clean;
    }
    return clean;
  }

  private schedulePersist(): void {
    if (this.saveTimer !== null) return;
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      void this.flushPersist();
    }, 350);
    this.saveTimer.unref?.();
  }

  private async flushPersist(): Promise<void> {
    if (this.saveInFlight) {
      this.savePending = true;
      return;
    }
    this.saveInFlight = true;
    try {
      const payload: PersistedWorldFile = {
        version: this.version,
        creations: this.creations,
        paths: this.paths,
        props: this.props,
        terrainZones: this.terrainZones,
        villagers: this.villagers,
        contributorCount: this.baseContributorCount,
        lastWeaveNote: this.lastWeaveNote,
        lastWeaveAt: this.lastWeaveAt,
        lastWeaveCount: this.lastWeaveCount,
        lastAuditAt: this.lastAuditAt,
        lastAuditNote: this.lastAuditNote,
        totalAutoRepairs: this.totalAutoRepairs,
        creatorBuilds: this.creatorBuilds,
        telemetry: this.telemetry,
        avatarOverrides: this.avatarOverrides,
        announcement: this.announcement,
        claimedManagerHash: this.claimedManagerHash,
        venuePurchasesByNik: this.venuePurchasesByNik,
      };
      const dir = path.dirname(this.persistPath);
      await fsPromises.mkdir(dir, { recursive: true });
      const tmp = `${this.persistPath}.${process.pid}.tmp`;
      await fsPromises.writeFile(tmp, JSON.stringify(payload), "utf8");
      await fsPromises.rename(tmp, this.persistPath);
    } catch {
      // Ephemeral filesystem errors are non-fatal; in-memory state stays authoritative
    } finally {
      this.saveInFlight = false;
      if (this.savePending) {
        this.savePending = false;
        this.schedulePersist();
      }
    }
  }

  public hasManagerConfigured(): boolean {
    return Boolean(
      (this.env.MANAGER_PASSCODE ?? "").trim() ||
        this.claimedManagerHash ||
        this.gasManagerConfigured,
    );
  }

  private buildSmtLoginNamesList(): string[] {
    const seen = new Set<string>();
    const out: string[] = [];
    const addName = (raw?: string) => {
      const clean = (raw ?? "").trim();
      if (!clean) return;
      const key = normalizeSmtUsername(clean);
      if (!key || seen.has(key)) return;
      seen.add(key);
      out.push(clean);
    };
    for (const v of this.villagers) {
      addName(v.smtAccount?.name || v.name);
      for (const a of v.smtAccount?.aliases ?? []) addName(a);
    }
    for (const entry of this.authAccountsByNik.values()) {
      addName(entry.name);
      for (const a of entry.aliases) addName(a);
    }
    return out;
  }

  private readBaseWorld(): Omit<WorldStateSnapshot, "myCreationId"> {
    const smtBuildingCount =
      this.creations.filter((c) => Boolean(c.smtAccount)).length || this.villagers.length;

    const venueSpentByNik: Record<string, number> = {};
    for (const [nikKey, list] of Object.entries(this.venuePurchasesByNik)) {
      venueSpentByNik[nikKey] = list.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
    }

    return {
      version: this.version,
      islandTitle: this.islandTitle,
      creations: this.creations,
      paths: this.paths,
      props: this.props,
      terrainZones: this.terrainZones,
      villagers: this.villagers,
      smtTargets: this.smtTargets,
      smtMainTargets: this.smtMainTargets,
      clusterTargets: this.clusterTargets,
      weeklyTargets: this.weeklyTargets,
      topPerformers: this.topPerformers,
      managerResume: this.managerResume,
      furniproTarget: this.furniproTarget,
      commserTarget: this.commserTarget,
      masterPenjualanSynced: this.masterPenjualanSynced,
      announcement: this.announcement,
      managerSetupRequired: !this.hasManagerConfigured(),
      smtLoginNames: this.buildSmtLoginNamesList(),
      venueSpentByNik,
      venuePurchasesByNik: this.venuePurchasesByNik,
      contributorCount: this.villagers.length,
      contributionCount: smtBuildingCount,
      lastWeaveNote: this.lastWeaveNote,
    };
  }

  public lookupTodayCreation(cookieId: string, dayKey: string): string | null {
    if (!cookieId || !dayKey) return null;
    for (let i = this.creatorBuilds.length - 1; i >= 0; i--) {
      const cb = this.creatorBuilds[i];
      if (cb.cookieId === cookieId && cb.dayKey === dayKey) {
        return cb.creationId;
      }
    }
    return null;
  }

  public getWorldSnapshot(cookieId: string, dayKey: string): WorldStateSnapshot {
    const base = this.readBaseWorld();
    const myCreationId = this.lookupTodayCreation(cookieId, dayKey);
    const myActiveJob = !myCreationId ? this.lookupActiveJobForCookie(cookieId, dayKey) : null;
    return {
      ...base,
      myCreationId,
      myActiveJob,
    };
  }

  private auditAndRepairWorld(): { repairedCount: number; repairs: string[] } {
    const repairs: string[] = [];

    for (const c of this.creations) {
      const res = autoRepairBlueprintOverlaps(c.blueprint);
      if (res.repairsApplied.length > 0) {
        c.blueprint = res.blueprint;
        repairs.push(...res.repairsApplied.map((r) => `${c.id}: ${r}`));
      }
    }

    const spatial = auditAndRepairWorldSpatial(this.creations, this.paths, this.props);
    if (
      spatial.report.footpathTrimCount > 0 ||
      spatial.report.pathCrossingsFixed > 0 ||
      spatial.report.redundantPathsRemoved > 0 ||
      spatial.report.propNudgeCount > 0
    ) {
      this.paths = spatial.paths;
      this.props = spatial.props;
      if (spatial.report.footpathTrimCount > 0) {
        repairs.push(`trimmed ${spatial.report.footpathTrimCount} footpath overlap(s)`);
      }
      if (spatial.report.pathCrossingsFixed > 0) {
        repairs.push(`resolved ${spatial.report.pathCrossingsFixed} path crossing(s)`);
      }
    }

    const roadPaths = this.paths.filter((p) => p.kind === "road" && p.points.length >= 2);
    if (roadPaths.length > 0) {
      const roadCurves = roadPaths.map((p) => ({
        path: p,
        curve: sampleCatmullRom2D(p.points, Boolean(p.closed), p.closed ? 14 : 10),
      }));
      const mainLoopEntry =
        roadCurves.find((r) => r.path.id === "path-main-loop") ?? roadCurves[0];
      let vehIdx = 0;

      for (const c of this.creations) {
        if (c.behavior?.type !== "vehicle_route") continue;
        const myVehSlot = vehIdx++;
        const isPingPong = c.behavior.loopMode === "pingpong";
        const minWps = isPingPong ? 2 : 4;
        const maxTol = isPingPong ? 4.4 : 3.2;
        const wps = c.behavior.waypoints ?? [];
        const hasOffRoad =
          wps.length < minWps ||
          wps.some(
            ([wx, wz]) =>
              !roadCurves.some((rc) => distPointToPolyline2D(wx, wz, rc.curve).dist <= maxTol),
          );
        if (hasOffRoad) {
          const chosenRoad =
            chooseLeastCongestedRoad(c.x, c.z, "road", this.creations, this.paths, c.id) ??
            mainLoopEntry.path;
          const isClosedRoad = Boolean(chosenRoad.closed) && chosenRoad.points.length >= 4;
          const basePts = chosenRoad.points;
          const shift = isClosedRoad
            ? (myVehSlot * Math.floor(basePts.length / 2)) % basePts.length
            : 0;
          const alignedWps: [number, number][] = basePts.map((_, idx) => {
            const p = basePts[(idx + shift) % basePts.length];
            return [p[0], p[1]];
          });
          c.x = alignedWps[0][0];
          c.z = alignedWps[0][1];
          c.behavior = {
            ...c.behavior,
            loopMode: isClosedRoad ? "loop" : "pingpong",
            waypoints: alignedWps,
          };
          repairs.push(`aligned vehicle "${c.name}" (${c.id}) onto ${chosenRoad.id}`);
        }
      }
    }

    const decong = decongestWorldTraffic(this.creations, this.paths);
    if (decong.changedIds.length > 0) {
      repairs.push(...decong.notes);
    }

    const activeIncidents = this.getActiveTrafficIncidents();
    const obsRes = resolveTrafficIncidentsWithObserver(
      this.creations,
      this.paths,
      activeIncidents,
    );
    if (obsRes.resolvedIncidentIds.length > 0) {
      for (const rid of obsRes.resolvedIncidentIds) {
        this.trafficIncidents.delete(rid);
      }
    }
    if (obsRes.changedIds.length > 0) {
      repairs.push(...obsRes.notes);
    }

    for (const c of this.creations) {
      if (c.behavior?.type !== "wander") continue;
      const existingTargets = Array.isArray(c.behavior.targets) ? c.behavior.targets : [];
      const sanitizedTargets = sanitizeWanderTargetsForWorld(
        c,
        c.behavior.style,
        existingTargets,
        this.creations,
        this.props,
      );
      const [cleanHomeX, cleanHomeZ] = nudgeWanderPointClearOfWorld(
        c.behavior.homeX ?? c.x,
        c.behavior.homeZ ?? c.z,
        c,
        c.behavior.style,
        this.creations,
        this.props,
      );
      const [cleanX, cleanZ] = nudgeWanderPointClearOfWorld(
        c.x,
        c.z,
        c,
        c.behavior.style,
        this.creations,
        this.props,
      );
      const targetsChanged = JSON.stringify(existingTargets) !== JSON.stringify(sanitizedTargets);
      const posChanged =
        Math.hypot(cleanHomeX - (c.behavior.homeX ?? c.x), cleanHomeZ - (c.behavior.homeZ ?? c.z)) > 0.15 ||
        Math.hypot(cleanX - c.x, cleanZ - c.z) > 0.15;
      if (targetsChanged || posChanged) {
        c.x = cleanX;
        c.z = cleanZ;
        c.behavior = {
          ...c.behavior,
          homeX: cleanHomeX,
          homeZ: cleanHomeZ,
          targets: sanitizedTargets,
        };
        repairs.push(`routed wanderer "${c.name}" (${c.id}) cleanly around obstacles`);
      }
    }

    this.lastAuditAt = Date.now();
    if (repairs.length > 0) {
      this.totalAutoRepairs += repairs.length;
      this.lastAuditNote = `Auto-repaired ${repairs.length} overlap(s): ${repairs.slice(0, 3).join(" | ")}`;
      this.version += 1;
      this.schedulePersist();
    }
    return { repairedCount: repairs.length, repairs };
  }

  public getWorldAuditReport(): WorldAuditSummary {
    let blueprintConflicts = 0;
    const creationEntries: WorldCreationAuditEntry[] = [];

    for (const c of this.creations) {
      const r = auditBlueprintOverlaps(c.blueprint);
      blueprintConflicts += r.totalConflicts;
      creationEntries.push({
        id: c.id,
        name: c.name,
        clean: r.clean,
        overlapCells: r.overlapCells,
        coplanarFaces: r.coplanarFaces,
        groundClips: r.groundClips,
        partsCount: c.blueprint.parts.length,
      });
    }

    const spatial = auditAndRepairWorldSpatial(this.creations, this.paths, this.props);
    const crossings = detectPathCrossings(this.paths);
    const spatialConflicts =
      spatial.report.footpathTrimCount +
      spatial.report.pathCrossingsFixed +
      spatial.report.redundantPathsRemoved +
      spatial.report.propNudgeCount +
      crossings.count;

    return {
      ok: true,
      clean: blueprintConflicts === 0 && spatialConflicts === 0,
      creationsChecked: this.creations.length,
      blueprintConflicts,
      spatialConflicts,
      pathCrossings: crossings.count,
      totalAutoRepairs: this.totalAutoRepairs,
      lastAuditAt: this.lastAuditAt,
      lastAuditNote: this.lastAuditNote,
      creations: creationEntries,
    };
  }

  public runWorldAuditAndRepair(): {
    repairedCount: number;
    repairs: string[];
    audit: WorldAuditSummary;
  } {
    const res = this.auditAndRepairWorld();
    if (res.repairedCount > 0) {
      this.onBroadcast({
        type: "world_updated",
        note: "",
        world: { ...this.readBaseWorld(), myCreationId: null },
      });
    }
    return {
      repairedCount: res.repairedCount,
      repairs: res.repairs,
      audit: this.getWorldAuditReport(),
    };
  }

  public recordBuildTelemetry(sample: {
    durationMs: number;
    round1Ms: number;
    hadRefinementPass: boolean;
    usedFallback: boolean;
    hasImage: boolean;
    complexity: BuildComplexityBucket;
    scaleClass?: string | null;
  }): void {
    if (!Number.isFinite(sample.durationMs) || sample.durationMs < 4_000 || sample.durationMs > 240_000) {
      return;
    }
    const totalMs = Math.round(sample.durationMs);
    const r1Ms = Math.max(1_000, Math.min(totalMs, Math.round(sample.round1Ms || totalMs)));
    this.telemetry.unshift({
      durationMs: totalMs,
      round1Ms: r1Ms,
      hadRefinementPass: sample.hadRefinementPass,
      usedFallback: sample.usedFallback,
      hasImage: sample.hasImage,
      complexity: sample.complexity,
      createdAt: Date.now(),
    });
    if (this.telemetry.length > 150) {
      this.telemetry.length = 150;
    }
    this.schedulePersist();
  }

  public getBuildEtaTelemetry(): BuildEtaTelemetrySummary {
    return summarizeTelemetryStats(this.telemetry);
  }

  public getBuildDiagnostics(): BuildDiagnosticsSummary {
    const fallbackCount = this.telemetry.filter((s) => s.usedFallback).length;
    const fallbackRate =
      this.telemetry.length > 0 ? Number((fallbackCount / this.telemetry.length).toFixed(3)) : 0;

    const counts = { done: 0, failed: 0, active: 0, queued: 0 };
    for (const j of this.jobs) {
      if (j.status === "done") counts.done++;
      else if (j.status === "failed") counts.failed++;
      else if (j.status === "sculpting") counts.active++;
      else if (j.status === "queued") counts.queued++;
    }

    const toDiag = (j: BuildJobRecord, status: "done" | "failed"): SanitizedBuildJobDiagnostic => {
      const feat = classifyBuildFeatures(j.prompt, j.hasImage);
      const durationMs =
        j.startedAt !== null && j.finishedAt !== null && j.finishedAt >= j.startedAt
          ? j.finishedAt - j.startedAt
          : null;
      const rawErrMsg = j.errorMsg
        ? redactSecrets(j.errorMsg, [
            this.env.GEMINI_API_KEY,
            this.env.CREATOR_HMAC_SECRET,
          ])
        : null;
      const isSafetyRejection =
        typeof rawErrMsg === "string" &&
        /^(I cannot|That creation doesn't fit|Let's keep (?:our shared meadow|GeminIsland)|GeminIsland is a welcoming|Please try creating something family-friendly)/i.test(
          rawErrMsg.trim(),
        );
      return {
        jobId: j.jobId,
        status,
        phase: j.phase,
        hasImage: j.hasImage,
        complexity: feat.complexity,
        round1Ms: j.round1Ms,
        durationMs,
        createdAt: j.createdAt,
        startedAt: j.startedAt,
        finishedAt: j.finishedAt,
        modelUsed: j.modelUsed,
        ...(status === "failed"
          ? {
              failureKind: isSafetyRejection ? "safety_policy" : "upstream_or_timeout",
              errorMsg: isSafetyRejection ? "Blocked by family-friendly safety filter." : rawErrMsg,
              errorDetail: j.errorDetail
                ? redactSecrets(j.errorDetail, [
                    this.env.GEMINI_API_KEY,
                    this.env.CREATOR_HMAC_SECRET,
                  ])
                : null,
            }
          : {}),
      };
    };

    const recentFailures = this.jobs
      .filter((j) => j.status === "failed")
      .slice(-10)
      .reverse()
      .map((j) => toDiag(j, "failed"));
    const recentCompleted = this.jobs
      .filter((j) => j.status === "done" && j.simDelayMs === null)
      .slice(-8)
      .reverse()
      .map((j) => toDiag(j, "done"));

    return {
      modelCascade: buildGeminiModelCascade({
        mode: "sculpt",
        hydrogenModel: this.env.HYDROGEN_MODEL,
        hydrogenModels: this.env.HYDROGEN_MODELS,
        primaryModel: this.env.ARGON_MODEL,
        fallbackModel: this.env.FALLBACK_MODEL,
      }),
      fallbackRate,
      countsLast36h: counts,
      recentFailures,
      recentCompleted,
    };
  }

  private checkWindowBucket(
    bucket: string,
    maxCount: number,
    windowMs: number,
    now: number,
  ): { allowed: boolean; retryAfterSec?: number } {
    const row = this.rateLimits.get(bucket);
    if (!row || now - row.windowStart > windowMs) {
      return { allowed: true };
    }
    if (row.count >= maxCount) {
      return {
        allowed: false,
        retryAfterSec: Math.max(5, Math.ceil((windowMs - (now - row.windowStart)) / 1000)),
      };
    }
    return { allowed: true };
  }

  private incrementWindowBucket(bucket: string, windowMs: number, now: number): void {
    if (this.rateLimits.size > 2048) {
      for (const [k, v] of this.rateLimits.entries()) {
        if (now - v.windowStart > 25 * 60 * 60 * 1000) this.rateLimits.delete(k);
      }
    }
    const row = this.rateLimits.get(bucket);
    if (!row || now - row.windowStart > windowMs) {
      this.rateLimits.set(bucket, { count: 1, windowStart: now });
      return;
    }
    row.count += 1;
  }

  private computeJobInfo(target: BuildJobRecord): BuildQueueJobInfo {
    const now = Date.now();
    const sculptingRows = this.jobs.filter((j) => j.status === "sculpting");
    const queuedRows = this.jobs.filter((j) => j.status === "queued");
    const activeCount = sculptingRows.length;
    const queuedCount = queuedRows.length;

    if (target.status === "done") {
      const creation = target.creationId
        ? (this.creations.find((c) => c.id === target.creationId) ?? null)
        : null;
      return {
        jobId: target.jobId,
        status: "done",
        position: 0,
        activeCount,
        queuedCount,
        etaSeconds: 0,
        creationId: target.creationId,
        creation,
      };
    }

    if (target.status === "failed") {
      return {
        jobId: target.jobId,
        status: "failed",
        position: 0,
        activeCount,
        queuedCount,
        etaSeconds: 0,
        ...(target.creationId ? { creationId: target.creationId } : {}),
        error: target.errorMsg || "Could not sculpt that right now — try again.",
      };
    }

    const targetFeatures = classifyBuildFeatures(target.prompt, target.hasImage);

    if (target.status === "sculpting" || (target.status === "queued" && target.retryCount > 0)) {
      const elapsed = Math.max(0, now - (target.startedAt ?? target.createdAt ?? now));
      const activePhase: "approving" | "sculpting" | "reviewing" | "refining" =
        target.phase === "refining"
          ? "refining"
          : target.phase === "reviewing"
            ? "reviewing"
            : target.phase === "approving"
              ? "approving"
              : "sculpting";
      const remainingMs =
        typeof target.simDelayMs === "number" && target.simDelayMs > 0
          ? Math.max(1_500, target.simDelayMs - elapsed)
          : estimateRemainingBuildMs({
              elapsedMs: elapsed,
              phase: activePhase,
              round1Ms: target.round1Ms,
              features: targetFeatures,
              history: this.telemetry,
            });
      return {
        jobId: target.jobId,
        status: "sculpting",
        phase: activePhase,
        position: 0,
        activeCount,
        queuedCount,
        etaSeconds: Math.max(3, Math.ceil(remainingMs / 1000)),
        basedOnBuilds: this.telemetry.length,
      };
    }

    const activeSlots = sculptingRows.map((r) => ({
      elapsedMs: Math.max(0, now - (r.startedAt ?? now)),
      phase: r.phase,
      round1Ms: r.round1Ms,
      simDelayMs: r.simDelayMs,
      features: classifyBuildFeatures(r.prompt, r.hasImage),
    }));

    const queuedItems = queuedRows.map((r) => ({
      jobId: r.jobId,
      simDelayMs: r.simDelayMs,
      features: classifyBuildFeatures(r.prompt, r.hasImage),
    }));

    const sim = estimateMultiSlotQueueEtaMs({
      workerConcurrency: MAX_CONCURRENT_SCULPTS,
      activeSlots,
      queuedItems,
      targetJobId: target.jobId,
      targetFallbackFeatures: targetFeatures,
      history: this.telemetry,
    });

    return {
      jobId: target.jobId,
      status: "queued",
      phase: "queued",
      position: sim.position,
      activeCount,
      queuedCount,
      etaSeconds: Math.max(4, Math.ceil(sim.totalEtaMs / 1000)),
      basedOnBuilds: this.telemetry.length,
    };
  }

  private lookupActiveJobForCookie(cookieId: string, dayKey: string): BuildQueueJobInfo | null {
    if (!cookieId) return null;
    for (let i = this.jobs.length - 1; i >= 0; i--) {
      const j = this.jobs[i];
      if (
        j.cookieId === cookieId &&
        j.dayKey === dayKey &&
        (j.status === "queued" || j.status === "sculpting")
      ) {
        return this.computeJobInfo(j);
      }
    }
    return null;
  }

  public getBuildJobStatus(
    jobId: string | null | undefined,
    cookieId: string,
    dayKey: string,
  ): { job: BuildQueueJobInfo | null; world?: WorldStateSnapshot } {
    let found: BuildJobRecord | null = null;
    if (jobId) {
      found = this.jobs.find((j) => j.jobId === jobId) ?? null;
    }
    if (!found && cookieId && dayKey) {
      for (let i = this.jobs.length - 1; i >= 0; i--) {
        const j = this.jobs[i];
        if (j.cookieId === cookieId && j.dayKey === dayKey) {
          found = j;
          break;
        }
      }
    }
    if (!found) return { job: null };
    const job = this.computeJobInfo(found);
    if (job.status === "done") {
      return {
        job,
        world: this.getWorldSnapshot(cookieId || found.cookieId, dayKey || found.dayKey),
      };
    }
    return { job };
  }

  public async enqueueBuildJob(input: EnqueueBuildInput): Promise<EnqueueBuildResult> {
    const now = Date.now();
    // Prune completed/failed jobs older than 36h
    if (this.jobs.length > 120) {
      const cutoff = now - 36 * 60 * 60 * 1000;
      this.jobs = this.jobs.filter(
        (j) => j.status === "queued" || j.status === "sculpting" || j.createdAt >= cutoff,
      );
    }

    const existingTodayId = this.lookupTodayCreation(input.cookieId, input.dayKey);
    if (existingTodayId) {
      return {
        ok: false,
        status: 403,
        alreadyPlaced: true,
        myCreationId: existingTodayId,
        error: "You've already added your creation for today — come back tomorrow to add another!",
      };
    }

    if (input.prompt) {
      const policyCheck = checkIslandContentPolicy(input.prompt);
      if (!policyCheck.allowed) {
        return {
          ok: false,
          status: 400,
          error: policyCheck.reason,
        };
      }
    }

    const existingJob = this.lookupActiveJobForCookie(input.cookieId, input.dayKey);
    if (existingJob) {
      void this.pumpBuildQueue();
      return { ok: true, queued: true, job: existingJob };
    }

    const activeTotal = this.jobs.filter(
      (j) => j.status === "queued" || j.status === "sculpting",
    ).length;
    if (activeTotal >= MAX_QUEUE_DEPTH) {
      return {
        ok: false,
        status: 429,
        retryAfterSec: 20,
        error: "The GeminIsland build queue is full right now — please try again in 20 seconds.",
      };
    }

    const visitorWindowMs = 15 * 60 * 1000;
    const cidCheck = this.checkWindowBucket(`gen_cid:${input.cookieId}`, 8, visitorWindowMs, now);
    if (!cidCheck.allowed) {
      return {
        ok: false,
        status: 429,
        retryAfterSec: cidCheck.retryAfterSec,
        error: `Please wait ${cidCheck.retryAfterSec ?? 45}s before trying again.`,
      };
    }
    this.incrementWindowBucket(`gen_cid:${input.cookieId}`, visitorWindowMs, now);

    const jobId = `job-${now.toString(36)}-${nodeCrypto.randomUUID().replace(/-/g, "").slice(0, 6)}`;
    const record: BuildJobRecord = {
      jobId,
      cookieId: input.cookieId,
      ipHash: input.ipHash || "",
      dayKey: input.dayKey,
      status: "queued",
      phase: "queued",
      round1Ms: null,
      hasImage: Boolean(input.imageBase64 && input.imageMimeType),
      retryCount: 0,
      nextRetryAt: 0,
      prompt: input.prompt,
      imageBase64: input.imageBase64 ?? null,
      imageMime: input.imageMimeType ?? null,
      reqX: typeof input.x === "number" && Number.isFinite(input.x) ? input.x : null,
      reqZ: typeof input.z === "number" && Number.isFinite(input.z) ? input.z : null,
      reqYaw: typeof input.yaw === "number" && Number.isFinite(input.yaw) ? input.yaw : null,
      simDelayMs: null,
      createdAt: now,
      startedAt: null,
      finishedAt: null,
      creationId: null,
      modelUsed: null,
      errorMsg: null,
      errorDetail: null,
    };
    this.jobs.push(record);

    await this.pumpBuildQueue();
    return { ok: true, queued: true, job: this.computeJobInfo(record) };
  }

  public async enqueueDevSimulatedBatch(
    items: {
      cookieId: string;
      prompt: string;
      delayMs: number;
      refineAfterMs?: number;
      placeBlueprint?: Record<string, unknown> | null;
    }[],
    dayKey: string,
  ): Promise<BuildQueueJobInfo[]> {
    const now = Date.now();
    const created: BuildJobRecord[] = [];
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const rec: BuildJobRecord = {
        jobId: `simjob-${now.toString(36)}-${i}-${nodeCrypto.randomUUID().slice(0, 4)}`,
        cookieId: it.cookieId,
        ipHash: "sim",
        dayKey,
        status: "queued",
        phase: "queued",
        round1Ms:
          typeof it.refineAfterMs === "number" && it.refineAfterMs > 0
            ? Math.round(it.refineAfterMs)
            : null,
        hasImage: false,
        retryCount: 0,
        nextRetryAt: 0,
        prompt: it.prompt,
        imageBase64: it.placeBlueprint ? JSON.stringify(it.placeBlueprint) : null,
        imageMime: "__dev_sim_bp__",
        reqX: null,
        reqZ: null,
        reqYaw: null,
        simDelayMs: Math.max(800, Math.min(30_000, it.delayMs)),
        createdAt: now + i,
        startedAt: null,
        finishedAt: null,
        creationId: null,
        modelUsed: null,
        errorMsg: null,
        errorDetail: null,
      };
      this.jobs.push(rec);
      created.push(rec);
    }
    await this.pumpBuildQueue();
    return created.map((r) => this.computeJobInfo(r));
  }

  private broadcastQueueTick(): void {
    const avgMs = estimateInitialBuildMs(
      { complexity: "standard", hasImage: false },
      this.telemetry,
    );
    const sculpting = this.jobs
      .filter((j) => j.status === "sculpting")
      .map((j) => ({
        jobId: j.jobId,
        phase: j.phase,
        startedAt: j.startedAt || Date.now(),
        expectedMs:
          typeof j.simDelayMs === "number" && j.simDelayMs > 0
            ? j.simDelayMs
            : estimateInitialBuildMs(
                classifyBuildFeatures(j.prompt, j.hasImage),
                this.telemetry,
              ),
      }));
    const queuedIds = this.jobs.filter((j) => j.status === "queued").map((j) => j.jobId);

    this.onBroadcast({
      type: "queue_tick",
      activeCount: sculpting.length,
      sculpting,
      queuedIds,
      avgSculptMs: avgMs,
    });
  }

  private async pumpBuildQueue(): Promise<void> {
    let promoted = false;
    const now = Date.now();

    for (const j of this.jobs) {
      if (
        j.status === "sculpting" &&
        j.startedAt !== null &&
        j.startedAt < now - 150_000 &&
        !this.activeJobPromises.has(j.jobId)
      ) {
        j.status = "queued";
        j.phase = "sculpting";
        j.retryCount += 1;
        j.nextRetryAt = 0;
      }
    }

    while (this.activeJobPromises.size < MAX_CONCURRENT_SCULPTS) {
      const nowReady = Date.now();
      const next = this.jobs.find(
        (j) =>
          j.status === "queued" &&
          j.nextRetryAt <= nowReady &&
          !this.activeJobPromises.has(j.jobId),
      );
      if (!next) break;

      next.status = "sculpting";
      next.phase = "approving";
      next.startedAt = next.startedAt ?? Date.now();
      promoted = true;

      const p = this.runSingleBuildJob(next).finally(() => {
        this.activeJobPromises.delete(next.jobId);
        void this.pumpBuildQueue();
      });
      this.activeJobPromises.set(next.jobId, p);
    }

    if (promoted) {
      this.broadcastQueueTick();
    }
  }

  private async runSingleBuildJob(job: BuildJobRecord): Promise<void> {
    const t0 = Date.now();
    try {
      if (job.imageMime === "__dev_sim_bp__" && job.simDelayMs) {
        if (typeof job.round1Ms === "number" && job.round1Ms > 0 && job.round1Ms < job.simDelayMs) {
          await new Promise((r) => setTimeout(r, job.round1Ms!));
          job.phase = "refining";
          this.broadcastQueueTick();
          await new Promise((r) => setTimeout(r, job.simDelayMs! - job.round1Ms!));
        } else {
          await new Promise((r) => setTimeout(r, job.simDelayMs!));
        }
        let creationId: string | null = null;
        if (job.imageBase64) {
          const bpRaw = JSON.parse(job.imageBase64) as Record<string, unknown>;
          const placed = await this.placeCreation({
            ipHash: job.ipHash,
            cookieId: job.cookieId,
            dayKey: job.dayKey,
            creatorPrompt: job.prompt,
            blueprintRaw: bpRaw,
            x: job.reqX,
            z: job.reqZ,
            yaw: job.reqYaw,
          });
          if (placed.ok) creationId = placed.creation.id;
        }
        job.status = "done";
        job.finishedAt = Date.now();
        job.creationId = creationId;
        job.imageBase64 = null;
        job.imageMime = null;
        this.broadcastQueueTick();
        return;
      }

      const apiKey = this.env.GEMINI_API_KEY;
      if (!apiKey) {
        job.status = "failed";
        job.finishedAt = Date.now();
        job.errorMsg = "Sculpting service requires GEMINI_API_KEY.";
        job.imageBase64 = null;
        this.broadcastQueueTick();
        return;
      }

      const hasImg = Boolean(job.hasImage || (job.imageBase64 && job.imageMime));
      const features = classifyBuildFeatures(job.prompt, hasImg);

      // Step 1: Orchestration Agent double-check & approval gate on EVERY query (text + image)
      job.phase = "approving";
      this.broadcastQueueTick();

      const queryApproval = await approveBuildQueryWithOrchestrator({
        prompt: job.prompt,
        imageBase64: job.imageBase64 ?? undefined,
        imageMimeType: job.imageMime ?? undefined,
        apiKey,
        hydrogenModel: this.env.HYDROGEN_MODEL,
        hydrogenModels: this.env.HYDROGEN_MODELS,
        primaryModel: this.env.ARGON_MODEL,
        fallbackModel: this.env.FALLBACK_MODEL,
      });

      if (!queryApproval.approved) {
        if (queryApproval.retryable && job.retryCount < 3) {
          const nextRetries = job.retryCount + 1;
          const retryDelayMs = Math.min(6_000, 1_500 * nextRetries);
          job.status = "queued";
          job.phase = "approving";
          job.retryCount = nextRetries;
          job.nextRetryAt = Date.now() + retryDelayMs;
          job.startedAt = job.startedAt ?? t0;
          this.broadcastQueueTick();
          setTimeout(() => {
            void this.pumpBuildQueue();
          }, retryDelayMs).unref?.();
          return;
        }
        job.status = "failed";
        job.finishedAt = Date.now();
        job.modelUsed = queryApproval.modelUsed;
        job.errorMsg = queryApproval.reason;
        job.imageBase64 = null;
        this.broadcastQueueTick();
        return;
      }

      // Step 2: Sculpt with Gemini 4 Hydrogen cascade
      job.phase = "sculpting";
      this.broadcastQueueTick();

      const sculpted = await sculptWithArgon(
        {
          prompt: job.prompt,
          imageBase64: job.imageBase64 ?? undefined,
          imageMimeType: job.imageMime ?? undefined,
          onPhase: (phase, r1Ms) => {
            job.phase = phase;
            job.round1Ms = Math.round(r1Ms);
            this.broadcastQueueTick();
          },
        },
        apiKey,
        this.env.ARGON_MODEL,
        this.env.FALLBACK_MODEL,
        this.env.HYDROGEN_MODEL,
        this.env.HYDROGEN_MODELS,
      );

      if (!sculpted.ok) {
        if (sculpted.unsafe || sculpted.retryable === false || job.retryCount >= 3) {
          job.status = "failed";
          job.finishedAt = Date.now();
          job.errorMsg =
            sculpted.error ||
            "Could not sculpt that creation right now — please try again.";
          job.errorDetail = sculpted.errorDetail
            ? redactSecrets(sculpted.errorDetail, [apiKey, this.env.CREATOR_HMAC_SECRET])
            : null;
          job.imageBase64 = null;
          this.broadcastQueueTick();
          return;
        }

        const nextRetries = job.retryCount + 1;
        const retryDelayMs = Math.min(8_000, 1_500 * nextRetries);
        job.status = "queued";
        job.phase = "sculpting";
        job.retryCount = nextRetries;
        job.nextRetryAt = Date.now() + retryDelayMs;
        job.startedAt = job.startedAt ?? t0;
        job.errorDetail = sculpted.errorDetail
          ? redactSecrets(sculpted.errorDetail, [apiKey, this.env.CREATOR_HMAC_SECRET])
          : null;
        this.broadcastQueueTick();
        setTimeout(() => {
          void this.pumpBuildQueue();
        }, retryDelayMs).unref?.();
        return;
      }

      // Step 3: Orchestration Agent post-sculpt double-check before placing on the island
      job.phase = "placing";
      this.broadcastQueueTick();

      const postApproval = await approveSculptedCreationWithOrchestrator({
        prompt: job.prompt,
        blueprintName: sculpted.blueprint.name,
        blueprintDescription: sculpted.blueprint.description,
        extractedSubject: sculpted.extractedSubject,
        apiKey,
        hydrogenModel: this.env.HYDROGEN_MODEL,
        hydrogenModels: this.env.HYDROGEN_MODELS,
        primaryModel: this.env.ARGON_MODEL,
        fallbackModel: this.env.FALLBACK_MODEL,
      });

      if (!postApproval.approved) {
        job.status = "failed";
        job.finishedAt = Date.now();
        job.modelUsed = postApproval.modelUsed;
        job.errorMsg = postApproval.reason;
        job.imageBase64 = null;
        this.broadcastQueueTick();
        return;
      }

      const placed = await this.placeCreation({
        ipHash: job.ipHash,
        cookieId: job.cookieId,
        dayKey: job.dayKey,
        creatorPrompt: job.prompt,
        blueprintRaw: sculpted.blueprint as unknown as Record<string, unknown>,
        x: job.reqX,
        z: job.reqZ,
        yaw: job.reqYaw,
      });

      const finishedAt = Date.now();
      this.recordBuildTelemetry({
        durationMs: finishedAt - t0,
        round1Ms: sculpted.telemetry.round1Ms,
        hadRefinementPass: sculpted.telemetry.hadRefinementPass,
        usedFallback: sculpted.telemetry.usedFallback,
        hasImage: hasImg,
        complexity: features.complexity,
        scaleClass: placed.ok ? placed.creation.scaleClass : sculpted.blueprint.scaleClass,
      });

      if (!placed.ok) {
        job.status = "failed";
        job.finishedAt = finishedAt;
        job.modelUsed = sculpted.modelUsed;
        job.errorMsg = placed.error;
        job.creationId = placed.myCreationId ?? null;
        job.imageBase64 = null;
        this.broadcastQueueTick();
        return;
      }

      job.status = "done";
      job.finishedAt = finishedAt;
      job.creationId = placed.creation.id;
      job.modelUsed = sculpted.modelUsed;
      job.imageBase64 = null;
      this.broadcastQueueTick();
    } catch (err) {
      const apiKey = this.env.GEMINI_API_KEY;
      safeLogError("build_queue_worker_retrying", err, [
        apiKey,
        this.env.GEMINI_API_KEY,
        this.env.CREATOR_HMAC_SECRET,
      ]);
      if (job.retryCount >= 3) {
        job.status = "failed";
        job.finishedAt = Date.now();
        job.errorMsg = "Could not complete build right now — please try again.";
        job.imageBase64 = null;
        this.broadcastQueueTick();
        return;
      }
      const nextRetries = job.retryCount + 1;
      const retryDelayMs = Math.min(8_000, 1_500 * nextRetries);
      job.status = "queued";
      job.phase = "sculpting";
      job.retryCount = nextRetries;
      job.nextRetryAt = Date.now() + retryDelayMs;
      job.errorDetail = redactSecrets(err, [
        apiKey,
        this.env.GEMINI_API_KEY,
        this.env.CREATOR_HMAC_SECRET,
      ]);
      this.broadcastQueueTick();
      setTimeout(() => {
        void this.pumpBuildQueue();
      }, retryDelayMs).unref?.();
    }
  }

  private isSpotClear(
    x: number,
    z: number,
    category: WorldCreation["category"],
    newRadius: number,
    world: Omit<WorldStateSnapshot, "myCreationId">,
    ignoreId?: string,
    tightInfill = false,
  ): boolean {
    const coastalPad = tightInfill ? 1.8 : 2.6;
    if (getIslandInlandMargin(x, z) < newRadius + coastalPad) return false;
    const signPad = tightInfill ? 2.15 : 2.8;
    if (Math.hypot(x - CITY_SIGN_POS[0], z - CITY_SIGN_POS[1]) < newRadius + signPad) return false;

    const neighborPad = tightInfill ? 0.72 : 1.8;
    for (const c of world.creations) {
      if (c.id === ignoreId) continue;
      if (c.category === "aircraft" || c.behavior.type === "fly_circle") continue;
      if (c.category === "watercraft" || c.behavior.type === "water_float") continue;
      const otherR = getCreationFootprintRadius(
        c.scaleClass,
        c.blueprint?.stats?.footprintX ?? 14,
        c.blueprint?.stats?.footprintZ ?? 14,
      );
      if (Math.hypot(x - c.x, z - c.z) < newRadius + otherR + neighborPad) return false;
    }

    if (category !== "watercraft") {
      const pondPad = tightInfill ? 0.85 : 1.4;
      for (const pr of world.props) {
        if (
          pr.kind === "pond" &&
          Math.hypot(x - pr.x, z - pr.z) < (pr.radius ?? 6.5) + newRadius + pondPad
        ) {
          return false;
        }
      }
    }

    if (category === "building" || category === "prop") {
      const roadClear = newRadius + (tightInfill ? 2.12 : 2.6);
      for (const p of world.paths) {
        if (p.kind !== "road") continue;
        for (let i = 0; i < p.points.length; i++) {
          const a = p.points[i];
          const b = p.points[(i + 1) % p.points.length];
          if (!p.closed && i === p.points.length - 1) break;
          if (distToSegment(x, z, a[0], a[1], b[0], b[1]) < roadClear) return false;
        }
      }
    }
    return true;
  }

  private chooseMeadowSpot(
    reqX: number | null | undefined,
    reqZ: number | null | undefined,
    category: WorldCreation["category"],
    newRadius: number,
    world: Omit<WorldStateSnapshot, "myCreationId">,
    ignoreId?: string,
    scaleClass: WorldCreation["scaleClass"] = "medium",
    contextText = "",
  ): [number, number] {
    const hasExplicitReq =
      typeof reqX === "number" &&
      Number.isFinite(reqX) &&
      typeof reqZ === "number" &&
      Number.isFinite(reqZ);
    return chooseSimCityPlot({
      reqX,
      reqZ,
      category,
      scaleClass,
      newRadius,
      contextText,
      world,
      isSpotClear: (tx, tz) =>
        this.isSpotClear(tx, tz, category, newRadius, world, ignoreId, hasExplicitReq),
    });
  }

  private applyWorldPatch(patch: WorldPatch): void {
    const hasCustomRoad = patch.newPaths.some((p) => p.kind === "road");
    const nonRoadTrailKinds = new Set([
      "footpath",
      "cottage_road",
      "dirt_trail",
      "cobblestone",
      "boardwalk",
      "volcanic_trail",
    ]);

    for (const upd of patch.updatedBehaviors) {
      const existing = this.creations.find((c) => c.id === upd.creationId);
      if (!existing) continue;
      const wasLandmark = existing.behavior?.type === "landmark";
      const prevScale = existing.scaleClass;

      if (upd.blueprintAmendment) {
        existing.blueprint = applyBlueprintAmendment(existing.blueprint, upd.blueprintAmendment);
        existing.category = existing.blueprint.category;
        existing.scaleClass = existing.blueprint.scaleClass;
      }
      if (upd.category) {
        existing.category = upd.category;
        existing.blueprint.category = upd.category;
      }
      if (typeof upd.description === "string" && upd.description.trim().length > 0) {
        existing.description = upd.description.trim();
        existing.blueprint.description = upd.description.trim();
      }

      existing.behavior = upd.behavior;
      if (typeof upd.yaw === "number" && Number.isFinite(upd.yaw)) {
        existing.yaw = upd.yaw;
      }
      if (typeof upd.integratedLevel === "number") {
        existing.integratedLevel = Math.max(existing.integratedLevel, upd.integratedLevel);
      }
      if (upd.liveFeed && !existing.liveFeed) {
        existing.liveFeed = upd.liveFeed;
      }

      if (existing.scaleClass !== prevScale && upd.behavior.type === "landmark") {
        const updatedR = getCreationFootprintRadius(
          existing.scaleClass,
          existing.blueprint.stats.footprintX,
          existing.blueprint.stats.footprintZ,
        );
        const worldSnap = this.readBaseWorld();
        if (!this.isSpotClear(existing.x, existing.z, existing.category, updatedR, worldSnap, existing.id)) {
          const [nx, nz] = this.chooseMeadowSpot(
            existing.x,
            existing.z,
            existing.category,
            updatedR,
            worldSnap,
            existing.id,
          );
          existing.x = nx;
          existing.z = nz;
        }
      }

      if (upd.removeStationaryFootpath || upd.behavior.type !== "landmark") {
        this.paths = this.paths.filter((p) => p.id !== `initpath-${upd.creationId}`);
        this.terrainZones = this.terrainZones.filter((z) => z.id !== `initzone-${upd.creationId}`);
        if (wasLandmark && upd.behavior.type !== "landmark") {
          this.paths = this.paths.filter((p) => {
            if (p.id.startsWith("path-") || !nonRoadTrailKinds.has(p.kind) || p.points.length === 0) {
              return true;
            }
            const firstPt = p.points[0];
            const lastPt = p.points[p.points.length - 1];
            return !(
              Math.hypot(firstPt[0] - existing.x, firstPt[1] - existing.z) < 6.8 ||
              Math.hypot(lastPt[0] - existing.x, lastPt[1] - existing.z) < 6.8
            );
          });
        }
      }
      if ((upd.integratedLevel ?? 0) >= 2 && upd.behavior.type === "landmark" && patch.newPaths.length > 0) {
        this.paths = this.paths.filter((p) => p.id !== `initpath-${upd.creationId}`);
      }
      if ((upd.integratedLevel ?? 0) >= 2 && (hasCustomRoad || upd.behavior.type === "vehicle_route")) {
        this.paths = this.paths.filter((p) => p.id !== `initroad-${upd.creationId}`);
        if (patch.newProps.some((pr) => pr.kind === "bus_stop")) {
          this.props = this.props.filter((pr) => pr.id !== `initstop-${upd.creationId}`);
        }
      }
    }

    if (patch.removePathIds && patch.removePathIds.length > 0) {
      const protectedSeed = new Set([
        "path-main-loop",
        "path-clocktower-spur",
        "path-bakery-spur",
        "path-bookshop-spur",
        "path-green-walk",
      ]);
      const delSet = new Set(patch.removePathIds.filter((id) => !protectedSeed.has(id)));
      this.paths = this.paths.filter((p) => !delSet.has(p.id));
    }

    if (this.paths.length < 220) {
      const byId = new Map(this.paths.map((p) => [p.id, p]));
      for (const p of patch.newPaths) {
        byId.set(p.id, p);
      }
      this.paths = [...byId.values()];
    }

    if (patch.newTerrainZones && patch.newTerrainZones.length > 0) {
      const byId = new Map(this.terrainZones.map((z) => [z.id, z]));
      for (const tz of patch.newTerrainZones) {
        byId.set(tz.id, tz);
      }
      const merged = [...byId.values()];
      if (merged.length > 28) {
        const seeds = merged.filter((z) => z.id.startsWith("zone-seed-"));
        const nonSeeds = merged.filter((z) => !z.id.startsWith("zone-seed-"));
        this.terrainZones = [...seeds, ...nonSeeds.slice(-(28 - seeds.length))].slice(0, 28);
      } else {
        this.terrainZones = merged;
      }
    }

    if (this.props.length < 96) {
      const byId = new Map(this.props.map((pr) => [pr.id, pr]));
      for (const pr of patch.newProps) {
        byId.set(pr.id, pr);
      }
      this.props = [...byId.values()];
    }

    if (patch.companionCreations && patch.companionCreations.length > 0) {
      let companionCount = this.creations.filter(
        (c) => Boolean(c.isCompanion) || c.id.startsWith("comp-"),
      ).length;
      for (const spec of patch.companionCreations) {
        const existingComp = this.creations.find((c) => c.companionOfId === spec.sourceCreationId);
        if (existingComp) {
          existingComp.name = spec.name;
          existingComp.description = spec.description;
          existingComp.blueprint.name = spec.name;
          existingComp.blueprint.description = spec.description;
          existingComp.behavior = spec.behavior;
          existingComp.integratedLevel = 2;
          continue;
        }
        if (companionCount >= 8) break;
        const bp = buildCompanionVehicleBlueprint(spec.archetype, spec.name, spec.description);
        const startWp =
          spec.behavior.type === "vehicle_route" && spec.behavior.waypoints.length > 0
            ? spec.behavior.waypoints[0]
            : ([24, 0] as [number, number]);
        this.creations.push({
          id: `comp-${nodeCrypto.randomUUID().replace(/-/g, "").slice(0, 8)}`,
          name: bp.name,
          description: bp.description,
          category: "vehicle",
          scaleClass: bp.scaleClass,
          createdAt: Date.now(),
          x: startWp[0],
          z: startWp[1],
          yaw: 0,
          blueprint: bp,
          behavior: spec.behavior,
          integratedLevel: 2,
          isCompanion: true,
          companionOfId: spec.sourceCreationId,
        });
        companionCount++;
      }
    }

    const contributors = this.creations.filter((c) => !c.isSeed && !c.isCompanion).length;
    const maxVillagers = Math.min(18, 6 + contributors * 2);
    for (const v of patch.newVillagers) {
      if (this.villagers.length >= maxVillagers) break;
      const tooClose = this.villagers.some(
        (ev) => Math.hypot((ev.homeX ?? 0) - v.homeX, (ev.homeZ ?? 0) - v.homeZ) < 2.2,
      );
      if (!tooClose) {
        this.villagers.push(v);
      }
    }

    if (patch.weaveNote) {
      this.lastWeaveNote = patch.weaveNote;
    }
    this.lastWeaveAt = Date.now();
    this.version += 1;
    this.schedulePersist();
  }

  public async placeCreation(input: PlaceCreationInput): Promise<PlaceCreationResult> {
    const existingId = this.lookupTodayCreation(input.cookieId, input.dayKey);
    if (existingId) {
      return {
        ok: false,
        alreadyPlaced: true,
        myCreationId: existingId,
        error: "You've already added your creation for today — come back tomorrow to add another!",
      };
    }

    const cleanPrompt = sanitizePlainText(input.creatorPrompt, 240, true);
    const bp = normalizeAndGroundBlueprint(input.blueprintRaw, "Island Creation", {
      contextText: cleanPrompt,
    });
    if (bp.stats.voxels < 20) {
      return { ok: false, error: "Blueprint has too few voxels to place." };
    }

    const newRadius = getCreationFootprintRadius(
      bp.scaleClass,
      bp.stats.footprintX,
      bp.stats.footprintZ,
    );
    const worldBefore = this.readBaseWorld();
    const cleanDesc = normalizeFactualDescription(bp.description);
    bp.description = cleanDesc;
    const contextText = `${bp.name} ${cleanDesc} ${cleanPrompt}`;
    const placementPolicy = checkIslandContentPolicy(contextText);
    if (!placementPolicy.allowed) {
      return { ok: false, error: placementPolicy.reason };
    }
    const [x, z] = this.chooseMeadowSpot(
      input.x,
      input.z,
      bp.category,
      newRadius,
      worldBefore,
      undefined,
      bp.scaleClass,
      contextText,
    );
    const now = Date.now();
    const id = `c-${now.toString(36)}-${nodeCrypto.randomUUID().replace(/-/g, "").slice(0, 6)}`;
    const draftForYaw: WorldCreation = {
      id,
      name: bp.name,
      description: cleanDesc,
      ...(cleanPrompt ? { creatorPrompt: cleanPrompt } : {}),
      category: bp.category,
      scaleClass: bp.scaleClass,
      x,
      z,
      yaw: 0,
      blueprint: bp,
      behavior: { type: "landmark", facingYaw: 0, activity: "landmark", statusLine: cleanDesc },
      integratedLevel: 0,
      createdAt: now,
    };
    const smartInitialYaw = computeIntelligentBuildingYaw(draftForYaw, worldBefore.paths);
    const yaw =
      typeof input.yaw === "number" && Number.isFinite(input.yaw)
        ? input.yaw
        : smartInitialYaw !== null
          ? smartInitialYaw
          : 0;

    const creation: WorldCreation = {
      id,
      name: bp.name,
      description: cleanDesc,
      ...(cleanPrompt ? { creatorPrompt: cleanPrompt } : {}),
      category: bp.category,
      scaleClass: bp.scaleClass,
      x,
      z,
      yaw,
      blueprint: bp,
      ...(bp.liveFeed ? { liveFeed: bp.liveFeed } : {}),
      behavior: {
        type: "landmark",
        facingYaw: yaw,
        activity: "landmark",
        statusLine: cleanDesc || bp.name,
      },
      integratedLevel: 0,
      createdAt: now,
    };

    this.creations.push(creation);
    if (input.cookieId) {
      const dayKey = input.dayKey || formatDayKeyInTz(now, "Australia/Sydney");
      this.creatorBuilds.push({
        creationId: creation.id,
        cookieId: input.cookieId,
        dayKey,
        createdAt: now,
      });
    }

    const worldWithNew = this.readBaseWorld();
    const initialPatch = buildInitialIntegration(worldWithNew, creation);
    this.applyWorldPatch(initialPatch);
    this.auditAndRepairWorld();

    const finalBase = this.readBaseWorld();
    const updatedCreation = finalBase.creations.find((c) => c.id === creation.id) ?? creation;

    this.onBroadcast({
      type: "creation_placed",
      creation: updatedCreation,
      world: { ...finalBase, myCreationId: null },
    });

    this.integrationQueue.add(creation.id);
    setTimeout(() => {
      void this.drainIntegrationQueue();
    }, 250).unref?.();

    return {
      ok: true,
      creation: updatedCreation,
      world: {
        ...finalBase,
        myCreationId: creation.id,
      },
    };
  }

  private async drainIntegrationQueue(): Promise<void> {
    if (this.integrationRunning) return;
    const apiKey = this.env.GEMINI_API_KEY;
    if (!apiKey) {
      this.integrationQueue.clear();
      return;
    }

    this.integrationRunning = true;
    try {
      while (this.integrationQueue.size > 0) {
        const nextId = this.integrationQueue.values().next().value;
        if (!nextId) break;
        this.integrationQueue.delete(nextId);

        try {
          const patch = await integrateCreationWithArgon(
            this.readBaseWorld(),
            nextId,
            apiKey,
            this.env.ARGON_MODEL,
            this.env.FALLBACK_MODEL,
            this.env.HYDROGEN_MODEL,
            this.env.HYDROGEN_MODELS,
          );
          if (patch) {
            this.applyWorldPatch(patch);
            this.auditAndRepairWorld();
            this.onBroadcast({
              type: "world_updated",
              note: "",
              world: { ...this.readBaseWorld(), myCreationId: null },
            });
          }
        } catch (err) {
          safeLogError("background_integration", err, [
            apiKey,
            this.env.GEMINI_API_KEY,
            this.env.CREATOR_HMAC_SECRET,
          ]);
        }
      }
    } finally {
      this.integrationRunning = false;
    }
  }

  public getActiveTrafficIncidents(): TrafficIncidentRecord[] {
    const now = Date.now();
    const out: TrafficIncidentRecord[] = [];
    for (const [key, rec] of this.trafficIncidents.entries()) {
      if (now - rec.lastReportedAt > 25 * 60_000) {
        this.trafficIncidents.delete(key);
        continue;
      }
      out.push(rec);
    }
    return out;
  }

  public reportTrafficIncident(input: {
    vehicleId: string;
    peerVehicleId?: string | null;
    x: number;
    z: number;
    reason: TrafficIncidentReason;
  }): {
    ok: boolean;
    resolvedImmediately: boolean;
    scheduledObserverWeave: boolean;
    note: string;
  } {
    const veh = this.creations.find(
      (c) => c.id === input.vehicleId && c.behavior?.type === "vehicle_route",
    );
    if (!veh) {
      return {
        ok: false,
        resolvedImmediately: false,
        scheduledObserverWeave: false,
        note: "Unknown vehicle creation",
      };
    }

    const now = Date.now();
    const key = `${input.vehicleId}:${input.reason}`;
    const existing = this.trafficIncidents.get(key);
    const updated: TrafficIncidentRecord = {
      id: key,
      vehicleId: input.vehicleId,
      peerVehicleId: input.peerVehicleId || existing?.peerVehicleId || null,
      x: Number(Math.max(-180, Math.min(180, input.x || veh.x)).toFixed(1)),
      z: Number(Math.max(-180, Math.min(180, input.z || veh.z)).toFixed(1)),
      reason: input.reason,
      count: (existing?.count || 0) + 1,
      lastReportedAt: now,
    };
    this.trafficIncidents.set(key, updated);
    if (this.trafficIncidents.size > 64) {
      const oldestKey = this.trafficIncidents.keys().next().value;
      if (oldestKey) this.trafficIncidents.delete(oldestKey);
    }

    const auditRes = this.auditAndRepairWorld();
    let resolvedImmediately = false;
    let note = "Recorded vehicle telemetry for Observer Agent.";

    if (auditRes.repairedCount > 0) {
      resolvedImmediately = true;
      this.version += 1;
      note = "Updated traffic routing.";
      this.schedulePersist();
      this.onBroadcast({
        type: "world_updated",
        note: "",
        world: { ...this.readBaseWorld(), myCreationId: null },
      });
    }

    const stillActive = this.trafficIncidents.has(key);
    let scheduledObserverWeave = false;
    if (
      (stillActive || updated.count >= 2) &&
      !this.observerWeaveTimer &&
      now - this.lastObserverWeaveAt >= 40_000
    ) {
      scheduledObserverWeave = true;
      this.observerWeaveTimer = setTimeout(() => {
        this.observerWeaveTimer = null;
        this.lastObserverWeaveAt = Date.now();
        void this.runCronWeaver();
      }, 4_500);
    }

    return {
      ok: true,
      resolvedImmediately,
      scheduledObserverWeave,
      note,
    };
  }

  public async runCronWeaver(): Promise<{ ok: boolean; note: string }> {
    void this.pumpBuildQueue();
    const auditRes = this.auditAndRepairWorld();
    if (auditRes.repairedCount > 0) {
      this.version += 1;
      this.schedulePersist();
      this.onBroadcast({
        type: "world_updated",
        note: "",
        world: { ...this.readBaseWorld(), myCreationId: null },
      });
    }

    const apiKey = this.env.GEMINI_API_KEY;
    if (!apiKey) {
      return { ok: false, note: "Director unavailable" };
    }

    const world = this.readBaseWorld();
    const activeIncidents = this.getActiveTrafficIncidents();
    const hasUnintegrated = world.creations.some((c) => !c.isCompanion && c.integratedLevel < 2);
    const hasStuckMobile = world.creations.some(
      (c) => !c.isSeed && !c.isCompanion && needsMobilityAmendment(c),
    );
    const hasTrafficCongestion = analyzeWorldTrafficCongestion(
      world.creations,
      world.paths,
      activeIncidents,
    ).congested;
    const hasNewCreations = world.creations.length > this.lastWeaveCount;

    if (
      !hasUnintegrated &&
      !hasStuckMobile &&
      !hasTrafficCongestion &&
      !hasNewCreations &&
      activeIncidents.length === 0
    ) {
      return { ok: true, note: "Verified 0 voxel overlaps — no new creations since last weave" };
    }

    try {
      const patch = await weaveWorldCronWithArgon(
        world,
        apiKey,
        this.env.ARGON_MODEL,
        this.env.FALLBACK_MODEL,
        this.env.HYDROGEN_MODEL,
        this.env.HYDROGEN_MODELS,
        activeIncidents,
      );
      if (patch) {
        this.applyWorldPatch(patch);
        this.trafficIncidents.clear();
        this.auditAndRepairWorld();
        this.lastWeaveCount = this.creations.length;
        this.onBroadcast({
          type: "world_updated",
          note: "",
          world: { ...this.readBaseWorld(), myCreationId: null },
        });
        return { ok: true, note: patch.weaveNote };
      }
    } catch (err) {
      safeLogError("cron_weaver", err, [
        apiKey,
        this.env.GEMINI_API_KEY,
        this.env.CREATOR_HMAC_SECRET,
      ]);
      return { ok: false, note: "Cron weave skipped due to transient upstream error" };
    }
    return { ok: true, note: "No changes needed" };
  }

  public loadDevWorldSnapshot(snapshot: {
    creations?: WorldCreation[];
    paths?: WorldPath[];
    props?: WorldProp[];
    terrainZones?: WorldTerrainZone[];
    villagers?: WorldVillager[];
  }): {
    repairedCount: number;
    repairs: string[];
    pathsAfter: number;
    propsAfter: number;
    audit: WorldAuditSummary;
  } {
    if (Array.isArray(snapshot.creations)) this.creations = snapshot.creations;
    if (Array.isArray(snapshot.paths)) this.paths = snapshot.paths;
    if (Array.isArray(snapshot.props)) this.props = snapshot.props;
    if (Array.isArray(snapshot.terrainZones)) this.terrainZones = snapshot.terrainZones.slice(0, 28);
    if (Array.isArray(snapshot.villagers)) this.villagers = snapshot.villagers;
    const repairRes = this.auditAndRepairWorld();
    this.version += 1;
    this.schedulePersist();
    return {
      ...repairRes,
      pathsAfter: this.paths.length,
      propsAfter: this.props.length,
      audit: this.getWorldAuditReport(),
    };
  }

  public async syncFromAppsScriptIfNeeded(force = false): Promise<void> {
    const appsScriptUrl = this.env.APPS_SCRIPT_URL;

    if (this.gasSyncPromise) {
      if (!force) {
        await Promise.race([
          this.gasSyncPromise,
          new Promise<void>((resolve) => setTimeout(resolve, 6_000)),
        ]);
        return;
      }
      return this.gasSyncPromise;
    }

    const now = Date.now();
    if (!force && this.hasSyncedOnce && now - this.lastGasSyncAt < 45_000) return;

    if (!force && this.hasSyncedOnce) {
      void this.syncFromAppsScriptIfNeeded(true).catch(() => {});
      return;
    }

    this.gasSyncPromise = (async () => {
      try {
        this.lastGasSyncAt = Date.now();
        const seedAccounts = this.villagers
          .map((v) => v.smtAccount)
          .filter((a): a is SmtAccountProfile => Boolean(a));
        const remote = await fetchLiveSmtFromAppsScript(appsScriptUrl, seedAccounts);
        this.hasSyncedOnce = true;
        if (!remote) return;
        let changed = false;
        if (remote.islandName && remote.islandName !== this.islandTitle) {
          this.islandTitle = remote.islandName;
          changed = true;
        }
        if (typeof remote.furniproTarget === "number" && remote.furniproTarget > 0) {
          if (this.furniproTarget !== remote.furniproTarget) {
            this.furniproTarget = remote.furniproTarget;
            changed = true;
          }
        }
        if (typeof remote.commserTarget === "number" && remote.commserTarget > 0) {
          if (this.commserTarget !== remote.commserTarget) {
            this.commserTarget = remote.commserTarget;
            changed = true;
          }
        }
        if (typeof remote.masterPenjualanSynced === "boolean") {
          if (this.masterPenjualanSynced !== remote.masterPenjualanSynced) {
            this.masterPenjualanSynced = remote.masterPenjualanSynced;
            changed = true;
          }
        }
        if (remote.deptTargets && remote.deptTargets.length > 0) {
          if (JSON.stringify(this.smtTargets) !== JSON.stringify(remote.deptTargets)) {
            this.smtTargets = remote.deptTargets;
            changed = true;
          }
        }
        if (remote.smtMainTargets && remote.smtMainTargets.length > 0) {
          if (JSON.stringify(this.smtMainTargets) !== JSON.stringify(remote.smtMainTargets)) {
            this.smtMainTargets = remote.smtMainTargets;
            changed = true;
          }
        }
        const nextClusterTargets = extractClusterTargetsFromMainTargets(
          remote.smtMainTargets ?? this.smtMainTargets,
          remote.clusterTargets ?? this.clusterTargets,
        );
        if (Object.keys(nextClusterTargets).length > 0) {
          if (JSON.stringify(this.clusterTargets) !== JSON.stringify(nextClusterTargets)) {
            this.clusterTargets = nextClusterTargets;
            changed = true;
          }
        }
        if (typeof remote.storeTarget === "number" && remote.storeTarget > 0 && remote.storeTarget !== this.storeTarget) {
          this.storeTarget = remote.storeTarget;
          changed = true;
        }
        if (remote.weeklyTargets && remote.weeklyTargets.length > 0) {
          if (JSON.stringify(this.weeklyTargets) !== JSON.stringify(remote.weeklyTargets)) {
            this.weeklyTargets = remote.weeklyTargets;
            changed = true;
          }
        }
        if (remote.smtStatsByNik) {
          const applyRemoteStat = (acct: SmtAccountProfile) => {
            const st = remote.smtStatsByNik?.[acct.nik];
            if (!st) return false;
            const prev = JSON.stringify({
              f: acct.furnipro,
              c: acct.commser,
              fu: acct.furniture,
              ac: acct.accessoris,
              p: acct.photoUrl,
              cl: acct.cluster,
              ct: acct.clusterTarget,
              cs: acct.clusterSales,
              w: acct.weeks,
              wt: acct.weeklyTargets,
              tw: acct.totalWeeklySales,
              aw: acct.activeWeeksCount,
              bw: acct.bestWeekLabel,
              bs: acct.bestWeekSales,
              ds: acct.deptSales,
            });
            acct.furnipro = st.furnipro;
            acct.commser = st.commser;
            acct.furniture = st.furniture;
            acct.accessoris = st.accessoris;
            if (st.photoUrl) acct.photoUrl = st.photoUrl;
            const nextCluster = normalizeSmtCluster(st.cluster ?? acct.cluster);
            if (nextCluster) acct.cluster = nextCluster;
            const nextClusterTarget = resolveSmtClusterTarget(
              acct.cluster,
              st.clusterTarget ?? acct.clusterTarget,
              this.clusterTargets,
            );
            if (nextClusterTarget !== null) acct.clusterTarget = nextClusterTarget;
            if (st.clusterSales !== undefined && st.clusterSales !== null) {
              acct.clusterSales = st.clusterSales;
            }
            if (st.weeks && st.weeks.length > 0) acct.weeks = st.weeks;
            if (st.weeklyTargets && st.weeklyTargets.length > 0) acct.weeklyTargets = st.weeklyTargets;
            acct.totalWeeklySales = st.totalWeeklySales;
            acct.activeWeeksCount = st.activeWeeksCount;
            acct.bestWeekLabel = st.bestWeekLabel;
            acct.bestWeekSales = st.bestWeekSales;
            acct.deptSales = st.deptSales;
            if (st.aliases && st.aliases.length > 0) {
              const merged = new Set([...(acct.aliases ?? [acct.name]), ...st.aliases]);
              acct.aliases = Array.from(merged);
            }
            const next = JSON.stringify({
              f: acct.furnipro,
              c: acct.commser,
              fu: acct.furniture,
              ac: acct.accessoris,
              p: acct.photoUrl,
              cl: acct.cluster,
              ct: acct.clusterTarget,
              cs: acct.clusterSales,
              w: acct.weeks,
              wt: acct.weeklyTargets,
              tw: acct.totalWeeklySales,
              aw: acct.activeWeeksCount,
              bw: acct.bestWeekLabel,
              bs: acct.bestWeekSales,
              ds: acct.deptSales,
            });
            return prev !== next;
          };

          for (const v of this.villagers) {
            if (v.smtAccount && applyRemoteStat(v.smtAccount)) {
              changed = true;
            }
          }
          for (const c of this.creations) {
            if (c.smtAccount && applyRemoteStat(c.smtAccount)) {
              const totalRp = new Intl.NumberFormat("id-ID").format(c.smtAccount.totalWeeklySales);
              const clTag = c.smtAccount.cluster ? ` · ${c.smtAccount.cluster}` : "";
              const desc = `NIK ${c.smtAccount.nik}${clTag} · Furnipro ${c.smtAccount.furnipro ?? 0} · Total Week Sales Rp ${totalRp}`;
              c.description = desc;
              if (c.behavior?.type === "landmark") {
                c.behavior.statusLine = desc;
              }
              changed = true;
            }
          }
        }
        if (remote.deptSalesByNik && Object.keys(remote.deptSalesByNik).length > 0) {
          this.masterPenjualanSynced = true;
          for (const v of this.villagers) {
            const nik = v.smtAccount?.nik;
            if (!nik || !v.smtAccount) continue;
            const nextMap = remote.deptSalesByNik[nik] ?? {};
            if (JSON.stringify(v.smtAccount.deptSales ?? {}) !== JSON.stringify(nextMap)) {
              v.smtAccount.deptSales = nextMap;
              changed = true;
            }
          }
          for (const c of this.creations) {
            const nik = c.smtAccount?.nik;
            if (!nik || !c.smtAccount) continue;
            const nextMap = remote.deptSalesByNik[nik] ?? {};
            if (JSON.stringify(c.smtAccount.deptSales ?? {}) !== JSON.stringify(nextMap)) {
              c.smtAccount.deptSales = nextMap;
              changed = true;
            }
          }
        }
        if (typeof remote.managerConfigured === "boolean") {
          if (this.gasManagerConfigured !== remote.managerConfigured) {
            this.gasManagerConfigured = remote.managerConfigured;
            changed = true;
          }
        }
        if (remote.remoteAccounts && remote.remoteAccounts.length > 0) {
          for (const ra of remote.remoteAccounts) {
            const existingAuth = this.authAccountsByNik.get(ra.nik);
            if (!existingAuth) {
              this.authAccountsByNik.set(ra.nik, {
                nik: ra.nik,
                name: ra.name,
                aliases: [ra.name],
              });
              changed = true;
            } else {
              const aliases = new Set(existingAuth.aliases.map((a) => normalizeSmtUsername(a)));
              if (!aliases.has(normalizeSmtUsername(ra.name))) {
                existingAuth.aliases.push(ra.name);
                changed = true;
              }
              if (existingAuth.name !== ra.name) {
                if (!aliases.has(normalizeSmtUsername(existingAuth.name))) {
                  existingAuth.aliases.push(existingAuth.name);
                }
                existingAuth.name = ra.name;
                changed = true;
              }
            }

            const matchV = this.villagers.find((v) => v.smtAccount?.nik === ra.nik);
            if (matchV?.smtAccount) {
              const prevAliases = matchV.smtAccount.aliases ?? [matchV.smtAccount.name];
              if (!prevAliases.some((a) => normalizeSmtUsername(a) === normalizeSmtUsername(ra.name))) {
                matchV.smtAccount.aliases = [...prevAliases, ra.name];
                changed = true;
              }
              if (matchV.smtAccount.name !== ra.name) {
                if (!prevAliases.some((a) => normalizeSmtUsername(a) === normalizeSmtUsername(matchV.smtAccount!.name))) {
                  matchV.smtAccount.aliases = [...(matchV.smtAccount.aliases ?? []), matchV.smtAccount.name];
                }
                matchV.smtAccount.name = ra.name;
                matchV.smtAccount.displayName = `${ra.nik} · ${ra.name}`;
                matchV.name = ra.name;
                changed = true;
              }
            }
            const matchC = this.creations.find((c) => c.smtAccount?.nik === ra.nik);
            if (matchC?.smtAccount && matchC.smtAccount.name !== ra.name) {
              matchC.smtAccount.name = ra.name;
              matchC.smtAccount.displayName = `${ra.nik} · ${ra.name}`;
              matchC.name = matchC.smtAccount.displayName;
              changed = true;
            }
          }
        }
        if (remote.announcementProvided) {
          const prevAnn = JSON.stringify(this.announcement);
          const nextAnn = remote.announcement ?? null;
          if (JSON.stringify(nextAnn) !== prevAnn) {
            this.announcement = nextAnn;
            changed = true;
          }
        }
        if (remote.avatarOverrides) {
          for (const [nik, av] of Object.entries(remote.avatarOverrides)) {
            const prevJson = JSON.stringify(this.avatarOverrides[nik] ?? null);
            const applied = this.applyAvatarOverrideInMemory(nik, av);
            if (applied && JSON.stringify(applied) !== prevJson) {
              changed = true;
            }
          }
        }
        if (remote.topPerformers && remote.topPerformers.length > 0) {
          if (JSON.stringify(this.topPerformers) !== JSON.stringify(remote.topPerformers)) {
            this.topPerformers = remote.topPerformers;
            changed = true;
          }
        }
        const incomingDeptAch =
          (remote.deptAchievements && remote.deptAchievements.length > 0
            ? remote.deptAchievements
            : null) ??
          (remote.managerResume?.deptAchievements && remote.managerResume.deptAchievements.length > 0
            ? remote.managerResume.deptAchievements
            : null);
        if (incomingDeptAch) {
          if (JSON.stringify(this.deptAchievements) !== JSON.stringify(incomingDeptAch)) {
            this.deptAchievements = incomingDeptAch;
            changed = true;
          }
        }
        if (remote.managerResume) {
          const nextResume: ManagerResumeSummary =
            this.deptAchievements.length > 0 && !remote.managerResume.deptAchievements?.length
              ? { ...remote.managerResume, deptAchievements: this.deptAchievements }
              : remote.managerResume;
          if (JSON.stringify(this.managerResume) !== JSON.stringify(nextResume)) {
            this.managerResume = nextResume;
            changed = true;
          }
        } else if (changed || (this.deptAchievements.length > 0 && !this.managerResume.deptAchievements?.length)) {
          const allAcctProfiles = this.villagers
            .map((v) => v.smtAccount)
            .filter((a): a is SmtAccountProfile => Boolean(a));
          const recomputed = computeManagerResumeAndTop3(
            allAcctProfiles,
            this.smtMainTargets,
            this.smtTargets,
            this.weeklyTargets,
            this.clusterTargets,
            this.storeTarget,
            this.deptAchievements,
          );
          this.topPerformers = recomputed.topPerformers;
          this.managerResume = recomputed.managerResume;
          changed = true;
        }
        if (changed) {
          this.version += 1;
          this.schedulePersist();
        }
      } finally {
        this.gasSyncPromise = null;
      }
    })();

    return this.gasSyncPromise;
  }

  private findLocalSmtAuthMatch(
    usernameRaw: string,
    cleanPass: string,
  ): { nik: string; name: string; villager: WorldVillager | null } | null {
    for (const v of this.villagers) {
      const acct = v.smtAccount;
      if (!acct) continue;
      if (!safeEqualStrings(cleanPass, acct.nik)) continue;
      const authAliases = this.authAccountsByNik.get(acct.nik)?.aliases ?? [];
      const mergedAliases = [...new Set([...(acct.aliases ?? []), ...authAliases])];
      if (smtNamesMatch(usernameRaw, acct.name, mergedAliases)) {
        return { nik: acct.nik, name: acct.name, villager: v };
      }
    }

    for (const entry of this.authAccountsByNik.values()) {
      if (!safeEqualStrings(cleanPass, entry.nik)) continue;
      if (smtNamesMatch(usernameRaw, entry.name, entry.aliases)) {
        const villager = this.villagers.find((v) => v.smtAccount?.nik === entry.nik) ?? null;
        return { nik: entry.nik, name: entry.name, villager };
      }
    }

    return null;
  }

  public async authenticateSmtUser(
    usernameRaw: string,
    passwordNikRaw: string,
  ): Promise<
    | { ok: true; nik: string; name: string; villager: WorldVillager | null; avatar: SmtAvatarAppearance }
    | { ok: false; error: string }
  > {
    const cleanUser = normalizeSmtUsername(usernameRaw);
    const cleanPass = String(passwordNikRaw ?? "").replace(/[^0-9]/g, "").trim();
    if (!cleanUser || !cleanPass) {
      return { ok: false, error: "Masukkan NAMA SMT (username) dan NIK (password)." };
    }

    if (this.env.APPS_SCRIPT_URL) {
      await this.syncFromAppsScriptIfNeeded(false).catch(() => {});
    }

    const localMatch = this.findLocalSmtAuthMatch(usernameRaw, cleanPass);
    if (localMatch) {
      const baseAvatar =
        localMatch.villager?.avatar ?? this.avatarOverrides[localMatch.nik] ?? {};
      const avatar = sanitizeSmtAvatarAppearance(baseAvatar, {
        name: localMatch.name.slice(0, 16),
      });
      return {
        ok: true,
        nik: localMatch.nik,
        name: localMatch.name,
        villager: localMatch.villager,
        avatar,
      };
    }

    if (this.env.APPS_SCRIPT_URL) {
      const gasAuth = await verifySmtViaAppsScript(
        this.env.APPS_SCRIPT_URL,
        usernameRaw,
        cleanPass,
      );
      if (gasAuth?.ok) {
        const existingAuth = this.authAccountsByNik.get(gasAuth.nik);
        if (!existingAuth) {
          this.authAccountsByNik.set(gasAuth.nik, {
            nik: gasAuth.nik,
            name: gasAuth.name,
            aliases: [gasAuth.name, usernameRaw.trim()].filter(Boolean),
          });
        } else if (
          !existingAuth.aliases.some(
            (a) => normalizeSmtUsername(a) === normalizeSmtUsername(usernameRaw),
          )
        ) {
          existingAuth.aliases.push(usernameRaw.trim());
        }

        const matchedVillager =
          this.villagers.find((v) => v.smtAccount?.nik === gasAuth.nik) ?? null;
        if (gasAuth.avatar) {
          this.applyAvatarOverrideInMemory(gasAuth.nik, gasAuth.avatar);
        }
        const avatar = sanitizeSmtAvatarAppearance(
          gasAuth.avatar ?? matchedVillager?.avatar ?? this.avatarOverrides[gasAuth.nik] ?? {},
          { name: gasAuth.name.slice(0, 16) },
        );
        return {
          ok: true,
          nik: gasAuth.nik,
          name: gasAuth.name,
          villager: matchedVillager,
          avatar,
        };
      }
      if (gasAuth && !gasAuth.ok && gasAuth.error) {
        return { ok: false, error: gasAuth.error };
      }
    }

    return {
      ok: false,
      error: "Username NAMA SMT atau Password NIK tidak sesuai dengan sheet DATA AKUN.",
    };
  }

  public setupManagerPasscode(
    usernameRaw: string,
    passcodeRaw: string,
  ):
    | { ok: true; name: string; avatar: SmtAvatarAppearance }
    | { ok: false; status: number; error: string } {
    if (this.hasManagerConfigured()) {
      return {
        ok: false,
        status: 409,
        error: "Passcode Manager sudah diatur. Silakan masuk menggunakan form Login Manager.",
      };
    }
    const cleanName = sanitizePlainText(usernameRaw, 32, true) || "MANAGER J370";
    const cleanPass = typeof passcodeRaw === "string" ? passcodeRaw.trim() : "";
    if (cleanPass.length < 6 || cleanPass.length > 64) {
      return {
        ok: false,
        status: 400,
        error: "Passcode Manager harus 6 hingga 64 karakter.",
      };
    }

    this.claimedManagerHash = hashManagerPasscode(cleanPass);
    this.schedulePersist();
    return {
      ok: true,
      name: cleanName,
      avatar: sanitizeSmtAvatarAppearance(
        {
          name: cleanName.slice(0, 16),
          skin: "#eab586",
          hairStyle: "parted",
          hairColor: "#242024",
          hatStyle: "crown",
          hatColor: "#f2c14e",
          eyeStyle: "glasses",
          accessory: "cape",
          accessoryColor: "#2aa79b",
          topStyle: "suit",
          topColor: "#27446e",
          bottomStyle: "cuffed",
          bottomColor: "#1f2937",
          shoeColor: "#111827",
        },
        {},
      ),
    };
  }

  public async authenticateManager(
    usernameRaw: string,
    passcodeRaw: string,
  ): Promise<
    | { ok: true; name: string; avatar: SmtAvatarAppearance }
    | { ok: false; status: number; error: string }
  > {
    const cleanUserInput = sanitizePlainText(usernameRaw, 32, true);
    const cleanPass = typeof passcodeRaw === "string" ? passcodeRaw.trim() : "";
    if (!cleanPass) {
      return { ok: false, status: 400, error: "Masukkan passcode Manager terlebih dahulu." };
    }

    const envUser = sanitizePlainText(this.env.MANAGER_USERNAME ?? "", 32, true);
    if (envUser && cleanUserInput && normalizeSmtUsername(cleanUserInput) !== normalizeSmtUsername(envUser)) {
      return { ok: false, status: 401, error: "Username atau Passcode Manager tidak sesuai." };
    }

    const envPass = (this.env.MANAGER_PASSCODE ?? "").trim();
    let verified = false;
    let displayName = cleanUserInput || envUser || "MANAGER J370";

    if (envPass) {
      verified = safeEqualStrings(cleanPass, envPass);
    } else if (this.claimedManagerHash) {
      verified = verifyManagerPasscodeHash(cleanPass, this.claimedManagerHash);
    } else if (this.env.APPS_SCRIPT_URL) {
      const gasAuth = await verifyManagerViaAppsScript(
        this.env.APPS_SCRIPT_URL,
        displayName,
        cleanPass,
      );
      if (gasAuth?.ok) {
        verified = true;
        if (gasAuth.name) displayName = sanitizePlainText(gasAuth.name, 32, true) || displayName;
      }
    }

    if (!verified) {
      return { ok: false, status: 401, error: "Username atau Passcode Manager tidak sesuai." };
    }

    return {
      ok: true,
      name: displayName,
      avatar: sanitizeSmtAvatarAppearance(
        {
          name: displayName.slice(0, 16),
          skin: "#eab586",
          hairStyle: "parted",
          hairColor: "#242024",
          hatStyle: "crown",
          hatColor: "#f2c14e",
          eyeStyle: "glasses",
          accessory: "cape",
          accessoryColor: "#2aa79b",
          topStyle: "suit",
          topColor: "#27446e",
          bottomStyle: "cuffed",
          bottomColor: "#1f2937",
          shoeColor: "#111827",
        },
        {},
      ),
    };
  }

  public async publishAnnouncement(input: {
    title: string;
    message: string;
    gatherRequired: boolean;
    updatedBy: string;
  }): Promise<{ ok: true; announcement: ManagerAnnouncement; world: WorldStateSnapshot } | { ok: false; error: string }> {
    const title = sanitizePlainText(input.title, 80, true);
    const message = sanitizePlainText(input.message, 600, false);
    const updatedBy = sanitizePlainText(input.updatedBy, 40, true) || "MANAGER J370";
    if (!title || !message) {
      return { ok: false, error: "Judul dan isi pengumuman tidak boleh kosong." };
    }

    const nextAnnouncement: ManagerAnnouncement = {
      id: `ann-${Date.now().toString(36)}`,
      title,
      message,
      gatherRequired: Boolean(input.gatherRequired),
      updatedBy,
      updatedAt: Date.now(),
    };

    this.announcement = nextAnnouncement;
    this.version += 1;
    this.lastWeaveNote = `${ISLAND_LOGO_TITLE} · Info Manager: ${title}`;
    this.schedulePersist();

    if (this.env.APPS_SCRIPT_URL) {
      await saveAnnouncementToAppsScript(
        this.env.APPS_SCRIPT_URL,
        nextAnnouncement,
        this.env.MANAGER_PASSCODE,
      );
    }

    const snapshot: WorldStateSnapshot = { ...this.readBaseWorld(), myCreationId: null };
    this.onBroadcast({
      type: "announcement_updated",
      announcement: nextAnnouncement,
      world: snapshot,
    });
    return { ok: true, announcement: nextAnnouncement, world: snapshot };
  }

  public async clearAnnouncement(
    updatedBy: string,
  ): Promise<{ ok: true; announcement: null; world: WorldStateSnapshot }> {
    const actor = sanitizePlainText(updatedBy, 40, true) || "MANAGER J370";
    this.announcement = null;
    this.version += 1;
    this.lastWeaveNote = `${ISLAND_LOGO_TITLE} · Informasi selesai oleh ${actor}.`;
    this.schedulePersist();

    if (this.env.APPS_SCRIPT_URL) {
      await saveAnnouncementToAppsScript(
        this.env.APPS_SCRIPT_URL,
        null,
        this.env.MANAGER_PASSCODE,
      );
    }

    const snapshot: WorldStateSnapshot = { ...this.readBaseWorld(), myCreationId: null };
    this.onBroadcast({
      type: "announcement_updated",
      announcement: null,
      world: snapshot,
    });
    return { ok: true, announcement: null, world: snapshot };
  }

  public async updateSmtAvatar(
    nik: string,
    rawAppearance: unknown,
  ): Promise<
    | { ok: true; villager: WorldVillager | null; avatar: SmtAvatarAppearance; world: WorldStateSnapshot }
    | { ok: false; error: string }
  > {
    const cleanNik = String(nik || "").replace(/[^0-9]/g, "").trim();
    const villager = this.villagers.find((v) => v.smtAccount?.nik === cleanNik) ?? null;
    const authEntry = this.authAccountsByNik.get(cleanNik) ?? null;
    if (!villager?.smtAccount && !authEntry) {
      return { ok: false, error: "Akun SMT tidak ditemukan." };
    }

    const accountName = villager?.smtAccount?.name || authEntry?.name || "SMT";
    const applied = this.applyAvatarOverrideInMemory(cleanNik, rawAppearance);
    if (!applied) {
      return { ok: false, error: "Gagal memperbarui tampilan karakter." };
    }

    this.version += 1;
    this.lastWeaveNote = `${ISLAND_LOGO_TITLE} · ${accountName} memperbarui tampilan karakter.`;
    this.schedulePersist();

    if (this.env.APPS_SCRIPT_URL) {
      await saveAvatarToAppsScript(
        this.env.APPS_SCRIPT_URL,
        cleanNik,
        accountName,
        applied,
      );
    }

    const baseWorld = this.readBaseWorld();
    const snapshot: WorldStateSnapshot = { ...baseWorld, myCreationId: null };
    this.onBroadcast({
      type: "world_updated",
      note: "",
      world: snapshot,
    });

    return {
      ok: true,
      villager,
      avatar: applied,
      world: snapshot,
    };
  }

  public purchaseVenueItem(input: {
    nik: string;
    role: "smt" | "manager";
    buyerName: string;
    venueId: string;
    itemId: string;
  }):
    | {
        ok: true;
        status: 200;
        purchase: VenuePurchaseRecord;
        salesTotal: number;
        totalSpent: number;
        remainingBalance: number;
        world: WorldStateSnapshot;
      }
    | { ok: false; status: 400 | 403 | 404; error: string } {
    const vId = input.venueId as IslandVenueId;
    const catalog = ISLAND_VENUE_CATALOG[vId];
    if (!catalog) {
      return { ok: false, status: 404, error: "Wahana atau kedai tidak ditemukan." };
    }
    const item = catalog.find((it) => it.id === input.itemId);
    if (!item) {
      return { ok: false, status: 404, error: "Menu atau tiket tidak ditemukan." };
    }

    const cleanRole = input.role === "manager" ? "manager" : "smt";
    let accountKey = "MANAGER";
    let salesTotal = 0;
    let totalSpentBefore = 0;

    if (cleanRole === "smt") {
      const cleanNik = String(input.nik || "").replace(/[^0-9]/g, "").trim();
      const villager = this.villagers.find((v) => v.smtAccount?.nik === cleanNik) ?? null;
      const acct = villager?.smtAccount ?? null;
      if (!acct) {
        return { ok: false, status: 404, error: "Akun SMT tidak ditemukan pada data J370." };
      }

      const furniproCount = Number(acct.furnipro ?? 0);
      if (furniproCount < MIN_FURNIPRO_FOR_VENUES) {
        return {
          ok: false,
          status: 403,
          error: `Syarat belum terpenuhi: Furnipro Anda saat ini ${furniproCount} (minimal ${MIN_FURNIPRO_FOR_VENUES}) untuk jajan di Food Court atau naik wahana.`,
        };
      }

      salesTotal =
        acct.totalWeeklySales > 0
          ? acct.totalWeeklySales
          : Math.max(0, Number(acct.furniture || 0) + Number(acct.accessoris || 0));
      accountKey = cleanNik;
      const prevList = this.venuePurchasesByNik[accountKey] ?? [];
      totalSpentBefore = prevList.reduce((sum, r) => sum + (Number(r.price) || 0), 0);
      const remaining = Math.max(0, salesTotal - totalSpentBefore);

      if (remaining < item.price) {
        const rp = new Intl.NumberFormat("id-ID");
        return {
          ok: false,
          status: 400,
          error: `Saldo Koin Sales Anda tidak cukup (Sisa Rp ${rp.format(remaining)}, harga Rp ${rp.format(item.price)}).`,
        };
      }
    } else {
      const prevList = this.venuePurchasesByNik[accountKey] ?? [];
      totalSpentBefore = prevList.reduce((sum, r) => sum + (Number(r.price) || 0), 0);
    }

    const paidPrice = cleanRole === "manager" ? 0 : item.price;
    const record: VenuePurchaseRecord = {
      id: `vp-${Date.now().toString(36)}-${nodeCrypto.randomUUID().slice(0, 5)}`,
      venueId: vId,
      itemId: item.id,
      itemName: item.name,
      category: item.category,
      price: paidPrice,
      purchasedAt: Date.now(),
    };

    const existingList = this.venuePurchasesByNik[accountKey] ?? [];
    const nextList = [record, ...existingList].slice(0, 50);
    this.venuePurchasesByNik[accountKey] = nextList;

    const totalSpent = totalSpentBefore + paidPrice;
    const remainingBalance = cleanRole === "manager" ? 0 : Math.max(0, salesTotal - totalSpent);

    this.version += 1;
    const actor = sanitizePlainText(input.buyerName, 32, true) || accountKey;
    this.lastWeaveNote = `${ISLAND_LOGO_TITLE} · ${actor} mencoba ${item.name}!`;
    this.schedulePersist();

    const snapshot: WorldStateSnapshot = { ...this.readBaseWorld(), myCreationId: null };
    this.onBroadcast({
      type: "world_updated",
      note: this.lastWeaveNote,
      world: snapshot,
    });

    return {
      ok: true,
      status: 200,
      purchase: record,
      salesTotal,
      totalSpent,
      remainingBalance,
      world: snapshot,
    };
  }
}
