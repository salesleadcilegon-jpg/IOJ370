import { createMeadowWorldEngine } from "./voxel/meadow_engine.js";
import { createCharacterBuilderController } from "./character_builder.js";
import { createMultiplayerClient } from "./multiplayer_client.js";

const urlParams = new URLSearchParams(location.search);
const isOgCapture = urlParams.get("og") === "1";
if (isOgCapture) {
  document.body.dataset.ogCapture = "1";
}

const worldCanvas = document.getElementById("world-canvas");
const islandBrandSub = document.getElementById("island-brand-sub");

const hoverCard = document.getElementById("hover-card");
const hoverName = document.getElementById("hover-name");
const hoverFeed = document.getElementById("hover-feed");
const hoverStatus = document.getElementById("hover-status");
const weaveToast = document.getElementById("weave-toast");

const hudSidebar = document.getElementById("cam-controls");
const hudSidebarList = document.getElementById("hud-sidebar-list");
const sidebarMoveIndicator = document.getElementById("sidebar-move-indicator");
const sidebarToggleBtn = document.getElementById("sidebar-toggle-btn");
const camPanBtn = document.getElementById("cam-pan-btn");
const camOrbitBtn = document.getElementById("cam-orbit-btn");
const camWalkBtn = document.getElementById("cam-walk-btn");
const recenterBtn = document.getElementById("recenter-btn");
const recenterCompass = document.getElementById("recenter-compass");
const infoCenterBtn = document.getElementById("info-center-btn");
const managerInfoBtn = document.getElementById("manager-info-btn");
const mgrResumeBtn = document.getElementById("mgr-resume-btn");
const avatarBtn = document.getElementById("avatar-btn");
const avatarBtnLabel = document.getElementById("avatar-btn-label");
const avatarSwatchDot = document.getElementById("avatar-swatch-dot");
const accountSwitchBtn = document.getElementById("account-switch-btn");
const accountSwitchLabel = document.getElementById("account-switch-label");
const onlinePill = document.getElementById("online-pill");
const onlineCountEl = document.getElementById("online-count");
const interactPromptBtn = document.getElementById("interact-prompt");
const interactKeyEl = document.getElementById("interact-key");
const interactLabelEl = document.getElementById("interact-label");
const walkEscHintBtn = document.getElementById("walk-esc-hint");
const avatarDialog = document.getElementById("avatar-dialog");

// Gaming 6-Skill Hotbar & Info MGR DOM
const playerActionBar = document.getElementById("player-action-bar");
const actionWaveBtn = document.getElementById("action-wave-btn");
const actionJumpBtn = document.getElementById("action-jump-btn");
const actionDanceBtn = document.getElementById("action-dance-btn");
const actionFlipBtn = document.getElementById("action-flip-btn");
const actionPowerupBtn = document.getElementById("action-powerup-btn");
const actionVenuesBtn = document.getElementById("action-venues-btn");
const actionDownloadInfoBtn = document.getElementById("action-download-info-btn");

// Live Ride & Dining Immersion HUD DOM
const venueImmersionHud = document.getElementById("venue-immersion-hud");
const venueHudBadge = document.getElementById("venue-hud-badge");
const venueHudTitle = document.getElementById("venue-hud-title");
const venueHudLbl1 = document.getElementById("venue-hud-lbl-1");
const venueHudVal1 = document.getElementById("venue-hud-val-1");
const venueHudLbl2 = document.getElementById("venue-hud-lbl-2");
const venueHudVal2 = document.getElementById("venue-hud-val-2");
const venueHudLbl3 = document.getElementById("venue-hud-lbl-3");
const venueHudVal3 = document.getElementById("venue-hud-val-3");
const venueHudProgressWrap = document.getElementById("venue-hud-progress-wrap");
const venueHudProgressFill = document.getElementById("venue-hud-progress-fill");
const venueHudActionBtn = document.getElementById("venue-hud-action-btn");
const venueHudActionLabel = document.getElementById("venue-hud-action-label");
const venueHudCamBtn = document.getElementById("venue-hud-cam-btn");
const venueHudCamLabel = document.getElementById("venue-hud-cam-label");
const venueHudExitBtn = document.getElementById("venue-hud-exit-btn");

// Gather Alert Banner DOM
const gatherAlertBanner = document.getElementById("gather-alert-banner");
const gatherAlertBadge = document.getElementById("gather-alert-badge");
const gatherAlertTitle = document.getElementById("gather-alert-title");
const gatherAlertMsg = document.getElementById("gather-alert-msg");
const gatherAlertBtn = document.getElementById("gather-alert-btn");

const walkJoystick = document.getElementById("walk-joystick");
const walkJoystickKnob = document.getElementById("walk-joystick-knob");
const walkJoyUp = document.getElementById("walk-joy-up");
const walkJoyDown = document.getElementById("walk-joy-down");
const walkJoyLeft = document.getElementById("walk-joy-left");
const walkJoyRight = document.getElementById("walk-joy-right");

// Hologram Inspector DOM
const holoPanel = document.getElementById("smt-hologram-panel");
const holoPrevBtn = document.getElementById("holo-prev-btn");
const holoNextBtn = document.getElementById("holo-next-btn");
const holoBuildingBtn = document.getElementById("holo-building-btn");
const holoCloseBtn = document.getElementById("holo-close-btn");
const holoAvatarWrap = document.getElementById("holo-avatar-wrap");
const holoNik = document.getElementById("holo-nik");
const holoName = document.getElementById("holo-name");
const holoSummarySub = document.getElementById("holo-summary-sub");
const holoEditCharBtn = document.getElementById("holo-edit-char-btn");
const holoTabSales = document.getElementById("holo-tab-sales");
const holoTabTargets = document.getElementById("holo-tab-targets");
const holoViewSales = document.getElementById("holo-view-sales");
const holoViewTargets = document.getElementById("holo-view-targets");
const holoKpiGrid = document.getElementById("holo-kpi-grid");
const holoMainTargets = document.getElementById("holo-main-targets");
const holoWeeklyTotal = document.getElementById("holo-weekly-total");
const holoWeeklyBars = document.getElementById("holo-weekly-bars");
const holoTargetFoot = document.getElementById("holo-target-foot");
const holoTargetsSummary = document.getElementById("holo-targets-summary");
const holoTargetsTbody = document.getElementById("holo-targets-tbody");

// Pre-World Auth Gate DOM
const authGateOverlay = document.getElementById("auth-gate-overlay");
const gateLoginStep = document.getElementById("gate-login-step");
const gateCharStep = document.getElementById("gate-char-step");
const gateTabSmt = document.getElementById("gate-tab-smt");
const gateTabManager = document.getElementById("gate-tab-manager");
const smtNamesDatalist = document.getElementById("smt-names-datalist");
const gateSmtForm = document.getElementById("gate-smt-form");
const gateSmtUsername = document.getElementById("gate-smt-username");
const gateSmtPassword = document.getElementById("gate-smt-password");
const gateSmtTogglePw = document.getElementById("gate-smt-toggle-pw");
const gateSmtError = document.getElementById("gate-smt-error");
const gateSmtSubmitBtn = document.getElementById("gate-smt-submit-btn");
const gateManagerForm = document.getElementById("gate-manager-form");
const gateManagerSetupNote = document.getElementById("gate-manager-setup-note");
const gateManagerUsername = document.getElementById("gate-manager-username");
const gateManagerPwLabel = document.getElementById("gate-manager-pw-label");
const gateManagerPassword = document.getElementById("gate-manager-password");
const gateManagerTogglePw = document.getElementById("gate-manager-toggle-pw");
const gateManagerError = document.getElementById("gate-manager-error");
const gateManagerSubmitBtn = document.getElementById("gate-manager-submit-btn");
const gateWelcomeRole = document.getElementById("gate-welcome-role");
const gateWelcomeName = document.getElementById("gate-welcome-name");
const gateWelcomeSub = document.getElementById("gate-welcome-sub");
const gateOpenBuilderBtn = document.getElementById("gate-open-builder-btn");
const gateEnterDirectBtn = document.getElementById("gate-enter-direct-btn");
const gateSwitchBackBtn = document.getElementById("gate-switch-back-btn");

// Pusat Informasi J370 Dialog DOM
const infoCenterDialog = document.getElementById("info-center-dialog");
const infoCenterCloseBtn = document.getElementById("info-center-close-btn");
const infoAnnGatherPill = document.getElementById("info-ann-gather-pill");
const infoAnnActive = document.getElementById("info-ann-active");
const infoAnnTitle = document.getElementById("info-ann-title");
const infoAnnMessage = document.getElementById("info-ann-message");
const infoAnnMeta = document.getElementById("info-ann-meta");
const infoAnnEmpty = document.getElementById("info-ann-empty");
const infoDownloadBtn = document.getElementById("info-download-btn");
const infoGotoPlazaBtn = document.getElementById("info-goto-plaza-btn");
const infoTop3List = document.getElementById("info-top3-list");
const infoManagerPanel = document.getElementById("info-manager-panel");
const infoManagerForm = document.getElementById("info-manager-form");
const infoMgrResumeSection = document.getElementById("info-mgr-resume-section");
const infoMgrResumeBody = document.getElementById("info-mgr-resume-body");
const mgrAnnTitle = document.getElementById("mgr-ann-title");
const mgrAnnMessage = document.getElementById("mgr-ann-message");
const mgrAnnGather = document.getElementById("mgr-ann-gather");
const mgrAnnError = document.getElementById("mgr-ann-error");
const mgrAnnClearBtn = document.getElementById("mgr-ann-clear-btn");
const mgrAnnSaveBtn = document.getElementById("mgr-ann-save-btn");

// Food Court & Wahana J370 DOM
const venuesBtn = document.getElementById("venues-btn");
const venueDialog = document.getElementById("venue-dialog");
const venueCloseBtn = document.getElementById("venue-close-btn");
const venueBuyerLabel = document.getElementById("venue-buyer-label");
const venueFurniproBadge = document.getElementById("venue-furnipro-badge");
const venueWalletTotal = document.getElementById("venue-wallet-total");
const venueWalletSpent = document.getElementById("venue-wallet-spent");
const venueWalletBalance = document.getElementById("venue-wallet-balance");
const venueTabFoodcourt = document.getElementById("venue-tab-foodcourt");
const venueTabCarousel = document.getElementById("venue-tab-carousel");
const venueTabCoaster = document.getElementById("venue-tab-coaster");
const venueTabFishing = document.getElementById("venue-tab-fishing");
const venueActiveDesc = document.getElementById("venue-active-desc");
const venueFocusBtn = document.getElementById("venue-focus-btn");
const venueRideNowBtn = document.getElementById("venue-ride-now-btn");
const venueFeedback = document.getElementById("venue-feedback");
const venueCatalogList = document.getElementById("venue-catalog-list");
const venueHistoryList = document.getElementById("venue-history-list");

// SMT Login Dialog DOM (quick re-login / switch SMT)
const smtLoginDialog = document.getElementById("smt-login-dialog");
const smtLoginForm = document.getElementById("smt-login-form");
const smtLoginUsername = document.getElementById("smt-login-username");
const smtLoginPassword = document.getElementById("smt-login-password");
const smtLoginTogglePw = document.getElementById("smt-login-toggle-pw");
const smtLoginError = document.getElementById("smt-login-error");
const smtLoginCloseBtn = document.getElementById("smt-login-close-btn");
const smtLoginCancelBtn = document.getElementById("smt-login-cancel-btn");
const smtLoginSubmitBtn = document.getElementById("smt-login-submit-btn");

// Directory Dock DOM
const smtDirectory = document.getElementById("smt-directory");
const smtSearchInput = document.getElementById("smt-search-input");
const smtDirCloseBtn = document.getElementById("smt-dir-close-btn");
const smtDirectoryList = document.getElementById("smt-directory-list");
const smtDockToggleBtn = document.getElementById("smt-dock-toggle-btn");
const smtDockLabel = document.getElementById("smt-dock-label");

const NUM_ID = new Intl.NumberFormat("id-ID");

function formatRp(val) {
  if (val === null || val === undefined || !Number.isFinite(val)) return "-";
  const sign = val < 0 ? "-" : "";
  return `${sign}Rp ${NUM_ID.format(Math.abs(Math.round(val)))}`;
}

function normalizeClusterLabel(raw) {
  const s = String(raw || "").trim().toUpperCase().replace(/[_]+/g, " ").replace(/\s+/g, " ");
  if (!s) return "";
  if (s.includes("REGULER") || s === "REG") return "REGULER";
  if (s === "APS" || s.includes(" APS") || s.includes("APS ")) return "APS";
  if (s.includes("NEW COMER") || s.includes("NEWCOMER")) return "NEW COMER";
  if (s.includes("RUPA")) return "RUPA-RUPA";
  return s;
}

function getClusterTargetsMap(data) {
  const out = {};
  const allowed = new Set(["REGULER", "APS", "NEW COMER", "RUPA-RUPA"]);
  const ct = data?.clusterTargets;
  if (ct && typeof ct === "object") {
    for (const [k, v] of Object.entries(ct)) {
      const ck = normalizeClusterLabel(k);
      const num = Number(v || 0);
      if (ck && allowed.has(ck) && Number.isFinite(num) && num > 0) out[ck] = Math.round(num);
    }
  }
  const mainList = Array.isArray(data?.smtMainTargets) ? data.smtMainTargets : [];
  for (const mt of mainList) {
    const lbl = String(mt?.label || "").toUpperCase();
    const val = Number(mt?.value || 0);
    if (!Number.isFinite(val) || val <= 0 || lbl.includes("STORE") || lbl.includes("TOKO") || lbl.includes("PERIOD") || lbl.includes("BULAN")) continue;
    const ck = normalizeClusterLabel(lbl.replace(/^TARGET[\s_:-]+/i, ""));
    if (ck && allowed.has(ck)) {
      out[ck] = Math.round(val);
    }
  }
  return out;
}

function getSmtMonthlyTarget(acct, data) {
  if (!acct) return 0;
  const explicit = Number(acct.clusterTarget || 0);
  if (Number.isFinite(explicit) && explicit > 0) return Math.round(explicit);
  const ck = normalizeClusterLabel(acct.cluster);
  const map = getClusterTargetsMap(data);
  if (ck && map[ck] > 0) return map[ck];
  if (ck === "REGULER") return 255000000;
  if (ck === "APS") return 235000000;
  if (ck === "NEW COMER" || ck === "RUPA-RUPA") return 220000000;
  return Number(data?.managerResume?.stdTargetPerSmt || 0);
}

function formatDateTimeId(isoStr) {
  if (!isoStr) return "";
  try {
    const dt = new Date(isoStr);
    if (Number.isNaN(dt.getTime())) return "";
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(dt);
  } catch {
    return "";
  }
}

function getInitials(name) {
  const parts = String(name || "SMT").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

let worldData = null;
let selectedVillagerData = null;
let activeHoloTab = "sales";
// Session token lives strictly in JS memory (never written to localStorage/sessionStorage)
let smtAuthSession = null;
let enteredWorld = isOgCapture;
let gateTabMode = "smt";
let pendingGateBuilderEntry = false;
let lastAvatarSavedFlag = false;
let lastAnnouncementKey = "";
let hoveringChar = false;
let toastTimer = null;
let activeVenueHudState = null;
let lastFishingHudStateKey = "";

function playGameSound(kind) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const seq = (notes, type = "triangle", vol = 0.08) => {
      notes.forEach(([freq, start, dur]) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(0.0001, now + start);
        gain.gain.exponentialRampToValueAtTime(vol, now + start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.02);
      });
    };
    if (kind === "ride_launch") {
      seq([[330, 0, 0.14], [440, 0.09, 0.15], [587.3, 0.18, 0.22], [880, 0.28, 0.28]], "sawtooth", 0.055);
    } else if (kind === "carousel") {
      seq([[523.25, 0, 0.15], [659.25, 0.12, 0.15], [783.99, 0.24, 0.18], [1046.5, 0.36, 0.26]], "triangle", 0.075);
    } else if (kind === "eat") {
      seq([[240, 0, 0.07], [380, 0.06, 0.08], [290, 0.14, 0.09]], "square", 0.045);
    } else if (kind === "drink") {
      seq([[480, 0, 0.09], [660, 0.08, 0.11], [820, 0.17, 0.14]], "sine", 0.07);
    } else if (kind === "powerup") {
      seq([[392, 0, 0.11], [523.25, 0.09, 0.12], [659.25, 0.18, 0.14], [1046.5, 0.27, 0.32]], "sawtooth", 0.055);
    } else if (kind === "flip") {
      seq([[440, 0, 0.09], [740, 0.08, 0.14]], "triangle", 0.07);
    } else if (kind === "dance" || kind === "cheer") {
      seq([[523.25, 0, 0.1], [659.25, 0.1, 0.1], [783.99, 0.2, 0.16]], "triangle", 0.075);
    } else if (kind === "fish_cast") {
      seq([[420, 0, 0.08], [620, 0.06, 0.14], [320, 0.18, 0.12]], "sine", 0.065);
    } else if (kind === "fish_bite") {
      seq([[880, 0, 0.07], [1174.66, 0.07, 0.09], [1396.91, 0.15, 0.14]], "triangle", 0.085);
    } else if (kind === "fish_catch") {
      seq([[523.25, 0, 0.1], [659.25, 0.09, 0.1], [783.99, 0.18, 0.12], [1046.5, 0.28, 0.26]], "triangle", 0.085);
    } else {
      seq([[587.33, 0, 0.08], [783.99, 0.07, 0.14]], "sine", 0.06);
    }
    setTimeout(() => ctx.close?.().catch(() => {}), 800);
  } catch {
    // Ignore blocked audio contexts
  }
}

