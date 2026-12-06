import { APP_CONFIG, isConfigReady, isTurnstileConfigured } from "./config.js";
import { supabase } from "./supabaseClient.js";
import {
  ALLOWED_AVATARS,
  getOrCreateMyProfile,
  updateMyProfile,
  generateRecoveryPin,
  recoverProfileWithPin,
} from "./profile.js";
import {
  MASCOTS,
  GAMES,
  EMOTES,
  escapeHtml,
  getMascotById,
  getGameById,
  getEmoteById,
  loadSavedMascotId,
  saveMascotId,
  renderMascotSvg,
  renderGameArtSvg,
} from "./roomData.js";
import {
  initRoomController,
  openRoom,
  closeRoom,
  isRoomOpen,
} from "./room.js";

// Safe no-op fallback so sound/FX can never block or break app startup
const noop = () => {};
let fx = {
  isSoundEnabled: () => false,
  toggleSound: () => false,
  playTap: noop,
  playTab: noop,
  playPop: noop,
  playCopy: noop,
  playSuccess: noop,
  playError: noop,
  playModalOpen: noop,
  prefersReducedMotion: () => false,
  playModalClose: noop,
  playReady: noop,
  playVictory: noop,
  pulseElement: noop,
  burstSparks: noop,
  showToast: noop,
};

const SPLASH_FAILSAFE_MS = 4000;
const SESSION_CHECK_TIMEOUT_MS = 5000;
const STORAGE_KEY_REDUCE_MOTION = "pv_reduce_motion";

// Splash Element
const elAppSplash = document.getElementById("app-splash");

// Top Bar, Sound Toggle & Session Elements
const btnSoundToggle = document.getElementById("btn-sound-toggle");
const elSoundToggleIcon = document.getElementById("sound-toggle-icon");
const elSoundToggleLabel = document.getElementById("sound-toggle-label");
const elStatusPill = document.getElementById("status-pill");
const elStatusAuth = document.getElementById("status-auth");
const elProfileSessionStatus = document.getElementById("profile-session-status");

// Lobby Elements (Stage D3.4 Cosmic Gaming Universe)
const elLobbyName = document.getElementById("lobby-player-name");
const btnLobbyCopyCode = document.getElementById("btn-lobby-copy-code");
const elLobbyPlayerCode = document.getElementById("lobby-player-code");
const btnLobbySwitchMascot = document.getElementById("btn-lobby-switch-mascot");
const elLobbyMascotArena = document.getElementById("lobby-mascot-arena");
const elLobbyMascotRig = document.getElementById("lobby-mascot-rig");
const elLobbyMascotSpeech = document.getElementById("lobby-mascot-speech");
const elLobbyMascotName = document.getElementById("lobby-mascot-name");
const elLobbyMascotTitle = document.getElementById("lobby-mascot-title");
const elLobbyUniverseSection = document.getElementById("character-universe-section");
const elLobbyUniverseActivePill = document.getElementById("lobby-universe-active-pill");
const elLobbyUniverseEmotes = document.getElementById("lobby-universe-emotes");
const btnLobbySquadWave = document.getElementById("btn-lobby-squad-wave");
const elLobbyUniverseGrid = document.getElementById("lobby-universe-grid");
const elLobbyRecentMascot = document.getElementById("lobby-recent-mascot");
const btnLobbyCreateRoom = document.getElementById("btn-lobby-create-room");
const formLobbyJoin = document.getElementById("lobby-join-form");
const inputLobbyRoomCode = document.getElementById("input-lobby-room-code");
const btnLobbyJoinRoom = document.getElementById("btn-lobby-join-room");
const elLobbyJoinFeedback = document.getElementById("lobby-join-feedback");

// Games Library Grid Element
const elGamesLibraryGrid = document.getElementById("games-library-grid");

// Guest Sign-In & Turnstile Elements
const elAuthCard = document.getElementById("auth-card");
const elStatusTurnstile = document.getElementById("status-turnstile");
const btnSignIn = document.getElementById("btn-signin");
const btnSignOut = document.getElementById("btn-signout");
const elLogOutput = document.getElementById("log-output");

// Adaptive Navigation Elements (Mobile Bottom Nav + Desktop Sidebar)
const navButtons = document.querySelectorAll("[data-view]");
const jumpButtons = document.querySelectorAll("[data-jump-view]");
const views = document.querySelectorAll(".view");

// Game Details Modal Elements
const elGameModal = document.getElementById("game-detail-modal");
const elGameModalBadge = document.getElementById("game-detail-badge");
const elGameModalTitle = document.getElementById("game-detail-title");
const elGameModalSubtitle = document.getElementById("game-detail-subtitle");
const elGameModalDesc = document.getElementById("game-detail-desc");
const elGameModalTags = document.getElementById("game-detail-tags");
const elGameModalSteps = document.getElementById("game-detail-steps");
const elGameModalNote = document.getElementById("game-detail-status-note");
const btnCloseGameModal = document.getElementById("btn-close-game-modal");
const btnDoneGameModal = document.getElementById("btn-game-modal-done");
const gameDetailTriggers = document.querySelectorAll("[data-game-detail]");

// Profile Elements
const elAvatarPreview = document.getElementById("profile-avatar-preview");
const elDisplayName = document.getElementById("profile-display-name");
const elProfileSyncNote = document.getElementById("profile-sync-note");
const elPlayerCode = document.getElementById("profile-player-code");
const btnCopyCode = document.getElementById("btn-copy-code");
const inputNickname = document.getElementById("input-nickname");
const elAvatarGrid = document.getElementById("avatar-grid");
const avatarOptions = document.querySelectorAll(".avatar-option[data-avatar]");
const elProfileMascotGrid = document.getElementById("profile-mascot-grid");
const btnSaveProfile = document.getElementById("btn-save-profile");
const elProfileFeedback = document.getElementById("profile-feedback");

// Recovery PIN Elements
const elPinStatusPill = document.getElementById("pin-status-pill");
const elPinDesc = document.getElementById("pin-desc");
const elPinSlots = document.getElementById("pin-slots");
const elPinReveal = document.getElementById("pin-reveal");
const elRevealPlayerCode = document.getElementById("reveal-player-code");
const elRevealPinCode = document.getElementById("reveal-pin-code");
const btnCopyRecovery = document.getElementById("btn-copy-recovery");
const btnDismissPin = document.getElementById("btn-dismiss-pin");
const btnGeneratePin = document.getElementById("btn-generate-pin");
const elPinFeedback = document.getElementById("pin-feedback");

// Recover Existing Profile Elements
const elRecoverDetails = document.getElementById("recover-details");
const inputRecoverCode = document.getElementById("input-recover-code");
const inputRecoverPin = document.getElementById("input-recover-pin");
const btnRecoverProfile = document.getElementById("btn-recover-profile");
const elRecoverFeedback = document.getElementById("recover-feedback");

// Settings Elements
const btnSettingsSound = document.getElementById("btn-settings-sound");
const elSettingsSoundState = document.getElementById("settings-sound-state");
const btnSettingsMotion = document.getElementById("btn-settings-motion");
const elSettingsMotionState = document.getElementById("settings-motion-state");
const elSettingsMotionOsNote = document.getElementById("settings-motion-os-note");
const btnInstallPwa = document.getElementById("btn-install-pwa");
const elSettingsInstallStatus = document.getElementById("settings-install-status");

