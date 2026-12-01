/* ==========================================================================
   PartyVerse — Phase D3.2.2: Pure Static Room Data Module (js/roomData.js)
   Derived from the approved reconstructed partyverse-d3-room.html baseline.
   Zero DOM access, zero browser APIs, zero event listeners, zero side effects.
   ========================================================================== */

/* Maps all 8 ALLOWED_AVATARS from js/profile.js (read-only) to mascot IDs.
   Unknown or missing avatars safely fall back to ROOM_DATA.DEFAULT_MASCOT_ID ("cyber-fox"). */
export const AVATAR_TO_MASCOT_MAP = Object.freeze({
  "🦊": "cyber-fox",
  "🐼": "cosmic-panda",
  "🐙": "hyper-alien",
  "🦉": "wizard-owl",
  "👾": "shadow-ninja",
  "🤖": "astro-bot",
  "🐯": "neon-cat",
  "🐸": "pixel-bear",
});

export const ROOM_DATA = {
  MAX_PLAYERS: 10,
  DEFAULT_MASCOT_ID: "cyber-fox",
  DEFAULT_AURA_ID: "emerald-pulse",
  DEFAULT_GAME_ID: "quiz_battle",
  EMOTES: ["🔥", "⚡", "👑", "😂", "🚀", "💥"],
  QUICK_CHATS: ["Let's go! 🔥", "Ready up!", "Switch game?", "GGs!"],
  ROUND_OPTIONS: [3, 5, 7],
  TIMER_OPTIONS: [15, 30, 45],

  AURAS: [
    { id: "emerald-pulse", name: "Emerald Pulse", dot: "linear-gradient(135deg,#10b981,#22d3ee)" },
    { id: "solar-crown",   name: "Solar Crown",   dot: "linear-gradient(135deg,#f59e0b,#fde047)" },
    { id: "cyber-violet",  name: "Cyber Violet",  dot: "linear-gradient(135deg,#8b5cf6,#e879f9)" },
    { id: "frost-halo",    name: "Frost Halo",    dot: "linear-gradient(135deg,#22d3ee,#e0f2fe)" },
    { id: "inferno-blaze", name: "Inferno Blaze", dot: "linear-gradient(135deg,#ef4444,#facc15)" },
  ],

  GAMES: [
    {
      id: "quiz_battle",
      name: "Quiz Battle",
      icon: "⚡",
      desc: "Planned real-time trivia arena with speed scoring.",
      status: "coming_soon",
      statusLabel: "Coming Soon",
    },
    {
      id: "ttt_tournament",
      name: "Tic-Tac-Toe Tournament",
      icon: "⭕",
      desc: "Planned 1v1 knockout bracket with live room spectators.",
      status: "coming_soon",
      statusLabel: "Coming Soon",
    },
    {
      id: "impostor_word",
      name: "Impostor Word",
      icon: "🕵️",
      desc: "Planned social deduction game of subtle one-word clues.",
      status: "coming_soon",
      statusLabel: "Coming Soon",
    },
    {
      id: "reaction_duel",
      name: "Fastest Finger / Reaction Duel",
      icon: "🎯",
      desc: "Planned high-contrast reaction prompts and split-second duels.",
      status: "coming_soon",
      statusLabel: "Coming Soon",
    },
    {
      id: "truth_or_bluff",
      name: "Truth or Bluff Trivia",
      icon: "🎭",
      desc: "Planned bluffing trivia showdown to outsmart your squad.",
      status: "coming_soon",
      statusLabel: "Coming Soon",
    },
    {
      id: "chain_word_bomb",
      name: "Chain Word Bomb",
      icon: "💣",
      desc: "Planned fast countdown word-chain survival rounds.",
      status: "coming_soon",
      statusLabel: "Coming Soon",
    },
  ],

  MASCOTS: [
    {
      id: "cyber-fox",
      name: "Cyber Fox",
      svg: `<svg viewBox="0 0 64 64" class="pv-room-mascot-svg" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#132a27"/><polygon points="14,12 25,24 12,30" fill="#f97316"/><polygon points="50,12 39,24 52,30" fill="#f97316"/><polygon points="16,16 23,23 15,27" fill="#fde68a"/><polygon points="48,16 41,23 49,27" fill="#fde68a"/><path d="M16 32 Q32 16 48 32 Q44 50 32 54 Q20 50 16 32Z" fill="#fb923c"/><path d="M22 40 Q32 48 42 40 Q38 52 32 54 Q26 52 22 40Z" fill="#fff7ed"/><rect x="19" y="29" width="26" height="8" rx="4" fill="#0f172a"/><rect x="22" y="31" width="8" height="4" rx="2" fill="#22d3ee"/><rect x="34" y="31" width="8" height="4" rx="2" fill="#22d3ee"/><circle cx="32" cy="44" r="3" fill="#0f172a"/></svg>`,
    },
    {
      id: "astro-bot",
      name: "Astro Bot",
      svg: `<svg viewBox="0 0 64 64" class="pv-room-mascot-svg" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#0f1f38"/><line x1="32" y1="8" x2="32" y2="16" stroke="#38bdf8" stroke-width="3"/><circle cx="32" cy="8" r="3.5" fill="#34d399"/><rect x="15" y="16" width="34" height="32" rx="11" fill="#e2e8f0"/><rect x="20" y="22" width="24" height="16" rx="6" fill="#0f172a"/><circle cx="27" cy="30" r="3.5" fill="#22d3ee"/><circle cx="37" cy="30" r="3.5" fill="#22d3ee"/><path d="M27 42 H37" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/><rect x="11" y="26" width="4" height="12" rx="2" fill="#38bdf8"/><rect x="49" y="26" width="4" height="12" rx="2" fill="#38bdf8"/></svg>`,
    },
    {
      id: "neon-cat",
      name: "Neon Cat",
      svg: `<svg viewBox="0 0 64 64" class="pv-room-mascot-svg" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#1e1338"/><polygon points="15,13 26,22 14,31" fill="#a855f7"/><polygon points="49,13 38,22 50,31" fill="#a855f7"/><circle cx="32" cy="36" r="17" fill="#c084fc"/><ellipse cx="26" cy="34" rx="3.2" ry="4.2" fill="#0f172a"/><ellipse cx="38" cy="34" rx="3.2" ry="4.2" fill="#0f172a"/><circle cx="27" cy="32.5" r="1.3" fill="#22d3ee"/><circle cx="39" cy="32.5" r="1.3" fill="#22d3ee"/><polygon points="32,39 29,42 35,42" fill="#f472b6"/><path d="M28 45 Q32 48 36 45" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    },
    {
      id: "frost-dragon",
      name: "Frost Dragon",
      svg: `<svg viewBox="0 0 64 64" class="pv-room-mascot-svg" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#0c2438"/><polygon points="14,14 24,20 18,29" fill="#7dd3fc"/><polygon points="50,14 40,20 46,29" fill="#7dd3fc"/><path d="M18 24 Q32 14 46 24 L48 42 Q32 54 16 42 Z" fill="#38bdf8"/><path d="M24 38 Q32 48 40 38 L38 48 Q32 52 26 48 Z" fill="#e0f2fe"/><polygon points="23,30 29,33 23,35" fill="#0f172a"/><polygon points="41,30 35,33 41,35" fill="#0f172a"/><circle cx="26" cy="32.5" r="1.4" fill="#fef08a"/><circle cx="38" cy="32.5" r="1.4" fill="#fef08a"/></svg>`,
    },
    {
      id: "solar-knight",
      name: "Solar Knight",
      svg: `<svg viewBox="0 0 64 64" class="pv-room-mascot-svg" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#2b1c08"/><path d="M26 10 L32 4 L38 10 L36 18 H28 Z" fill="#ef4444"/><path d="M18 24 Q32 14 46 24 V42 Q32 54 18 42 Z" fill="#fbbf24"/><rect x="21" y="28" width="22" height="8" rx="3" fill="#0f172a"/><rect x="24" y="30.5" width="6" height="3" rx="1.5" fill="#fef08a"/><rect x="34" y="30.5" width="6" height="3" rx="1.5" fill="#fef08a"/><path d="M26 42 H38" stroke="#92400e" stroke-width="3" stroke-linecap="round"/></svg>`,
    },
    {
      id: "shadow-ninja",
      name: "Shadow Ninja",
      svg: `<svg viewBox="0 0 64 64" class="pv-room-mascot-svg" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#111827"/><circle cx="32" cy="34" r="18" fill="#1f2937"/><rect x="15" y="24" width="34" height="6" rx="3" fill="#10b981"/><rect x="19" y="30" width="26" height="10" rx="5" fill="#fde68a"/><circle cx="26" cy="35" r="2.6" fill="#0f172a"/><circle cx="38" cy="35" r="2.6" fill="#0f172a"/><path d="M47 26 L56 21 L54 28 Z" fill="#10b981"/></svg>`,
    },
    {
      id: "cosmic-panda",
      name: "Cosmic Panda",
      svg: `<svg viewBox="0 0 64 64" class="pv-room-mascot-svg" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#0f1e2e"/><circle cx="18" cy="20" r="7" fill="#0f172a"/><circle cx="46" cy="20" r="7" fill="#0f172a"/><circle cx="32" cy="35" r="17" fill="#f8fafc"/><ellipse cx="25" cy="34" rx="5" ry="6" transform="rotate(-14 25 34)" fill="#0f172a"/><ellipse cx="39" cy="34" rx="5" ry="6" transform="rotate(14 39 34)" fill="#0f172a"/><circle cx="25.5" cy="33.5" r="2" fill="#34d399"/><circle cx="38.5" cy="33.5" r="2" fill="#34d399"/><ellipse cx="32" cy="41" rx="3.5" ry="2.2" fill="#0f172a"/></svg>`,
    },
    {
      id: "wizard-owl",
      name: "Wizard Owl",
      svg: `<svg viewBox="0 0 64 64" class="pv-room-mascot-svg" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#1b1538"/><polygon points="32,6 18,24 46,24" fill="#6366f1"/><rect x="15" y="22" width="34" height="4" rx="2" fill="#fbbf24"/><circle cx="32" cy="39" r="15" fill="#a16207"/><circle cx="26" cy="37" r="5.5" fill="#fef3c7"/><circle cx="38" cy="37" r="5.5" fill="#fef3c7"/><circle cx="26" cy="37" r="2.5" fill="#0f172a"/><circle cx="38" cy="37" r="2.5" fill="#0f172a"/><polygon points="32,40 29,45 35,45" fill="#f59e0b"/></svg>`,
    },
    {
      id: "hyper-alien",
      name: "Hyper Alien",
      svg: `<svg viewBox="0 0 64 64" class="pv-room-mascot-svg" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#0a281d"/><line x1="24" y1="12" x2="27" y2="20" stroke="#34d399" stroke-width="3"/><circle cx="24" cy="11" r="3" fill="#22d3ee"/><line x1="40" y1="12" x2="37" y2="20" stroke="#34d399" stroke-width="3"/><circle cx="40" cy="11" r="3" fill="#22d3ee"/><ellipse cx="32" cy="36" rx="17" ry="16" fill="#4ade80"/><circle cx="24" cy="35" r="4" fill="#0f172a"/><circle cx="32" cy="31" r="4.5" fill="#0f172a"/><circle cx="40" cy="35" r="4" fill="#0f172a"/><circle cx="32" cy="30" r="1.6" fill="#ecfdf5"/><path d="M26 44 Q32 48 38 44" fill="none" stroke="#064e3b" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    },
    {
      id: "pixel-bear",
      name: "Pixel Bear",
      svg: `<svg viewBox="0 0 64 64" class="pv-room-mascot-svg" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#261812"/><rect x="14" y="14" width="10" height="10" rx="2" fill="#b45309"/><rect x="40" y="14" width="10" height="10" rx="2" fill="#b45309"/><rect x="16" y="20" width="32" height="30" rx="6" fill="#d97706"/><rect x="24" y="34" width="16" height="12" rx="4" fill="#fde68a"/><rect x="22" y="28" width="5" height="5" fill="#0f172a"/><rect x="37" y="28" width="5" height="5" fill="#0f172a"/><rect x="29" y="36" width="6" height="4" fill="#0f172a"/></svg>`,
    },
  ],

  BOT_POOL: [
    { name: "Nova",  mascot: "astro-bot",    aura: "frost-halo" },
    { name: "Vex",   mascot: "neon-cat",     aura: "cyber-violet" },
    { name: "Kairo", mascot: "frost-dragon", aura: "emerald-pulse" },
    { name: "Zara",  mascot: "solar-knight", aura: "solar-crown" },
    { name: "Kage",  mascot: "shadow-ninja", aura: "inferno-blaze" },
    { name: "Mochi", mascot: "cosmic-panda", aura: "frost-halo" },
    { name: "Hoot",  mascot: "wizard-owl",   aura: "cyber-violet" },
    { name: "Zorp",  mascot: "hyper-alien",  aura: "emerald-pulse" },
    { name: "Brix",  mascot: "pixel-bear",   aura: "solar-crown" },
  ],

  BOT_REPLIES: {
    "let's go": ["Locked in! Let's roll 🚀", "Ready for the preview 🔥"],
    "ready":    ["Just hit ready! ⚡", "Count me in!"],
    "switch":   ["Impostor Word sounds fun 🕵️", "Quiz Battle is peak though! ⚡"],
    "gg":       ["GGs squad! 👑", "Rematch time!"],
    default:    ["Haha let's go! 🔥", "Squad looking stacked today!", "Ready whenever you are! ⚡"],
  },
};