function renderVenueImmersionHud(state) {
  activeVenueHudState = state || null;
  if (playerActionBar) {
    playerActionBar.hidden = isOgCapture || !enteredWorld || !smtAuthSession || Boolean(activeVenueHudState);
  }
  if (!venueImmersionHud) return;
  if (!state || isOgCapture) {
    venueImmersionHud.hidden = true;
    return;
  }
  venueImmersionHud.hidden = false;
  if (state.kind === "coaster") {
    if (venueHudBadge) venueHudBadge.textContent = "ROLLER COASTER J370";
    if (venueHudTitle) venueHudTitle.textContent = state.item?.name || "Tiket Roller Coaster";
    if (venueHudLbl1) venueHudLbl1.textContent = "KECEPATAN";
    if (venueHudVal1) venueHudVal1.textContent = `${state.speedKmh || 48} km/j`;
    if (venueHudLbl2) venueHudLbl2.textContent = "KETINGGIAN";
    if (venueHudVal2) venueHudVal2.textContent = `${Number(state.altitudeM || 4.2).toFixed(1)} m`;
    if (venueHudLbl3) venueHudLbl3.textContent = "G-FORCE";
    if (venueHudVal3) venueHudVal3.textContent = `${Number(state.gForce || 1.2).toFixed(2)} G`;
    if (venueHudProgressWrap) venueHudProgressWrap.hidden = true;
    if (venueHudActionLabel) venueHudActionLabel.textContent = state.handsUpActive ? "Tangan di Atas!" : "Angkat Tangan!";
  } else if (state.kind === "carousel") {
    if (venueHudBadge) venueHudBadge.textContent = "KUDA PUTAR J370";
    if (venueHudTitle) venueHudTitle.textContent = state.item?.name || "Putaran Kuda Putar";
    if (venueHudLbl1) venueHudLbl1.textContent = "KECEPATAN";
    if (venueHudVal1) venueHudVal1.textContent = `${state.speedKmh || 16} km/j`;
    if (venueHudLbl2) venueHudLbl2.textContent = "PUTARAN";
    if (venueHudVal2) venueHudVal2.textContent = `${state.rpm || 12} RPM`;
    if (venueHudLbl3) venueHudLbl3.textContent = "POSE";
    if (venueHudVal3) venueHudVal3.textContent = state.handsUpActive ? "SOARING" : "SADDLE";
    if (venueHudProgressWrap) venueHudProgressWrap.hidden = true;
    if (venueHudActionLabel) {
      venueHudActionLabel.textContent = state.handsUpActive ? "Seru!" : "Angkat Tangan!";
    }
  } else if (state.kind === "fishing") {
    const fs = state.fishState || "idle";
    if (fs !== lastFishingHudStateKey) {
      lastFishingHudStateKey = fs;
      if (fs === "bite") playGameSound("fish_bite");
      else if (fs === "caught") playGameSound("fish_catch");
      else if (fs === "casting") playGameSound("fish_cast");
    }
    if (venueHudBadge) venueHudBadge.textContent = "WAHANA MANCING J370";
    if (venueHudTitle) venueHudTitle.textContent = state.item?.name || "Dermaga Danau J370";
    if (venueHudLbl1) venueHudLbl1.textContent = "STATUS KAIL";
    if (venueHudVal1) {
      venueHudVal1.textContent =
        fs === "bite"
          ? "STRIKE! TARIK!"
          : fs === "caught"
            ? `DAPAT ${String(state.lastCatchName || "IKAN").toUpperCase()}!`
            : fs === "waiting"
              ? "MENUNGGU..."
              : fs === "casting"
                ? "MELEMPAR..."
                : fs === "miss"
                  ? "LEPAS!"
                  : "SIAP LEMPAR";
    }
    if (venueHudLbl2) venueHudLbl2.textContent = "TANGKAPAN";
    if (venueHudVal2) venueHudVal2.textContent = `${state.fishCaught || 0} Ekor`;
    if (venueHudLbl3) venueHudLbl3.textContent = "TERAKHIR";
    if (venueHudVal3) venueHudVal3.textContent = state.lastCatchName || (state.fishStreak ? `Streak ${state.fishStreak}` : "Danau J370");
    if (venueHudProgressWrap) venueHudProgressWrap.hidden = false;
    if (venueHudProgressFill) {
      venueHudProgressFill.style.width =
        fs === "bite" ? "100%" : fs === "waiting" ? "45%" : fs === "caught" ? "100%" : "18%";
    }
    if (venueHudActionLabel) {
      venueHudActionLabel.textContent =
        fs === "bite"
          ? "Tarik Ikan! [Spasi]"
          : fs === "waiting"
            ? "Tarik Umpan"
            : "Lempar Kail [Spasi]";
    }
  } else {
    lastFishingHudStateKey = "";
    const isDrink = state.item?.category === "minuman";
    const total = Math.max(1, state.bitesTotal || 5);
    const left = Math.max(0, state.bitesLeft ?? total);
    if (venueHudBadge) venueHudBadge.textContent = "FOOD COURT J370";
    if (venueHudTitle) venueHudTitle.textContent = state.item?.name || "Sajian Food Court";
    if (venueHudLbl1) venueHudLbl1.textContent = "PORSI TERSISA";
    if (venueHudVal1) venueHudVal1.textContent = `${left} / ${total}`;
    if (venueHudLbl2) venueHudLbl2.textContent = "SUHU SAJI";
    if (venueHudVal2) venueHudVal2.textContent = isDrink ? "DINGIN 4°C" : "HANGAT 72°C";
    if (venueHudLbl3) venueHudLbl3.textContent = "SUASANA";
    if (venueHudVal3) venueHudVal3.textContent = left > 0 ? "MENIKMATI" : "KENYANG!";
    if (venueHudProgressWrap) venueHudProgressWrap.hidden = false;
    if (venueHudProgressFill) {
      venueHudProgressFill.style.width = `${Math.round((left / total) * 100)}%`;
    }
    if (venueHudActionLabel) {
      venueHudActionLabel.textContent = left <= 0 ? "Tambah Porsi" : isDrink ? "Seruput Minuman" : "Suap Makanan";
    }
  }
  if (venueHudCamLabel) {
    venueHudCamLabel.textContent = state.seatMode === "fp" ? "Kamera 3P" : "Kamera 1P";
  }
}

const MIN_FURNIPRO_FOR_VENUES = 5;
const VENUE_LOCAL_STORAGE_KEY = "island_j370_venue_purchases_v1";
const VENDORS_META = {
  "food-court-j370": {
    title: "Food Court J370",
    desc: "Pedagang makanan hangat & minuman segar J370 — nikmati setelah capai minimal 5 Furnipro!",
  },
  "kuda-putar-j370": {
    title: "Kuda Putar J370",
    desc: "Wahana Kuda Putar klasik di Taman Tengah J370 — beli tiket untuk putaran ekstra meriah!",
  },
  "roller-coaster-j370": {
    title: "Roller Coaster J370",
    desc: "Wahana Roller Coaster dengan kereta meluncur cepat di jalur puncak J370!",
  },
  "wahana-mancing-j370": {
    title: "Wahana Mancing J370",
    desc: "Dermaga pemancingan Danau J370 — lempar kail & tarik ikan Koi hingga Naga Air Mini!",
  },
};

const ISLAND_VENUE_CATALOG = {
  "food-court-j370": [
    {
      id: "nasi-goreng-j370",
      venueId: "food-court-j370",
      name: "Nasi Goreng Spesial J370",
      category: "makanan",
      price: 350000,
      desc: "Nasi goreng hangat khas Food Court J370 dengan telur & sate ayam.",
    },
    {
      id: "ramen-ayam-j370",
      venueId: "food-court-j370",
      name: "Ramen Katsu Hangat",
      category: "makanan",
      price: 450000,
      desc: "Mie kuah kaldu gurih dengan chicken katsu renyah.",
    },
    {
      id: "burger-grill-j370",
      venueId: "food-court-j370",
      name: "Double Grill Burger",
      category: "makanan",
      price: 400000,
      desc: "Roti brioche panggang dengan double patty keju leleh.",
    },
    {
      id: "rice-bowl-j370",
      venueId: "food-court-j370",
      name: "Beef Teriyaki Bowl",
      category: "makanan",
      price: 500000,
      desc: "Daging panggang saus teriyaki manis gurih & wijen.",
    },
    {
      id: "es-kopi-gula-aren",
      venueId: "food-court-j370",
      name: "Es Kopi Susu Gula Aren",
      category: "minuman",
      price: 250000,
      desc: "Kopi espresso segar dengan susu creamy & gula aren.",
    },
    {
      id: "matcha-latte-j370",
      venueId: "food-court-j370",
      name: "Matcha Creamy Latte",
      category: "minuman",
      price: 300000,
      desc: "Teh hijau matcha premium dingin menyegarkan.",
    },
    {
      id: "boba-brown-sugar",
      venueId: "food-court-j370",
      name: "Boba Brown Sugar Milk",
      category: "minuman",
      price: 320000,
      desc: "Susu segar dengan mutiara boba karamel lembut.",
    },
    {
      id: "mojito-jeruk-mint",
      venueId: "food-court-j370",
      name: "Mojito Jeruk Mint Segar",
      category: "minuman",
      price: 250000,
      desc: "Soda dingin perasan jeruk nipis & daun mint.",
    },
  ],
  "kuda-putar-j370": [
    {
      id: "kuda-putar-reguler",
      venueId: "kuda-putar-j370",
      name: "Tiket Kuda Putar (1 Sesi)",
      category: "wahana",
      price: 500000,
      desc: "Naik wahana Kuda Putar klasik di Taman Tengah J370.",
    },
    {
      id: "kuda-putar-vip",
      venueId: "kuda-putar-j370",
      name: "Tiket Kuda Putar Express + Lampu",
      category: "wahana",
      price: 1000000,
      desc: "Putaran ekstra cepat & atraksi lampu karnaval J370.",
    },
  ],
  "roller-coaster-j370": [
    {
      id: "coaster-reguler",
      venueId: "roller-coaster-j370",
      name: "Tiket Roller Coaster (1 Putaran)",
      category: "wahana",
      price: 1000000,
      desc: "Meluncur cepat di lintasan puncak Roller Coaster J370.",
    },
    {
      id: "coaster-turbo",
      venueId: "roller-coaster-j370",
      name: "Tiket Roller Coaster Turbo VIP",
      category: "wahana",
      price: 2000000,
      desc: "Kecepatan turbo penuh & selebrasi kembang api stasiun.",
    },
  ],
  "wahana-mancing-j370": [
    {
      id: "mancing-reguler",
      venueId: "wahana-mancing-j370",
      name: "Sewa Joran & Umpan Danau J370",
      category: "wahana",
      price: 400000,
      desc: "Memancing santai di Dermaga Kayu J370 dengan peluang Koi & Kakap.",
    },
    {
      id: "mancing-vip",
      venueId: "wahana-mancing-j370",
      name: "Paket Joran Emas & Umpan Sultan",
      category: "wahana",
      price: 900000,
      desc: "Peluang tarikan ikan legendaris & spot terbaik di ujung dermaga.",
    },
  ],
};

function loadLocalVenuePurchases() {
  try {
    if (typeof localStorage === "undefined") return {};
    const raw = localStorage.getItem(VENUE_LOCAL_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveLocalVenuePurchases(map) {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(VENUE_LOCAL_STORAGE_KEY, JSON.stringify(map));
    }
  } catch {
    // ignore storage limits
  }
}

let activeVenueId = "food-court-j370";
let venuePurchaseBusy = false;
let localVenuePurchasesByNik = loadLocalVenuePurchases();

if (isOgCapture && authGateOverlay) {
  authGateOverlay.hidden = true;
}

const VISITOR_STORAGE_KEY = "island_j370_visitor_token_v1";
let cachedVisitorToken = (() => {
  try {
    return typeof localStorage !== "undefined" ? localStorage.getItem(VISITOR_STORAGE_KEY) : null;
  } catch {
    return null;
  }
})();

const CLIENT_TIMEZONE = (() => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    return "";
  }
})();

function storeVisitorToken(token) {
  if (typeof token !== "string" || !token.includes(".")) return;
  cachedVisitorToken = token;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(VISITOR_STORAGE_KEY, token);
    }
  } catch {
    // ignore storage limits inside iframes
  }
}

function buildVisitorHeaders(extra = {}) {
  const headers = { ...extra };
  if (cachedVisitorToken) {
    headers["x-meadow-visitor"] = cachedVisitorToken;
  }
  if (CLIENT_TIMEZONE) {
    headers["x-meadow-tz"] = CLIENT_TIMEZONE;
  }
  return headers;
}
window.__geminIslandVisitorHeaders = buildVisitorHeaders;

function showToast(text, durationMs = 3800) {
  if (!text || isOgCapture || !weaveToast) return;
  weaveToast.textContent = text;
  weaveToast.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    weaveToast.hidden = true;
  }, durationMs);
}

let engine = null;
let characterBuilder = null;
let mpClient = null;
let activeInteractionPrompt = null;
let lastAvatarDialogCloseMs = -1000;
let currentCamMode = "pan";
let sawTouchInput = false;
let joyPointerId = null;

function syncAvatarSwatchDot(app) {
  if (!avatarSwatchDot || !app || typeof app !== "object") return;
  const swatchColor =
    (typeof app.topColor === "string" && app.topColor) ||
    (typeof app.hatColor === "string" && app.hatColor) ||
    "#4c82d4";
  avatarSwatchDot.style.backgroundColor = swatchColor;
}

function updateOnlinePill(count) {
  if (!onlinePill) return;
  if (isOgCapture || typeof count !== "number" || !Number.isFinite(count) || count < 1) {
    onlinePill.hidden = true;
    return;
  }
  const clean = Math.max(1, Math.trunc(count));
  if (onlineCountEl) {
    onlineCountEl.textContent = String(clean);
  }
  onlinePill.hidden = false;
}

function isMobileWalkViewport() {
  if (sawTouchInput) return true;
  if (window.matchMedia?.("(pointer: coarse)")?.matches) return true;
  return window.innerWidth <= 768;
}

function resetWalkJoystick() {
  joyPointerId = null;
  walkJoystick?.classList.remove("is-active");
  walkJoystickKnob?.setAttribute("transform", "translate(0 0)");
  walkJoyUp?.classList.remove("is-lit");
  walkJoyDown?.classList.remove("is-lit");
  walkJoyLeft?.classList.remove("is-lit");
  walkJoyRight?.classList.remove("is-lit");
  engine?.setJoystickInput(0, 0);
}

function syncWalkJoystickVisibility() {
  const show =
    !isOgCapture &&
    enteredWorld &&
    isMobileWalkViewport() &&
    (currentCamMode === "walk" || Boolean(smtAuthSession));
  if (walkJoystick) {
    walkJoystick.hidden = !show;
  }
  if (show) {
    document.body.dataset.walkMobile = "1";
  } else {
    delete document.body.dataset.walkMobile;
    resetWalkJoystick();
  }
  syncSmtDockLabel();
}

function isMobileCompactViewport() {
  return window.innerWidth <= 680;
}

function syncSmtDockLabel() {
  if (!smtDockLabel) return;
  const vCount = worldData?.villagers?.length ?? 34;
  if (isMobileCompactViewport()) {
    smtDockLabel.textContent = document.body.dataset.walkMobile === "1" ? `${vCount} SMT` : `Daftar ${vCount} SMT`;
  } else {
    smtDockLabel.textContent = `Daftar ${vCount} SMT · Klik Karakter untuk 3D Hologram`;
  }
}

function collapseMobileSidebarIfNeeded() {
  if (isMobileCompactViewport()) {
    syncSidebarCollapseState(true);
  }
}

let activeSidebarTargetBtn = camPanBtn || null;

function getCameraModeButton(mode) {
  if (mode === "walk") return camWalkBtn;
  if (mode === "orbit") return camOrbitBtn;
  return camPanBtn;
}

function moveSidebarIndicatorTo(targetBtn) {
  if (!hudSidebarList || !sidebarMoveIndicator) return;
  const fallbackBtn = getCameraModeButton(currentCamMode);
  let btn = targetBtn && !targetBtn.hidden ? targetBtn : fallbackBtn;
  if (!btn || btn.hidden || btn.offsetHeight <= 0) {
    btn = hudSidebarList.querySelector(".sidebar-nav-btn:not([hidden])");
  }
  if (!btn || btn.offsetHeight <= 0) {
    sidebarMoveIndicator.classList.remove("is-visible");
    return;
  }
  activeSidebarTargetBtn = btn;
  const allBtns = hudSidebarList.querySelectorAll(".sidebar-nav-btn");
  allBtns.forEach((el) => {
    el.classList.toggle("is-sidebar-selected", el === btn);
  });
  sidebarMoveIndicator.style.setProperty("--ind-y", `${btn.offsetTop}px`);
  sidebarMoveIndicator.style.setProperty("--ind-h", `${btn.offsetHeight}px`);
  sidebarMoveIndicator.classList.add("is-visible");
}

function syncSidebarCollapseState(collapsed) {
  if (!hudSidebar) return;
  hudSidebar.classList.toggle("is-collapsed", Boolean(collapsed));
  if (sidebarToggleBtn) {
    sidebarToggleBtn.setAttribute("aria-expanded", collapsed ? "false" : "true");
    sidebarToggleBtn.title = collapsed ? "Buka menu sidebar" : "Ciutkan sidebar";
  }
  requestAnimationFrame(() => moveSidebarIndicatorTo(activeSidebarTargetBtn));
}

function syncCameraModeUI(mode) {
  currentCamMode = mode;
  const isPan = mode === "pan";
  const isOrbit = mode === "orbit";
  const isWalk = mode === "walk";
  if (camPanBtn) {
    camPanBtn.classList.toggle("is-active", isPan);
    camPanBtn.setAttribute("aria-pressed", isPan ? "true" : "false");
  }
  if (camOrbitBtn) {
    camOrbitBtn.classList.toggle("is-active", isOrbit);
    camOrbitBtn.setAttribute("aria-pressed", isOrbit ? "true" : "false");
  }
  if (camWalkBtn) {
    camWalkBtn.classList.toggle("is-active", isWalk);
    camWalkBtn.setAttribute("aria-pressed", isWalk ? "true" : "false");
  }
  moveSidebarIndicatorTo(getCameraModeButton(mode));
  syncWalkJoystickVisibility();
  if (walkEscHintBtn) {
    walkEscHintBtn.hidden = isOgCapture || !isWalk || isMobileWalkViewport();
  }
}

const demoClickTimers = new WeakMap();

function triggerCameraButtonClickFX(mode) {
  syncCameraModeUI(mode);
  const btn = mode === "walk" ? camWalkBtn : mode === "orbit" ? camOrbitBtn : camPanBtn;
  if (!btn || isOgCapture) return;
  const prevTimer = demoClickTimers.get(btn);
  if (prevTimer) clearTimeout(prevTimer);
  btn.classList.remove("is-demo-click");
  void btn.offsetWidth;
  btn.classList.add("is-demo-click");
  demoClickTimers.set(
    btn,
    setTimeout(() => {
      btn.classList.remove("is-demo-click");
    }, 740),
  );
}

function getAnnouncementKey(ann) {
  if (!ann) return "";
  return `${ann.updatedAt || ""}|${ann.title || ""}|${ann.message || ""}|${ann.gatherRequired ? "1" : "0"}`;
}

function syncManagerAnnouncementForm(force = false) {
  if (!infoManagerPanel) return;
  const isMgr = smtAuthSession?.role === "manager";
  infoManagerPanel.hidden = !isMgr;
  if (!isMgr) return;
  const ann = worldData?.announcement || null;
  if (force || !infoCenterDialog?.open) {
    if (mgrAnnTitle) mgrAnnTitle.value = ann?.title || "";
    if (mgrAnnMessage) mgrAnnMessage.value = ann?.message || "";
    if (mgrAnnGather) mgrAnnGather.checked = ann ? Boolean(ann.gatherRequired) : true;
    if (mgrAnnError) {
      mgrAnnError.textContent = "";
      mgrAnnError.hidden = true;
    }
  }
}

function syncAnnouncementUI(prevKey = null) {
  const ann = worldData?.announcement || null;
  const nextKey = getAnnouncementKey(ann);

  if (gatherAlertBanner) {
    const showBanner = !isOgCapture && enteredWorld && Boolean(ann);
    gatherAlertBanner.hidden = !showBanner;
    if (showBanner && ann) {
      gatherAlertBanner.classList.toggle("is-gather-urgent", Boolean(ann.gatherRequired));
      if (gatherAlertBadge) {
        gatherAlertBadge.textContent = ann.gatherRequired
          ? "KUMPUL AREA TENGAH"
          : "INFO MANAGER J370";
      }
      if (gatherAlertTitle) {
        gatherAlertTitle.textContent = ann.title || "Informasi J370";
      }
      if (gatherAlertMsg) {
        gatherAlertMsg.textContent = ann.message || "";
      }
      if (gatherAlertBtn) {
        gatherAlertBtn.textContent = ann.gatherRequired
          ? "Kumpul di Area Tengah & Baca"
          : "Baca di Pusat Info J370";
      }
    }
  }

  if (infoAnnActive && infoAnnEmpty) {
    if (ann) {
      infoAnnActive.hidden = false;
      infoAnnEmpty.hidden = true;
      if (infoAnnTitle) infoAnnTitle.textContent = ann.title || "Informasi J370";
      if (infoAnnMessage) infoAnnMessage.textContent = ann.message || "";
      if (infoAnnGatherPill) infoAnnGatherPill.hidden = !ann.gatherRequired;
      if (infoAnnMeta) {
        const when = formatDateTimeId(ann.updatedAt);
        const by = ann.updatedBy || "MANAGER J370";
        infoAnnMeta.textContent = when ? `Dikirim oleh ${by} · ${when}` : `Dikirim oleh ${by}`;
      }
    } else {
      infoAnnActive.hidden = true;
      infoAnnEmpty.hidden = false;
      if (infoAnnGatherPill) infoAnnGatherPill.hidden = true;
    }
  }

  syncManagerAnnouncementForm(false);

  if (prevKey !== null && nextKey && nextKey !== prevKey && enteredWorld && !isOgCapture) {
    showToast(
      ann?.gatherRequired
        ? `Info Manager: "${ann.title}" — Harap kumpul di Area Tengah!`
        : `Info baru Manager: "${ann?.title || "Informasi J370"}"`,
      4800,
    );
  }
  lastAnnouncementKey = nextKey;
}