// Game Catalog Metadata (Honest Preview Info Only — Zero Fake Play Triggers)
const GAME_CATALOG = {
  quiz_battle: {
    badge: "Coming Soon",
    badgeClass: "pill pill--upcoming",
    title: "Quiz Battle",
    subtitle: "Real-Time Trivia Arena",
    desc: "Race your friends through fast trivia rounds. Faster correct answers score higher as everyone climbs the live podium.",
    tags: ["2–10 Players", "Real-Time Trivia", "Speed Scoring"],
    steps: [
      "Create or join a private room with 2–10 friends.",
      "Everyone sees the same question and 4 choices at once.",
      "Lock in your answer before the timer runs out — top score wins the podium.",
    ],
    note: "Coming soon — unlocks once private rooms and game engines launch.",
  },
  ttt_tournament: {
    badge: "Coming Soon",
    badgeClass: "pill pill--upcoming",
    title: "Tic-Tac-Toe Tournament",
    subtitle: "1v1 Knockout Bracket",
    desc: "Classic Tic-Tac-Toe turned into a tense group tournament. Two friends duel live while the rest of the room watches the bracket unfold.",
    tags: ["2–10 Players", "Turn-Based", "Live Spectators"],
    steps: [
      "Players are seeded into a rapid 1v1 knockout bracket.",
      "Active duelists take turns placing X and O on a timed 3×3 board.",
      "Winners advance round by round until one player claims the crown.",
    ],
    note: "Coming soon — unlocks once private rooms and game engines launch.",
  },
  impostor_word: {
    badge: "Coming Soon",
    badgeClass: "pill pill--upcoming",
    title: "Impostor Word",
    subtitle: "Social Deduction",
    desc: "Every player receives the same secret word except the impostors. Give subtle clues without giving the word away, then vote out the bluffers.",
    tags: ["2–10 Players", "Social Deduction", "Coming Soon"],
    steps: [
      "Most friends receive the secret word; impostors stay in the dark.",
      "Take turns giving a clever one-word clue to prove you know it.",
      "Discuss and vote out the suspected impostors before they guess the word.",
    ],
    note: "Coming soon — planned social deduction game, not playable yet.",
  },
  reaction_duel: {
    badge: "Coming Soon",
    badgeClass: "pill pill--upcoming",
    title: "Fastest Finger / Reaction Duel",
    subtitle: "Split-Second Reflex Arena",
    desc: "High-contrast visual signals flash across the arena. Tap fastest without jumping the gun to score points.",
    tags: ["2–10 Players", "Reflex Duel", "Coming Soon"],
    steps: [
      "Wait for the Cosmic Arcade signal to switch from standby to GO.",
      "Tap as fast as possible once the target flashes — early taps cost points.",
      "Fastest consistent reactions across the set take the win.",
    ],
    note: "Coming soon — planned reflex game, not playable yet.",
  },
  truth_or_bluff: {
    badge: "Coming Soon",
    badgeClass: "pill pill--upcoming",
    title: "Truth or Bluff Trivia",
    subtitle: "Mind-Game Trivia Showdown",
    desc: "Outsmart your squad by spotting clever bluffs or convincing rivals that a wild twist is real.",
    tags: ["2–10 Players", "Bluffing & Trivia", "Coming Soon"],
    steps: [
      "A surprising statement or player-crafted answer appears for the room.",
      "Decide whether it is true or a bluff before the round timer expires.",
      "Earn points for sharp reads and for fooling your friends.",
    ],
    note: "Coming soon — planned trivia bluffing game, not playable yet.",
  },
  chain_word_bomb: {
    badge: "Coming Soon",
    badgeClass: "pill pill--upcoming",
    title: "Chain Word Bomb",
    subtitle: "Fast Word-Chain Survival",
    desc: "Beat the ticking cosmic fuse by chaining valid words that match the prompt before the bomb detonates.",
    tags: ["2–10 Players", "Word Chain", "Coming Soon"],
    steps: [
      "The ticking bomb passes from player to player around the room.",
      "Enter a valid word matching the active letter prompt to pass the fuse.",
      "Last player standing when the dust settles wins the round.",
    ],
    note: "Coming soon — planned word-chain game, not playable yet.",
  },
  tic_tac_toe_duel: {
    badge: "Playable Now • 1 Phone",
    badgeClass: "pill pill--available",
    title: "Tic-Tac-Toe Duel",
    subtitle: "2-Player Pass-the-Phone Grid Duel",
    desc: "Challenge a friend head-to-head on one device! Pick your 3D PartyVerse mascots, choose Best of 1, 3, or 5, and claim the holographic grid.",
    tags: ["2 Players", "Pass-the-Phone", "Best of 1 / 3 / 5"],
    steps: [
      "Enter nicknames and pick 3D PartyVerse mascots for Player 1 (X) and Player 2 (O).",
      "Choose Best of 1, Best of 3, or Best of 5 and alternate turns on the 3×3 board.",
      "Connect 3 in a row to score +1 point (draws award 0 points) until someone wins the match.",
    ],
    note: "Playable now offline on 1 phone — online 2-phone rooms are planned next.",
  },
  reaction_duel_local: {
    badge: "Playable Now • 1 Phone",
    badgeClass: "pill pill--available",
    title: "Reaction Duel",
    subtitle: "2-Player Split-Screen Reflex Arena",
    desc: "Sit face-to-face over one phone! Wait for the screen to flash neon green, then tap your half first. Jump early and your opponent scores!",
    tags: ["2 Players", "Split-Screen", "Millisecond Timer"],
    steps: [
      "Set nicknames, mascots, match length (BO3 / BO5 / BO7), and Face-to-Face Flip.",
      "Tap Start Round in the center bar and hold steady while both halves glow amber.",
      "Tap fastest when the arena flashes neon green — false starts award +1 point to your rival.",
    ],
    note: "Playable now offline on 1 phone — online 2-phone rooms are planned next.",
  },
  memory_match_duel: {
    badge: "Playable Now • 1 Phone",
    badgeClass: "pill pill--available",
    title: "Memory Match Duel",
    subtitle: "2-Player 3D Flip-Card Memory Duel",
    desc: "Flip cosmic character cards across Easy (12 cards) to Extreme (36 cards), memorize hidden pairs, and outscore your rival with 18 unique characters.",
    tags: ["2 Players", "18 Characters", "Easy → Extreme"],
    steps: [
      "Pick nicknames, mascots, and a difficulty tier: Easy (12), Medium (20), Hard (30), or Extreme (36).",
      "Take turns flipping 2 cards to uncover matching PartyVerse characters.",
      "Each matched pair locks face-up for +1 point; highest score when the deck clears wins.",
    ],
    note: "Playable now offline on 1 phone — online 2-phone rooms are planned next.",
  },
};

// Playable Offline 1-Phone Games Registry (Mounted in #games-library-grid)
const PLAYABLE_OFFLINE_GAMES = [
  {
    id: "tic_tac_toe_duel",
    replacesUpcomingId: "ttt_tournament",
    name: "Tic-Tac-Toe Duel",
    type: "2-Player Grid Duel • Offline",
    players: "2 Players • 1 Phone",
    shortDesc: "Head-to-head holographic 3×3 duel with 10 3D mascots and Best of 1, 3, or 5 modes.",
    url: "./games/tic-tac-toe-duel.html",
    artId: "ttt_tournament",
  },
  {
    id: "reaction_duel_local",
    replacesUpcomingId: "reaction_duel",
    name: "Reaction Duel",
    type: "Split-Screen Reflex Arena • Offline",
    players: "2 Players • 1 Phone",
    shortDesc: "Sit face-to-face on one phone, wait for the green flash, and race to the millisecond.",
    url: "./games/reaction-duel.html",
    artId: "reaction_duel",
  },
  {
    id: "memory_match_duel",
    replacesUpcomingId: null,
    name: "Memory Match Duel",
    type: "3D Flip-Card Duel • Offline",
    players: "2 Players • 1 Phone",
    shortDesc: "18 unique cosmic characters across Easy (12), Medium (20), Hard (30), and Extreme (36) decks.",
    url: "./games/memory-match-duel.html",
    artId: null,
  },
];

function renderMemoryMatchArtSvg() {
  return `<svg class="game-art-svg" viewBox="0 0 360 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Memory Match Duel artwork">
    <defs>
      <radialGradient id="pv-mm-art-bg" cx="50%" cy="50%" r="58%">
        <stop offset="0%" stop-color="#8757F7" stop-opacity="0.4" />
        <stop offset="55%" stop-color="#24C6B7" stop-opacity="0.18" />
        <stop offset="100%" stop-color="#0B0D19" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="pv-mm-art-c1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#2D235A" />
        <stop offset="100%" stop-color="#111629" />
      </linearGradient>
      <linearGradient id="pv-mm-art-c2" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#153B4A" />
        <stop offset="100%" stop-color="#111629" />
      </linearGradient>
    </defs>
    <rect width="360" height="180" fill="#0B0D19" />
    <rect width="360" height="180" fill="url(#pv-mm-art-bg)" />
    <g transform="rotate(-7 116 90)">
      <rect x="68" y="30" width="96" height="120" rx="18" fill="url(#pv-mm-art-c1)" stroke="#8757F7" stroke-width="3" />
      <circle cx="116" cy="90" r="24" fill="rgba(135,87,247,0.25)" stroke="#C4B5FD" stroke-width="2" />
      <path d="M116 74 L121 85 L133 87 L124 95 L126 107 L116 101 L106 107 L108 95 L99 87 L111 85 Z" fill="#E5D9FF" />
    </g>
    <g transform="rotate(7 244 90)">
      <rect x="196" y="30" width="96" height="120" rx="18" fill="url(#pv-mm-art-c2)" stroke="#42D6E8" stroke-width="3" />
      <circle cx="244" cy="90" r="24" fill="rgba(66,214,232,0.22)" stroke="#93F2FD" stroke-width="2" />
      <path d="M244 74 L249 85 L261 87 L252 95 L254 107 L244 101 L234 107 L236 95 L227 87 L239 85 Z" fill="#93F2FD" />
    </g>
    <circle cx="180" cy="90" r="21" fill="#111629" stroke="#39D99A" stroke-width="2.5" />
    <text x="180" y="96" text-anchor="middle" fill="#39D99A" font-size="14" font-weight="900">2×</text>
  </svg>`;
}

