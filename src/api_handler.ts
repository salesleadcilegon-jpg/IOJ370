import { checkIslandContentPolicy } from "./content_policy.js";
import type { AppEnv } from "./env_types.js";
import { resolveWorldLiveFeeds } from "./live_feeds.js";
import { chooseMoveWithGeminiFlashLite, validateMinigameRequest } from "./minigame_ai.js";
import type { MultiplayerHub } from "./multiplayer_hub.js";
import {
  buildSecurityHeaders,
  readBoundedJsonBody,
  resolveVisitorIdentity,
  safeLogError,
  sanitizePlainText,
  signSmtAuthToken,
  validateImageDataUrl,
  verifyMutationSecurity,
  verifySmtAuthToken,
} from "./security.js";
import { buildProjectDeployZip } from "./project_bundle.js";
import { loadSmtDashboardData } from "./smt_data.js";
import type { TrafficIncidentReason } from "./types.js";
import type { WorldStore } from "./world_store.js";

const minigameBuckets = new Map<string, { windowStart: number; count: number }>();
function allowMinigameMove(ipHash: string): boolean {
  const now = Date.now();
  if (minigameBuckets.size > 1024) {
    for (const [k, b] of minigameBuckets.entries()) {
      if (now - b.windowStart > 60_000) minigameBuckets.delete(k);
    }
  }
  const cur = minigameBuckets.get(ipHash);
  if (!cur || now - cur.windowStart > 60_000) {
    minigameBuckets.set(ipHash, { windowStart: now, count: 1 });
    return true;
  }
  if (cur.count >= 90) return false;
  cur.count++;
  return true;
}

const incidentBuckets = new Map<string, { windowStart: number; count: number }>();
function allowTrafficIncidentReport(ipHash: string): boolean {
  const now = Date.now();
  if (incidentBuckets.size > 1024) {
    for (const [k, b] of incidentBuckets.entries()) {
      if (now - b.windowStart > 60_000) incidentBuckets.delete(k);
    }
  }
  const cur = incidentBuckets.get(ipHash);
  if (!cur || now - cur.windowStart > 60_000) {
    incidentBuckets.set(ipHash, { windowStart: now, count: 1 });
    return true;
  }
  if (cur.count >= 24) return false;
  cur.count++;
  return true;
}

const loginBuckets = new Map<string, { windowStart: number; count: number }>();
function allowSmtLoginAttempt(ipHash: string): boolean {
  const now = Date.now();
  if (loginBuckets.size > 1024) {
    for (const [k, b] of loginBuckets.entries()) {
      if (now - b.windowStart > 300_000) loginBuckets.delete(k);
    }
  }
  const cur = loginBuckets.get(ipHash);
  if (!cur || now - cur.windowStart > 300_000) {
    loginBuckets.set(ipHash, { windowStart: now, count: 1 });
    return true;
  }
  if (cur.count >= 25) return false;
  cur.count++;
  return true;
}

export function jsonResponse(
  request: Request,
  body: unknown,
  status = 200,
  extraHeaders?: Record<string, string>,
): Response {
  const isHttps =
    new URL(request.url).protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https";
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...buildSecurityHeaders(isHttps),
      ...(extraHeaders ?? {}),
    },
  });
}

function extractBearerToken(request: Request): string | null {
  const auth = request.headers.get("authorization") || "";
  if (!auth.toLowerCase().startsWith("bearer ")) return null;
  const tok = auth.slice(7).trim();
  return tok || null;
}