function renderTop3Performers() {
  if (!infoTop3List) return;
  const list = Array.isArray(worldData?.topPerformers) ? worldData.topPerformers : [];
  infoTop3List.innerHTML = "";
  if (list.length === 0) {
    const empty = document.createElement("div");
    empty.className = "info-ann-empty";
    empty.textContent = "Data pencapaian SMT belum tersedia.";
    infoTop3List.appendChild(empty);
    return;
  }

  list.slice(0, 3).forEach((item, idx) => {
    const rank = item.rank || idx + 1;
    const card = document.createElement("div");
    card.className = `info-top3-card${rank === 1 ? " is-rank-1" : ""}`;

    const rankEl = document.createElement("div");
    rankEl.className = "info-top3-rank";
    rankEl.textContent = `JUARA #${rank}`;

    const photoWrap = document.createElement("div");
    photoWrap.className = "info-top3-photo-wrap";
    const fallbackEl = document.createElement("span");
    fallbackEl.className = "info-top3-initials";
    fallbackEl.textContent = getInitials(item.name);

    if (item.photoUrl) {
      const img = document.createElement("img");
      img.className = "info-top3-photo";
      img.alt = item.name;
      img.referrerPolicy = "no-referrer";
      img.src = item.photoUrl;
      img.addEventListener("error", () => {
        photoWrap.innerHTML = "";
        photoWrap.appendChild(fallbackEl);
      });
      photoWrap.appendChild(img);
    } else {
      photoWrap.appendChild(fallbackEl);
    }

    const nameEl = document.createElement("div");
    nameEl.className = "info-top3-name";
    nameEl.textContent = item.name || "-";

    const nikEl = document.createElement("div");
    nikEl.className = "info-top3-nik";
    nikEl.textContent = `NIK ${item.nik || "-"}`;

    const salesEl = document.createElement("div");
    salesEl.className = "info-top3-sales";
    salesEl.textContent = formatRp(item.totalSales || 0);

    card.append(rankEl, photoWrap, nameEl, nikEl, salesEl);
    infoTop3List.appendChild(card);
  });
}