// Auth State
let captchaToken = null;
let turnstileWidgetId = null;
let turnstileBooting = false;
let activeSession = null;
let authStateVersion = 0;

function bumpAuthStateVersion() {
  authStateVersion += 1;
  return authStateVersion;
}

// Profile State (In-Memory Only — Plaintext PIN Is Never Persisted or Logged)
let currentProfile = null;
let selectedAvatar = "🦊";
let selectedMascotId = loadSavedMascotId("🦊");
let lobbyReactionTimer = null;
let revealedRecovery = null;

// Settings State
let inAppReduceMotion = false;
let osReduceMotionMedia = null;
let deferredInstallPrompt = null;
let fxLoadPromise = null;
let fxLoaded = false;
let soundTogglePending = false;
let lobbyControlsInitialized = false;

/* --------------------------------------------------------------------------
   Splash, Dynamic FX Loader, Sound Toggle & UI Helpers
   -------------------------------------------------------------------------- */

function hideSplash() {
  if (window.__pvSplashFallbackTimer) {
    clearTimeout(window.__pvSplashFallbackTimer);
    window.__pvSplashFallbackTimer = null;
  }
  if (!elAppSplash || elAppSplash.hidden) return;
  elAppSplash.classList.add("is-hidden");
  setTimeout(() => {
    elAppSplash.hidden = true;
  }, 240);
}

function loadFxModule() {
  if (!fxLoadPromise) {
    fxLoadPromise = import("./fx.js")
      .then((fxMod) => {
        if (fxMod && typeof fxMod === "object") {
          fx = { ...fx, ...fxMod };
          fxLoaded = true;
          renderSoundControls();
        }
      })
      .catch(() => {
        // Runs cleanly with silent no-op fallback if js/fx.js cannot load
      });
  }
  return fxLoadPromise;
}

function renderSoundControls() {
  const on = fx.isSoundEnabled();

  if (btnSoundToggle) {
    btnSoundToggle.setAttribute("aria-pressed", String(on));
    btnSoundToggle.setAttribute(
      "aria-label",
      on ? "Sound effects on. Tap to mute." : "Sound effects off. Tap to enable."
    );
  }
  if (elSoundToggleIcon) elSoundToggleIcon.textContent = on ? "🔊" : "🔇";
  if (elSoundToggleLabel) elSoundToggleLabel.textContent = on ? "SFX On" : "SFX Off";

  if (btnSettingsSound) {
    btnSettingsSound.setAttribute("aria-checked", String(on));
  }
  if (elSettingsSoundState) {
    elSettingsSoundState.textContent = on ? "On" : "Off";
    elSettingsSoundState.className = on
      ? "pill pill--available"
      : "pill pill--upcoming";
  }
}

async function handleSoundToggle(sourceEl) {
  if (!fxLoaded) {
    if (soundTogglePending) return;
    soundTogglePending = true;
    try {
      await loadFxModule();
    } finally {
      soundTogglePending = false;
    }
    if (!fxLoaded) {
      renderSoundControls();
      return;
    }
  }

  const enabled = fx.toggleSound();
  renderSoundControls();
  if (sourceEl) fx.pulseElement(sourceEl);
  fx.showToast(
    enabled ? "Sound effects enabled" : "Sound effects muted",
    enabled ? "ok" : "info"
  );
}

function initSoundToggle() {
  renderSoundControls();
  if (btnSoundToggle) {
    btnSoundToggle.addEventListener("click", () => handleSoundToggle(btnSoundToggle));
  }
  if (btnSettingsSound) {
    btnSettingsSound.addEventListener("click", () => handleSoundToggle(btnSettingsSound));
  }
}

function loadReduceMotionPreference() {
  try {
    return window.localStorage.getItem(STORAGE_KEY_REDUCE_MOTION) === "true";
  } catch {
    return false;
  }
}

function saveReduceMotionPreference(enabled) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY_REDUCE_MOTION,
      enabled ? "true" : "false"
    );
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

function isOsReducedMotion() {
  if (osReduceMotionMedia) return Boolean(osReduceMotionMedia.matches);
  return Boolean(
    window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function applyReduceMotionState() {
  const osReduced = isOsReducedMotion();
  const effectiveReduced = osReduced || inAppReduceMotion;

  document.documentElement.classList.toggle("pv-reduce-motion", effectiveReduced);

  if (btnSettingsMotion) {
    btnSettingsMotion.setAttribute("aria-checked", String(effectiveReduced));
    btnSettingsMotion.disabled = osReduced;
    btnSettingsMotion.setAttribute("aria-disabled", String(osReduced));
  }

  if (elSettingsMotionState) {
    elSettingsMotionState.textContent = effectiveReduced ? "On" : "Off";
    elSettingsMotionState.className = effectiveReduced
      ? "pill pill--available"
      : "pill pill--upcoming";
  }

  if (elSettingsMotionOsNote) {
    elSettingsMotionOsNote.hidden = !osReduced;
  }
}

function initMotionSettings() {
  inAppReduceMotion = loadReduceMotionPreference();

  if (window.matchMedia) {
    osReduceMotionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleOsMotionChange = () => applyReduceMotionState();
    if (typeof osReduceMotionMedia.addEventListener === "function") {
      osReduceMotionMedia.addEventListener("change", handleOsMotionChange);
    } else if (typeof osReduceMotionMedia.addListener === "function") {
      osReduceMotionMedia.addListener(handleOsMotionChange);
    }
  }

  applyReduceMotionState();

  if (btnSettingsMotion) {
    btnSettingsMotion.addEventListener("click", () => {
      if (isOsReducedMotion()) {
        applyReduceMotionState();
        return;
      }
      inAppReduceMotion = !inAppReduceMotion;
      saveReduceMotionPreference(inAppReduceMotion);
      applyReduceMotionState();
      fx.playTap();
      fx.showToast(
        inAppReduceMotion ? "Reduced animations enabled" : "Animations restored",
        inAppReduceMotion ? "ok" : "info"
      );
    });
  }
}

function initInstallPrompt() {
  if (btnInstallPwa) {
    btnInstallPwa.hidden = true;
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    if (btnInstallPwa) {
      btnInstallPwa.hidden = false;
      btnInstallPwa.disabled = false;
    }
    setInlineFeedback(elSettingsInstallStatus, "");
  });

  if (btnInstallPwa) {
    btnInstallPwa.addEventListener("click", async () => {
      if (!deferredInstallPrompt) {
        btnInstallPwa.hidden = true;
        return;
      }

      fx.playTap();
      btnInstallPwa.disabled = true;

      try {
        await deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        btnInstallPwa.hidden = true;

        if (choice?.outcome === "accepted") {
          fx.playSuccess();
          setInlineFeedback(
            elSettingsInstallStatus,
            "Installation accepted. PartyVerse will appear on your home screen.",
            "ok"
          );
          fx.showToast("Install started", "ok");
        } else {
          setInlineFeedback(
            elSettingsInstallStatus,
            "Installation dismissed. You can still use Chrome's menu anytime."
          );
        }
      } catch {
        deferredInstallPrompt = null;
        btnInstallPwa.hidden = true;
        setInlineFeedback(
          elSettingsInstallStatus,
          "Install prompt was unavailable. Use Chrome's three-dot menu to add PartyVerse.",
          "warn"
        );
      } finally {
        btnInstallPwa.disabled = false;
      }
    });
  }

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    if (btnInstallPwa) btnInstallPwa.hidden = true;
    fx.playSuccess();
    setInlineFeedback(
      elSettingsInstallStatus,
      "PartyVerse is installed on your device.",
      "ok"
    );
    fx.showToast("PartyVerse installed", "ok");
  });
}

function setSessionStatus(label, tone = "") {
  if (elStatusAuth) elStatusAuth.textContent = label;
  if (elProfileSessionStatus) elProfileSessionStatus.textContent = label;
  if (elStatusPill) {
    elStatusPill.className = tone
      ? `status-pill status-pill--${tone}`
      : "status-pill";
  }
}

