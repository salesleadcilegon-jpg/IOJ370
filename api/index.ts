import stream from "node:stream";
import { handleApiRequest } from "../src/api_handler.js";
import { resolveRuntimeEnv } from "../src/env_types.js";
import { MultiplayerHub } from "../src/multiplayer_hub.js";
import { safeLogError } from "../src/security.js";
import { WorldStore } from "../src/world_store.js";

type NodeReq = {
  method?: string;
  url?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  readableEnded?: boolean;
};

type NodeRes = {
  statusCode: number;
  setHeader(name: string, value: string | string[]): void;
  end(chunk?: unknown): void;
};

let cachedHub: MultiplayerHub | null = null;
let cachedStore: WorldStore | null = null;

function getBackendSingletons() {
  if (!cachedHub) {
    cachedHub = new MultiplayerHub();
  }
  if (!cachedStore) {
    const hub = cachedHub;
    cachedStore = new WorldStore({
      getEnv: () => resolveRuntimeEnv(),
      onBroadcast: (payload: unknown) => {
        hub.broadcastWorldEvent(payload);
      },
    });
  }
  return { mpHub: cachedHub, worldStore: cachedStore };
}

function toWebRequest(req: NodeReq): Request {
  const proto =
    (typeof req.headers["x-forwarded-proto"] === "string" &&
      req.headers["x-forwarded-proto"].split(",")[0].trim()) ||
    "https";
  const host =
    (typeof req.headers["x-forwarded-host"] === "string" &&
      req.headers["x-forwarded-host"].split(",")[0].trim()) ||
    (typeof req.headers.host === "string" ? req.headers.host : "localhost");
  const rawReqUrl = req.url || "/api/world";
  const parsedRaw = new URL(rawReqUrl, `${proto}://${host}`);
  if (parsedRaw.pathname === "/api/index" && parsedRaw.searchParams.has("__path")) {
    const origPath = parsedRaw.searchParams.get("__path") || "/api/world";
    parsedRaw.searchParams.delete("__path");
    const qs = parsedRaw.searchParams.toString();
    parsedRaw.pathname = origPath.startsWith("/") ? origPath : `/${origPath}`;
    parsedRaw.search = qs ? `?${qs}` : "";
  }
  const fullUrl = parsedRaw.toString();

  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) {
    if (typeof v === "string") headers.set(k, v);
    else if (Array.isArray(v)) headers.set(k, v.join(", "));
  }

  const method = (req.method || "GET").toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD";
  const init: RequestInit & { duplex?: "half" } = { method, headers };
  if (hasBody) {
    if (req.body !== undefined) {
      if (
        typeof req.body === "string" ||
        Buffer.isBuffer(req.body) ||
        req.body instanceof Uint8Array
      ) {
        init.body = req.body as BodyInit;
      } else {
        init.body = JSON.stringify(req.body);
        if (!headers.has("content-type")) {
          headers.set("content-type", "application/json");
        }
      }
    } else if (!req.readableEnded) {
      init.body = stream.Readable.toWeb(
        req as unknown as Parameters<typeof stream.Readable.toWeb>[0],
      ) as unknown as ReadableStream<Uint8Array>;
      init.duplex = "half";
    }
  }
  return new Request(fullUrl, init);
}

export default async function handler(req: NodeReq, res: NodeRes): Promise<void> {
  const env = resolveRuntimeEnv();
  try {
    const { mpHub, worldStore } = getBackendSingletons();
    const webReq = toWebRequest(req);
    const webRes = await handleApiRequest(webReq, env, worldStore, mpHub);

    res.statusCode = webRes.status;
    webRes.headers.forEach((value: string, key: string) => {
      if (key.toLowerCase() === "set-cookie") return;
      res.setHeader(key, value);
    });
    const setCookies = (webRes.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie?.();
    if (setCookies && setCookies.length > 0) {
      res.setHeader("set-cookie", setCookies);
    } else {
      const singleCookie = webRes.headers.get("set-cookie");
      if (singleCookie) res.setHeader("set-cookie", singleCookie);
    }
    if (!webRes.body) {
      res.end();
      return;
    }
    const buf = Buffer.from(await webRes.arrayBuffer());
    res.end(buf);
  } catch (err) {
    safeLogError("vercel_api_handler", err, [
      env.GEMINI_API_KEY,
      env.CREATOR_HMAC_SECRET,
      env.MANAGER_PASSCODE,
    ]);
    res.statusCode = 500;
    res.setHeader("content-type", "application/json; charset=utf-8");
    res.setHeader("cache-control", "no-store");
    res.end(JSON.stringify({ ok: false, error: "Internal server error." }));
  }
}