function renderManagerResume() {
  if (!infoMgrResumeSection || !infoMgrResumeBody) return;
  const isMgr = smtAuthSession?.role === "manager";
  const mr = worldData?.managerResume;
  if (!isMgr || !mr) {
    infoMgrResumeSection.hidden = true;
    infoMgrResumeBody.innerHTML = "";
    return;
  }
  infoMgrResumeSection.hidden = false;
  infoMgrResumeBody.innerHTML = "";

  // 1. Target Store, MTD Store, Total Actual SMT Memenuhi STD
  const storePct = mr.targetStore > 0 ? Math.round((mr.mtdStore / mr.targetStore) * 100) : 0;
  const kpiGrid = document.createElement("div");
  kpiGrid.className = "mgr-resume-kpi-grid";

  const clusterMap = getClusterTargetsMap(worldData || { clusterTargets: mr.clusterTargets });
  const clusterSummaryParts = ["REGULER", "APS", "NEW COMER", "RUPA-RUPA"]
    .filter((k) => Number(clusterMap[k] || mr.clusterTargets?.[k] || 0) > 0)
    .map((k) => {
      const val = Number(clusterMap[k] || mr.clusterTargets?.[k] || 0);
      return `${k} ${Math.round(val / 1_000_000)} Jt`;
    });

  const kpis = [
    {
      lbl: "TARGET STORE",
      val: formatRp(mr.targetStore || 0),
      sub: clusterSummaryParts.length > 0
        ? clusterSummaryParts.join(" · ")
        : `Std/SMT: ${formatRp(mr.stdTargetPerSmt || 0)}`,
    },
    {
      lbl: "MTD CAPAIAN STORE",
      val: formatRp(mr.mtdStore || 0),
      sub: mr.targetStore > 0 ? `${storePct}% dari Target Store` : "Akumulasi Aktual",
    },
    {
      lbl: "SMT CAPAI TARGET",
      val: `${mr.stdCompliantCount || 0} / ${mr.totalSmtCount || 0} SMT`,
      sub: `Aktual: ${formatRp(mr.stdCompliantActualTotal || 0)}`,
    },
  ];
  for (const k of kpis) {
    const box = document.createElement("div");
    box.className = "mgr-resume-kpi";
    const lbl = document.createElement("div");
    lbl.className = "mgr-resume-kpi-lbl";
    lbl.textContent = k.lbl;
    const val = document.createElement("div");
    val.className = "mgr-resume-kpi-val";
    val.textContent = k.val;
    const sub = document.createElement("div");
    sub.className = "mgr-resume-kpi-sub";
    sub.textContent = k.sub;
    box.append(lbl, val, sub);
    kpiGrid.appendChild(box);
  }
  infoMgrResumeBody.appendChild(kpiGrid);

  // 1B. Pencapaian Departemen AKUN MGR (Kolom H–M)
  const deptAchList = Array.isArray(mr.deptAchievements) ? mr.deptAchievements : [];
  const deptBlock = document.createElement("div");
  deptBlock.className = "mgr-resume-block";
  const deptTitle = document.createElement("div");
  deptTitle.className = "mgr-resume-block-title";
  deptTitle.textContent = `Pencapaian Departemen (Sheet AKUN MGR · Kolom H–M) · ${deptAchList.length} Dept`;
  deptBlock.appendChild(deptTitle);

  if (deptAchList.length === 0) {
    const emptyDept = document.createElement("div");
    emptyDept.className = "mgr-resume-row";
    emptyDept.textContent = "Data pencapaian departemen dari sheet AKUN MGR kolom H–M belum tersedia.";
    deptBlock.appendChild(emptyDept);
  } else {
    let sumColJ = 0;
    let sumMtd = 0;
    let sumTarget = 0;
    for (const d of deptAchList) {
      sumColJ += Number(d.colJ || 0);
      sumMtd += Number(d.mtdActual || 0);
      sumTarget += Number(d.target || 0);
    }
    const overallPct = sumTarget > 0 ? Math.round((sumMtd / sumTarget) * 1000) / 10 : 0;

    const sumRow = document.createElement("div");
    sumRow.className = "mgr-dept-summary-row";
    const s1 = document.createElement("span");
    s1.textContent = `Total MTD (L): ${formatRp(sumMtd)}`;
    const s2 = document.createElement("span");
    s2.textContent = `Target (M): ${formatRp(sumTarget)}`;
    const s3 = document.createElement("span");
    s3.textContent = `Capai: ${overallPct.toFixed(1)}%${sumColJ > 0 ? ` · Col J: ${formatRp(sumColJ)}` : ""}`;
    sumRow.append(s1, s2, s3);
    deptBlock.appendChild(sumRow);

    const tableWrap = document.createElement("div");
    tableWrap.className = "mgr-dept-table-wrap";
    const table = document.createElement("table");
    table.className = "mgr-dept-table";
    table.setAttribute("aria-label", "Pencapaian Departemen AKUN MGR Kolom H sampai M");

    const thead = document.createElement("thead");
    const hr = document.createElement("tr");
    const headers = [
      { label: "H · KODE", num: false },
      { label: "I · DEPARTEMEN", num: false },
      { label: "J · HARIAN", num: true },
      { label: "K · %", num: true },
      { label: "L · MTD", num: true },
      { label: "M · TARGET", num: true },
      { label: "CAPAI", num: true },
    ];
    for (const h of headers) {
      const th = document.createElement("th");
      if (h.num) th.className = "is-num";
      th.textContent = h.label;
      hr.appendChild(th);
    }
    thead.appendChild(hr);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    for (const item of deptAchList) {
      const tr = document.createElement("tr");

      const tdCode = document.createElement("td");
      tdCode.className = "mgr-dept-code-cell";
      tdCode.textContent = item.deptCode || "-";

      const tdName = document.createElement("td");
      tdName.className = "mgr-dept-name-cell";
      tdName.title = item.deptName || item.deptCode || "-";
      tdName.textContent = item.deptName || item.deptCode || "-";

      const tdJ = document.createElement("td");
      tdJ.className = "is-num";
      tdJ.textContent = item.colJ > 0 ? NUM_ID.format(Math.round(item.colJ)) : "0";

      const tdK = document.createElement("td");
      tdK.className = "is-num";
      tdK.textContent = item.colKDisplay || `${Number(item.colKPct || 0).toFixed(2)}%`;

      const tdL = document.createElement("td");
      tdL.className = "is-num";
      tdL.textContent = item.mtdActual > 0 ? NUM_ID.format(Math.round(item.mtdActual)) : "0";

      const tdM = document.createElement("td");
      tdM.className = "is-num";
      tdM.textContent = item.target > 0 ? NUM_ID.format(Math.round(item.target)) : "0";

      const tdPct = document.createElement("td");
      tdPct.className = "is-num";
      const pctVal = Number(item.mtdPct || 0);
      const badge = document.createElement("span");
      badge.className = `mgr-dept-pct-badge ${pctVal >= 100 ? "is-hit" : pctVal >= 60 ? "is-mid" : "is-low"}`;
      badge.textContent = `${pctVal.toFixed(1)}%`;
      tdPct.appendChild(badge);

      tr.append(tdCode, tdName, tdJ, tdK, tdL, tdM, tdPct);
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    tableWrap.appendChild(table);
    deptBlock.appendChild(tableWrap);
  }
  infoMgrResumeBody.appendChild(deptBlock);

  // 2. SMT yang Memenuhi Target Cluster (REGULER, APS, NEW COMER, RUPA-RUPA)
  const stdBlock = document.createElement("div");
  stdBlock.className = "mgr-resume-block";
  const stdTitle = document.createElement("div");
  stdTitle.className = "mgr-resume-block-title";
  stdTitle.textContent = `SMT Mencapai Target Cluster Tgl 1 – Akhir Bulan (${mr.stdCompliantCount}/${mr.totalSmtCount})`;
  stdBlock.appendChild(stdTitle);
  const stdList = document.createElement("div");
  stdList.className = "mgr-resume-list";
  const stdItems = Array.isArray(mr.stdCompliantList) ? mr.stdCompliantList : [];
  if (stdItems.length === 0) {
    const emptyRow = document.createElement("div");
    emptyRow.className = "mgr-resume-row";
    emptyRow.textContent = "Belum ada SMT yang mencapai target cluster bulanan.";
    stdList.appendChild(emptyRow);
  } else {
    for (const st of stdItems) {
      const row = document.createElement("div");
      row.className = "mgr-resume-row";
      const main = document.createElement("div");
      main.className = "mgr-resume-row-main";
      const t = document.createElement("div");
      t.className = "mgr-resume-row-title";
      const clLabel = st.cluster ? ` · ${st.cluster}` : "";
      t.textContent = `${st.name} (NIK ${st.nik}${clLabel})`;
      main.appendChild(t);
      if (st.target > 0) {
        const sub = document.createElement("div");
        sub.className = "mgr-resume-row-sub";
        sub.textContent = `Target Cluster: ${formatRp(st.target)} (${Math.round((st.actual / st.target) * 100)}%)`;
        main.appendChild(sub);
      }
      const badge = document.createElement("span");
      badge.className = "mgr-status-badge is-hit";
      badge.textContent = formatRp(st.actual);
      row.append(main, badge);
      stdList.appendChild(row);
    }
  }
  stdBlock.appendChild(stdList);
  infoMgrResumeBody.appendChild(stdBlock);

  // 3. Total Actual SMT Mencapai di Setiap Weekly (Tertinggi -> Terendah)
  const wkBlock = document.createElement("div");
  wkBlock.className = "mgr-resume-block";
  const wkTitle = document.createElement("div");
  wkTitle.className = "mgr-resume-block-title";
  wkTitle.textContent = "Capaian Weekly SMT (Tertinggi → Terendah · TARGET WEEKLY C–H)";
  wkBlock.appendChild(wkTitle);
  const wkList = document.createElement("div");
  wkList.className = "mgr-resume-list";
  const wkRankings = Array.isArray(mr.weeklyRankings) ? mr.weeklyRankings : [];
  for (const wk of wkRankings) {
    const row = document.createElement("div");
    row.className = "mgr-resume-row";
    const main = document.createElement("div");
    main.className = "mgr-resume-row-main";
    const t = document.createElement("div");
    t.className = "mgr-resume-row-title";
    const top1 = Array.isArray(wk.ranking) && wk.ranking[0] ? ` · #1 ${wk.ranking[0].name}` : "";
    t.textContent = `${wk.label} — Total ${formatRp(wk.totalActual)}${top1}`;
    const sub = document.createElement("div");
    sub.className = "mgr-resume-row-sub";
    sub.textContent = `Target/SMT: ${wk.target > 0 ? formatRp(wk.target) : "-"} · Capai Target: ${wk.achieversCount} SMT`;
    main.append(t, sub);
    const badge = document.createElement("span");
    badge.className = `mgr-status-badge${wk.totalActual > 0 ? " is-hit" : " is-miss"}`;
    badge.textContent = `${wk.achieversCount} Capai`;
    row.append(main, badge);
    wkList.appendChild(row);
  }
  wkBlock.appendChild(wkList);
  infoMgrResumeBody.appendChild(wkBlock);

  // 4. Mix 80% Furniture & 20% Accessoris (Tercapai / Belum Tercapai)
  const mixBlock = document.createElement("div");
  mixBlock.className = "mgr-resume-block";
  const mix = mr.mix8020 || { achievedCount: 0, notAchievedCount: 0, achievedActualTotal: 0, items: [] };
  const mixTitle = document.createElement("div");
  mixTitle.className = "mgr-resume-block-title";
  mixTitle.textContent = `80% Furniture & 20% Accessoris · Tercapai: ${mix.achievedCount} | Belum Tercapai: ${mix.notAchievedCount} (Aktual ${formatRp(mix.achievedActualTotal)})`;
  mixBlock.appendChild(mixTitle);
  const mixList = document.createElement("div");
  mixList.className = "mgr-resume-list";
  const mixItems = Array.isArray(mix.items) ? mix.items : [];
  for (const item of mixItems) {
    const row = document.createElement("div");
    row.className = "mgr-resume-row";
    const main = document.createElement("div");
    main.className = "mgr-resume-row-main";
    const t = document.createElement("div");
    t.className = "mgr-resume-row-title";
    t.textContent = `${item.name} (${item.furnPct}% Furn / ${item.accPct}% Acc)`;
    const sub = document.createElement("div");
    sub.className = "mgr-resume-row-sub";
    sub.textContent = `Furn: ${formatRp(item.furniture)} · Acc: ${formatRp(item.accessoris)}`;
    main.append(t, sub);
    const badge = document.createElement("span");
    const isHit = item.status === "Tercapai";
    badge.className = `mgr-status-badge${isHit ? " is-hit" : " is-miss"}`;
    badge.textContent = item.status;
    row.append(main, badge);
    mixList.appendChild(row);
  }
  mixBlock.appendChild(mixList);
  infoMgrResumeBody.appendChild(mixBlock);
}

function downloadManagerInfoFile() {
  const ann = worldData?.announcement || null;
  const top3 = Array.isArray(worldData?.topPerformers) ? worldData.topPerformers : [];
  const mr = worldData?.managerResume || null;
  const lines = [
    "============================================================",
    "ISLAND OF J370 - INFORMASI MANAGER & RINGKASAN PENCAPAIAN",
    `Diunduh: ${new Date().toLocaleString("id-ID")}`,
    "============================================================",
    "",
    "[INFORMASI MANAGER J370]",
  ];

  if (ann) {
    lines.push(`Judul   : ${ann.title}`);
    lines.push(`Oleh    : ${ann.updatedBy || "MANAGER J370"}`);
    lines.push(`Waktu   : ${formatDateTimeId(ann.updatedAt) || "-"}`);
    lines.push(`Kumpul  : ${ann.gatherRequired ? "YA (Diminta Kumpul di Area Tengah)" : "Tidak"}`);
    lines.push("Pesan   :");
    lines.push(ann.message);
  } else {
    lines.push("Belum ada pengumuman aktif dari Manager.");
  }

  lines.push("", "[TOP 3 SMT PENCAPAIAN TERTINGGI]");
  if (top3.length === 0) {
    lines.push("- Data belum tersedia");
  } else {
    top3.slice(0, 3).forEach((t, idx) => {
      lines.push(
        `#${t.rank || idx + 1} ${t.name} (NIK ${t.nik}) | Total Sales: ${formatRp(t.totalSales)} | Furnipro: ${t.furnipro ?? 0}`,
      );
    });
  }

  if (mr) {
    const dlClusters = getClusterTargetsMap(worldData || { clusterTargets: mr.clusterTargets });
    lines.push("", "[RESUME AKUN MANAGER]");
    lines.push(`Target Store         : ${formatRp(mr.targetStore || 0)}`);
    lines.push(`MTD Capaian Store    : ${formatRp(mr.mtdStore || 0)}`);
    for (const k of ["REGULER", "APS", "NEW COMER", "RUPA-RUPA"]) {
      const val = dlClusters[k] || mr.clusterTargets?.[k];
      if (val > 0) lines.push(`Target ${k.padEnd(13)} : ${formatRp(val)}`);
    }
    lines.push(
      `SMT Capai Target     : ${mr.stdCompliantCount || 0} / ${mr.totalSmtCount || 0} SMT (Actual: ${formatRp(mr.stdCompliantActualTotal || 0)})`,
    );
    for (const st of mr.stdCompliantList || []) {
      lines.push(`  * ${st.name} (NIK ${st.nik}${st.cluster ? ` · ${st.cluster}` : ""}): ${formatRp(st.actual)}${st.target ? ` / ${formatRp(st.target)}` : ""}`);
    }
    lines.push("", "Capaian Weekly (Tertinggi -> Terendah):");
    for (const wk of mr.weeklyRankings || []) {
      lines.push(
        `- ${wk.label}: Total ${formatRp(wk.totalActual)} | Target/SMT ${formatRp(wk.target)} | Capai Target: ${wk.achieversCount} SMT`,
      );
    }
    const mix = mr.mix8020 || { achievedCount: 0, notAchievedCount: 0, achievedActualTotal: 0, items: [] };
    lines.push(
      "",
      `Mix 80% Furniture / 20% Accessoris (Tercapai: ${mix.achievedCount}, Belum Tercapai: ${mix.notAchievedCount}, Actual Tercapai: ${formatRp(mix.achievedActualTotal)}):`,
    );
    for (const item of mix.items || []) {
      lines.push(
        `- ${item.name} (NIK ${item.nik}): ${item.status} (${item.furnPct}% Furn / ${item.accPct}% Acc | Furn ${formatRp(item.furniture)}, Acc ${formatRp(item.accessoris)})`,
      );
    }
    const deptAch = Array.isArray(mr.deptAchievements) ? mr.deptAchievements : [];
    if (deptAch.length > 0) {
      lines.push("", "Pencapaian Departemen (Sheet AKUN MGR Kolom H–M):");
      for (const d of deptAch) {
        lines.push(
          `- ${d.deptCode} | ${d.deptName}: MTD ${formatRp(d.mtdActual)} / Target ${formatRp(d.target)} (${Number(d.mtdPct || 0).toFixed(1)}%) | Col J ${formatRp(d.colJ)} | K ${d.colKDisplay}`,
        );
      }
    }
  }

  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const dlUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = dlUrl;
  a.download = `Info_Manager_J370_${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(dlUrl), 1000);
  showToast("Informasi Manager berhasil diunduh.");
}

function openInfoCenterDialog(focusResume = false) {
  if (isOgCapture || !infoCenterDialog) return;
  hoverCard.hidden = true;
  resetWalkJoystick();
  engine?.releaseWalkPointerLock?.();
  syncAnnouncementUI(null);
  syncManagerAnnouncementForm(true);
  renderTop3Performers();
  renderManagerResume();
  if (!infoCenterDialog.open) {
    if (typeof infoCenterDialog.showModal === "function") {
      infoCenterDialog.showModal();
    } else {
      infoCenterDialog.setAttribute("open", "");
    }
  }
  if (focusResume && infoMgrResumeSection && !infoMgrResumeSection.hidden) {
    queueMicrotask(() => {
      infoMgrResumeSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}

function closeInfoCenterDialog() {
  if (!infoCenterDialog?.open) return;
  if (typeof infoCenterDialog.close === "function") {
    infoCenterDialog.close();
  } else {
    infoCenterDialog.removeAttribute("open");
  }
}

function setHoloTab(tab) {
  activeHoloTab = tab === "targets" ? "targets" : "sales";
  const isTargets = activeHoloTab === "targets";
  if (holoTabSales) {
    holoTabSales.classList.toggle("is-active", !isTargets);
    holoTabSales.setAttribute("aria-selected", isTargets ? "false" : "true");
  }
  if (holoTabTargets) {
    holoTabTargets.classList.toggle("is-active", isTargets);
    holoTabTargets.setAttribute("aria-selected", isTargets ? "true" : "false");
  }
  if (holoViewSales) holoViewSales.hidden = isTargets;
  if (holoViewTargets) holoViewTargets.hidden = !isTargets;
}

function renderHoloTargetsTable(targets, acct) {
  if (!holoTargetsTbody) return;
  const rows = Array.isArray(targets) ? targets : [];
  const deptSalesMap =
    acct?.deptSales && typeof acct.deptSales === "object" ? acct.deptSales : {};
  const hasDeptSalesData =
    Boolean(worldData?.masterPenjualanSynced) || Object.keys(deptSalesMap).length > 0;
  const furniproTarget = Number(worldData?.furniproTarget || 40);
  const commserTarget = Number(worldData?.commserTarget || 1_000_000);

  const seenCodes = new Set();
  const displayRows = [];
  for (const t of rows) {
    const code = String(t?.code || "-").trim().toUpperCase();
    seenCodes.add(code);
    displayRows.push({ code, targetPerSmt: Number(t?.targetPerSmt || 0), isExtra: false });
  }
  const extraCodes = Object.keys(deptSalesMap)
    .map((k) => String(k || "").trim().toUpperCase())
    .filter((code) => code && !seenCodes.has(code) && Number(deptSalesMap[code] || 0) !== 0)
    .sort();
  for (const code of extraCodes) {
    displayRows.push({ code, targetPerSmt: 0, isExtra: true });
  }

  holoTargetsTbody.innerHTML = "";
  let totalAchieved = 0;
  let totalPerSmt = 0;

  for (const t of displayRows) {
    const code = t.code;
    const achieved = Number(deptSalesMap[code] || 0);
    const perSmt = t.targetPerSmt;
    totalAchieved += achieved;
    totalPerSmt += perSmt;

    const tr = document.createElement("tr");
    if (achieved === 0 && perSmt === 0) tr.className = "is-zero";

    const tdCode = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "dept-code-badge";
    badge.textContent = code;
    tdCode.appendChild(badge);

    const tdAch = document.createElement("td");
    tdAch.className = "is-num dept-ach-cell";
    tdAch.textContent = hasDeptSalesData ? formatRp(achieved) : "-";

    const tdSmt = document.createElement("td");
    tdSmt.className = "is-num dept-target-cell";
    tdSmt.textContent = formatRp(perSmt);

    const tdPct = document.createElement("td");
    tdPct.className = "is-num";
    const pctSpan = document.createElement("span");
    if (perSmt > 0 && hasDeptSalesData) {
      const rawPct = (achieved / perSmt) * 100;
      const pctLabel =
        rawPct > 0 && rawPct < 10 ? rawPct.toFixed(1) : String(Math.round(rawPct));
      pctSpan.className = `dept-pct-badge${rawPct >= 100 ? " is-hit" : rawPct <= 0 ? " is-muted" : ""}`;
      pctSpan.textContent = `${pctLabel}%`;
    } else {
      pctSpan.className = "dept-pct-badge is-muted";
      pctSpan.textContent = "-";
    }
    tdPct.appendChild(pctSpan);

    tr.append(tdCode, tdAch, tdSmt, tdPct);
    holoTargetsTbody.appendChild(tr);
  }

  if (holoTargetsSummary) {
    const baseLine = `Furnipro Target ${furniproTarget} · Comser Target ${formatRp(commserTarget)}`;
    const totalPct = totalPerSmt > 0 ? Math.round((totalAchieved / totalPerSmt) * 100) : 0;
    holoTargetsSummary.textContent = hasDeptSalesData
      ? `${baseLine} · Capaian ${formatRp(totalAchieved)} / ${formatRp(totalPerSmt)} (${totalPct}%)`
      : `${baseLine} · Total ${rows.length} Dept: ${formatRp(totalPerSmt)} / SMT`;
  }
  if (holoTabTargets) {
    holoTabTargets.textContent = `Target & Dept (${rows.length})`;
  }
}

function renderSmtHologramPanel(villagerData) {
  selectedVillagerData = villagerData || null;
  if (!holoPanel) return;

  if (!villagerData || !villagerData.smtAccount || isOgCapture) {
    holoPanel.hidden = true;
    renderSmtDirectoryList(smtSearchInput?.value || "");
    return;
  }

  const acct = villagerData.smtAccount;
  const furniproTarget = Number(worldData?.furniproTarget || 40);
  const commserTarget = Number(worldData?.commserTarget || 1_000_000);
  holoPanel.hidden = false;
  if (smtDirectory) smtDirectory.hidden = true;
  setHoloTab(activeHoloTab);

  holoAvatarWrap.innerHTML = "";
  const fallbackSpan = document.createElement("span");
  fallbackSpan.className = "holo-avatar-fallback";
  fallbackSpan.textContent = getInitials(acct.name);

  if (acct.photoUrl) {
    const img = document.createElement("img");
    img.className = "holo-avatar-img";
    img.alt = acct.name;
    img.referrerPolicy = "no-referrer";
    img.src = acct.photoUrl;
    img.addEventListener("error", () => {
      holoAvatarWrap.innerHTML = "";
      holoAvatarWrap.appendChild(fallbackSpan);
    });
    holoAvatarWrap.appendChild(img);
  } else {
    holoAvatarWrap.appendChild(fallbackSpan);
  }

  const clusterLabel = normalizeClusterLabel(acct.cluster);
  const smtMonthlyTarget = getSmtMonthlyTarget(acct, worldData);
  const deptSalesMap = acct.deptSales && typeof acct.deptSales === "object" ? acct.deptSales : {};
  const deptSalesTotal = Object.values(deptSalesMap).reduce((sum, v) => sum + (Number(v) || 0), 0);
  const smtActualMonthly =
    Math.max(Number(acct.totalWeeklySales || 0), deptSalesTotal) || Number(acct.clusterSales || 0);
  const monthlyPct = smtMonthlyTarget > 0 ? Math.round((smtActualMonthly / smtMonthlyTarget) * 100) : null;

  holoNik.textContent = clusterLabel ? `NIK ${acct.nik} · CLUSTER ${clusterLabel}` : `NIK ${acct.nik}`;
  holoName.textContent = acct.name;
  holoSummarySub.textContent = acct.bestWeekLabel
    ? `${acct.activeWeeksCount}/6 minggu aktif · Puncak ${acct.bestWeekLabel}`
    : `${acct.activeWeeksCount}/6 minggu aktif`;

  if (holoEditCharBtn) {
    const isSameSigned = Boolean(
      smtAuthSession && smtAuthSession.role === "smt" && smtAuthSession.nik === acct.nik,
    );
    holoEditCharBtn.textContent = isSameSigned ? "Edit Karakter Saya" : "Ubah Karakter";
  }

  const furniproVal = acct.furnipro ?? 0;
  const commserVal = acct.commser ?? 0;
  const kpis = [
    {
      label: "FURNIPRO",
      text: acct.furnipro !== null ? NUM_ID.format(acct.furnipro) : "-",
      isNeg: furniproVal < 0,
      targetText: `Target: ${NUM_ID.format(furniproTarget)}`,
      pct: furniproTarget > 0 ? Math.round((furniproVal / furniproTarget) * 100) : null,
    },
    {
      label: "COMMSER",
      text: formatRp(acct.commser),
      isNeg: commserVal < 0,
      targetText: `Target: ${formatRp(commserTarget)}`,
      pct: commserTarget > 0 ? Math.round((commserVal / commserTarget) * 100) : null,
    },
    {
      label: "FURNITURE",
      text: formatRp(acct.furniture),
      isNeg: (acct.furniture ?? 0) < 0,
      targetText: null,
      pct: null,
    },
    {
      label: "ACCESSORIS",
      text: formatRp(acct.accessoris),
      isNeg: (acct.accessoris ?? 0) < 0,
      targetText: null,
      pct: null,
    },
  ];
  holoKpiGrid.innerHTML = "";
  for (const k of kpis) {
    const card = document.createElement("div");
    card.className = `holo-kpi-card${k.isNeg ? " is-neg" : ""}`;
    const lbl = document.createElement("div");
    lbl.className = "holo-kpi-label";
    lbl.textContent = k.label;
    const val = document.createElement("div");
    val.className = "holo-kpi-value";
    val.textContent = k.text;
    card.append(lbl, val);

    if (k.targetText !== null && k.pct !== null) {
      const targetRow = document.createElement("div");
      targetRow.className = "holo-kpi-target-row";
      const tLbl = document.createElement("span");
      tLbl.textContent = k.targetText;
      const pctBadge = document.createElement("span");
      pctBadge.className = `holo-kpi-pct${k.pct >= 100 ? " is-hit" : ""}`;
      pctBadge.textContent = `${k.pct}%`;
      targetRow.append(tLbl, pctBadge);

      const track = document.createElement("div");
      track.className = "holo-kpi-track";
      const fill = document.createElement("div");
      fill.className = `holo-kpi-fill${k.pct >= 100 ? " is-hit" : ""}`;
      fill.style.width = `${Math.max(0, Math.min(100, k.pct))}%`;
      track.appendChild(fill);
      card.append(targetRow, track);
    }

    holoKpiGrid.appendChild(card);
  }

  // Cluster Target (NEW COMER, RUPA-RUPA, APS, REGULER) + 80% Furniture / 20% Accessoris status pill
  if (holoMainTargets) {
    const mainList = Array.isArray(worldData?.smtMainTargets) ? worldData.smtMainTargets : [];
    const furnVal = Number(acct.furniture || 0);
    const accVal = Number(acct.accessoris || 0);
    const mainFurn = mainList.find((t) => /FURN/i.test(t.label) && !/PRO/i.test(t.label));
    const mainAcc = mainList.find((t) => /ACC/i.test(t.label));
    const furnTarget80 = mainFurn?.value > 0 ? mainFurn.value : Math.round(smtMonthlyTarget * 0.8);
    const accTarget20 = mainAcc?.value > 0 ? mainAcc.value : Math.round(smtMonthlyTarget * 0.2);
    const mixMet =
      furnTarget80 > 0 && accTarget20 > 0
        ? furnVal >= furnTarget80 && accVal >= accTarget20
        : furnVal > 0 && accVal > 0 && (furnVal / (furnVal + accVal) >= 0.8 || accVal / (furnVal + accVal) >= 0.2);

    holoMainTargets.innerHTML = "";
    if (smtMonthlyTarget > 0) {
      const ownPill = document.createElement("span");
      ownPill.className = "holo-cluster-target-pill";
      ownPill.textContent = `Target ${clusterLabel || "SMT"}: ${formatRp(smtMonthlyTarget)}${monthlyPct !== null ? ` (${monthlyPct}%)` : ""}`;
      holoMainTargets.appendChild(ownPill);
    }
    const clusterTargetsMap = getClusterTargetsMap(worldData);
    for (const cname of ["REGULER", "APS", "NEW COMER", "RUPA-RUPA"]) {
      const cval = Number(clusterTargetsMap[cname] || 0);
      if (!cval) continue;
      const chip = document.createElement("span");
      chip.className = `holo-main-chip${clusterLabel === cname ? " is-active" : ""}`;
      chip.textContent = `${cname}: ${Math.round(cval / 1_000_000)} Jt`;
      holoMainTargets.appendChild(chip);
    }
    const mixPill = document.createElement("span");
    mixPill.className = `holo-mix-pill ${mixMet ? "is-hit" : "is-miss"}`;
    mixPill.textContent = `80% Furn / 20% Acc: ${mixMet ? "Tercapai" : "Belum Tercapai"}`;
    holoMainTargets.appendChild(mixPill);
    holoMainTargets.hidden = false;
  }

  holoWeeklyTotal.textContent = formatRp(acct.totalWeeklySales || 0);
  holoWeeklyBars.innerHTML = "";
  const weekly = Array.isArray(acct.weeks)
    ? acct.weeks
    : Array.isArray(acct.weeklySales)
      ? acct.weeklySales
      : [];
  const weeklyTargets = Array.isArray(worldData?.weeklyTargets) ? worldData.weeklyTargets : [];
  const perSmtWeeklyTargets = Array.isArray(acct?.weeklyTargets) && acct.weeklyTargets.length >= 6
    ? acct.weeklyTargets
    : null;
  let maxWeekVal = 1;
  weekly.forEach((w, idx) => {
    const s = w?.sales || 0;
    const wt = Number(perSmtWeeklyTargets?.[idx] || weeklyTargets[idx] || 0);
    if (s > maxWeekVal) maxWeekVal = s;
    if (wt > maxWeekVal) maxWeekVal = wt;
  });

  weekly.forEach((w, idx) => {
    const sales = w?.sales || 0;
    const wTarget = Number(perSmtWeeklyTargets?.[idx] || weeklyTargets[idx] || 0);
    const pct = sales > 0 ? Math.max(4, Math.round((sales / maxWeekVal) * 100)) : 0;
    const isHit = wTarget > 0 ? sales >= wTarget : Boolean(acct.bestWeekLabel && w.label === acct.bestWeekLabel && sales > 0);

    const row = document.createElement("div");
    row.className = `holo-week-row${isHit ? " is-best" : ""}${sales === 0 ? " is-zero" : ""}`;

    const lbl = document.createElement("span");
    lbl.className = "holo-week-lbl";
    lbl.textContent = wTarget > 0 ? `${w.label} (${Math.round((sales / wTarget) * 100)}%)` : w.label;

    const track = document.createElement("div");
    track.className = "holo-week-track";
    const fill = document.createElement("div");
    fill.className = "holo-week-fill";
    fill.style.width = `${pct}%`;
    track.appendChild(fill);

    const val = document.createElement("span");
    val.className = "holo-week-val";
    val.textContent = sales > 0 ? formatRp(sales) : "Rp 0";

    row.append(lbl, track, val);
    holoWeeklyBars.appendChild(row);
  });

  const targets = Array.isArray(worldData?.smtTargets) ? worldData.smtTargets : [];
  renderHoloTargetsTable(targets, acct);
  if (targets.length > 0 || smtMonthlyTarget > 0) {
    const totalTargetPerSmt = targets.reduce((sum, t) => sum + Number(t?.targetPerSmt || 0), 0);
    const deptSalesEntries = Object.values(acct.deptSales || {});
    const totalDeptAch = deptSalesEntries.reduce((sum, v) => sum + (Number(v) || 0), 0);
    const hasDeptSync = Boolean(worldData?.masterPenjualanSynced) || deptSalesEntries.length > 0;
    const clusterFoot = smtMonthlyTarget > 0
      ? `Target ${clusterLabel || "SMT"}: ${formatRp(smtMonthlyTarget)}${monthlyPct !== null ? ` (${monthlyPct}%)` : ""} · `
      : "";
    holoTargetFoot.textContent = hasDeptSync
      ? `${clusterFoot}Capaian Dept: ${formatRp(totalDeptAch)} / ${formatRp(totalTargetPerSmt)} · Furnipro ${furniproTarget} · Comser ${formatRp(commserTarget)}.`
      : `${clusterFoot}Target ${targets.length} Dept: ${formatRp(totalTargetPerSmt)} · Furnipro ${furniproTarget} · Comser ${formatRp(commserTarget)}.`;
    holoTargetFoot.hidden = false;
  } else {
    holoTargetFoot.hidden = true;
  }

  renderSmtDirectoryList(smtSearchInput?.value || "");
}

holoTabSales?.addEventListener("click", () => setHoloTab("sales"));
holoTabTargets?.addEventListener("click", () => setHoloTab("targets"));

function populateSmtDatalist() {
  if (!smtNamesDatalist) return;
  const seen = new Set();
  const names = [];
  const addName = (raw) => {
    const clean = String(raw || "").trim();
    if (!clean) return;
    const key = clean.toUpperCase();
    if (seen.has(key)) return;
    seen.add(key);
    names.push(clean);
  };
  const loginNames = Array.isArray(worldData?.smtLoginNames) ? worldData.smtLoginNames : [];
  for (const n of loginNames) addName(n);
  const villagers = Array.isArray(worldData?.villagers) ? worldData.villagers : [];
  for (const v of villagers) {
    addName(v?.smtAccount?.name || v?.name);
    if (Array.isArray(v?.smtAccount?.aliases)) {
      for (const a of v.smtAccount.aliases) addName(a);
    }
  }
  smtNamesDatalist.innerHTML = "";
  for (const name of names) {
    const opt = document.createElement("option");
    opt.value = name;
    smtNamesDatalist.appendChild(opt);
  }
}

function renderSmtDirectoryList(query = "") {
  if (!smtDirectoryList) return;
  const q = String(query || "").trim().toLowerCase();
  const villagers = Array.isArray(worldData?.villagers) ? worldData.villagers : [];
  const filtered = villagers.filter((v) => {
    if (!q) return true;
    const acct = v.smtAccount;
    return (
      String(v.name || "").toLowerCase().includes(q) ||
      String(acct?.nik || "").toLowerCase().includes(q) ||
      String(acct?.cluster || "").toLowerCase().includes(q)
    );
  });

  smtDirectoryList.innerHTML = "";
  for (const v of filtered) {
    const acct = v.smtAccount;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `smt-dir-item${selectedVillagerData?.id === v.id ? " is-active" : ""}`;

    const main = document.createElement("div");
    main.className = "smt-dir-main";
    const nameEl = document.createElement("div");
    nameEl.className = "smt-dir-name";
    nameEl.textContent = acct ? `${acct.nik} · ${acct.name}` : v.name;
    const metaEl = document.createElement("div");
    metaEl.className = "smt-dir-meta";
    if (acct) {
      const clName = normalizeClusterLabel(acct.cluster);
      const clTarget = getSmtMonthlyTarget(acct, worldData);
      const clTag = clName ? `${clName}${clTarget > 0 ? ` (${Math.round(clTarget / 1_000_000)} Jt)` : ""} · ` : "";
      metaEl.textContent = `${clTag}Furnipro ${acct.furnipro ?? 0} · ${acct.activeWeeksCount} minggu`;
    } else {
      metaEl.textContent = "Akun SMT";
    }
    main.append(nameEl, metaEl);

    const salesEl = document.createElement("div");
    salesEl.className = "smt-dir-sales";
    salesEl.textContent = acct ? formatRp(acct.totalWeeklySales) : "-";

    btn.append(main, salesEl);
    btn.addEventListener("click", () => {
      hoverCard.hidden = true;
      engine?.selectCharacterById?.(v.id, true);
    });
    smtDirectoryList.appendChild(btn);
  }
}

function stepSelectedCharacter(delta) {
  const villagers = Array.isArray(worldData?.villagers) ? worldData.villagers : [];
  if (villagers.length === 0) return;
  const curIdx = selectedVillagerData
    ? villagers.findIndex((v) => v.id === selectedVillagerData.id)
    : -1;
  const nextIdx =
    curIdx < 0 ? 0 : (curIdx + delta + villagers.length) % villagers.length;
  engine?.selectCharacterById?.(villagers[nextIdx].id, true);
}

holoPrevBtn?.addEventListener("click", () => stepSelectedCharacter(-1));
holoNextBtn?.addEventListener("click", () => stepSelectedCharacter(1));
holoCloseBtn?.addEventListener("click", () => {
  engine?.clearCharacterSelection?.();
});
holoBuildingBtn?.addEventListener("click", () => {
  const bId = selectedVillagerData?.smtAccount?.buildingId;
  if (bId) {
    engine?.focusCreationById?.(bId);
    showToast(`Gedung ${selectedVillagerData.smtAccount.displayName}`);
  }
});

function playVenueSuccessChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const base = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, base + idx * 0.08);
      gain.gain.setValueAtTime(0.001, base + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.09, base + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, base + idx * 0.08 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(base + idx * 0.08);
      osc.stop(base + idx * 0.08 + 0.26);
    });
    setTimeout(() => {
      try {
        ctx.close();
      } catch {
        // ignore
      }
    }, 1000);
  } catch {
    // ignore WebAudio restrictions
  }
}

function getMergedVenueHistory(accountKey) {
  const serverList = Array.isArray(worldData?.venuePurchasesByNik?.[accountKey])
    ? worldData.venuePurchasesByNik[accountKey]
    : [];
  const localList = Array.isArray(localVenuePurchasesByNik?.[accountKey])
    ? localVenuePurchasesByNik[accountKey]
    : [];
  const merged = [];
  const seenIds = new Set();
  for (const item of [...localList, ...serverList]) {
    if (!item || !item.id || seenIds.has(item.id)) continue;
    seenIds.add(item.id);
    merged.push(item);
  }
  merged.sort((a, b) => (Number(b.purchasedAt) || 0) - (Number(a.purchasedAt) || 0));
  return merged;
}

function getActiveBuyerFinance() {
  if (!smtAuthSession) {
    return {
      signedIn: false,
      isManager: false,
      accountKey: "",
      buyerLabel: "Belum Login (Masuk Akun SMT terlebih dahulu)",
      furnipro: 0,
      eligible: false,
      salesTotal: 0,
      totalSpent: 0,
      remainingBalance: 0,
      history: [],
    };
  }
  if (smtAuthSession.role === "manager") {
    const history = getMergedVenueHistory("MANAGER");
    return {
      signedIn: true,
      isManager: true,
      accountKey: "MANAGER",
      buyerLabel: `${smtAuthSession.name} (Manager · Akses VIP)`,
      furnipro: 999,
      eligible: true,
      salesTotal: 0,
      totalSpent: 0,
      remainingBalance: Number.MAX_SAFE_INTEGER,
      history,
    };
  }

  const cleanNik = String(smtAuthSession.nik || "").replace(/[^0-9]/g, "").trim();
  const villager = (worldData?.villagers || []).find(
    (v) => String(v?.smtAccount?.nik || "").trim() === cleanNik,
  );
  const acct = villager?.smtAccount || null;
  const furnipro = Number(acct?.furnipro ?? 0);
  const salesTotal = acct
    ? acct.totalWeeklySales > 0
      ? acct.totalWeeklySales
      : Math.max(0, Number(acct.furniture || 0) + Number(acct.accessoris || 0))
    : 0;
  const history = cleanNik ? getMergedVenueHistory(cleanNik) : [];
  const serverSpent = Number(worldData?.venueSpentByNik?.[cleanNik] ?? 0);
  const historySpent = history.reduce((sum, rec) => sum + (Number(rec.price) || 0), 0);
  const totalSpent = Math.max(serverSpent, historySpent);
  const remainingBalance = Math.max(0, salesTotal - totalSpent);

  return {
    signedIn: true,
    isManager: false,
    accountKey: cleanNik,
    buyerLabel: `${smtAuthSession.name} (NIK ${cleanNik})`,
    furnipro,
    eligible: furnipro >= MIN_FURNIPRO_FOR_VENUES,
    salesTotal,
    totalSpent,
    remainingBalance,
    history,
  };
}

function showVenueFeedback(msg, isError = false) {
  if (!venueFeedback) return;
  if (!msg) {
    venueFeedback.textContent = "";
    venueFeedback.hidden = true;
    venueFeedback.classList.remove("is-error", "is-ok");
    return;
  }
  venueFeedback.textContent = msg;
  venueFeedback.hidden = false;
  venueFeedback.classList.toggle("is-error", isError);
  venueFeedback.classList.toggle("is-ok", !isError);
}

function syncVenueTabsUI() {
  const tabs = [
    { el: venueTabFoodcourt, id: "food-court-j370" },
    { el: venueTabCarousel, id: "kuda-putar-j370" },
    { el: venueTabCoaster, id: "roller-coaster-j370" },
    { el: venueTabFishing, id: "wahana-mancing-j370" },
  ];
  for (const t of tabs) {
    if (!t.el) continue;
    const active = t.id === activeVenueId;
    t.el.classList.toggle("is-active", active);
    t.el.setAttribute("aria-selected", active ? "true" : "false");
  }
  if (venueActiveDesc) {
    venueActiveDesc.textContent =
      VENDORS_META[activeVenueId]?.desc || "Food Court & Wahana J370.";
  }
}

function renderVenueDialog() {
  syncVenueTabsUI();
  const fin = getActiveBuyerFinance();

  if (venueBuyerLabel) {
    venueBuyerLabel.textContent = `Akun Aktif: ${fin.buyerLabel}`;
  }
  if (venueFurniproBadge) {
    if (!fin.signedIn) {
      venueFurniproBadge.textContent = "Belum Login";
      venueFurniproBadge.className = "venue-furnipro-badge is-locked";
    } else if (fin.isManager) {
      venueFurniproBadge.textContent = "VIP Manager";
      venueFurniproBadge.className = "venue-furnipro-badge is-ok";
    } else {
      venueFurniproBadge.textContent = fin.eligible
        ? `Furnipro ${fin.furnipro} ✓ (Min ${MIN_FURNIPRO_FOR_VENUES})`
        : `Furnipro ${fin.furnipro} / ${MIN_FURNIPRO_FOR_VENUES} (Belum Cukup)`;
      venueFurniproBadge.className = `venue-furnipro-badge ${fin.eligible ? "is-ok" : "is-locked"}`;
    }
  }

  if (venueWalletTotal) {
    venueWalletTotal.textContent = fin.isManager ? "VIP Manager" : formatRp(fin.salesTotal);
  }
  if (venueWalletSpent) {
    venueWalletSpent.textContent = fin.isManager ? "Rp 0" : formatRp(fin.totalSpent);
  }
  if (venueWalletBalance) {
    venueWalletBalance.textContent = fin.isManager ? "Bebas Akses" : formatRp(fin.remainingBalance);
  }

  if (venueCatalogList) {
    venueCatalogList.innerHTML = "";
    const items = ISLAND_VENUE_CATALOG[activeVenueId] || [];
    for (const item of items) {
      const card = document.createElement("article");
      card.className = "venue-item-card";

      const head = document.createElement("div");
      head.className = "venue-item-head";

      const cat = document.createElement("span");
      cat.className = `venue-cat-badge is-${item.category}`;
      cat.textContent = item.category;

      const price = document.createElement("span");
      price.className = "venue-item-price";
      price.textContent = fin.isManager ? "VIP Gratis" : formatRp(item.price);

      head.append(cat, price);

      const title = document.createElement("div");
      title.className = "venue-item-name";
      title.textContent = item.name;

      const desc = document.createElement("div");
      desc.className = "venue-item-desc";
      desc.textContent = item.desc;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cb-btn cb-btn-primary venue-buy-btn";

      const canAfford = fin.isManager || fin.remainingBalance >= item.price;
      const canBuy = !venuePurchaseBusy && fin.signedIn && fin.eligible && canAfford;

      if (!fin.signedIn) {
        btn.textContent = "Login SMT Dahulu";
        btn.disabled = true;
      } else if (!fin.eligible) {
        btn.textContent = `Perlu Furnipro Min. ${MIN_FURNIPRO_FOR_VENUES}`;
        btn.disabled = true;
      } else if (!canAfford) {
        btn.textContent = "Saldo Sales Kurang";
        btn.disabled = true;
      } else if (venuePurchaseBusy) {
        btn.textContent = "Memproses...";
        btn.disabled = true;
      } else {
        btn.textContent =
          item.category === "makanan"
            ? "Beli & Makan"
            : item.category === "minuman"
              ? "Beli & Minum"
              : "Beli Tiket & Naik Wahana";
        btn.disabled = false;
      }

      btn.addEventListener("click", () => {
        void purchaseVenueCatalogItem(activeVenueId, item);
      });

      card.append(head, title, desc, btn);
      venueCatalogList.appendChild(card);
    }
  }

  if (venueHistoryList) {
    venueHistoryList.innerHTML = "";
    if (!fin.history || fin.history.length === 0) {
      const empty = document.createElement("div");
      empty.className = "venue-history-empty";
      empty.textContent = fin.signedIn
        ? fin.eligible
          ? "Belum ada transaksi jajan atau tiket wahana. Pilih menu/wahana di atas!"
          : `Pencapaian Furnipro Anda ${fin.furnipro} (minimal ${MIN_FURNIPRO_FOR_VENUES} untuk jajan & naik wahana).`
        : "Masuk dengan akun SMT terlebih dahulu untuk menggunakan saldo Koin Sales.";
      venueHistoryList.appendChild(empty);
    } else {
      for (const rec of fin.history.slice(0, 12)) {
        const row = document.createElement("div");
        row.className = "venue-history-row";

        const left = document.createElement("div");
        const dtStr = rec.purchasedAt ? formatDateTimeId(new Date(rec.purchasedAt).toISOString()) : "";
        left.textContent = dtStr ? `${rec.itemName} · ${dtStr}` : rec.itemName;

        const right = document.createElement("strong");
        right.textContent = rec.price > 0 ? `-${formatRp(rec.price)}` : "VIP";

        row.append(left, right);
        venueHistoryList.appendChild(row);
      }
    }
  }
}

async function purchaseVenueCatalogItem(venueId, item) {
  if (venuePurchaseBusy) return;
  if (!smtAuthSession) {
    closeVenueDialog();
    openAuthGate({ showCharStep: false });
    return;
  }

  const fin = getActiveBuyerFinance();
  if (!fin.eligible) {
    showVenueFeedback(
      `Syarat belum terpenuhi: Furnipro Anda ${fin.furnipro} (minimal ${MIN_FURNIPRO_FOR_VENUES} untuk berinteraksi dengan Food Court & Wahana).`,
      true,
    );
    renderVenueDialog();
    return;
  }
  if (!fin.isManager && fin.remainingBalance < item.price) {
    showVenueFeedback(
      `Saldo Koin Sales tidak cukup (Sisa ${formatRp(fin.remainingBalance)}, butuh ${formatRp(item.price)}).`,
      true,
    );
    renderVenueDialog();
    return;
  }

  venuePurchaseBusy = true;
  showVenueFeedback("");
  renderVenueDialog();

  try {
    let resolvedRecord = null;
    let resolvedWorld = null;
    let serverRejectedMsg = "";

    if (!smtAuthSession.viaGas && smtAuthSession.token) {
      const res = await fetch("/api/venue/purchase", {
        method: "POST",
        headers: buildVisitorHeaders({
          "content-type": "application/json",
          "x-meadow-client": "1",
          authorization: `Bearer ${smtAuthSession.token}`,
        }),
        body: JSON.stringify({ venueId, itemId: item.id }),
      }).catch(() => null);

      const data = res ? await readJsonResponseSafe(res) : null;
      if (res && res.ok && data?.ok) {
        resolvedRecord = data.purchase || null;
        resolvedWorld = data.world || null;
      } else if (res && (res.status === 400 || res.status === 403)) {
        serverRejectedMsg = data?.error || "Transaksi ditolak server.";
      } else if (data?.error && res && res.status === 404 && !/not found/i.test(data.error)) {
        serverRejectedMsg = data.error;
      }
    }

    if (serverRejectedMsg) {
      showVenueFeedback(serverRejectedMsg, true);
      return;
    }

    if (!resolvedRecord) {
      resolvedRecord = {
        id: `vp-loc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        venueId,
        itemId: item.id,
        itemName: item.name,
        category: item.category,
        price: fin.isManager ? 0 : item.price,
        purchasedAt: Date.now(),
      };
    }

    const acctKey = fin.accountKey;
    const prevLocal = Array.isArray(localVenuePurchasesByNik[acctKey])
      ? localVenuePurchasesByNik[acctKey]
      : [];
    if (!resolvedWorld || smtAuthSession.viaGas) {
      localVenuePurchasesByNik = {
        ...localVenuePurchasesByNik,
        [acctKey]: [resolvedRecord, ...prevLocal.filter((x) => x.id !== resolvedRecord.id)].slice(0, 50),
      };
      saveLocalVenuePurchases(localVenuePurchasesByNik);
    }

    if (resolvedWorld) {
      applyIncomingWorldSnapshot(resolvedWorld);
    }

    closeVenueDialog();
    engine?.startVenueActivity?.(venueId, item);
    if (venueId === "roller-coaster-j370") {
      playGameSound("ride_launch");
    } else if (venueId === "kuda-putar-j370") {
      playGameSound("carousel");
    } else if (venueId === "wahana-mancing-j370") {
      playGameSound("fish_cast");
    } else {
      playGameSound(item.category === "minuman" ? "drink" : "eat");
    }
    mpClient?.sendEmote(
      venueId === "food-court-j370"
        ? item.category === "minuman"
          ? "drink"
          : "eat"
        : venueId === "wahana-mancing-j370"
          ? "fish_cast"
          : "cheer",
    );

    const successText =
      venueId === "food-court-j370"
        ? `Menikmati ${item.name} di Food Court J370! Tekan [Spasi] suap, [V] ganti kamera, [Esc] keluar.`
        : venueId === "wahana-mancing-j370"
          ? `Mulai memancing di Dermaga J370! Tunggu pelampung bergetar lalu tekan [Spasi] untuk tarik ikan, [V] ganti kamera, [Esc] keluar.`
          : `Sedang naik ${VENDORS_META[venueId]?.title || "Wahana J370"}! Tekan [Spasi] angkat tangan, [V] ganti kamera 1P/3P, [Esc] keluar.`;
    showToast(successText, 5200);
  } finally {
    venuePurchaseBusy = false;
    renderVenueDialog();
  }
}

