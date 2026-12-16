export interface AppEnv {
  GEMINI_API_KEY?: string;
  CREATOR_HMAC_SECRET?: string;
  APPS_SCRIPT_URL?: string;
  MANAGER_USERNAME?: string;
  MANAGER_PASSCODE?: string;
  HYDROGEN_MODEL?: string;
  HYDROGEN_MODELS?: string;
  ARGON_MODEL?: string;
  FALLBACK_MODEL?: string;
  MINIGAME_MODEL?: string;
  WORLD_STATE_PATH?: string;
}

function sanitizeSecretApiKey(raw?: string | null): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return "";
  if (
    trimmed === "MY_GEMINI_API_KEY" ||
    trimmed === "YOUR_GEMINI_API_KEY" ||
    trimmed.startsWith("TODO") ||
    trimmed.startsWith("PLACEHOLDER")
  ) {
    return "";
  }
  return trimmed;
}

const DEFAULT_J370_APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbwQq-gfseaXmeOeudaq6xeTbx31Uf9Bv3UuANQW6p3aa_S4cl0aoM3vb4m6TRt_wQtuYA/exec";

export function resolveRuntimeEnv(): AppEnv {
  const resolvedApiKey = sanitizeSecretApiKey(process.env.GEMINI_API_KEY);

  return {
    GEMINI_API_KEY: resolvedApiKey || undefined,
    CREATOR_HMAC_SECRET: process.env.CREATOR_HMAC_SECRET?.trim() || undefined,
    APPS_SCRIPT_URL: process.env.APPS_SCRIPT_URL?.trim() || DEFAULT_J370_APPS_SCRIPT_URL,
    MANAGER_USERNAME: process.env.MANAGER_USERNAME?.trim() || undefined,
    MANAGER_PASSCODE: process.env.MANAGER_PASSCODE?.trim() || undefined,
    HYDROGEN_MODEL: process.env.HYDROGEN_MODEL?.trim() || "hydrogen-l",
    HYDROGEN_MODELS: process.env.HYDROGEN_MODELS?.trim() || undefined,
    ARGON_MODEL: process.env.ARGON_MODEL?.trim() || "gemini-4-argon",
    FALLBACK_MODEL: process.env.FALLBACK_MODEL?.trim() || "gemini-3.8-flash",
    MINIGAME_MODEL: process.env.MINIGAME_MODEL?.trim() || undefined,
    WORLD_STATE_PATH: process.env.WORLD_STATE_PATH?.trim() || undefined,
  };
}