function setAuthFeedback(message, isError = false) {
  if (!elLogOutput) return;
  elLogOutput.textContent = message;
  elLogOutput.className = isError
    ? "auth-feedback auth-feedback--error"
    : "auth-feedback";
}

function setInlineFeedback(el, message, tone = "") {
  if (!el) return;
  if (!message) {
    el.textContent = "";
    el.className = "inline-feedback";
    el.hidden = true;
    return;
  }
  el.textContent = message;
  el.className = tone
    ? `inline-feedback inline-feedback--${tone}`
    : "inline-feedback";
  el.hidden = false;
}

function formatDateTime(isoString) {
  if (!isoString) return "";
  try {
    return new Date(isoString).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return "";
  }
}

function updateSignInButton() {
  if (!btnSignIn) return;
  if (!supabase) {
    btnSignIn.disabled = true;
    return;
  }
  btnSignIn.disabled = isTurnstileConfigured() && !captchaToken;
}

function setAvatarSelection(avatar) {
  const validAvatar = ALLOWED_AVATARS.includes(avatar) ? avatar : "🦊";
  selectedAvatar = validAvatar;

  avatarOptions.forEach((btn) => {
    const isSelected = btn.dataset.avatar === validAvatar;
    btn.classList.toggle("is-selected", isSelected);
    btn.setAttribute("aria-pressed", String(isSelected));
  });
}

function renderMascotDisplays(animateSwap = false) {
  const mascot = getMascotById(selectedMascotId);

  const applyPrimary = () => {
    if (elLobbyMascotRig) elLobbyMascotRig.innerHTML = renderMascotSvg(mascot.id);
    if (elLobbyMascotName) elLobbyMascotName.textContent = mascot.name;
    if (elLobbyMascotTitle) elLobbyMascotTitle.textContent = `• ${mascot.title}`;
    if (elLobbyUniverseActivePill) {
      elLobbyUniverseActivePill.textContent = `${mascot.name} Active`;
    }
    if (elLobbyRecentMascot) elLobbyRecentMascot.innerHTML = renderMascotSvg(mascot.id);
    if (elAvatarPreview) {
      elAvatarPreview.innerHTML = renderMascotSvg(mascot.id, {
        className: "pv-mascot-fit",
        label: `${mascot.name} mascot`,
      });
      const previewSvg = elAvatarPreview.querySelector("svg");
      if (previewSvg) {
        previewSvg.style.width = "100%";
        previewSvg.style.height = "100%";
        previewSvg.style.display = "block";
      }
    }
  };

  if (animateSwap && elLobbyMascotRig && !fx.prefersReducedMotion()) {
    elLobbyMascotRig.classList.add("is-swapping");
    setTimeout(() => {
      applyPrimary();
      elLobbyMascotRig.classList.remove("is-swapping");
      triggerLobbyMascotReaction("equip");
    }, 150);
  } else {
    applyPrimary();
  }

  if (elLobbyUniverseGrid) {
    elLobbyUniverseGrid.innerHTML = MASCOTS.map((item) => {
      const active = item.id === mascot.id;
      return `
        <button
          type="button"
          class="pv-char-card ${active ? "is-selected" : ""}"
          data-universe-mascot="${escapeHtml(item.id)}"
          aria-pressed="${active}"
          aria-label="Select ${escapeHtml(item.name)}, ${escapeHtml(item.title)}"
        >
          ${active ? '<span class="pv-char-active-pill">✓ Active</span>' : ""}
          <span class="pv-char-stage" aria-hidden="true">
            <span class="pv-char-rig">${renderMascotSvg(item.id)}</span>
            <span class="pv-char-platform"></span>
          </span>
          <span class="pv-char-meta">
            <span class="pv-char-name">${escapeHtml(item.name)}</span>
            <span class="pv-char-title">${escapeHtml(item.title)}</span>
          </span>
        </button>
      `;
    }).join("");
  }

  if (elProfileMascotGrid) {
    elProfileMascotGrid.innerHTML = MASCOTS.map((item) => {
      const active = item.id === mascot.id;
      return `
        <button
          type="button"
          class="avatar-option ${active ? "is-selected" : ""}"
          data-profile-mascot="${escapeHtml(item.id)}"
          aria-pressed="${active}"
          aria-label="${escapeHtml(item.name)} 3D mascot"
          title="${escapeHtml(item.name)}"
          style="aspect-ratio: 1 / 1; padding: 6px; overflow: hidden;"
        >
          ${renderMascotSvg(item.id)}
        </button>
      `;
    }).join("");
    elProfileMascotGrid.querySelectorAll("svg").forEach((svgEl) => {
      svgEl.style.width = "100%";
      svgEl.style.height = "100%";
      svgEl.style.display = "block";
    });
  }
}

function selectLocalMascot(mascotId, animateSwap = true) {
  selectedMascotId = saveMascotId(mascotId);
  renderMascotDisplays(animateSwap);
}

function triggerLobbyMascotReaction(mode = "wave") {
  if (!elLobbyMascotRig || !elLobbyMascotSpeech) return;
  const mascot = getMascotById(selectedMascotId);
  const playerName = currentProfile?.nickname || "Guest Player";

  elLobbyMascotRig.classList.remove("is-waving", "is-celebrating", "is-equip-pop");
  void elLobbyMascotRig.offsetWidth;

  if (mode === "celebrate") {
    elLobbyMascotRig.classList.add("is-celebrating");
    elLobbyMascotSpeech.textContent = mascot.quote;
  } else if (mode === "equip") {
    elLobbyMascotRig.classList.add("is-equip-pop");
    elLobbyMascotSpeech.textContent = `${mascot.name} ready! ✨`;
  } else {
    elLobbyMascotRig.classList.add("is-waving");
    elLobbyMascotSpeech.textContent = `Hey ${playerName}! 👋`;
  }

  elLobbyMascotSpeech.hidden = false;
  if (lobbyReactionTimer) clearTimeout(lobbyReactionTimer);
  lobbyReactionTimer = setTimeout(() => {
    if (elLobbyMascotSpeech) elLobbyMascotSpeech.hidden = true;
    if (elLobbyMascotRig) {
      elLobbyMascotRig.classList.remove("is-waving", "is-celebrating", "is-equip-pop");
    }
  }, 1850);
}

function popUniverseEmote(mascotId, emoji) {
  if (!elLobbyUniverseGrid) return;
  const card = elLobbyUniverseGrid.querySelector(`[data-universe-mascot="${mascotId}"]`);
  if (!card) return;
  const pop = document.createElement("span");
  pop.className = "pv-char-emote-pop";
  pop.textContent = emoji;
  card.appendChild(pop);
  setTimeout(() => pop.remove(), 1160);
  const rig = card.querySelector(".pv-char-rig");
  if (rig && !fx.prefersReducedMotion()) {
    rig.classList.remove("is-waving");
    void rig.offsetWidth;
    rig.classList.add("is-waving");
    setTimeout(() => rig.classList.remove("is-waving"), 1450);
  }
}

let activeGamePlayerOverlay = null;

function isGamePlayerOpen() {
  return Boolean(activeGamePlayerOverlay && !activeGamePlayerOverlay.hidden);
}

function closeOfflineGamePlayer() {
  if (!activeGamePlayerOverlay || activeGamePlayerOverlay.hidden) return;
  const frame = activeGamePlayerOverlay.querySelector("iframe");
  if (frame) frame.src = "about:blank";
  activeGamePlayerOverlay.hidden = true;
  document.body.style.overflow = "";
  fx.playModalClose();
}