function openVenueDialog(venueId = activeVenueId) {
  if (isOgCapture || !venueDialog) return;
  if (venueId && ISLAND_VENUE_CATALOG[venueId]) {
    activeVenueId = venueId;
  }
  hoverCard.hidden = true;
  resetWalkJoystick();
  engine?.releaseWalkPointerLock?.();
  showVenueFeedback("");
  renderVenueDialog();
  if (!venueDialog.open) {
    if (typeof venueDialog.showModal === "function") {
      venueDialog.showModal();
    } else {
      venueDialog.setAttribute("open", "");
    }
  }
}

function closeVenueDialog() {
  if (!venueDialog?.open) return;
  if (typeof venueDialog.close === "function") {
    venueDialog.close();
  } else {
    venueDialog.removeAttribute("open");
  }
}

smtDockToggleBtn?.addEventListener("click", () => {
  if (!smtDirectory) return;
  const willOpen = smtDirectory.hidden;
  smtDirectory.hidden = !willOpen;
  if (willOpen) {
    renderSmtDirectoryList(smtSearchInput?.value || "");
    if (window.innerWidth > 640) {
      smtSearchInput?.focus({ preventScroll: true });
    }
  }
});

smtDirCloseBtn?.addEventListener("click", () => {
  if (smtDirectory) smtDirectory.hidden = true;
});

smtSearchInput?.addEventListener("input", () => {
  renderSmtDirectoryList(smtSearchInput.value);
});

engine = createMeadowWorldEngine(
  worldCanvas,
  {
    onHoverCharacter(villager, clientX, clientY) {
      if (!villager || isOgCapture || (activeInteractionPrompt && engine?.isFirstPerson?.())) {
        hoveringChar = false;
        return;
      }
      hoveringChar = true;
      const acct = villager.smtAccount;
      hoverName.textContent = acct ? `${acct.nik} · ${acct.name}` : villager.name;
      if (acct) {
        hoverFeed.textContent = `Sales W1–W6: ${formatRp(acct.totalWeeklySales)}`;
        hoverFeed.hidden = false;
        hoverStatus.textContent = "Klik karakter untuk tampilkan 3D Hologram";
      } else {
        hoverFeed.hidden = true;
        hoverStatus.textContent = "Klik karakter";
      }
      hoverCard.style.left = `${clientX}px`;
      hoverCard.style.top = `${clientY}px`;
      hoverCard.hidden = false;
    },
    onHoverCreation(creation, clientX, clientY, reading) {
      if (hoveringChar) return;
      if (
        !creation ||
        isOgCapture ||
        (activeInteractionPrompt && engine?.isFirstPerson?.())
      ) {
        hoverCard.hidden = true;
        return;
      }
      hoverName.textContent = creation.name;
      if (reading?.summary) {
        hoverFeed.textContent = reading.summary;
        hoverFeed.hidden = false;
      } else if (creation.smtAccount) {
        hoverFeed.textContent = `Furnipro ${creation.smtAccount.furnipro ?? 0} · W1–W6 ${formatRp(creation.smtAccount.totalWeeklySales)}`;
        hoverFeed.hidden = false;
      } else {
        hoverFeed.hidden = true;
      }
      hoverStatus.textContent = creation.description || creation.behavior?.statusLine || "";
      hoverCard.style.left = `${clientX}px`;
      hoverCard.style.top = `${clientY}px`;
      hoverCard.hidden = false;
    },
    onSelectCharacter(villagerData) {
      renderSmtHologramPanel(villagerData);
    },
    onSelectCreation(creation, reading) {
      if (!creation || isOgCapture) return;
      if (creation.id === "pusat-informasi-j370") {
        openInfoCenterDialog();
        return;
      }
      if (
        creation.id === "food-court-j370" ||
        creation.id === "kuda-putar-j370" ||
        creation.id === "roller-coaster-j370" ||
        creation.id === "wahana-mancing-j370"
      ) {
        openVenueDialog(creation.id);
        return;
      }
      if (creation.smtAccount && worldData?.villagers) {
        const matchChar = worldData.villagers.find(
          (v) => v.smtAccount?.nik === creation.smtAccount.nik || v.id === creation.smtAccount.villagerId,
        );
        if (matchChar) {
          engine?.selectCharacterById?.(matchChar.id, false);
        }
      }
      const baseDesc = creation.description || creation.behavior?.statusLine || "";
      const detail = reading?.summary
        ? baseDesc
          ? `${reading.summary} · ${baseDesc}`
          : reading.summary
        : baseDesc;
      showToast(detail ? `${creation.name} — ${detail}` : creation.name);
    },
    onOpenInfoCenter() {
      openInfoCenterDialog();
    },
    onOpenVenue(creation) {
      openVenueDialog(creation?.id || "food-court-j370");
    },
    onInteractiveEvent(_creation, message) {
      if (!message || isOgCapture) return;
      showToast(message);
    },
    onDragModeChange(mode) {
      syncCameraModeUI(mode);
    },
    onIntroDemoStep(mode) {
      triggerCameraButtonClickFX(mode);
    },
    onCameraChange(camState) {
      if (recenterCompass && typeof camState?.azDeltaFromHome === "number") {
        const deg = ((camState.azDeltaFromHome * 180) / Math.PI).toFixed(1);
        recenterCompass.setAttribute("transform", `rotate(${deg} 12 12)`);
      }
    },
    onInteractionPromptChange(promptInfo) {
      activeInteractionPrompt = promptInfo || null;
      if (!interactPromptBtn) return;
      if (!promptInfo || isOgCapture) {
        interactPromptBtn.hidden = true;
        return;
      }
      if (interactKeyEl) {
        interactKeyEl.textContent = promptInfo.keyHint || "E";
      }
      if (interactLabelEl) {
        interactLabelEl.textContent = promptInfo.label || "Interaksi";
      }
      interactPromptBtn.hidden = false;
      if (engine?.isFirstPerson?.()) {
        hoverCard.hidden = true;
      }
    },
    onLocalEmote(kind) {
      mpClient?.sendEmote(kind);
    },
    onInteriorChange(roomInfo) {
      if (roomInfo) {
        document.body.dataset.inInterior = "1";
      } else {
        delete document.body.dataset.inInterior;
      }
      hoverCard.hidden = true;
      mpClient?.forcePoseSync();
    },
    onVenueActivityChange(state) {
      renderVenueImmersionHud(state);
      mpClient?.forcePoseSync();
    },
  },
  { ogMode: isOgCapture },
);

window.__geminIslandCam = () => engine.getCameraState();
window.__geminIslandEngine = engine;
window.__geminIslandAuthSession = () => smtAuthSession;

interactPromptBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  engine?.triggerActiveInteraction?.();
  interactPromptBtn.blur();
});

function syncAuthButtonUI() {
  if (avatarBtnLabel) {
    if (smtAuthSession?.name) {
      const first = String(smtAuthSession.name).trim().split(/\s+/)[0] || "SMT";
      avatarBtnLabel.textContent = `Karakter: ${first}`;
    } else {
      avatarBtnLabel.textContent = "Ubah Karakter";
    }
  }
  if (managerInfoBtn) {
    managerInfoBtn.hidden = smtAuthSession?.role !== "manager";
  }
  if (mgrResumeBtn) {
    mgrResumeBtn.hidden = smtAuthSession?.role !== "manager";
  }
  if (playerActionBar) {
    playerActionBar.hidden = isOgCapture || !enteredWorld || !smtAuthSession || Boolean(activeVenueHudState);
  }
  if (accountSwitchBtn) {
    accountSwitchBtn.hidden = !smtAuthSession || isOgCapture;
    if (accountSwitchLabel && smtAuthSession) {
      accountSwitchLabel.textContent =
        smtAuthSession.role === "manager" ? "Keluar Manager" : "Ganti Akun";
    }
  }
  if (smtAuthSession?.avatar) {
    syncAvatarSwatchDot(smtAuthSession.avatar);
  }
  if (holoEditCharBtn && selectedVillagerData?.smtAccount) {
    const isSame =
      smtAuthSession &&
      smtAuthSession.role === "smt" &&
      smtAuthSession.nik === selectedVillagerData.smtAccount.nik;
    holoEditCharBtn.textContent = isSame ? "Edit Karakter Saya" : "Ubah Karakter";
  }
  syncManagerAnnouncementForm(false);
  renderManagerResume();
  if (venueDialog?.open) {
    renderVenueDialog();
  }
  syncWalkJoystickVisibility();
  requestAnimationFrame(() => moveSidebarIndicatorTo(activeSidebarTargetBtn || getCameraModeButton(currentCamMode)));
}