export async function handleApiRequest(
  request: Request,
  env: AppEnv,
  worldStore: WorldStore,
  mpHub: MultiplayerHub,
): Promise<Response> {
  const url = new URL(request.url);

  try {
    if (url.pathname === "/api/mp") {
      if (request.method !== "POST") {
        return jsonResponse(request, { ok: false, error: "Method not allowed." }, 405);
      }
      const csrfErr = verifyMutationSecurity(request);
      if (csrfErr) {
        return jsonResponse(request, { ok: false, error: csrfErr }, 403);
      }
      const parsed = await readBoundedJsonBody(request, 32_768);
      if (!parsed.ok) {
        return jsonResponse(request, { ok: false, error: parsed.error }, parsed.status);
      }
      const syncRes = mpHub.handleHttpSync(parsed.data);
      return jsonResponse(request, syncRes, 200);
    }

    if (url.pathname === "/api/world") {
      if (request.method !== "GET") {
        return jsonResponse(request, { ok: false, error: "Method not allowed." }, 405);
      }
      await worldStore.syncFromAppsScriptIfNeeded(false);
      const id = await resolveVisitorIdentity(request, env);
      const snapshot = worldStore.getWorldSnapshot(id.cookieId, id.dayKey);
      return jsonResponse(
        request,
        {
          ...snapshot,
          visitorToken: id.visitorToken,
        },
        200,
        id.setCookieHeader ? { "Set-Cookie": id.setCookieHeader } : undefined,
      );
    }

    if (url.pathname === "/api/smt") {
      if (request.method !== "GET") {
        return jsonResponse(request, { ok: false, error: "Method not allowed." }, 405);
      }
      await worldStore.syncFromAppsScriptIfNeeded(false);
      const smt = loadSmtDashboardData();
      const snap = worldStore.getWorldSnapshot("", "");
      return jsonResponse(
        request,
        {
          ok: true,
          islandName: snap.islandTitle ?? smt.islandName,
          accounts: snap.villagers.map((v) => ({
            ...v.smtAccount,
            avatar: v.avatar,
          })),
          deptTargets: snap.smtTargets ?? smt.deptTargets,
          smtMainTargets: snap.smtMainTargets ?? smt.smtMainTargets,
          clusterTargets: snap.clusterTargets ?? smt.clusterTargets,
          weeklyTargets: snap.weeklyTargets ?? smt.weeklyTargets,
          topPerformers: snap.topPerformers ?? smt.topPerformers,
          managerResume: snap.managerResume ?? smt.managerResume,
          furniproTarget: snap.furniproTarget ?? smt.furniproTarget,
          commserTarget: snap.commserTarget ?? smt.commserTarget,
        },
        200,
        { "cache-control": "no-store" },
      );
    }

    if (url.pathname === "/api/download-bundle") {
      if (request.method !== "GET") {
        return jsonResponse(request, { ok: false, error: "Method not allowed." }, 405);
      }
      const zipBuffer = buildProjectDeployZip();
      const isHttps =
        new URL(request.url).protocol === "https:" ||
        request.headers.get("x-forwarded-proto") === "https";
      return new Response(new Uint8Array(zipBuffer), {
        status: 200,
        headers: {
          "content-type": "application/zip",
          "content-disposition": 'attachment; filename="island-j370-gas-github-vercel.zip"',
          "content-length": String(zipBuffer.byteLength),
          "cache-control": "no-store",
          ...buildSecurityHeaders(isHttps),
        },
      });
    }

    if (url.pathname === "/api/smt/login") {
      if (request.method !== "POST") {
        return jsonResponse(request, { ok: false, error: "Method not allowed." }, 405);
      }
      const csrfErr = verifyMutationSecurity(request);
      if (csrfErr) {
        return jsonResponse(request, { ok: false, error: csrfErr }, 403);
      }
      const id = await resolveVisitorIdentity(request, env);
      if (!allowSmtLoginAttempt(id.ipHash)) {
        return jsonResponse(
          request,
          { ok: false, error: "Terlalu banyak percobaan login. Coba lagi sebentar." },
          429,
        );
      }
      const parsedBody = await readBoundedJsonBody(request, 4_096);
      if (!parsedBody.ok) {
        return jsonResponse(request, { ok: false, error: parsedBody.error }, parsedBody.status);
      }
      const username = typeof parsedBody.data.username === "string" ? parsedBody.data.username : "";
      const password = typeof parsedBody.data.password === "string" ? parsedBody.data.password : "";

      const authRes = await worldStore.authenticateSmtUser(username, password);
      if (!authRes.ok) {
        return jsonResponse(request, { ok: false, error: authRes.error }, 401);
      }

      return jsonResponse(request, {
        ok: true,
        role: "smt",
        token: signSmtAuthToken(authRes.nik, authRes.name, env, "smt"),
        nik: authRes.nik,
        name: authRes.name,
        villagerId: authRes.villager?.id ?? null,
        avatar: authRes.avatar,
      });
    }

    if (url.pathname === "/api/manager/setup") {
      if (request.method !== "POST") {
        return jsonResponse(request, { ok: false, error: "Method not allowed." }, 405);
      }
      const csrfErr = verifyMutationSecurity(request);
      if (csrfErr) {
        return jsonResponse(request, { ok: false, error: csrfErr }, 403);
      }
      const id = await resolveVisitorIdentity(request, env);
      if (!allowSmtLoginAttempt(id.ipHash)) {
        return jsonResponse(
          request,
          { ok: false, error: "Terlalu banyak percobaan. Coba lagi sebentar." },
          429,
        );
      }
      const parsedBody = await readBoundedJsonBody(request, 4_096);
      if (!parsedBody.ok) {
        return jsonResponse(request, { ok: false, error: parsedBody.error }, parsedBody.status);
      }
      const username = typeof parsedBody.data.username === "string" ? parsedBody.data.username : "MANAGER J370";
      const passcode = typeof parsedBody.data.passcode === "string" ? parsedBody.data.passcode : "";
      const setupRes = worldStore.setupManagerPasscode(username, passcode);
      if (!setupRes.ok) {
        return jsonResponse(request, { ok: false, error: setupRes.error }, setupRes.status);
      }
      const token = signSmtAuthToken("MANAGER", setupRes.name, env, "manager");
      return jsonResponse(request, {
        ok: true,
        role: "manager",
        token,
        nik: "MANAGER",
        name: setupRes.name,
        villagerId: null,
        avatar: setupRes.avatar,
      });
    }

    if (url.pathname === "/api/manager/login") {
      if (request.method !== "POST") {
        return jsonResponse(request, { ok: false, error: "Method not allowed." }, 405);
      }
      const csrfErr = verifyMutationSecurity(request);
      if (csrfErr) {
        return jsonResponse(request, { ok: false, error: csrfErr }, 403);
      }
      const id = await resolveVisitorIdentity(request, env);
      if (!allowSmtLoginAttempt(id.ipHash)) {
        return jsonResponse(
          request,
          { ok: false, error: "Terlalu banyak percobaan login. Coba lagi sebentar." },
          429,
        );
      }
      const parsedBody = await readBoundedJsonBody(request, 4_096);
      if (!parsedBody.ok) {
        return jsonResponse(request, { ok: false, error: parsedBody.error }, parsedBody.status);
      }
      const username = typeof parsedBody.data.username === "string" ? parsedBody.data.username : "";
      const passcode = typeof parsedBody.data.passcode === "string" ? parsedBody.data.passcode : "";
      const authRes = await worldStore.authenticateManager(username, passcode);
      if (!authRes.ok) {
        return jsonResponse(request, { ok: false, error: authRes.error }, authRes.status);
      }
      const token = signSmtAuthToken("MANAGER", authRes.name, env, "manager");
      return jsonResponse(request, {
        ok: true,
        role: "manager",
        token,
        nik: "MANAGER",
        name: authRes.name,
        villagerId: null,
        avatar: authRes.avatar,
      });
    }

    if (url.pathname === "/api/announcement") {
      if (request.method !== "POST") {
        return jsonResponse(request, { ok: false, error: "Method not allowed." }, 405);
      }
      const csrfErr = verifyMutationSecurity(request);
      if (csrfErr) {
        return jsonResponse(request, { ok: false, error: csrfErr }, 403);
      }
      const bearer = extractBearerToken(request);
      const session = verifySmtAuthToken(bearer, env);
      if (!session) {
        return jsonResponse(
          request,
          { ok: false, error: "Sesi login tidak valid atau telah berakhir. Silakan masuk ulang." },
          401,
        );
      }
      if (session.role !== "manager") {
        return jsonResponse(
          request,
          { ok: false, error: "Hanya akun Manager yang dapat memperbarui informasi J370." },
          403,
        );
      }
      const parsedBody = await readBoundedJsonBody(request, 8_192);
      if (!parsedBody.ok) {
        return jsonResponse(request, { ok: false, error: parsedBody.error }, parsedBody.status);
      }
      const action = typeof parsedBody.data.action === "string" ? parsedBody.data.action : "publish";
      if (action === "clear") {
        const cleared = await worldStore.clearAnnouncement(session.name);
        return jsonResponse(request, {
          ok: true,
          announcement: cleared.announcement,
          world: cleared.world,
        });
      }
      const title = typeof parsedBody.data.title === "string" ? parsedBody.data.title : "";
      const message = typeof parsedBody.data.message === "string" ? parsedBody.data.message : "";
      const gatherRequired = parsedBody.data.gatherRequired !== false;
      const published = await worldStore.publishAnnouncement({
        title,
        message,
        gatherRequired,
        updatedBy: session.name,
      });
      if (!published.ok) {
        return jsonResponse(request, { ok: false, error: published.error }, 400);
      }
      return jsonResponse(request, {
        ok: true,
        announcement: published.announcement,
        world: published.world,
      });
    }

    if (url.pathname === "/api/smt/avatar") {
      if (request.method !== "POST") {
        return jsonResponse(request, { ok: false, error: "Method not allowed." }, 405);
      }
      const csrfErr = verifyMutationSecurity(request);
      if (csrfErr) {
        return jsonResponse(request, { ok: false, error: csrfErr }, 403);
      }
      const bearer = extractBearerToken(request);
      const session = verifySmtAuthToken(bearer, env);
      if (!session) {
        return jsonResponse(
          request,
          { ok: false, error: "Sesi login SMT tidak valid atau telah berakhir. Silakan masuk ulang." },
          401,
        );
      }
      const parsedBody = await readBoundedJsonBody(request, 8_192);
      if (!parsedBody.ok) {
        return jsonResponse(request, { ok: false, error: parsedBody.error }, parsedBody.status);
      }
      const rawAvatar =
        parsedBody.data.avatar && typeof parsedBody.data.avatar === "object"
          ? parsedBody.data.avatar
          : parsedBody.data;
      const updated = await worldStore.updateSmtAvatar(session.nik, rawAvatar);
      if (!updated.ok) {
        return jsonResponse(request, { ok: false, error: updated.error }, 404);
      }
      return jsonResponse(request, {
        ok: true,
        nik: session.nik,
        villagerId: updated.villager?.id ?? null,
        avatar: updated.avatar,
        world: updated.world,
      });
    }

    if (url.pathname === "/api/venue/purchase") {
      if (request.method !== "POST") {
        return jsonResponse(request, { ok: false, error: "Method not allowed." }, 405);
      }
      const csrfErr = verifyMutationSecurity(request);
      if (csrfErr) {
        return jsonResponse(request, { ok: false, error: csrfErr }, 403);
      }
      const bearer = extractBearerToken(request);
      const session = verifySmtAuthToken(bearer, env);
      if (!session) {
        return jsonResponse(
          request,
          { ok: false, error: "Sesi login tidak valid atau telah berakhir. Silakan masuk ulang." },
          401,
        );
      }
      const parsedBody = await readBoundedJsonBody(request, 2_048);
      if (!parsedBody.ok) {
        return jsonResponse(request, { ok: false, error: parsedBody.error }, parsedBody.status);
      }
      const venueId = sanitizePlainText(parsedBody.data.venueId, 48, true);
      const itemId = sanitizePlainText(parsedBody.data.itemId, 48, true);
      if (!venueId || !itemId) {
        return jsonResponse(request, { ok: false, error: "Pilih kedai/wahana dan item terlebih dahulu." }, 400);
      }

      await worldStore.syncFromAppsScriptIfNeeded(false);
      const purchaseRes = worldStore.purchaseVenueItem({
        nik: session.nik,
        role: session.role,
        buyerName: session.name,
        venueId,
        itemId,
      });
      if (!purchaseRes.ok) {
        return jsonResponse(request, { ok: false, error: purchaseRes.error }, purchaseRes.status);
      }
      return jsonResponse(request, {
        ok: true,
        purchase: purchaseRes.purchase,
        salesTotal: purchaseRes.salesTotal,
        totalSpent: purchaseRes.totalSpent,
        remainingBalance: purchaseRes.remainingBalance,
        world: purchaseRes.world,
      });
    }

    if (url.pathname === "/api/job") {
      if (request.method !== "GET") {
        return jsonResponse(request, { ok: false, error: "Method not allowed." }, 405);
      }
      const id = await resolveVisitorIdentity(request, env);
      const jobId = sanitizePlainText(url.searchParams.get("id") ?? "", 64, true);
      const statusRes = worldStore.getBuildJobStatus(jobId || null, id.cookieId, id.dayKey);
      const feeds = statusRes.world
        ? await resolveWorldLiveFeeds(statusRes.world.creations)
        : undefined;
      return jsonResponse(
        request,
        {
          ok: true,
          job: statusRes.job,
          visitorToken: id.visitorToken,
          ...(statusRes.world ? { world: statusRes.world } : {}),
          ...(feeds ? { feeds } : {}),
        },
        200,
        id.setCookieHeader ? { "Set-Cookie": id.setCookieHeader } : undefined,
      );
    }

    if (url.pathname === "/api/feeds") {
      if (request.method !== "GET") {
        return jsonResponse(request, { ok: false, error: "Method not allowed." }, 405);
      }
      const snapshot = worldStore.getWorldSnapshot("", "");
      const feeds = await resolveWorldLiveFeeds(snapshot.creations);
      return jsonResponse(request, { ok: true, feeds }, 200, {
        "cache-control": "public, max-age=20",
      });
    }

    if (url.pathname === "/api/audit") {
      if (request.method !== "GET") {
        return jsonResponse(request, { ok: false, error: "Method not allowed." }, 405);
      }
      const report = worldStore.getWorldAuditReport();
      return jsonResponse(request, report, 200, {
        "cache-control": "public, max-age=10",
      });
    }

    if (url.pathname === "/api/eta") {
      if (request.method !== "GET") {
        return jsonResponse(request, { ok: false, error: "Method not allowed." }, 405);
      }
      const telemetry = worldStore.getBuildEtaTelemetry();
      const diagnostics = worldStore.getBuildDiagnostics();
      return jsonResponse(
        request,
        { ok: true, telemetry, diagnostics },
        200,
        { "cache-control": "public, max-age=5" },
      );
    }

    if (url.pathname === "/api/traffic-incident") {
      if (request.method !== "POST") {
        return jsonResponse(request, { ok: false, error: "Method not allowed." }, 405);
      }
      const csrfErr = verifyMutationSecurity(request);
      if (csrfErr) {
        return jsonResponse(request, { ok: false, error: csrfErr }, 403);
      }
      const id = await resolveVisitorIdentity(request, env);
      if (!allowTrafficIncidentReport(id.ipHash)) {
        return jsonResponse(request, { ok: false, error: "Rate limited." }, 429);
      }
      const parsedBody = await readBoundedJsonBody(request, 4_096);
      if (!parsedBody.ok) {
        return jsonResponse(request, { ok: false, error: parsedBody.error }, parsedBody.status);
      }
      const raw = parsedBody.data;
      const vehicleId = sanitizePlainText(raw.vehicleId, 64, true);
      const peerVehicleId = raw.peerVehicleId
        ? sanitizePlainText(raw.peerVehicleId, 64, true)
        : null;
      const allowedReasons = new Set<TrafficIncidentReason>([
        "clash_gridlock",
        "turnaround_blocked",
        "building_obstruction",
        "self_restored",
      ]);
      const rawReason = sanitizePlainText(raw.reason, 32, true) as TrafficIncidentReason;
      const reason: TrafficIncidentReason = allowedReasons.has(rawReason)
        ? rawReason
        : "self_restored";
      const x = typeof raw.x === "number" && Number.isFinite(raw.x) ? raw.x : 0;
      const z = typeof raw.z === "number" && Number.isFinite(raw.z) ? raw.z : 0;
      if (!vehicleId) {
        return jsonResponse(request, { ok: false, error: "vehicleId required." }, 400);
      }
      const result = worldStore.reportTrafficIncident({
        vehicleId,
        peerVehicleId,
        x,
        z,
        reason,
      });
      return jsonResponse(request, result, result.ok ? 200 : 404);
    }

    if (url.pathname === "/api/minigame-move") {
      if (request.method !== "POST") {
        return jsonResponse(request, { ok: false, error: "Method not allowed." }, 405);
      }
      const csrfErr = verifyMutationSecurity(request);
      if (csrfErr) {
        return jsonResponse(request, { ok: false, error: csrfErr }, 403);
      }
      const apiKey = env.GEMINI_API_KEY;
      if (!apiKey) {
        return jsonResponse(
          request,
          { ok: false, error: "Gemini opponent is temporarily unavailable." },
          503,
        );
      }
      const id = await resolveVisitorIdentity(request, env);
      if (!allowMinigameMove(id.ipHash)) {
        return jsonResponse(
          request,
          { ok: false, error: "Too many rapid moves — pause a moment." },
          429,
        );
      }
      const parsedBody = await readBoundedJsonBody(request, 8_192);
      if (!parsedBody.ok) {
        return jsonResponse(request, { ok: false, error: parsedBody.error }, parsedBody.status);
      }
      const validated = validateMinigameRequest(parsedBody.data);
      if (!validated.ok) {
        return jsonResponse(request, { ok: false, error: validated.error }, 400);
      }
      const result = await chooseMoveWithGeminiFlashLite({
        apiKey,
        configuredModel: env.MINIGAME_MODEL,
        req: validated.req,
        validMoves: validated.validMoves,
      });
      return jsonResponse(request, { ok: true, ...result }, 200);
    }

    if (url.pathname === "/api/build") {
      if (request.method !== "POST") {
        return jsonResponse(request, { ok: false, error: "Method not allowed." }, 405);
      }
      const csrfErr = verifyMutationSecurity(request);
      if (csrfErr) {
        return jsonResponse(request, { ok: false, error: csrfErr }, 403);
      }
      const apiKey = env.GEMINI_API_KEY;
      if (!apiKey) {
        return jsonResponse(
          request,
          { ok: false, error: "Sculpting service requires GEMINI_API_KEY." },
          503,
        );
      }

      const parsedBody = await readBoundedJsonBody(request, 5_000_000);
      if (!parsedBody.ok) {
        return jsonResponse(request, { ok: false, error: parsedBody.error }, parsedBody.status);
      }
      const body = parsedBody.data;
      const prompt = sanitizePlainText(body.prompt, 480, true);
      const imgCheck = validateImageDataUrl(body.imageDataUrl);
      if (!imgCheck.ok) {
        return jsonResponse(request, { ok: false, error: imgCheck.error }, imgCheck.status);
      }
      if (!prompt && !imgCheck.base64) {
        return jsonResponse(
          request,
          { ok: false, error: "Add a photo or short description first." },
          400,
        );
      }
      if (prompt) {
        const policyRes = checkIslandContentPolicy(prompt);
        if (!policyRes.allowed) {
          return jsonResponse(request, { ok: false, error: policyRes.reason }, 400);
        }
      }

      const id = await resolveVisitorIdentity(request, env);
      const cookieHeaders = id.setCookieHeader ? { "Set-Cookie": id.setCookieHeader } : undefined;

      const enqueued = await worldStore.enqueueBuildJob({
        ipHash: id.ipHash,
        cookieId: id.cookieId,
        dayKey: id.dayKey,
        prompt,
        imageBase64: imgCheck.base64,
        imageMimeType: imgCheck.mimeType,
        x: typeof body.x === "number" && Number.isFinite(body.x) ? body.x : null,
        z: typeof body.z === "number" && Number.isFinite(body.z) ? body.z : null,
        yaw: typeof body.yaw === "number" && Number.isFinite(body.yaw) ? body.yaw : null,
      });

      if (!enqueued.ok) {
        const extra = {
          ...(cookieHeaders ?? {}),
          ...(enqueued.retryAfterSec ? { "Retry-After": String(enqueued.retryAfterSec) } : {}),
        };
        return jsonResponse(
          request,
          {
            ok: false,
            ...(enqueued.alreadyPlaced
              ? { alreadyPlaced: true, myCreationId: enqueued.myCreationId }
              : {}),
            error: enqueued.error,
          },
          enqueued.status,
          extra,
        );
      }

      return jsonResponse(
        request,
        {
          ok: true,
          queued: true,
          job: enqueued.job,
          visitorToken: id.visitorToken,
        },
        200,
        cookieHeaders,
      );
    }

    return jsonResponse(request, { ok: false, error: "Not found." }, 404);
  } catch (err) {
    safeLogError("api_unhandled", err, [env.GEMINI_API_KEY, env.CREATOR_HMAC_SECRET]);
    return jsonResponse(request, { ok: false, error: "Internal server error." }, 500);
  }
}