function ensureOfflineGamePlayer() {
  if (activeGamePlayerOverlay) return activeGamePlayerOverlay;
  const wrap = document.createElement("div");
  wrap.id = "pv-game-player-overlay";
  wrap.hidden = true;
  wrap.setAttribute("role", "dialog");
  wrap.setAttribute("aria-modal", "true");
  wrap.setAttribute("aria-label", "Offline Game Player");
  wrap.style.cssText = [
    "position:fixed",
    "inset:0",
    "z-index:120",
    "display:flex",
    "flex-direction:column",
    "background:#0B0D19",
    "padding-top:env(safe-area-inset-top, 0px)",
    "padding-bottom:env(safe-area-inset-bottom, 0px)",
  ].join(";");

  wrap.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;height:52px;padding:0 12px;background:rgba(17,22,41,0.96);border-bottom:1px solid rgba(66,214,232,0.28);flex-shrink:0;">
      <button id="pv-gp-back" type="button" class="btn btn--secondary btn--sm" style="min-height:38px;padding:0 12px;">
        ← Back to Games
      </button>
      <span id="pv-gp-title" style="font-size:0.88rem;font-weight:800;color:#F3F6FC;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></span>
      <a id="pv-gp-external" href="#" target="_blank" rel="noopener" class="btn btn--secondary btn--sm" style="min-height:38px;padding:0 10px;text-decoration:none;display:inline-flex;align-items:center;">
        ↗
      </a>
    </div>
    <iframe
      id="pv-gp-frame"
      title="PartyVerse Offline Game"
      src="about:blank"
      style="flex:1;width:100%;height:100%;border:0;background:#0B0D19;"
      allow="autoplay"
    ></iframe>
  `;

  document.body.appendChild(wrap);
  const backBtn = wrap.querySelector("#pv-gp-back");
  if (backBtn) {
    backBtn.addEventListener("click", closeOfflineGamePlayer);
  }
  activeGamePlayerOverlay = wrap;
  return wrap;
}

function launchOfflineGame(gameId) {
  const game = PLAYABLE_OFFLINE_GAMES.find((g) => g.id === gameId);
  if (!game) return;
  const overlay = ensureOfflineGamePlayer();
  const titleEl = overlay.querySelector("#pv-gp-title");
  const extLink = overlay.querySelector("#pv-gp-external");
  const frame = overlay.querySelector("#pv-gp-frame");

  if (titleEl) titleEl.textContent = game.name;
  if (extLink) {
    extLink.href = game.url;
    extLink.setAttribute("aria-label", `Open ${game.name} in full tab`);
  }
  if (frame) {
    frame.title = game.name;
    frame.src = game.url;
  }

  overlay.hidden = false;
  document.body.style.overflow = "hidden";
  fx.playSuccess();
}

function renderGamesLibrary() {
  if (!elGamesLibraryGrid) return;

  const replacedIds = new Set(
    PLAYABLE_OFFLINE_GAMES.map((g) => g.replacesUpcomingId).filter(Boolean)
  );

  const playableHtml = PLAYABLE_OFFLINE_GAMES.map((g) => `
    <article class="game-card game-card--showcase" aria-labelledby="game-title-${escapeHtml(g.id)}" style="border-color:rgba(57,217,154,0.48);">
      <div class="game-art-wrap">
        ${
          g.artId
            ? renderGameArtSvg(g.artId, { className: "game-art-svg", label: `${g.name} artwork` })
            : renderMemoryMatchArtSvg()
        }
        <span class="game-art-badge pill pill--available">Playable Now</span>
      </div>

      <div class="game-card-top">
        <div>
          <h2 id="game-title-${escapeHtml(g.id)}" class="game-title">${escapeHtml(g.name)}</h2>
          <p class="game-mode">${escapeHtml(g.type)}</p>
        </div>
      </div>

      <p class="game-desc">${escapeHtml(g.shortDesc)}</p>

      <div class="game-tags">
        <span class="pill pill--cyan">${escapeHtml(g.players)}</span>
        <span class="pill pill--available">Offline Ready</span>
      </div>

      <div class="game-footer" style="gap:8px;">
        <button
          type="button"
          class="btn btn--secondary btn--sm"
          data-game-detail="${escapeHtml(g.id)}"
        >
          Rules
        </button>
        <button
          type="button"
          class="btn btn--primary btn--sm"
          data-play-offline-game="${escapeHtml(g.id)}"
        >
          ▶ Play Now
        </button>
      </div>
    </article>
  `).join("");

  const upcomingHtml = GAMES.filter((g) => !replacedIds.has(g.id))
    .map((g) => `
      <article class="game-card game-card--upcoming game-card--showcase" aria-labelledby="game-title-${escapeHtml(g.id)}">
        <div class="game-art-wrap">
          ${renderGameArtSvg(g.id, { className: "game-art-svg", label: `${g.name} artwork` })}
          <span class="game-art-badge pill pill--upcoming">Coming Soon</span>
        </div>

        <div class="game-card-top">
          <div>
            <h2 id="game-title-${escapeHtml(g.id)}" class="game-title">${escapeHtml(g.name)}</h2>
            <p class="game-mode">${escapeHtml(g.type)}</p>
          </div>
        </div>

        <p class="game-desc">${escapeHtml(g.shortDesc)}</p>

        <div class="game-tags">
          <span class="pill pill--cyan">${escapeHtml(g.players)}</span>
          <span class="pill pill--teal">Online Rooms</span>
        </div>

        <div class="game-footer">
          <span>Coming Soon</span>
          <button
            type="button"
            class="btn btn--secondary btn--sm"
            data-game-detail="${escapeHtml(g.id)}"
          >
            Preview Game
          </button>
        </div>
      </article>
    `)
    .join("");

  elGamesLibraryGrid.innerHTML = playableHtml + upcomingHtml;
}

function clearRevealedPin() {
  revealedRecovery = null;
  if (elRevealPlayerCode) elRevealPlayerCode.textContent = "------";
  if (elRevealPinCode) elRevealPinCode.textContent = "--------";
  if (elPinReveal) elPinReveal.hidden = true;
  if (elPinSlots) elPinSlots.hidden = false;
}

function renderPinSection(profile) {
  const hasPin = Boolean(profile?.has_recovery_pin);

  if (elPinStatusPill) {
    elPinStatusPill.textContent = hasPin ? "Active" : "Not Set";
    elPinStatusPill.className = hasPin
      ? "pill pill--available"
      : "pill pill--upcoming";
  }

  if (elPinDesc) {
    if (hasPin) {
      const updated = formatDateTime(profile.pin_set_at);
      elPinDesc.textContent = updated
        ? `Recovery PIN is active (last updated ${updated}). For your security, it cannot be viewed again. Rotating immediately replaces your old PIN.`
        : "Recovery PIN is active. For your security, it cannot be viewed again. Rotating immediately replaces your old PIN.";
    } else {
      elPinDesc.textContent =
        "Generate a one-time 8-digit PIN to restore your profile on another device using your Player Code. PINs are hashed server-side and cannot be viewed again.";
    }
  }

  if (btnGeneratePin) {
    btnGeneratePin.disabled = !profile;
    btnGeneratePin.textContent = hasPin
      ? "Rotate Recovery PIN"
      : "Generate Recovery PIN";
  }

  if (elPinSlots) {
    const slots = elPinSlots.querySelectorAll(".pin-slot");
    slots.forEach((slot) => {
      slot.textContent = hasPin ? "•" : "–";
    });
  }
}

function renderProfile(profile) {
  currentProfile = profile;

  if (!profile) {
    if (elDisplayName) elDisplayName.textContent = "Guest Player";
    if (elLobbyName) elLobbyName.textContent = "Guest Player";
    if (elLobbyPlayerCode) elLobbyPlayerCode.textContent = "";
    if (btnLobbyCopyCode) btnLobbyCopyCode.hidden = true;
    selectedMascotId = loadSavedMascotId("🦊");
    renderMascotDisplays(false);
    if (elProfileSyncNote) {
      elProfileSyncNote.textContent = "Sign in as a guest to load your profile.";
    }
    if (elPlayerCode) elPlayerCode.textContent = "------";
    if (btnCopyCode) btnCopyCode.disabled = true;
    if (inputNickname) {
      inputNickname.value = "";
      inputNickname.disabled = true;
    }
    setAvatarSelection("🦊");
    if (btnSaveProfile) btnSaveProfile.disabled = true;
    if (btnRecoverProfile) btnRecoverProfile.disabled = true;
    clearRevealedPin();
    renderPinSection(null);
    return;
  }

  if (elDisplayName) elDisplayName.textContent = profile.nickname;
  if (elLobbyName) elLobbyName.textContent = profile.nickname;
  if (elLobbyPlayerCode && btnLobbyCopyCode) {
    if (profile.player_code) {
      elLobbyPlayerCode.textContent = `ID: ${profile.player_code}`;
      btnLobbyCopyCode.hidden = false;
    } else {
      elLobbyPlayerCode.textContent = "";
      btnLobbyCopyCode.hidden = true;
    }
  }
  selectedMascotId = loadSavedMascotId(profile.avatar || "🦊");
  renderMascotDisplays(false);
  if (elProfileSyncNote) {
    elProfileSyncNote.textContent = profile.is_customized
      ? "Saved to your PartyVerse profile."
      : "Default guest profile — customize and save below.";
  }
  if (elPlayerCode) elPlayerCode.textContent = profile.player_code;
  if (btnCopyCode) btnCopyCode.disabled = false;
  if (inputNickname) {
    inputNickname.value = profile.nickname;
    inputNickname.disabled = false;
  }
  setAvatarSelection(profile.avatar);
  if (btnSaveProfile) btnSaveProfile.disabled = false;
  if (btnRecoverProfile) btnRecoverProfile.disabled = false;

  renderPinSection(profile);
}

/* --------------------------------------------------------------------------
   Navigation (Instant View Switching — Synced Mobile Bottom Nav & Sidebar)
   -------------------------------------------------------------------------- */

function switchView(viewName, withSound = false) {
  if (isGamePlayerOpen()) {
    closeOfflineGamePlayer();
  }
  if (isRoomOpen()) {
    closeRoom();
  }
  views.forEach((section) => {
    section.classList.toggle("is-active", section.id === `view-${viewName}`);
  });

  navButtons.forEach((btn) => {
    const isActive = btn.dataset.view === viewName;
    btn.classList.toggle("is-active", isActive);
    if (isActive) {
      btn.setAttribute("aria-current", "page");
    } else {
      btn.removeAttribute("aria-current");
    }
  });

  if (withSound) fx.playTab();
  window.scrollTo({ top: 0 });
}

function initNavigation() {
  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.view;
      if (target) switchView(target, true);
    });
  });

  jumpButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.jumpView;
      if (target) switchView(target, true);
    });
  });
}

/* --------------------------------------------------------------------------
   Lobby Controls (Stage D3.4 — Character Universe + Local Demo Room)
   -------------------------------------------------------------------------- */

function generateDemoRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function launchLocalDemoRoom(mode, code) {
  openRoom({
    mode,
    roomCode: code,
    nickname: currentProfile?.nickname || "Guest Player",
    mascotId: selectedMascotId,
    gameId: "quiz_battle",
    fx,
    onLeave: () => {
      switchView("lobby", false);
    },
    onMascotChange: (nextMascotId) => {
      selectedMascotId = nextMascotId;
      renderMascotDisplays(false);
    },
  });
}

function initLobbyControls() {
  if (lobbyControlsInitialized) return;
  lobbyControlsInitialized = true;

  if (elLobbyUniverseEmotes) {
    elLobbyUniverseEmotes.innerHTML =
      `<span class="pv-universe-emote-label">Emotes</span>` +
      EMOTES.map(
        (em) => `
          <button
            type="button"
            class="pv-universe-emote-btn"
            data-universe-emote="${escapeHtml(em.id)}"
            aria-label="Send ${escapeHtml(em.label)} emote"
          >
            ${em.emoji}
          </button>
        `
      ).join("");
  }

  renderMascotDisplays(false);
  renderGamesLibrary();
  initRoomController();

  if (btnLobbyCopyCode) {
    btnLobbyCopyCode.addEventListener("click", async () => {
      const code = currentProfile?.player_code;
      if (!code) return;
      try {
        await navigator.clipboard.writeText(code);
        fx.playCopy();
        fx.burstSparks(btnLobbyCopyCode);
        fx.showToast(`Copied Player Code: ${code}`, "ok");
      } catch {
        fx.showToast(`Player Code: ${code}`, "info");
      }
    });
  }

  if (btnLobbySwitchMascot && elLobbyUniverseSection) {
    btnLobbySwitchMascot.addEventListener("click", () => {
      fx.playTap();
      elLobbyUniverseSection.scrollIntoView({
        behavior: fx.prefersReducedMotion() ? "auto" : "smooth",
        block: "start",
      });
    });
  }

  if (elLobbyMascotArena) {
    elLobbyMascotArena.addEventListener("click", (event) => {
      const reactBtn = event.target.closest("[data-lobby-react]");
      if (reactBtn) {
        event.stopPropagation();
        const mode = reactBtn.dataset.lobbyReact;
        mode === "celebrate" ? fx.playSuccess() : fx.playPop();
        triggerLobbyMascotReaction(mode);
        fx.burstSparks(reactBtn);
        return;
      }
      fx.playSuccess();
      triggerLobbyMascotReaction("celebrate");
      fx.burstSparks(elLobbyMascotRig);
    });

    elLobbyMascotArena.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        fx.playSuccess();
        triggerLobbyMascotReaction("celebrate");
        fx.burstSparks(elLobbyMascotRig);
      }
    });
  }

  if (elLobbyUniverseGrid) {
    elLobbyUniverseGrid.addEventListener("click", (event) => {
      const card = event.target.closest("[data-universe-mascot]");
      if (!card) return;
      const nextId = card.dataset.universeMascot;
      if (nextId === selectedMascotId) {
        fx.playPop();
        triggerLobbyMascotReaction("celebrate");
        popUniverseEmote(nextId, "✨");
        fx.burstSparks(card);
        return;
      }
      selectLocalMascot(nextId, true);
      fx.playSuccess();
      fx.burstSparks(card);
      setTimeout(() => popUniverseEmote(nextId, "✨"), 40);
      fx.showToast(`Equipped ${getMascotById(nextId).name}`, "ok");
    });
  }

  if (elLobbyUniverseEmotes) {
    elLobbyUniverseEmotes.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-universe-emote]");
      if (!btn) return;
      const em = getEmoteById(btn.dataset.universeEmote);
      fx.playPop();
      triggerLobbyMascotReaction("wave");
      popUniverseEmote(selectedMascotId, em.emoji);
      fx.burstSparks(btn);

      const others = MASCOTS.filter((m) => m.id !== selectedMascotId);
      if (others.length) {
        const buddy = others[Math.floor(Math.random() * others.length)];
        setTimeout(() => popUniverseEmote(buddy.id, em.emoji), 320);
      }
    });
  }

  if (btnLobbySquadWave) {
    btnLobbySquadWave.addEventListener("click", () => {
      fx.playVictory();
      triggerLobbyMascotReaction("celebrate");
      fx.burstSparks(btnLobbySquadWave);
      MASCOTS.forEach((m, idx) => {
        setTimeout(() => {
          popUniverseEmote(m.id, EMOTES[idx % EMOTES.length].emoji);
        }, idx * 80);
      });
      fx.showToast("All 10 PartyVerse mascots say hi! 👋", "ok");
    });
  }

  if (btnLobbyCreateRoom) {
    btnLobbyCreateRoom.addEventListener("click", () => {
      const demoCode = generateDemoRoomCode();
      fx.playSuccess();
      fx.burstSparks(btnLobbyCreateRoom);
      launchLocalDemoRoom("host", demoCode);
    });
  }

  if (inputLobbyRoomCode) {
    inputLobbyRoomCode.addEventListener("input", () => {
      const cleaned = inputLobbyRoomCode.value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 6);
      if (inputLobbyRoomCode.value !== cleaned) {
        inputLobbyRoomCode.value = cleaned;
      }
      setInlineFeedback(elLobbyJoinFeedback, "");
    });
  }

  if (formLobbyJoin) {
    formLobbyJoin.addEventListener("submit", (event) => {
      event.preventDefault();
      const code = String(inputLobbyRoomCode?.value || "")
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "");

      if (!code) {
        fx.playError();
        setInlineFeedback(
          elLobbyJoinFeedback,
          "Enter a 6-character room code first.",
          "error"
        );
        if (inputLobbyRoomCode) inputLobbyRoomCode.focus();
        return;
      }

      if (!/^[A-Z0-9]{6}$/.test(code)) {
        fx.playError();
        setInlineFeedback(
          elLobbyJoinFeedback,
          "Room codes must be 6 letters or numbers (for example, PV7X4Q).",
          "error"
        );
        if (inputLobbyRoomCode) inputLobbyRoomCode.focus();
        return;
      }

      fx.playPop();
      if (btnLobbyJoinRoom) fx.pulseElement(btnLobbyJoinRoom);
      setInlineFeedback(
        elLobbyJoinFeedback,
        `Opening local demo room "${code}" — live multiplayer is not connected yet.`,
        "warn"
      );
      launchLocalDemoRoom("guest", code);
    });
  }
}

/* --------------------------------------------------------------------------
   Game Details / Coming Soon Modal
   -------------------------------------------------------------------------- */

function openGameModal(gameKey) {
  const game = GAME_CATALOG[gameKey];
  if (!game || !elGameModal) return;

  if (elGameModalBadge) {
    elGameModalBadge.textContent = game.badge;
    elGameModalBadge.className = game.badgeClass;
  }
  if (elGameModalTitle) elGameModalTitle.textContent = game.title;
  if (elGameModalSubtitle) elGameModalSubtitle.textContent = game.subtitle;
  if (elGameModalDesc) elGameModalDesc.textContent = game.desc;
  if (elGameModalNote) elGameModalNote.textContent = game.note;

  if (elGameModalTags) {
    elGameModalTags.textContent = "";
    game.tags.forEach((tag) => {
      const span = document.createElement("span");
      span.className = "pill pill--cyan";
      span.textContent = tag;
      elGameModalTags.appendChild(span);
    });
  }

  if (elGameModalSteps) {
    elGameModalSteps.textContent = "";
    game.steps.forEach((step) => {
      const li = document.createElement("li");
      li.textContent = step;
      elGameModalSteps.appendChild(li);
    });
  }

  elGameModal.hidden = false;
  fx.playModalOpen();
}

function closeGameModal() {
  if (!elGameModal || elGameModal.hidden) return;
  elGameModal.hidden = true;
  fx.playModalClose();
}

function initGameModal() {
  document.addEventListener("click", (event) => {
    const playBtn = event.target.closest("[data-play-offline-game]");
    if (playBtn) {
      launchOfflineGame(playBtn.dataset.playOfflineGame);
      return;
    }
    const trigger = event.target.closest("[data-game-detail]");
    if (trigger) {
      openGameModal(trigger.dataset.gameDetail);
    }
  });

  if (btnCloseGameModal) {
    btnCloseGameModal.addEventListener("click", closeGameModal);
  }
  if (btnDoneGameModal) {
    btnDoneGameModal.addEventListener("click", closeGameModal);
  }
  if (elGameModal) {
    elGameModal.addEventListener("click", (event) => {
      if (event.target === elGameModal) closeGameModal();
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (isGamePlayerOpen()) {
        closeOfflineGamePlayer();
        return;
      }
      if (!isRoomOpen()) closeGameModal();
    }
  });
}

/* --------------------------------------------------------------------------
   Profile Loading, Saving, PIN Generation & Recovery (Phase 2A Preserved)
   -------------------------------------------------------------------------- */

async function loadMyProfile() {
  if (!activeSession?.user) {
    renderProfile(null);
    return;
  }

  if (elProfileSyncNote) elProfileSyncNote.textContent = "Loading profile...";
  setInlineFeedback(elProfileFeedback, "");

  try {
    const profile = await getOrCreateMyProfile();
    renderProfile(profile);
  } catch (err) {
    if (elProfileSyncNote) {
      elProfileSyncNote.textContent = "Could not load profile.";
    }
    setInlineFeedback(
      elProfileFeedback,
      err.message || "Could not load your profile. Refresh to retry.",
      "error"
    );
  }
}

function initProfileControls() {
  if (inputNickname && elDisplayName) {
    inputNickname.addEventListener("input", () => {
      const preview = inputNickname.value.trim();
      elDisplayName.textContent = preview || "Guest Player";
    });
  }

  if (elAvatarGrid) {
    elAvatarGrid.addEventListener("click", (event) => {
      if (!currentProfile) return;
      const option = event.target.closest(".avatar-option[data-avatar]");
      if (!option) return;
      setAvatarSelection(option.dataset.avatar);
      fx.playPop();
      fx.pulseElement(option);
      fx.pulseElement(elAvatarPreview);
    });
  }

  if (elProfileMascotGrid) {
    elProfileMascotGrid.addEventListener("click", (event) => {
      const option = event.target.closest("[data-profile-mascot]");
      if (!option) return;
      const nextId = option.dataset.profileMascot;
      selectLocalMascot(nextId, false);
      fx.playPop();
      fx.pulseElement(option);
      fx.pulseElement(elAvatarPreview);
      fx.showToast(`Equipped ${getMascotById(nextId).name} (Saved locally)`, "ok");
    });
  }

  if (btnCopyCode) {
    btnCopyCode.addEventListener("click", async () => {
      if (!currentProfile?.player_code) return;
      try {
        await navigator.clipboard.writeText(currentProfile.player_code);
        btnCopyCode.textContent = "Copied!";
        fx.playCopy();
        fx.burstSparks(btnCopyCode);
        fx.showToast("Player Code copied", "ok");
        setTimeout(() => {
          btnCopyCode.textContent = "Copy Code";
        }, 1800);
      } catch {
        setInlineFeedback(
          elProfileFeedback,
          `Your Player Code is ${currentProfile.player_code}.`,
          "ok"
        );
      }
    });
  }

  if (btnSaveProfile) {
    btnSaveProfile.addEventListener("click", async () => {
      if (!currentProfile || !inputNickname) return;

      btnSaveProfile.disabled = true;
      btnSaveProfile.textContent = "Saving...";
      setInlineFeedback(elProfileFeedback, "");

      try {
        const updated = await updateMyProfile(inputNickname.value, selectedAvatar);
        renderProfile(updated);
        fx.playSuccess();
        fx.burstSparks(btnSaveProfile);
        setInlineFeedback(elProfileFeedback, "Profile saved.", "ok");
        fx.showToast("Profile saved", "ok");
      } catch (err) {
        fx.playError();
        setInlineFeedback(
          elProfileFeedback,
          err.message || "Could not save profile.",
          "error"
        );
      } finally {
        btnSaveProfile.disabled = !currentProfile;
        btnSaveProfile.textContent = "Save Profile";
      }
    });
  }

  if (btnGeneratePin) {
    btnGeneratePin.addEventListener("click", async () => {
      if (!currentProfile) return;

      const isRotating = Boolean(currentProfile.has_recovery_pin);
      btnGeneratePin.disabled = true;
      btnGeneratePin.textContent = isRotating ? "Rotating..." : "Generating...";
      setInlineFeedback(elPinFeedback, "");

      try {
        const result = await generateRecoveryPin();
        revealedRecovery = {
          playerCode: result.player_code,
          pin: result.recovery_pin,
        };

        currentProfile = {
          ...currentProfile,
          has_recovery_pin: true,
          pin_set_at: result.pin_set_at,
        };
        renderPinSection(currentProfile);

        if (elRevealPlayerCode) {
          elRevealPlayerCode.textContent = revealedRecovery.playerCode;
        }
        if (elRevealPinCode) {
          elRevealPinCode.textContent = revealedRecovery.pin;
        }
        if (elPinSlots) elPinSlots.hidden = true;
        if (elPinReveal) elPinReveal.hidden = false;

        fx.playSuccess();
        setInlineFeedback(
          elPinFeedback,
          isRotating
            ? "New Recovery PIN generated. Your previous PIN no longer works."
            : "Recovery PIN generated. Save it now — it will not be shown again.",
          "ok"
        );
      } catch (err) {
        fx.playError();
        setInlineFeedback(
          elPinFeedback,
          err.message || "Could not generate Recovery PIN.",
          "error"
        );
        renderPinSection(currentProfile);
      }
    });
  }

  if (btnCopyRecovery) {
    btnCopyRecovery.addEventListener("click", async () => {
      if (!revealedRecovery) return;
      const text = `PartyVerse Recovery\nPlayer Code: ${revealedRecovery.playerCode}\nRecovery PIN: ${revealedRecovery.pin}`;
      try {
        await navigator.clipboard.writeText(text);
        btnCopyRecovery.textContent = "Copied!";
        fx.playCopy();
        fx.burstSparks(btnCopyRecovery);
        fx.showToast("Code & PIN copied", "ok");
        setTimeout(() => {
          btnCopyRecovery.textContent = "Copy Code & PIN";
        }, 1800);
      } catch {
        setInlineFeedback(
          elPinFeedback,
          "Clipboard access blocked — please copy the code and PIN manually.",
          "warn"
        );
      }
    });
  }

  if (btnDismissPin) {
    btnDismissPin.addEventListener("click", () => {
      fx.playTap();
      clearRevealedPin();
      setInlineFeedback(elPinFeedback, "");
    });
  }

  if (btnRecoverProfile) {
    btnRecoverProfile.addEventListener("click", async () => {
      if (!activeSession?.user || !inputRecoverCode || !inputRecoverPin) return;

      const codeVal = inputRecoverCode.value;
      const pinVal = inputRecoverPin.value;

      btnRecoverProfile.disabled = true;
      btnRecoverProfile.textContent = "Recovering...";
      setInlineFeedback(elRecoverFeedback, "");

      try {
        const result = await recoverProfileWithPin(codeVal, pinVal);
        inputRecoverPin.value = "";

        if (result?.ok && result.profile) {
          clearRevealedPin();
          inputRecoverCode.value = "";
          renderProfile(result.profile);
          fx.playSuccess();
          fx.burstSparks(btnRecoverProfile);
          setInlineFeedback(
            elProfileFeedback,
            result.message || "Profile recovered. Generate a new Recovery PIN if needed.",
            "ok"
          );
          setInlineFeedback(elRecoverFeedback, "");
          if (elRecoverDetails) elRecoverDetails.open = false;
          fx.showToast("Profile recovered", "ok");
        } else {
          fx.playError();
          const tone =
            result?.code === "CURRENT_PROFILE_NOT_PRISTINE" ||
            result?.code === "ALREADY_OWNED"
              ? "warn"
              : "error";
          setInlineFeedback(
            elRecoverFeedback,
            result?.message || "Recovery failed. Check your details or try again later.",
            tone
          );
        }
      } catch (err) {
        fx.playError();
        inputRecoverPin.value = "";
        setInlineFeedback(
          elRecoverFeedback,
          err.message || "Recovery request failed. Please try again.",
          "error"
        );
      } finally {
        btnRecoverProfile.disabled = !activeSession?.user;
        btnRecoverProfile.textContent = "Recover Profile";
      }
    });
  }
}

/* --------------------------------------------------------------------------
   Cloudflare Turnstile & Anonymous Authentication (Preserved from Phase 0)
   -------------------------------------------------------------------------- */

function initTurnstile() {
  if (!isTurnstileConfigured()) {
    if (elStatusTurnstile) elStatusTurnstile.textContent = "Not configured";
    updateSignInButton();
    return;
  }

  if (turnstileWidgetId !== null && window.turnstile) {
    if (!captchaToken) {
      window.turnstile.reset(turnstileWidgetId);
      if (elStatusTurnstile) elStatusTurnstile.textContent = "Waiting...";
    }
    return;
  }

  if (turnstileBooting) return;
  turnstileBooting = true;

  let attempts = 0;
  const timer = setInterval(() => {
    attempts += 1;
    if (window.turnstile) {
      clearInterval(timer);
      turnstileBooting = false;

      turnstileWidgetId = window.turnstile.render("#turnstile-box", {
        sitekey: APP_CONFIG.TURNSTILE_SITE_KEY,
        theme: "dark",
        callback: (token) => {
          captchaToken = token;
          if (elStatusTurnstile) elStatusTurnstile.textContent = "Verified";
          updateSignInButton();
        },
        "expired-callback": () => {
          captchaToken = null;
          if (elStatusTurnstile) elStatusTurnstile.textContent = "Expired — retry";
          updateSignInButton();
        },
        "error-callback": () => {
          captchaToken = null;
          if (elStatusTurnstile) elStatusTurnstile.textContent = "Widget error";
          updateSignInButton();
        },
      });
    } else if (attempts > 40) {
      clearInterval(timer);
      turnstileBooting = false;
      if (elStatusTurnstile) elStatusTurnstile.textContent = "Script blocked";
    }
  }, 150);
}

function showSession(session) {
  bumpAuthStateVersion();
  activeSession = session?.user ? session : null;

  if (activeSession) {
    setSessionStatus("Guest Session Active", "active");
    if (elAuthCard) elAuthCard.hidden = true;
    if (btnSignOut) btnSignOut.hidden = false;
    setAuthFeedback("Guest session active.");
    loadMyProfile();
  } else {
    setSessionStatus("Not Signed In", "warn");
    if (elAuthCard) elAuthCard.hidden = false;
    if (btnSignOut) btnSignOut.hidden = true;
    setAuthFeedback("Complete verification above, then tap Continue as Guest.");
    setInlineFeedback(elProfileFeedback, "");
    setInlineFeedback(elPinFeedback, "");
    setInlineFeedback(elRecoverFeedback, "");
    renderProfile(null);
    updateSignInButton();
    initTurnstile();
  }
}

if (btnSignIn) {
  btnSignIn.addEventListener("click", async () => {
    if (!supabase) return;

    bumpAuthStateVersion();
    fx.playTap();
    btnSignIn.disabled = true;
    setAuthFeedback("Starting guest session...");

    const payload = captchaToken ? { options: { captchaToken } } : undefined;
    const { data, error } = await supabase.auth.signInAnonymously(payload);

    if (window.turnstile && turnstileWidgetId !== null) {
      captchaToken = null;
      window.turnstile.reset(turnstileWidgetId);
      if (elStatusTurnstile) elStatusTurnstile.textContent = "Resetting...";
    }

    if (error) {
      fx.playError();
      setSessionStatus("Sign-In Failed", "error");
      setAuthFeedback(`Could not start guest session:\n${error.message}`, true);
      updateSignInButton();
      return;
    }

    fx.playSuccess();
    showSession(data.session);
  });
}

if (btnSignOut) {
  btnSignOut.addEventListener("click", async () => {
    if (!supabase) return;
    bumpAuthStateVersion();
    fx.playTap();
    btnSignOut.disabled = true;
    clearRevealedPin();
    await supabase.auth.signOut();
    btnSignOut.disabled = false;
    showSession(null);
    setAuthFeedback("Signed out. Complete verification to start a new guest session.");
    fx.showToast("Signed out of guest session", "info");
  });
}

/* --------------------------------------------------------------------------
   Startup (Immediate 4s Fail-Safe, Non-Blocking FX, Safe Pending Session)
   -------------------------------------------------------------------------- */

async function boot() {
  window.__pvBootStarted = true;

  // Register 4-second splash fail-safe immediately before any async or init work
  const splashFailSafe = setTimeout(() => {
    hideSplash();
  }, SPLASH_FAILSAFE_MS);

  // Load optional sound/FX engine in background without blocking startup
  loadFxModule();

  try {
    initSoundToggle();
    initMotionSettings();
    initInstallPrompt();
    initNavigation();
    initLobbyControls();
    initGameModal();
    initProfileControls();

    if (!isConfigReady() || !supabase) {
      setSessionStatus("Config Missing", "error");
      if (elAuthCard) elAuthCard.hidden = false;
      if (btnSignIn) btnSignIn.disabled = true;
      setAuthFeedback("Supabase configuration is missing in js/config.js.", true);
      return;
    }

    // Invalidate pending initial session checks if a newer auth event occurs
    if (typeof supabase.auth?.onAuthStateChange === "function") {
      supabase.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_IN" || event === "SIGNED_OUT") {
          bumpAuthStateVersion();
        }
      });
    }

    const sessionCheckVersion = bumpAuthStateVersion();
    let sessionSettled = false;
    const sessionPromise = supabase.auth.getSession();

    // Handle session resolution even if it completes after the initial timeout,
    // while ignoring stale responses if a newer auth transition already occurred
    sessionPromise
      .then(({ data, error }) => {
        sessionSettled = true;
        if (sessionCheckVersion !== authStateVersion) {
          return;
        }
        if (error) {
          setSessionStatus("Session Error", "error");
          if (elAuthCard) elAuthCard.hidden = false;
          setAuthFeedback(
            `Session check failed:\n${error.message}\n\nRefresh the page to retry.`,
            true
          );
          return;
        }
        showSession(data.session);
      })
      .catch((err) => {
        sessionSettled = true;
        if (sessionCheckVersion !== authStateVersion) {
          return;
        }
        setSessionStatus("Session Error", "error");
        if (elAuthCard) elAuthCard.hidden = false;
        setAuthFeedback(
          `Session check failed:\n${err?.message || "Network error"}\n\nRefresh the page to retry.`,
          true
        );
      });

    await Promise.race([
      sessionPromise.catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, SESSION_CHECK_TIMEOUT_MS)),
    ]);

    if (!sessionSettled && sessionCheckVersion === authStateVersion) {
      // Do NOT treat a slow network timeout as signed-out or clear existing auth
      setSessionStatus("Connection Slow", "warn");
      if (elAuthCard) elAuthCard.hidden = false;
      if (btnSignIn) btnSignIn.disabled = true;
      setAuthFeedback(
        "Still checking your saved guest session on a slow connection. " +
          "Your session has not been cleared — wait a moment or refresh the page to retry."
      );
    }
  } catch (err) {
    setSessionStatus("Startup Error", "error");
    if (elAuthCard) elAuthCard.hidden = false;
    if (btnSignIn) btnSignIn.disabled = true;
    setAuthFeedback(
      `Startup error:\n${err?.message || "Unexpected error"}\n\nRefresh the page to retry.`,
      true
    );
  } finally {
    clearTimeout(splashFailSafe);
    hideSplash();
  }
}

boot();