function getVillagerSavedAvatar(villagerId) {
  if (!villagerId) return smtAuthSession?.avatar || null;
  const v = (worldData?.villagers || []).find((item) => item.id === villagerId);
  return v?.avatar || smtAuthSession?.avatar || null;
}

function applyAuthSessionToEngine() {
  if (!engine) return;
  if (!smtAuthSession) {
    engine.setControlledAccount?.(null);
    mpClient?.sendProfile({
      ...(engine.getLocalAppearance?.() || {}),
      villagerId: null,
    });
    return;
  }
  const effectiveApp = {
    ...(smtAuthSession.avatar || engine.getLocalAppearance?.() || {}),
    name: smtAuthSession.name,
  };
  engine.setControlledAccount?.({
    role: smtAuthSession.role,
    nik: smtAuthSession.nik,
    name: smtAuthSession.name,
    villagerId: smtAuthSession.villagerId || null,
  });
  engine.setLocalAppearance?.(effectiveApp);
  if (smtAuthSession.villagerId) {
    engine.setVillagerAppearance?.(smtAuthSession.villagerId, effectiveApp);
  }
  syncAvatarSwatchDot(effectiveApp);
  mpClient?.sendProfile({
    ...effectiveApp,
    name: smtAuthSession.name,
    villagerId: smtAuthSession.villagerId || null,
  });
}

function openAuthGate({ showCharStep = false } = {}) {
  if (isOgCapture || !authGateOverlay) return;
  enteredWorld = false;
  pendingGateBuilderEntry = false;
  authGateOverlay.hidden = false;
  syncWalkJoystickVisibility();
  syncAnnouncementUI(null);
  syncGateManagerUI();
  if (showCharStep && smtAuthSession) {
    if (gateLoginStep) gateLoginStep.hidden = true;
    if (gateCharStep) gateCharStep.hidden = false;
    if (gateWelcomeRole) {
      gateWelcomeRole.textContent =
        smtAuthSession.role === "manager"
          ? "AKUN MANAGER TERVERIFIKASI"
          : `AKUN SMT TERVERIFIKASI · NIK ${smtAuthSession.nik}`;
    }
    if (gateWelcomeName) gateWelcomeName.textContent = smtAuthSession.name;
    if (gateWelcomeSub) {
      gateWelcomeSub.textContent =
        smtAuthSession.role === "manager"
          ? "Pilih tampilan karakter Manager Anda lalu masuk untuk mengelola informasi J370 & bergerak bebas di pulau."
          : "Pilih atau ubah warna kulit, rambut, topi, baju & aksesori karakter Anda sebelum masuk & bergerak bebas di Island of J370.";
    }
  } else {
    if (gateLoginStep) gateLoginStep.hidden = false;
    if (gateCharStep) gateCharStep.hidden = true;
    setGateTab(gateTabMode);
  }
}

function completeGateEntry() {
  if (!smtAuthSession) return;
  pendingGateBuilderEntry = false;
  enteredWorld = true;
  if (authGateOverlay) authGateOverlay.hidden = true;
  syncAuthButtonUI();
  applyAuthSessionToEngine();
  syncAnnouncementUI(null);

  if (smtAuthSession.role === "manager") {
    engine?.focusPlazaAndInfoCenter?.();
    showToast(
      `Masuk sebagai ${smtAuthSession.name}. Gerak bebas dengan WASD/Panah/Spasi · Klik Info & Kumpul untuk mengirim pengumuman.`,
      5200,
    );
  } else if (worldData?.announcement?.gatherRequired) {
    engine?.focusPlazaAndInfoCenter?.();
    showToast(
      `Info Manager aktif: "${worldData.announcement.title}" — Harap kumpul di Area Tengah & buka Pusat Informasi J370!`,
      5600,
    );
  } else {
    showToast(
      `Selamat datang ${smtAuthSession.name}! Gerak bebas pakai WASD / Panah / Spasi · [E] di dekat Pusat Informasi J370.`,
      5000,
    );
  }
}

function setGateTab(mode) {
  gateTabMode = mode === "manager" ? "manager" : "smt";
  const isMgr = gateTabMode === "manager";
  if (gateTabSmt) {
    gateTabSmt.classList.toggle("is-active", !isMgr);
    gateTabSmt.setAttribute("aria-selected", isMgr ? "false" : "true");
  }
  if (gateTabManager) {
    gateTabManager.classList.toggle("is-active", isMgr);
    gateTabManager.setAttribute("aria-selected", isMgr ? "true" : "false");
  }
  if (gateSmtForm) gateSmtForm.hidden = isMgr;
  if (gateManagerForm) gateManagerForm.hidden = !isMgr;
  showGateSmtError("");
  showGateManagerError("");
}

function syncGateManagerUI() {
  const setupNeeded = Boolean(worldData?.managerSetupRequired);
  if (gateManagerSetupNote) gateManagerSetupNote.hidden = !setupNeeded;
  if (gateManagerPwLabel) {
    gateManagerPwLabel.textContent = setupNeeded
      ? "Buat Passcode Manager Baru (min. 6 karakter)"
      : "Passcode Manager";
  }
  if (gateManagerPassword) {
    gateManagerPassword.placeholder = setupNeeded
      ? "Buat passcode rahasia (6–64 karakter)"
      : "Masukkan Passcode Manager";
  }
  if (gateManagerSubmitBtn) {
    gateManagerSubmitBtn.textContent = setupNeeded
      ? "Buat Passcode & Masuk Manager"
      : "Masuk sebagai Manager";
  }
}

function showGateSmtError(msg) {
  if (!gateSmtError) return;
  gateSmtError.textContent = msg || "";
  gateSmtError.hidden = !msg;
}

function showGateManagerError(msg) {
  if (!gateManagerError) return;
  gateManagerError.textContent = msg || "";
  gateManagerError.hidden = !msg;
}

gateTabSmt?.addEventListener("click", () => setGateTab("smt"));
gateTabManager?.addEventListener("click", () => setGateTab("manager"));

gateSmtTogglePw?.addEventListener("click", () => {
  if (!gateSmtPassword) return;
  const showPw = gateSmtPassword.type === "password";
  gateSmtPassword.type = showPw ? "text" : "password";
  gateSmtTogglePw.textContent = showPw ? "Sembunyi" : "Lihat";
});

gateManagerTogglePw?.addEventListener("click", () => {
  if (!gateManagerPassword) return;
  const showPw = gateManagerPassword.type === "password";
  gateManagerPassword.type = showPw ? "text" : "password";
  gateManagerTogglePw.textContent = showPw ? "Sembunyi" : "Lihat";
});

// Prevent keyboard movement inside Auth Gate & Info Center modal
authGateOverlay?.addEventListener("keydown", (e) => e.stopPropagation());
authGateOverlay?.addEventListener("keyup", (e) => e.stopPropagation());
infoCenterDialog?.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") e.stopPropagation();
});
infoCenterDialog?.addEventListener("keyup", (e) => {
  if (e.key !== "Escape") e.stopPropagation();
});
venueDialog?.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") e.stopPropagation();
});
venueDialog?.addEventListener("keyup", (e) => {
  if (e.key !== "Escape") e.stopPropagation();
});

function getAppsScriptConfigUrl() {
  const raw = window.__ISLAND_J370_CONFIG__?.APPS_SCRIPT_URL;
  return typeof raw === "string" && /^https:\/\/script\.google\.com\//i.test(raw.trim())
    ? raw.trim()
    : "";
}

async function readJsonResponseSafe(res) {
  try {
    const text = await res.text();
    if (!text) return null;
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

async function callAppsScriptPost(payload) {
  const gasUrl = getAppsScriptConfigUrl();
  if (!gasUrl) return null;
  const ac = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = ac ? setTimeout(() => ac.abort(), 10000) : null;
  try {
    const res = await fetch(gasUrl, {
      method: "POST",
      headers: { "content-type": "text/plain;charset=utf-8" },
      redirect: "follow",
      body: JSON.stringify(payload),
      ...(ac ? { signal: ac.signal } : {}),
    });
    if (!res.ok) return null;
    return await readJsonResponseSafe(res);
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function findVillagerIdForSmt(nik, name) {
  const cleanNik = String(nik || "").replace(/[^0-9]/g, "").trim();
  const cleanName = String(name || "").trim().toUpperCase();
  const villagers = worldData?.villagers || [];
  const byNik = villagers.find((v) => String(v.smtAccount?.nik || "").trim() === cleanNik);
  if (byNik) return byNik.id;
  if (cleanName) {
    const byName = villagers.find(
      (v) => String(v.smtAccount?.name || v.name || "").trim().toUpperCase() === cleanName,
    );
    if (byName) return byName.id;
  }
  return cleanNik ? `smt-char-${cleanNik}` : null;
}

async function authenticateSmtWithFallback(username, password) {
  let res = null;
  let data = null;
  let networkFailed = false;
  try {
    res = await fetch("/api/smt/login", {
      method: "POST",
      headers: buildVisitorHeaders({
        "content-type": "application/json",
        "x-meadow-client": "1",
      }),
      body: JSON.stringify({ username, password }),
    });
    data = await readJsonResponseSafe(res);
  } catch {
    networkFailed = true;
  }

  if (res && res.ok && data?.ok && data?.token) {
    return {
      ok: true,
      token: data.token,
      nik: data.nik,
      name: data.name,
      villagerId: data.villagerId || findVillagerIdForSmt(data.nik, data.name),
      avatar: data.avatar,
      viaGas: false,
    };
  }

  const serverDown =
    networkFailed ||
    !res ||
    res.status >= 500 ||
    res.status === 404 ||
    !data;

  if (!serverDown && data?.error) {
    return { ok: false, error: data.error };
  }

  if (serverDown) {
    const gasRes = await callAppsScriptPost({
      action: "login",
      username,
      password,
    });
    if (gasRes?.ok && gasRes.nik && gasRes.name) {
      const villagerId = findVillagerIdForSmt(gasRes.nik, gasRes.name);
      const localV = (worldData?.villagers || []).find((v) => v.id === villagerId);
      return {
        ok: true,
        token: "gas-fallback",
        nik: String(gasRes.nik),
        name: String(gasRes.name),
        villagerId,
        avatar: gasRes.avatar || localV?.avatar || engine?.getLocalAppearance?.(),
        viaGas: true,
      };
    }
    if (gasRes && gasRes.ok === false && gasRes.error) {
      return { ok: false, error: gasRes.error };
    }
    return {
      ok: false,
      error: res
        ? `Server API bermasalah (HTTP ${res.status}). Coba lagi beberapa saat.`
        : "Gagal terhubung ke server & Apps Script. Periksa koneksi Anda.",
    };
  }

  return { ok: false, error: data?.error || "Username NAMA SMT atau NIK tidak sesuai." };
}

gateSmtForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = gateSmtUsername?.value?.trim() || "";
  const password = gateSmtPassword?.value?.trim() || "";
  if (!username || !password) {
    showGateSmtError("Isi Username (NAMA SMT) dan Password (NIK).");
    return;
  }
  showGateSmtError("");
  if (gateSmtSubmitBtn) {
    gateSmtSubmitBtn.disabled = true;
    gateSmtSubmitBtn.textContent = "Memeriksa Akun SMT...";
  }
  try {
    const authRes = await authenticateSmtWithFallback(username, password);
    if (!authRes.ok) {
      showGateSmtError(authRes.error || "Username NAMA SMT atau NIK tidak sesuai.");
      return;
    }
    smtAuthSession = {
      role: "smt",
      token: authRes.token,
      nik: authRes.nik,
      name: authRes.name,
      villagerId: authRes.villagerId || null,
      avatar: authRes.avatar,
      viaGas: Boolean(authRes.viaGas),
    };
    if (gateSmtPassword) gateSmtPassword.value = "";
    syncAuthButtonUI();
    openAuthGate({ showCharStep: true });
  } catch {
    showGateSmtError("Gagal terhubung ke server. Coba lagi.");
  } finally {
    if (gateSmtSubmitBtn) {
      gateSmtSubmitBtn.disabled = false;
      gateSmtSubmitBtn.textContent = "Masuk & Pilih Karakter";
    }
  }
});

gateManagerForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = gateManagerUsername?.value?.trim() || "MANAGER J370";
  const passcode = gateManagerPassword?.value?.trim() || "";
  if (!passcode) {
    showGateManagerError("Masukkan Passcode Manager.");
    return;
  }
  const setupNeeded = Boolean(worldData?.managerSetupRequired);
  const endpoint = setupNeeded ? "/api/manager/setup" : "/api/manager/login";
  showGateManagerError("");
  if (gateManagerSubmitBtn) {
    gateManagerSubmitBtn.disabled = true;
    gateManagerSubmitBtn.textContent = setupNeeded ? "Menyimpan Passcode..." : "Memeriksa...";
  }
  try {
    let res = null;
    let data = null;
    let networkFailed = false;
    try {
      res = await fetch(endpoint, {
        method: "POST",
        headers: buildVisitorHeaders({
          "content-type": "application/json",
          "x-meadow-client": "1",
        }),
        body: JSON.stringify({ username, passcode }),
      });
      data = await readJsonResponseSafe(res);
    } catch {
      networkFailed = true;
    }

    if (res && res.ok && data?.ok && data?.token) {
      if (worldData) worldData.managerSetupRequired = false;
      smtAuthSession = {
        role: "manager",
        token: data.token,
        nik: "MANAGER",
        name: data.name || username,
        villagerId: null,
        avatar: data.avatar || engine?.getLocalAppearance?.(),
        viaGas: false,
        _mgrPass: passcode,
      };
      if (gateManagerPassword) gateManagerPassword.value = "";
      syncAuthButtonUI();
      openAuthGate({ showCharStep: true });
      return;
    }

    const serverDown =
      networkFailed ||
      !res ||
      res.status >= 500 ||
      res.status === 404 ||
      !data;

    if (serverDown) {
      const gasRes = await callAppsScriptPost({
        action: setupNeeded ? "manager_setup" : "verify_manager",
        username,
        passcode,
      });
      if (gasRes?.ok) {
        if (worldData) worldData.managerSetupRequired = false;
        smtAuthSession = {
          role: "manager",
          token: "gas-fallback",
          nik: "MANAGER",
          name: gasRes.name || username,
          villagerId: null,
          avatar: engine?.getLocalAppearance?.(),
          viaGas: true,
          _mgrPass: passcode,
        };
        if (gateManagerPassword) gateManagerPassword.value = "";
        syncAuthButtonUI();
        openAuthGate({ showCharStep: true });
        return;
      }
      if (gasRes && gasRes.ok === false && gasRes.error) {
        showGateManagerError(gasRes.error);
        return;
      }
      showGateManagerError(
        res
          ? `Server API bermasalah (HTTP ${res.status}). Coba lagi beberapa saat.`
          : "Gagal terhubung ke server. Coba lagi.",
      );
      return;
    }

    showGateManagerError(data?.error || "Username atau Passcode Manager tidak sesuai.");
  } catch {
    showGateManagerError("Gagal terhubung ke server. Coba lagi.");
  } finally {
    if (gateManagerSubmitBtn) {
      gateManagerSubmitBtn.disabled = false;
      syncGateManagerUI();
    }
  }
});

gateOpenBuilderBtn?.addEventListener("click", () => {
  if (!smtAuthSession) return;
  openSessionCharacterBuilder({ gateModeEntry: true });
});

gateEnterDirectBtn?.addEventListener("click", () => {
  completeGateEntry();
});

gateSwitchBackBtn?.addEventListener("click", () => {
  smtAuthSession = null;
  applyAuthSessionToEngine();
  syncAuthButtonUI();
  openAuthGate({ showCharStep: false });
});

function logoutCurrentSession() {
  const prevVid = smtAuthSession?.villagerId;
  if (prevVid) {
    const saved = getVillagerSavedAvatar(prevVid);
    if (saved) engine?.setVillagerAppearance?.(prevVid, saved);
  }
  smtAuthSession = null;
  applyAuthSessionToEngine();
  syncAuthButtonUI();
  closeInfoCenterDialog();
  openAuthGate({ showCharStep: false });
  showToast("Berhasil keluar. Silakan login kembali.");
}

function openSessionCharacterBuilder({ gateModeEntry = false } = {}) {
  if (!smtAuthSession || !characterBuilder) return;
  pendingGateBuilderEntry = gateModeEntry;
  lastAvatarSavedFlag = false;
  const currentAvatar =
    smtAuthSession.role === "smt"
      ? getVillagerSavedAvatar(smtAuthSession.villagerId)
      : smtAuthSession.avatar || engine?.getLocalAppearance?.();

  if (smtAuthSession.villagerId && !gateModeEntry) {
    engine?.selectCharacterById?.(smtAuthSession.villagerId, true);
  }

  const saveLabel = gateModeEntry
    ? smtAuthSession.role === "smt"
      ? "Simpan & Masuk Island"
      : "Pakai Karakter & Masuk"
    : "Simpan Karakter";

  characterBuilder.open(currentAvatar, {
    lockedName: smtAuthSession.name,
    showLogout: !gateModeEntry,
    saveLabel,
    onLogout() {
      logoutCurrentSession();
    },
  });
}

function showLoginError(msg) {
  if (!smtLoginError) return;
  if (!msg) {
    smtLoginError.textContent = "";
    smtLoginError.hidden = true;
  } else {
    smtLoginError.textContent = msg;
    smtLoginError.hidden = false;
  }
}

function openSmtLoginDialog(prefillUsername = "") {
  if (isOgCapture || !smtLoginDialog) return;
  hoverCard.hidden = true;
  resetWalkJoystick();
  engine?.releaseWalkPointerLock?.();
  showLoginError("");
  if (smtLoginUsername) {
    smtLoginUsername.value =
      prefillUsername || (smtAuthSession?.role === "smt" ? smtAuthSession.name : "") || "";
  }
  if (smtLoginPassword) {
    smtLoginPassword.value = "";
    smtLoginPassword.type = "password";
  }
  if (smtLoginTogglePw) smtLoginTogglePw.textContent = "Lihat";

  if (!smtLoginDialog.open) {
    if (typeof smtLoginDialog.showModal === "function") {
      smtLoginDialog.showModal();
    } else {
      smtLoginDialog.setAttribute("open", "");
    }
  }
  queueMicrotask(() => {
    if (smtLoginUsername?.value) {
      smtLoginPassword?.focus();
    } else {
      smtLoginUsername?.focus();
    }
  });
}

function closeSmtLoginDialog() {
  if (!smtLoginDialog?.open) return;
  if (typeof smtLoginDialog.close === "function") {
    smtLoginDialog.close();
  } else {
    smtLoginDialog.removeAttribute("open");
  }
}

function requestEditCharacter(targetVillager = null) {
  if (isOgCapture) return;
  hoverCard.hidden = true;
  resetWalkJoystick();
  engine?.releaseWalkPointerLock?.();

  const targetAcct = targetVillager?.smtAccount || selectedVillagerData?.smtAccount || null;
  if (!smtAuthSession) {
    openAuthGate({ showCharStep: false });
    return;
  }
  if (targetAcct && smtAuthSession.role === "smt" && targetAcct.nik !== smtAuthSession.nik) {
    openSmtLoginDialog(targetAcct.name);
    return;
  }
  if (targetAcct && smtAuthSession.role === "manager" && targetVillager) {
    openSmtLoginDialog(targetAcct.name);
    return;
  }
  openSessionCharacterBuilder({ gateModeEntry: false });
}

smtLoginTogglePw?.addEventListener("click", () => {
  if (!smtLoginPassword) return;
  const showPw = smtLoginPassword.type === "password";
  smtLoginPassword.type = showPw ? "text" : "password";
  if (smtLoginTogglePw) smtLoginTogglePw.textContent = showPw ? "Sembunyi" : "Lihat";
});

smtLoginCloseBtn?.addEventListener("click", closeSmtLoginDialog);
smtLoginCancelBtn?.addEventListener("click", closeSmtLoginDialog);
smtLoginDialog?.addEventListener("click", (e) => {
  if (e.target === smtLoginDialog) closeSmtLoginDialog();
});
smtLoginDialog?.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") e.stopPropagation();
});
smtLoginDialog?.addEventListener("keyup", (e) => {
  if (e.key !== "Escape") e.stopPropagation();
});

smtLoginForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = smtLoginUsername?.value?.trim() || "";
  const password = smtLoginPassword?.value?.trim() || "";
  if (!username || !password) {
    showLoginError("Isi Username (NAMA SMT) dan Password (NIK).");
    return;
  }
  showLoginError("");
  if (smtLoginSubmitBtn) {
    smtLoginSubmitBtn.disabled = true;
    smtLoginSubmitBtn.textContent = "Memeriksa...";
  }
  try {
    const authRes = await authenticateSmtWithFallback(username, password);
    if (!authRes.ok) {
      showLoginError(authRes.error || "Username NAMA SMT atau NIK tidak sesuai.");
      return;
    }
    smtAuthSession = {
      role: "smt",
      token: authRes.token,
      nik: authRes.nik,
      name: authRes.name,
      villagerId: authRes.villagerId,
      avatar: authRes.avatar,
      viaGas: Boolean(authRes.viaGas),
    };
    enteredWorld = true;
    if (authGateOverlay) authGateOverlay.hidden = true;
    syncAuthButtonUI();
    applyAuthSessionToEngine();
    closeSmtLoginDialog();
    showToast(`Berhasil masuk sebagai ${authRes.name}`);
    openSessionCharacterBuilder({ gateModeEntry: false });
  } catch {
    showLoginError("Gagal terhubung ke server. Coba lagi.");
  } finally {
    if (smtLoginSubmitBtn) {
      smtLoginSubmitBtn.disabled = false;
      smtLoginSubmitBtn.textContent = "Masuk & Ubah Karakter";
    }
  }
});

characterBuilder = createCharacterBuilderController({
  dialogEl: avatarDialog,
  onChange(app) {
    syncAvatarSwatchDot(app);
    if (smtAuthSession?.villagerId) {
      engine?.setVillagerAppearance?.(smtAuthSession.villagerId, app);
      if (enteredWorld) engine?.setLocalAppearance?.(app);
    } else {
      engine?.setLocalAppearance?.(app);
    }
  },
  async onSave(app) {
    if (!smtAuthSession?.token) {
      openAuthGate({ showCharStep: false });
      return false;
    }
    if (smtAuthSession.role === "manager") {
      lastAvatarSavedFlag = true;
      smtAuthSession.avatar = { ...app, name: smtAuthSession.name };
      syncAvatarSwatchDot(smtAuthSession.avatar);
      syncAuthButtonUI();
      if (pendingGateBuilderEntry) {
        completeGateEntry();
      } else {
        applyAuthSessionToEngine();
        showToast(`Karakter ${smtAuthSession.name} diperbarui!`);
      }
      return true;
    }

    try {
      let savedData = null;
      if (!smtAuthSession.viaGas) {
        const res = await fetch("/api/smt/avatar", {
          method: "POST",
          headers: buildVisitorHeaders({
            "content-type": "application/json",
            "x-meadow-client": "1",
            authorization: `Bearer ${smtAuthSession.token}`,
          }),
          body: JSON.stringify({ avatar: app }),
        }).catch(() => null);
        const data = res ? await readJsonResponseSafe(res) : null;
        if (res && res.ok && data?.ok) {
          savedData = data;
        } else if (res && res.status === 401) {
          // On stateless serverless without CREATOR_HMAC_SECRET, fallback to GAS save_avatar before expiring session
          const gasSave = await callAppsScriptPost({
            action: "save_avatar",
            username: smtAuthSession.name,
            nik: smtAuthSession.nik,
            password: smtAuthSession.nik,
            avatar: app,
          });
          if (gasSave?.ok) {
            savedData = { ok: true, avatar: gasSave.avatar || app };
          } else {
            smtAuthSession = null;
            syncAuthButtonUI();
            showToast(data?.error || "Sesi berakhir, silakan masuk kembali.");
            openAuthGate({ showCharStep: false });
            return false;
          }
        } else if (!res || res.status >= 500 || res.status === 404 || !data) {
          const gasSave = await callAppsScriptPost({
            action: "save_avatar",
            username: smtAuthSession.name,
            nik: smtAuthSession.nik,
            password: smtAuthSession.nik,
            avatar: app,
          });
          if (gasSave?.ok) {
            savedData = { ok: true, avatar: gasSave.avatar || app };
          } else {
            showToast(data?.error || "Gagal menyimpan karakter ke server.");
            return false;
          }
        } else {
          showToast(data?.error || "Gagal menyimpan karakter.");
          return false;
        }
      } else {
        const gasSave = await callAppsScriptPost({
          action: "save_avatar",
          username: smtAuthSession.name,
          nik: smtAuthSession.nik,
          password: smtAuthSession.nik,
          avatar: app,
        });
        if (!gasSave?.ok) {
          showToast(gasSave?.error || "Gagal menyimpan karakter ke Apps Script.");
          return false;
        }
        savedData = { ok: true, avatar: gasSave.avatar || app };
      }

      lastAvatarSavedFlag = true;
      smtAuthSession.avatar = savedData.avatar;
      if (savedData.world) {
        worldData = savedData.world;
        engine?.applyWorldSnapshot?.(worldData);
        renderSmtDirectoryList(smtSearchInput?.value || "");
      } else if (smtAuthSession.villagerId) {
        engine?.setVillagerAppearance?.(smtAuthSession.villagerId, savedData.avatar);
      }
      syncAvatarSwatchDot(savedData.avatar);
      syncAuthButtonUI();
      if (pendingGateBuilderEntry) {
        completeGateEntry();
      } else {
        applyAuthSessionToEngine();
        showToast(`Tampilan karakter ${smtAuthSession.name} berhasil disimpan!`);
      }
      return true;
    } catch {
      showToast("Koneksi bermasalah saat menyimpan karakter.");
      return false;
    }
  },
});

avatarDialog?.addEventListener("close", () => {
  lastAvatarDialogCloseMs = performance.now();
  if (smtAuthSession?.villagerId && !lastAvatarSavedFlag) {
    const saved = getVillagerSavedAvatar(smtAuthSession.villagerId);
    if (saved) engine?.setVillagerAppearance?.(smtAuthSession.villagerId, saved);
  }
  pendingGateBuilderEntry = false;
  lastAvatarSavedFlag = false;
  avatarBtn?.blur();
  queueMicrotask(() => avatarBtn?.blur());
  moveSidebarIndicatorTo(getCameraModeButton(currentCamMode));
});

avatarDialog?.querySelector('[data-cb-action="wave"]')?.addEventListener("click", () => {
  engine?.triggerLocalWave?.();
  mpClient?.sendEmote("wave");
});

syncAvatarSwatchDot(engine?.getLocalAppearance?.() || characterBuilder?.getAppearance?.());
syncAuthButtonUI();

let lastWasMobileCompact = isMobileCompactViewport();
if (lastWasMobileCompact) {
  syncSidebarCollapseState(true);
} else {
  requestAnimationFrame(() => moveSidebarIndicatorTo(getCameraModeButton(currentCamMode)));
}
syncSmtDockLabel();

sidebarToggleBtn?.addEventListener("click", () => {
  const isNowCollapsed = !hudSidebar?.classList.contains("is-collapsed");
  syncSidebarCollapseState(isNowCollapsed);
  sidebarToggleBtn.blur();
});

if (typeof ResizeObserver !== "undefined" && hudSidebarList) {
  const sbResizeObs = new ResizeObserver(() => {
    moveSidebarIndicatorTo(activeSidebarTargetBtn || getCameraModeButton(currentCamMode));
  });
  sbResizeObs.observe(hudSidebarList);
}

infoCenterBtn?.addEventListener("click", () => {
  moveSidebarIndicatorTo(infoCenterBtn);
  infoCenterBtn.blur();
  collapseMobileSidebarIfNeeded();
  openInfoCenterDialog(false);
});

managerInfoBtn?.addEventListener("click", () => {
  moveSidebarIndicatorTo(managerInfoBtn);
  managerInfoBtn.blur();
  collapseMobileSidebarIfNeeded();
  openInfoCenterDialog(false);
});

mgrResumeBtn?.addEventListener("click", () => {
  moveSidebarIndicatorTo(mgrResumeBtn);
  mgrResumeBtn.blur();
  collapseMobileSidebarIfNeeded();
  openInfoCenterDialog(true);
});

actionWaveBtn?.addEventListener("click", () => {
  engine?.triggerLocalWave?.();
  mpClient?.sendEmote("wave");
  playGameSound("wave");
  actionWaveBtn.blur();
});

actionJumpBtn?.addEventListener("click", () => {
  engine?.triggerLocalJump?.();
  mpClient?.sendEmote("jump");
  playGameSound("jump");
  actionJumpBtn.blur();
});

actionDanceBtn?.addEventListener("click", () => {
  engine?.triggerLocalDance?.();
  mpClient?.sendEmote("dance");
  playGameSound("dance");
  actionDanceBtn.blur();
});

actionFlipBtn?.addEventListener("click", () => {
  engine?.triggerLocalFlip?.();
  mpClient?.sendEmote("flip");
  playGameSound("flip");
  actionFlipBtn.blur();
});

actionPowerupBtn?.addEventListener("click", () => {
  engine?.triggerLocalPowerUp?.();
  mpClient?.sendEmote("powerup");
  playGameSound("powerup");
  actionPowerupBtn.blur();
});

actionVenuesBtn?.addEventListener("click", () => {
  actionVenuesBtn.blur();
  openVenueDialog(activeVenueId);
});

actionDownloadInfoBtn?.addEventListener("click", () => {
  downloadManagerInfoFile();
  actionDownloadInfoBtn.blur();
});

venueHudActionBtn?.addEventListener("click", () => {
  if (!activeVenueHudState) return;
  if (activeVenueHudState.kind === "dining") {
    engine?.consumeVenueBite?.();
    const isDrink = activeVenueHudState.item?.category === "minuman";
    playGameSound(isDrink ? "drink" : "eat");
    mpClient?.sendEmote(isDrink ? "drink" : "eat");
  } else if (activeVenueHudState.kind === "fishing") {
    const res = engine?.triggerFishingAction?.();
    if (res?.action === "caught") {
      playGameSound("fish_catch");
      mpClient?.sendEmote("fish_reel");
      showToast(`Hebat! Berhasil menangkap ${res.catchName}!`, 3200);
    } else if (res?.action === "cast") {
      playGameSound("fish_cast");
      mpClient?.sendEmote("fish_cast");
    }
  } else {
    engine?.triggerCoasterHandsUp?.();
    playGameSound("cheer");
    mpClient?.sendEmote("cheer");
  }
  venueHudActionBtn.blur();
});

venueHudCamBtn?.addEventListener("click", () => {
  engine?.toggleVenueCameraView?.();
  venueHudCamBtn.blur();
});

venueHudExitBtn?.addEventListener("click", () => {
  engine?.exitVenueActivity?.();
  venueHudExitBtn.blur();
});

infoDownloadBtn?.addEventListener("click", () => {
  downloadManagerInfoFile();
  infoDownloadBtn.blur();
});

gatherAlertBtn?.addEventListener("click", () => {
  gatherAlertBtn.blur();
  engine?.focusPlazaAndInfoCenter?.();
  openInfoCenterDialog(false);
});

infoGotoPlazaBtn?.addEventListener("click", () => {
  closeInfoCenterDialog();
  engine?.focusPlazaAndInfoCenter?.();
  showToast("Kamera diarahkan ke Area Tengah & Gedung Pusat Informasi J370.");
});

infoCenterCloseBtn?.addEventListener("click", closeInfoCenterDialog);
infoCenterDialog?.addEventListener("click", (e) => {
  if (e.target === infoCenterDialog) closeInfoCenterDialog();
});
infoCenterDialog?.addEventListener("close", () => {
  moveSidebarIndicatorTo(getCameraModeButton(currentCamMode));
});

venuesBtn?.addEventListener("click", () => {
  moveSidebarIndicatorTo(venuesBtn);
  venuesBtn.blur();
  collapseMobileSidebarIfNeeded();
  openVenueDialog(activeVenueId);
});
venueCloseBtn?.addEventListener("click", closeVenueDialog);
venueDialog?.addEventListener("click", (e) => {
  if (e.target === venueDialog) closeVenueDialog();
});
venueDialog?.addEventListener("close", () => {
  moveSidebarIndicatorTo(getCameraModeButton(currentCamMode));
});
[venueTabFoodcourt, venueTabCarousel, venueTabCoaster, venueTabFishing].forEach((tabEl) => {
  tabEl?.addEventListener("click", () => {
    const vid = tabEl.dataset.venueId;
    if (vid && ISLAND_VENUE_CATALOG[vid]) {
      activeVenueId = vid;
      showVenueFeedback("");
      renderVenueDialog();
    }
  });
});
venueFocusBtn?.addEventListener("click", () => {
  closeVenueDialog();
  engine?.focusVenueById?.(activeVenueId);
  showToast(`Kamera diarahkan ke ${VENDORS_META[activeVenueId]?.title || "Wahana J370"}.`);
});
venueRideNowBtn?.addEventListener("click", () => {
  if (!smtAuthSession) {
    closeVenueDialog();
    openAuthGate({ showCharStep: false });
    return;
  }
  const fin = getActiveBuyerFinance();
  if (!fin.eligible) {
    showVenueFeedback(
      `Syarat belum terpenuhi: Furnipro Anda ${fin.furnipro} (minimal ${MIN_FURNIPRO_FOR_VENUES} untuk masuk Food Court & Wahana).`,
      true,
    );
    return;
  }
  const list = ISLAND_VENUE_CATALOG[activeVenueId] || [];
  const defaultItem = list[0] || null;
  closeVenueDialog();
  engine?.startVenueActivity?.(activeVenueId, defaultItem);
  if (activeVenueId === "roller-coaster-j370") playGameSound("ride_launch");
  else if (activeVenueId === "kuda-putar-j370") playGameSound("carousel");
  else if (activeVenueId === "wahana-mancing-j370") playGameSound("fish_cast");
  else playGameSound("eat");
});

function showMgrAnnError(msg) {
  if (!mgrAnnError) return;
  mgrAnnError.textContent = msg || "";
  mgrAnnError.hidden = !msg;
}

infoManagerForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (smtAuthSession?.role !== "manager" || !smtAuthSession?.token) {
    showMgrAnnError("Hanya akun Manager yang dapat mengirim informasi.");
    return;
  }
  const title = mgrAnnTitle?.value?.trim() || "";
  const message = mgrAnnMessage?.value?.trim() || "";
  const gatherRequired = Boolean(mgrAnnGather?.checked);
  if (!title || !message) {
    showMgrAnnError("Isi judul dan pesan informasi untuk SMT.");
    return;
  }
  showMgrAnnError("");
  if (mgrAnnSaveBtn) {
    mgrAnnSaveBtn.disabled = true;
    mgrAnnSaveBtn.textContent = "Menyimpan...";
  }
  try {
    let annResData = null;
    if (!smtAuthSession.viaGas) {
      const res = await fetch("/api/announcement", {
        method: "POST",
        headers: buildVisitorHeaders({
          "content-type": "application/json",
          "x-meadow-client": "1",
          authorization: `Bearer ${smtAuthSession.token}`,
        }),
        body: JSON.stringify({ title, message, gatherRequired }),
      }).catch(() => null);
      const data = res ? await readJsonResponseSafe(res) : null;
      if (res && res.ok && data?.ok) {
        annResData = data;
      } else if (!res || res.status >= 500 || res.status === 404 || res.status === 401 || !data) {
        const gasRes = await callAppsScriptPost({
          action: "save_announcement",
          title,
          message,
          gatherRequired,
          updatedBy: smtAuthSession.name,
          passcode: smtAuthSession._mgrPass || "",
        });
        if (gasRes?.ok) {
          annResData = { ok: true, announcement: gasRes.announcement };
        } else {
          showMgrAnnError(gasRes?.error || data?.error || "Gagal menyimpan pengumuman.");
          return;
        }
      } else {
        showMgrAnnError(data?.error || "Gagal menyimpan pengumuman.");
        return;
      }
    } else {
      const gasRes = await callAppsScriptPost({
        action: "save_announcement",
        title,
        message,
        gatherRequired,
        updatedBy: smtAuthSession.name,
        passcode: smtAuthSession._mgrPass || "",
      });
      if (!gasRes?.ok) {
        showMgrAnnError(gasRes?.error || "Gagal menyimpan pengumuman ke Apps Script.");
        return;
      }
      annResData = { ok: true, announcement: gasRes.announcement };
    }

    const prevKey = lastAnnouncementKey;
    if (annResData.world) {
      worldData = annResData.world;
      engine?.applyWorldSnapshot?.(worldData);
    } else if (worldData) {
      worldData.announcement = annResData.announcement || null;
    }
    syncAnnouncementUI(prevKey);
    showToast(
      gatherRequired
        ? "Informasi dipublikasikan! Seluruh SMT diminta kumpul di Area Tengah."
        : "Informasi Manager berhasil dipublikasikan!",
      4600,
    );
  } catch {
    showMgrAnnError("Koneksi bermasalah saat menyimpan informasi.");
  } finally {
    if (mgrAnnSaveBtn) {
      mgrAnnSaveBtn.disabled = false;
      mgrAnnSaveBtn.textContent = "Publikasikan Info";
    }
  }
});

mgrAnnClearBtn?.addEventListener("click", async () => {
  if (smtAuthSession?.role !== "manager" || !smtAuthSession?.token) return;
  showMgrAnnError("");
  mgrAnnClearBtn.disabled = true;
  try {
    let clearedData = null;
    if (!smtAuthSession.viaGas) {
      const res = await fetch("/api/announcement", {
        method: "POST",
        headers: buildVisitorHeaders({
          "content-type": "application/json",
          "x-meadow-client": "1",
          authorization: `Bearer ${smtAuthSession.token}`,
        }),
        body: JSON.stringify({ action: "clear" }),
      }).catch(() => null);
      const data = res ? await readJsonResponseSafe(res) : null;
      if (res && res.ok && data?.ok) {
        clearedData = data;
      } else if (!res || res.status >= 500 || res.status === 404 || res.status === 401 || !data) {
        const gasRes = await callAppsScriptPost({
          action: "save_announcement",
          clear: true,
          passcode: smtAuthSession._mgrPass || "",
        });
        if (gasRes?.ok) {
          clearedData = { ok: true, announcement: null };
        } else {
          showMgrAnnError(gasRes?.error || data?.error || "Gagal menghapus pengumuman.");
          return;
        }
      } else {
        showMgrAnnError(data?.error || "Gagal menghapus pengumuman.");
        return;
      }
    } else {
      const gasRes = await callAppsScriptPost({
        action: "save_announcement",
        clear: true,
        passcode: smtAuthSession._mgrPass || "",
      });
      if (!gasRes?.ok) {
        showMgrAnnError(gasRes?.error || "Gagal menghapus pengumuman.");
        return;
      }
      clearedData = { ok: true, announcement: null };
    }

    if (clearedData.world) {
      worldData = clearedData.world;
      engine?.applyWorldSnapshot?.(worldData);
    } else if (worldData) {
      worldData.announcement = null;
    }
    syncAnnouncementUI(null);
    syncManagerAnnouncementForm(true);
    showToast("Pengumuman Manager berhasil dihapus.");
  } catch {
    showMgrAnnError("Koneksi bermasalah saat menghapus informasi.");
  } finally {
    mgrAnnClearBtn.disabled = false;
  }
});

accountSwitchBtn?.addEventListener("click", () => {
  moveSidebarIndicatorTo(accountSwitchBtn);
  accountSwitchBtn.blur();
  collapseMobileSidebarIfNeeded();
  logoutCurrentSession();
});

avatarBtn?.addEventListener("click", () => {
  moveSidebarIndicatorTo(avatarBtn);
  avatarBtn?.blur();
  collapseMobileSidebarIfNeeded();
  if (!smtAuthSession) {
    openAuthGate({ showCharStep: false });
    return;
  }
  openSessionCharacterBuilder({ gateModeEntry: false });
});

holoEditCharBtn?.addEventListener("click", () => {
  requestEditCharacter(selectedVillagerData);
});

walkEscHintBtn?.addEventListener("click", () => {
  hoverCard.hidden = true;
  engine?.setDragMode("pan");
  walkEscHintBtn.blur();
});

window.__geminIslandCharacterBuilder = characterBuilder;

camPanBtn?.addEventListener("click", () => {
  moveSidebarIndicatorTo(camPanBtn);
  engine.setDragMode("pan");
  collapseMobileSidebarIfNeeded();
});

camOrbitBtn?.addEventListener("click", () => {
  moveSidebarIndicatorTo(camOrbitBtn);
  engine.setDragMode("orbit");
  collapseMobileSidebarIfNeeded();
});

camWalkBtn?.addEventListener("click", () => {
  moveSidebarIndicatorTo(camWalkBtn);
  hoverCard.hidden = true;
  if (engine.isFirstPerson()) {
    engine.setDragMode("pan");
    collapseMobileSidebarIfNeeded();
    return;
  }
  engine.setDragMode("walk");
  camWalkBtn.blur();
  collapseMobileSidebarIfNeeded();
});

recenterBtn?.addEventListener("click", () => {
  moveSidebarIndicatorTo(recenterBtn);
  engine.recenterCamera();
  engine.setDragMode("pan");
  collapseMobileSidebarIfNeeded();
});

window.addEventListener(
  "pointerdown",
  (e) => {
    if (e.pointerType === "touch" && !sawTouchInput) {
      sawTouchInput = true;
      syncWalkJoystickVisibility();
    }
    if (
      isMobileCompactViewport() &&
      hudSidebar &&
      !hudSidebar.classList.contains("is-collapsed") &&
      e.target instanceof Node &&
      !hudSidebar.contains(e.target)
    ) {
      syncSidebarCollapseState(true);
    }
  },
  { passive: true },
);

window.addEventListener("resize", () => {
  const nowMobileCompact = isMobileCompactViewport();
  if (nowMobileCompact !== lastWasMobileCompact) {
    lastWasMobileCompact = nowMobileCompact;
    syncSidebarCollapseState(nowMobileCompact);
  }
  syncWalkJoystickVisibility();
  syncSmtDockLabel();
  moveSidebarIndicatorTo(activeSidebarTargetBtn || getCameraModeButton(currentCamMode));
  if (walkEscHintBtn) {
    walkEscHintBtn.hidden = isOgCapture || currentCamMode !== "walk" || isMobileWalkViewport();
  }
});

window.addEventListener("blur", () => {
  if (joyPointerId !== null) resetWalkJoystick();
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible" && joyPointerId !== null) {
    resetWalkJoystick();
  }
});

function updateWalkJoystickFromPoint(clientX, clientY) {
  if (!walkJoystick) return;
  const rect = walkJoystick.getBoundingClientRect();
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  const maxPx = Math.max(24, rect.width * 0.31);
  const dx = clientX - cx;
  const dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  const clampedPx = Math.min(maxPx, dist);
  const ux = dist > 1e-4 ? dx / dist : 0;
  const uy = dist > 1e-4 ? dy / dist : 0;

  const maxSvg = 34;
  const svgX = ux * (clampedPx / maxPx) * maxSvg;
  const svgY = uy * (clampedPx / maxPx) * maxSvg;
  walkJoystickKnob?.setAttribute("transform", `translate(${svgX.toFixed(1)} ${svgY.toFixed(1)})`);

  const rawMag = clampedPx / maxPx;
  const deadzone = 0.08;
  const eff = rawMag <= deadzone ? 0 : (rawMag - deadzone) / (1 - deadzone);
  const moveRight = ux * eff;
  const moveFwd = -uy * eff;

  walkJoyUp?.classList.toggle("is-lit", moveFwd > 0.28);
  walkJoyDown?.classList.toggle("is-lit", moveFwd < -0.28);
  walkJoyLeft?.classList.toggle("is-lit", moveRight < -0.28);
  walkJoyRight?.classList.toggle("is-lit", moveRight > 0.28);

  engine?.setJoystickInput(moveRight, moveFwd);
}

if (walkJoystick) {
  walkJoystick.addEventListener("contextmenu", (e) => e.preventDefault());

  walkJoystick.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (joyPointerId !== null) return;
    joyPointerId = e.pointerId;
    walkJoystick.classList.add("is-active");
    hoverCard.hidden = true;
    try {
      walkJoystick.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic event capture failures
    }
    updateWalkJoystickFromPoint(e.clientX, e.clientY);
  });

  walkJoystick.addEventListener("pointermove", (e) => {
    if (joyPointerId !== e.pointerId) return;
    e.stopPropagation();
    e.preventDefault();
    updateWalkJoystickFromPoint(e.clientX, e.clientY);
  });

  const endJoystickGesture = (e) => {
    if (joyPointerId !== e.pointerId) return;
    e.stopPropagation();
    resetWalkJoystick();
  };

  walkJoystick.addEventListener("pointerup", endJoystickGesture);
  walkJoystick.addEventListener("pointercancel", endJoystickGesture);
  walkJoystick.addEventListener("lostpointercapture", endJoystickGesture);
}

window.addEventListener("keydown", (e) => {
  if (
    !e.repeat &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.altKey &&
    enteredWorld &&
    smtAuthSession &&
    !(authGateOverlay && !authGateOverlay.hidden) &&
    !infoCenterDialog?.open &&
    !venueDialog?.open &&
    !smtLoginDialog?.open &&
    !characterBuilder?.isOpen?.() &&
    !(e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))
  ) {
    if (e.key === "1") {
      actionWaveBtn?.click();
      return;
    }
    if (e.key === "2") {
      actionJumpBtn?.click();
      return;
    }
    if (e.key === "3") {
      actionDanceBtn?.click();
      return;
    }
    if (e.key === "4") {
      actionFlipBtn?.click();
      return;
    }
    if (e.key === "5") {
      actionPowerupBtn?.click();
      return;
    }
    if (e.key === "6") {
      actionVenuesBtn?.click();
      return;
    }
  }
  if (e.key === "Escape") {
    if (
      (authGateOverlay && !authGateOverlay.hidden) ||
      infoCenterDialog?.open ||
      venueDialog?.open ||
      smtLoginDialog?.open ||
      characterBuilder?.isOpen?.() ||
      (avatarDialog &&
        (avatarDialog.open || (e.target instanceof Node && avatarDialog.contains(e.target)))) ||
      performance.now() - lastAvatarDialogCloseMs < 80
    ) {
      return;
    }
    if (smtDirectory && !smtDirectory.hidden) {
      e.preventDefault();
      smtDirectory.hidden = true;
      return;
    }
    if (selectedVillagerData) {
      e.preventDefault();
      engine?.clearCharacterSelection?.();
      return;
    }
    if (activeVenueHudState) {
      e.preventDefault();
      engine?.exitVenueActivity?.();
      return;
    }
    if (engine.isFirstPerson()) {
      e.preventDefault();
      hoverCard.hidden = true;
      engine.setDragMode("pan");
    }
  }
});

worldCanvas.addEventListener("pointerleave", () => {
  hoveringChar = false;
  hoverCard.hidden = true;
});

function applyIncomingWorldSnapshot(nextWorld) {
  if (!nextWorld) return;
  const prevAnnKey = lastAnnouncementKey;
  worldData = nextWorld;
  const smtBuildings = (worldData?.creations || []).filter((c) => Boolean(c.smtAccount)).length;
  if (islandBrandSub) {
    islandBrandSub.textContent = `${smtBuildings || 34} Gedung SMT · Pusat Info J370`;
  }
  syncSmtDockLabel();
  populateSmtDatalist();
  syncGateManagerUI();
  engine.applyWorldSnapshot(worldData);
  if (selectedVillagerData) {
    const updated = (worldData.villagers || []).find((v) => v.id === selectedVillagerData.id);
    if (updated) renderSmtHologramPanel(updated);
  }
  renderSmtDirectoryList(smtSearchInput?.value || "");
  renderTop3Performers();
  renderManagerResume();
  if (venueDialog?.open) {
    renderVenueDialog();
  }
  syncAnnouncementUI(prevAnnKey);
}

function handleWorldMessage(msg) {
  if (!msg || typeof msg !== "object") return;
  if (
    (msg.type === "creation_placed" ||
      msg.type === "world_updated" ||
      msg.type === "announcement_updated") &&
    msg.world
  ) {
    applyIncomingWorldSnapshot(msg.world);
  } else if (msg.type === "announcement_updated" && "announcement" in msg && worldData) {
    const prevKey = lastAnnouncementKey;
    worldData.announcement = msg.announcement || null;
    engine.applyWorldSnapshot(worldData);
    syncAnnouncementUI(prevKey);
  }
}

if (!isOgCapture) {
  mpClient = createMultiplayerClient({
    multiplayerEnabled: !isOgCapture,
    getLocalPose: () => engine?.getLocalMultiplayerPose?.(),
    getLocalProfile: () => ({
      ...(engine?.getLocalAppearance?.() || {}),
      name: smtAuthSession?.name || engine?.getLocalAppearance?.()?.name,
      villagerId: smtAuthSession?.villagerId || null,
    }),
    getExtraHeaders: () => buildVisitorHeaders(),
    onWorldMessage: handleWorldMessage,
    onWelcome(msg) {
      engine?.syncMultiplayerWelcome?.(msg?.players || []);
      if (typeof msg?.onlineCount === "number") {
        updateOnlinePill(msg.onlineCount);
      }
    },
    onPeerJoin(player, msg) {
      engine?.upsertRemotePlayer?.(player);
      if (typeof msg?.onlineCount === "number") {
        updateOnlinePill(msg.onlineCount);
      }
    },
    onPeerPose(poseMsg) {
      engine?.updateRemotePlayerPose?.(poseMsg);
    },
    onPeerProfile(profileMsg) {
      engine?.updateRemotePlayerProfile?.(profileMsg);
    },
    onPeerEmote(emoteMsg) {
      engine?.triggerRemotePlayerEmote?.(emoteMsg);
    },
    onPeerLeave(id, msg) {
      engine?.removeRemotePlayer?.(id);
      if (typeof msg?.onlineCount === "number") {
        updateOnlinePill(msg.onlineCount);
      }
    },
    onOnlineCountChange(count) {
      updateOnlinePill(count);
    },
  });
}

window.__geminIslandMp = mpClient;

let worldFetchInFlight = null;

async function fetchStaticSeedWorld() {
  const ac = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = ac ? setTimeout(() => ac.abort(), 8000) : null;
  try {
    const res = await fetch("/world-seed.json", {
      cache: "force-cache",
      ...(ac ? { signal: ac.signal } : {}),
    });
    if (!res.ok) return null;
    const data = await readJsonResponseSafe(res);
    return data && Array.isArray(data.creations) ? data : null;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function fetchWorldFromGasFallback() {
  const gasUrl = getAppsScriptConfigUrl();
  const ac = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = ac ? setTimeout(() => ac.abort(), 10000) : null;
  try {
    const seedPromise = worldData?.creations?.length > 0 ? Promise.resolve(worldData) : fetchStaticSeedWorld();
    const gasPromise = gasUrl
      ? fetch(`${gasUrl}?action=api`, {
          method: "GET",
          redirect: "follow",
          ...(ac ? { signal: ac.signal } : {}),
        })
          .then((res) => (res.ok ? readJsonResponseSafe(res) : null))
          .catch(() => null)
      : Promise.resolve(null);

    const [seedBase, gasRaw] = await Promise.all([seedPromise, gasPromise]);
    const gas = gasRaw && gasRaw.ok ? gasRaw : null;
    if (!seedBase && !gas) return null;

    const baseWorld = seedBase || {
      creations: [],
      paths: [],
      props: [],
      terrainZones: [],
      villagers: [],
    };
    if (!gas) {
      return baseWorld;
    }

    const accts = Array.isArray(gas.accounts) ? gas.accounts : [];
    const stats = gas.smtStatsByNik && typeof gas.smtStatsByNik === "object" ? gas.smtStatsByNik : {};
    const clusterTargets = getClusterTargetsMap({
      clusterTargets: gas.clusterTargets || baseWorld.clusterTargets,
      smtMainTargets: Array.isArray(gas.smtMainTargets) && gas.smtMainTargets.length > 0 ? gas.smtMainTargets : baseWorld.smtMainTargets,
    });
    const names = [];
    for (const a of accts) {
      if (a?.name) names.push(a.name);
    }

    const applyStatToAccount = (acct, fallbackName = "") => {
      if (!acct) return acct;
      const nik = String(acct.nik || "").trim();
      const st = stats[nik];
      const nextDept = gas.deptSalesByNik?.[nik] || st?.deptSales || acct.deptSales || {};
      const cluster = normalizeClusterLabel(st?.cluster ?? acct.cluster) || null;
      const explicitCt = Number(st?.clusterTarget || acct.clusterTarget || 0);
      const clusterTarget = explicitCt > 0 ? explicitCt : (cluster && clusterTargets[cluster]) || null;
      if (!st) {
        return {
          ...acct,
          cluster,
          clusterTarget,
          deptSales: nextDept,
          weeklyTargets: Array.isArray(gas.weeklyTargets) && gas.weeklyTargets.length > 0 ? gas.weeklyTargets : acct.weeklyTargets,
        };
      }
      return {
        ...acct,
        name: acct.name || st.name || fallbackName || nik,
        cluster,
        clusterTarget,
        clusterSales: st.clusterSales ?? acct.clusterSales ?? null,
        furnipro: st.furnipro ?? acct.furnipro ?? null,
        commser: st.commser ?? acct.commser ?? null,
        furniture: st.furniture ?? acct.furniture ?? null,
        accessoris: st.accessoris ?? acct.accessoris ?? null,
        photoUrl: st.photoUrl ?? acct.photoUrl ?? null,
        weeks: Array.isArray(st.weeks) && st.weeks.length > 0 ? st.weeks : acct.weeks || [],
        weeklyTargets:
          Array.isArray(st.weeklyTargets) && st.weeklyTargets.length > 0
            ? st.weeklyTargets
            : Array.isArray(gas.weeklyTargets) && gas.weeklyTargets.length > 0
              ? gas.weeklyTargets
              : acct.weeklyTargets || [],
        totalWeeklySales: st.totalWeeklySales ?? acct.totalWeeklySales ?? 0,
        activeWeeksCount: st.activeWeeksCount ?? acct.activeWeeksCount ?? 0,
        bestWeekLabel: st.bestWeekLabel ?? acct.bestWeekLabel ?? null,
        bestWeekSales: st.bestWeekSales ?? acct.bestWeekSales ?? 0,
        deptSales: nextDept,
      };
    };

    const existingVillagers = Array.isArray(baseWorld.villagers) ? baseWorld.villagers : [];
    const villagers = existingVillagers.length > 0
      ? existingVillagers.map((v) => {
          const nik = String(v?.smtAccount?.nik || "").trim();
          const avatarOverride = nik ? gas.avatars?.[nik] : null;
          const nextAcct = applyStatToAccount(v.smtAccount, v.name);
          return {
            ...v,
            ...(avatarOverride ? { avatar: avatarOverride } : {}),
            ...(nextAcct ? { smtAccount: nextAcct } : {}),
          };
        })
      : accts.map((a, idx) => {
          const nik = String(a.nik || "").trim();
          const st = stats[nik] || {};
          const cluster = normalizeClusterLabel(st.cluster ?? a.cluster) || null;
          const clusterTarget = Number(st.clusterTarget || a.clusterTarget || (cluster && clusterTargets[cluster]) || 0) || null;
          return {
            id: `smt-char-${nik || idx}`,
            name: String(a.name || nik),
            avatar: gas.avatars?.[nik] || undefined,
            smtAccount: {
              nik,
              name: String(a.name || nik),
              displayName: `${nik} · ${a.name || nik}`,
              cluster,
              clusterTarget,
              clusterSales: st.clusterSales ?? null,
              furnipro: st.furnipro ?? null,
              commser: st.commser ?? null,
              furniture: st.furniture ?? null,
              accessoris: st.accessoris ?? null,
              photoUrl: st.photoUrl ?? null,
              weeks: Array.isArray(st.weeks) ? st.weeks : [],
              weeklyTargets: Array.isArray(st.weeklyTargets) ? st.weeklyTargets : gas.weeklyTargets || [],
              totalWeeklySales: st.totalWeeklySales ?? 0,
              activeWeeksCount: st.activeWeeksCount ?? 0,
              bestWeekLabel: st.bestWeekLabel ?? null,
              bestWeekSales: st.bestWeekSales ?? 0,
              deptSales: st.deptSales || gas.deptSalesByNik?.[nik] || {},
              buildingId: `smt-bldg-${nik}`,
              villagerId: `smt-char-${nik}`,
            },
          };
        });

    const creations = (Array.isArray(baseWorld.creations) ? baseWorld.creations : []).map((c) => {
      if (!c?.smtAccount) return c;
      const nextAcct = applyStatToAccount(c.smtAccount, c.name);
      const totalRp = new Intl.NumberFormat("id-ID").format(Number(nextAcct?.totalWeeklySales || 0));
      const clTag = nextAcct.cluster ? ` · ${nextAcct.cluster}` : "";
      const desc = `NIK ${nextAcct.nik}${clTag} · Furnipro ${nextAcct.furnipro ?? 0} · Total Week Sales Rp ${totalRp}`;
      return {
        ...c,
        description: desc,
        smtAccount: nextAcct,
        behavior:
          c.behavior?.type === "landmark"
            ? { ...c.behavior, statusLine: desc }
            : c.behavior,
      };
    });

    return {
      ...baseWorld,
      creations,
      islandTitle: gas.islandName || baseWorld.islandTitle || "ISLAND OF J370",
      villagers,
      smtTargets: Array.isArray(gas.deptTargets) && gas.deptTargets.length > 0 ? gas.deptTargets : baseWorld.smtTargets || [],
      smtMainTargets:
        Array.isArray(gas.smtMainTargets) && gas.smtMainTargets.length > 0
          ? gas.smtMainTargets
          : baseWorld.smtMainTargets || [],
      clusterTargets,
      weeklyTargets:
        Array.isArray(gas.weeklyTargets) && gas.weeklyTargets.length > 0
          ? gas.weeklyTargets
          : baseWorld.weeklyTargets || [],
      topPerformers:
        Array.isArray(gas.topPerformers) && gas.topPerformers.length > 0
          ? gas.topPerformers
          : baseWorld.topPerformers || [],
      managerResume: gas.managerResume || baseWorld.managerResume || null,
      furniproTarget: gas.furniproTarget || baseWorld.furniproTarget || 40,
      commserTarget: gas.commserTarget || baseWorld.commserTarget || 1000000,
      announcement: gas.announcement ?? baseWorld.announcement ?? null,
      managerSetupRequired: gas.managerConfigured === false,
      smtLoginNames: names.length > 0 ? names : baseWorld.smtLoginNames || [],
    };
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function fetchWorldSnapshot(isInitial = false) {
  if (worldFetchInFlight) return worldFetchInFlight;

  const run = (async () => {
    const maxAttempts = isInitial ? 2 : 1;
    let lastErr = null;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const ac = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = ac ? setTimeout(() => ac.abort(), 12000) : null;
      try {
        const res = await fetch("/api/world", {
          headers: buildVisitorHeaders(),
          cache: "no-store",
          ...(ac ? { signal: ac.signal } : {}),
        });
        if (res.ok) {
          const next = await readJsonResponseSafe(res);
          if (next) {
            if (next.visitorToken) storeVisitorToken(next.visitorToken);
            if (isInitial) {
              lastAnnouncementKey = getAnnouncementKey(next.announcement || null);
            }
            applyIncomingWorldSnapshot(next);
            if (isInitial && !isOgCapture && !smtAuthSession) {
              openAuthGate({ showCharStep: false });
            }
            return true;
          }
        }
        lastErr = new Error(`HTTP ${res.status}`);
        if (res.status >= 500) break;
      } catch (err) {
        lastErr = err;
      } finally {
        if (timer) clearTimeout(timer);
      }
      if (attempt < maxAttempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
      }
    }

    if (isInitial && (!worldData || !worldData.creations?.length)) {
      const gasWorld = await fetchWorldFromGasFallback();
      if (gasWorld) {
        lastAnnouncementKey = getAnnouncementKey(gasWorld.announcement || null);
        applyIncomingWorldSnapshot(gasWorld);
        if (!isOgCapture && !smtAuthSession) {
          openAuthGate({ showCharStep: false });
        }
        return true;
      }
    }

    if (isInitial) {
      if (lastErr) {
        console.warn("World initial fetch delayed, retrying on next poll:", lastErr);
      }
      if (!isOgCapture && !smtAuthSession) {
        openAuthGate({ showCharStep: false });
      }
    }
    return false;
  })().finally(() => {
    worldFetchInFlight = null;
  });

  worldFetchInFlight = run;
  return run;
}

if (!isOgCapture) {
  setInterval(() => {
    if (document.visibilityState === "visible") {
      void fetchWorldSnapshot(false);
    }
  }, 12000);
}

void fetchWorldSnapshot(true);
