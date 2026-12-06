/* ==========================================================================
   PartyVerse — Stage D3.4.1: Shared Data & Original 3D-Inspired SVG Artwork
   Pure ES module. Zero DOM side effects, zero backend/Supabase dependencies.
   All mascot & game SVGs are self-contained with instance-unique gradient IDs.
   ========================================================================== */

export const STORAGE_KEY_MASCOT = "pv_mascot_id";
export const DEFAULT_MASCOT_ID = "cyber-fox";
export const DEFAULT_AURA_ID = "cosmic-pulse";

let svgInstanceCounter = 0;

/* --------------------------------------------------------------------------
   1. Safety & Escaping Helpers
   -------------------------------------------------------------------------- */

/**
 * Safely escapes untrusted text for HTML attribute/content interpolation.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeIdToken(token) {
  return (
    String(token ?? "svg")
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "")
      .slice(0, 28) || "svg"
  );
}

/**
 * Prefixes every internal SVG id="..." and url(#...) / href="#..." reference
 * with a unique instance prefix so multiple renders never collide in the DOM.
 * @param {string} svgMarkup
 * @param {string} baseToken
 * @returns {string}
 */
function namespaceSvgIds(svgMarkup, baseToken) {
  svgInstanceCounter += 1;
  const prefix = `pv-${sanitizeIdToken(baseToken)}-${svgInstanceCounter}-`;

  const idSet = new Set();
  svgMarkup.replace(/\bid="([^"]+)"/g, (_, idVal) => {
    idSet.add(idVal);
    return "";
  });

  if (idSet.size === 0) return svgMarkup;

  let output = svgMarkup;
  idSet.forEach((rawId) => {
    const escapedId = rawId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const prefixed = `${prefix}${rawId}`;
    output = output
      .replace(new RegExp(`\\bid="${escapedId}"`, "g"), `id="${prefixed}"`)
      .replace(new RegExp(`url\\(#${escapedId}\\)`, "g"), `url(#${prefixed})`)
      .replace(new RegExp(`href="#${escapedId}"`, "g"), `href="#${prefixed}"`);
  });

  return output;
}

/**
 * Applies safe, escaped attributes onto the root <svg> tag.
 * @param {string} svgMarkup
 * @param {{ className?: string, label?: string }} [options]
 * @returns {string}
 */
function applyRootSvgAttrs(svgMarkup, options = {}) {
  const attrs = [];
  if (options.className) {
    attrs.push(`class="${escapeHtml(options.className)}"`);
  }
  if (options.label) {
    attrs.push(`role="img"`);
    attrs.push(`aria-label="${escapeHtml(options.label)}"`);
  }
  if (!attrs.length) return svgMarkup;

  let result = svgMarkup;
  if (options.label) {
    result = result.replace(/\s+aria-hidden="true"/, "");
  }
  return result.replace("<svg ", `<svg ${attrs.join(" ")} `);
}

/* --------------------------------------------------------------------------
   2. Ten Original 3D-Inspired PartyVerse Mascots (200x200)
   -------------------------------------------------------------------------- */

export const MASCOTS = Object.freeze([
  Object.freeze({
    id: "cyber-fox",
    name: "Cyber Fox",
    title: "Neon Visor Ace",
    personality: "Sharp, energetic neon-visor tactician.",
    quote: "Ready to outfox the arena! \u2728",
    accentColor: "#FB8524",
    secondaryColor: "#42D6E8",
    fallbackEmoji: "\ud83e\udd8a",
    width: 200,
    height: 200,
  }),
  Object.freeze({
    id: "astro-bot",
    name: "Astro Bot",
    title: "Orbital Explorer",
    personality: "Upbeat orbital explorer with glowing thrusters.",
    quote: "Thrusters online! Let's go! \ud83d\ude80",
    accentColor: "#42D6E8",
    secondaryColor: "#8757F7",
    fallbackEmoji: "\ud83e\udd16",
    width: 200,
    height: 200,
  }),
  Object.freeze({
    id: "neon-cat",
    name: "Neon Cat",
    title: "Synthwave Trickster",
    personality: "Playful synthwave trickster with neon headphones.",
    quote: "Purr-fect combo incoming! \u26a1",
    accentColor: "#B074FA",
    secondaryColor: "#F472B6",
    fallbackEmoji: "\ud83d\udc2f",
    width: 200,
    height: 200,
  }),
  Object.freeze({
    id: "frost-dragon",
    name: "Frost Dragon",
    title: "Glacier Guardian",
    personality: "Cool-headed glacier guardian with crystal armor.",
    quote: "Stay frosty, squad! \u2744\ufe0f",
    accentColor: "#48D4F5",
    secondaryColor: "#7CE6FF",
    fallbackEmoji: "\ud83d\udc38",
    width: 200,
    height: 200,
  }),
  Object.freeze({
    id: "solar-knight",
    name: "Solar Knight",
    title: "Starlight Champion",
    personality: "Bold starlight champion in gilded armor.",
    quote: "For glory and fun! \ud83d\udc51",
    accentColor: "#F9B826",
    secondaryColor: "#FF637C",
    fallbackEmoji: "\ud83e\udd8a",
    width: 200,
    height: 200,
  }),
  Object.freeze({
    id: "shadow-ninja",
    name: "Shadow Ninja",
    title: "Stealth Tactician",
    personality: "Stealthy, lightning-quick arena strategist.",
    quote: "Silent, swift, unstoppable! \u26a1",
    accentColor: "#24C6B7",
    secondaryColor: "#8757F7",
    fallbackEmoji: "\ud83d\udc19",
    width: 200,
    height: 200,
  }),
  Object.freeze({
    id: "cosmic-panda",
    name: "Cosmic Panda",
    title: "Galactic Guardian",
    personality: "Chill galactic guardian bringing calm squad energy.",
    quote: "Good vibes across the galaxy! \u2728",
    accentColor: "#39D99A",
    secondaryColor: "#E7EDF8",
    fallbackEmoji: "\ud83d\udc3c",
    width: 200,
    height: 200,
  }),
  Object.freeze({
    id: "wizard-owl",
    name: "Wizard Owl",
    title: "Mystic Strategist",
    personality: "Arcane trivia sage with a starry wizard hat.",
    quote: "Every move is calculated! \u2728",
    accentColor: "#8757F7",
    secondaryColor: "#FFBE62",
    fallbackEmoji: "\ud83e\udd89",
    width: 200,
    height: 200,
  }),
  Object.freeze({
    id: "hyper-alien",
    name: "Hyper Alien",
    title: "Cosmic Voyager",
    personality: "Curious three-eyed nebula voyager.",
    quote: "Greetings, star squad! \ud83d\ude80",
    accentColor: "#43E38B",
    secondaryColor: "#42D6E8",
    fallbackEmoji: "\ud83d\udc7e",
    width: 200,
    height: 200,
  }),
  Object.freeze({
    id: "pixel-bear",
    name: "Pixel Bear",
    title: "Digital Defender",
    personality: "Retro-arcade defender with pixelated charm.",
    quote: "Shields up, game on! \u26a1",
    accentColor: "#F59E0B",
    secondaryColor: "#42D6E8",
    fallbackEmoji: "\ud83d\udc3c",
    width: 200,
    height: 200,
  })
]);

const MASCOT_SVG_TEMPLATES = Object.freeze({
  "cyber-fox": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" aria-hidden="true">
    <defs>
      <radialGradient id="g3-gloss" cx="30%" cy="22%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.52" />
      <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#050712" stop-opacity="0.34" />
      </radialGradient>
      <radialGradient id="m-cream" cx="40%" cy="30%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="68%" stop-color="#FFEBD2" />
      <stop offset="100%" stop-color="#E2B891" />
      </radialGradient>
      <radialGradient id="m-fox-fur" cx="34%" cy="26%" r="72%">
      <stop offset="0%" stop-color="#FFD49E" />
      <stop offset="40%" stop-color="#FB8524" />
      <stop offset="82%" stop-color="#D94B12" />
      <stop offset="100%" stop-color="#8A2807" />
      </radialGradient>
      <linearGradient id="m-jacket-dark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2E3B63" />
      <stop offset="55%" stop-color="#171E36" />
      <stop offset="100%" stop-color="#0B0F1E" />
      </linearGradient>
    </defs>
            <ellipse cx="100" cy="182" rx="44" ry="9" fill="#040712" opacity="0.55" />
            <g class="m-back">
              <path d="M68 154 C24 148 16 110 46 104 C40 124 48 136 74 140 Z" fill="url(#m-fox-fur)" />
              <path d="M26 116 C32 104 42 102 48 106 C42 114 36 120 26 116 Z" fill="#FFF7ED" />
            </g>
            <g class="m-torso">
              <ellipse cx="83" cy="172" rx="14" ry="9" fill="#0F172A" stroke="#42D6E8" stroke-width="1.5" />
              <ellipse cx="117" cy="172" rx="14" ry="9" fill="#0F172A" stroke="#42D6E8" stroke-width="1.5" />
              <path d="M64 118 L136 118 L142 168 L58 168 Z" fill="url(#m-jacket-dark)" stroke="#42D6E8" stroke-width="2" />
              <path d="M84 118 L100 148 L116 118 Z" fill="#8757F7" />
              <path d="M64 122 C48 128 46 148 58 156 C66 158 72 148 72 136 Z" fill="url(#m-jacket-dark)" stroke="#42D6E8" stroke-width="1.4" />
              <g class="m-arm-r">
                <path d="M136 122 C152 128 154 148 142 156 C134 158 128 148 128 136 Z" fill="url(#m-jacket-dark)" stroke="#42D6E8" stroke-width="1.4" />
                <circle cx="144" cy="152" r="7" fill="url(#m-fox-fur)" />
              </g>
            </g>
            <g class="m-head">
              <path d="M56 66 L44 18 L86 48 Z" fill="url(#m-fox-fur)" />
              <path d="M58 60 L50 28 L78 48 Z" fill="#FFEBD2" />
              <path d="M144 66 L156 18 L114 48 Z" fill="url(#m-fox-fur)" />
              <path d="M142 60 L150 28 L122 48 Z" fill="#FFEBD2" />
              <ellipse cx="100" cy="80" rx="46" ry="38" fill="url(#m-fox-fur)" />
              <path d="M54 84 Q100 72 146 84 Q138 118 100 120 Q62 118 54 84 Z" fill="url(#m-cream)" />
              <g class="m-eyes-open">
                <ellipse cx="80" cy="80" rx="10.5" ry="12" fill="#FFFFFF" />
                <ellipse cx="120" cy="80" rx="10.5" ry="12" fill="#FFFFFF" />
                <ellipse cx="81" cy="81" rx="7" ry="8.5" fill="#10B981" />
                <ellipse cx="119" cy="81" rx="7" ry="8.5" fill="#10B981" />
                <circle cx="81" cy="81" r="4.2" fill="#0B0D19" />
                <circle cx="119" cy="81" r="4.2" fill="#0B0D19" />
                <circle cx="84" cy="77" r="2.8" fill="#FFFFFF" />
                <circle cx="122" cy="77" r="2.8" fill="#FFFFFF" />
              </g>
              <g class="m-eyes-happy">
                <path d="M70 82 Q80 70 90 82" fill="none" stroke="#0B0D19" stroke-width="4" stroke-linecap="round" />
                <path d="M110 82 Q120 70 130 82" fill="none" stroke="#0B0D19" stroke-width="4" stroke-linecap="round" />
              </g>
              <rect x="60" y="54" width="80" height="16" rx="8" fill="#0B0D19" fill-opacity="0.74" stroke="#42D6E8" stroke-width="2.2" />
              <line x1="70" y1="62" x2="108" y2="62" stroke="#42D6E8" stroke-width="2.5" stroke-linecap="round" opacity="0.75" />
              <ellipse cx="100" cy="94" rx="6.5" ry="4.5" fill="#0B0D19" />
              <path d="M88 103 Q100 112 112 103" fill="none" stroke="#7C2D12" stroke-width="3" stroke-linecap="round" />
              <ellipse cx="100" cy="80" rx="46" ry="38" fill="url(#g3-gloss)" />
            </g>
          </svg>`,
  "astro-bot": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" aria-hidden="true">
    <defs>
      <radialGradient id="g3-gloss" cx="30%" cy="22%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.52" />
      <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#050712" stop-opacity="0.34" />
      </radialGradient>
      <radialGradient id="m-bot-shell" cx="32%" cy="24%" r="74%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="48%" stop-color="#DCE6F5" />
      <stop offset="84%" stop-color="#8A9EC0" />
      <stop offset="100%" stop-color="#4B5B7A" />
      </radialGradient>
    </defs>
            <ellipse cx="100" cy="182" rx="42" ry="9" fill="#040712" opacity="0.55" />
            <g class="m-back">
              <rect x="62" y="120" width="76" height="40" rx="14" fill="#334155" stroke="#42D6E8" stroke-width="1.5" />
              <ellipse cx="78" cy="164" rx="8" ry="12" fill="#42D6E8" opacity="0.72" />
              <ellipse cx="122" cy="164" rx="8" ry="12" fill="#42D6E8" opacity="0.72" />
            </g>
            <g class="m-torso">
              <rect x="68" y="118" width="64" height="50" rx="22" fill="url(#m-bot-shell)" />
              <circle cx="100" cy="142" r="14" fill="#0B0D19" stroke="#42D6E8" stroke-width="2.2" />
              <circle cx="100" cy="142" r="7" fill="#24C6B7" />
              <rect x="46" y="122" width="18" height="34" rx="9" fill="url(#m-bot-shell)" />
              <g class="m-arm-r">
                <rect x="136" y="122" width="18" height="34" rx="9" fill="url(#m-bot-shell)" />
              </g>
            </g>
            <g class="m-head">
              <line x1="100" y1="16" x2="100" y2="34" stroke="#42D6E8" stroke-width="4" stroke-linecap="round" />
              <circle cx="100" cy="14" r="7" fill="#39D99A" stroke="#FFFFFF" stroke-width="1.5" />
              <rect x="44" y="62" width="12" height="28" rx="6" fill="#8757F7" />
              <rect x="144" y="62" width="12" height="28" rx="6" fill="#8757F7" />
              <rect x="52" y="34" width="96" height="82" rx="34" fill="url(#m-bot-shell)" />
              <rect x="62" y="48" width="76" height="54" rx="22" fill="#0B0D19" stroke="#42D6E8" stroke-width="2.4" />
              <g class="m-eyes-open">
                <circle cx="84" cy="74" r="10.5" fill="#42D6E8" />
                <circle cx="116" cy="74" r="10.5" fill="#42D6E8" />
                <circle cx="87" cy="70" r="3.6" fill="#FFFFFF" />
                <circle cx="119" cy="70" r="3.6" fill="#FFFFFF" />
              </g>
              <g class="m-eyes-happy">
                <path d="M74 76 Q84 64 94 76" fill="none" stroke="#42D6E8" stroke-width="4.5" stroke-linecap="round" />
                <path d="M106 76 Q116 64 126 76" fill="none" stroke="#42D6E8" stroke-width="4.5" stroke-linecap="round" />
              </g>
              <path d="M88 90 Q100 98 112 90" fill="none" stroke="#39D99A" stroke-width="3.5" stroke-linecap="round" />
              <rect x="52" y="34" width="96" height="82" rx="34" fill="url(#g3-gloss)" />
            </g>
          </svg>`,
  "neon-cat": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" aria-hidden="true">
    <defs>
      <radialGradient id="g3-gloss" cx="30%" cy="22%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.52" />
      <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#050712" stop-opacity="0.34" />
      </radialGradient>
      <radialGradient id="m-cat-fur" cx="34%" cy="26%" r="72%">
      <stop offset="0%" stop-color="#F3D9FF" />
      <stop offset="42%" stop-color="#B074FA" />
      <stop offset="82%" stop-color="#6F38D6" />
      <stop offset="100%" stop-color="#3E1885" />
      </radialGradient>
    </defs>
            <ellipse cx="100" cy="182" rx="42" ry="9" fill="#040712" opacity="0.55" />
            <g class="m-back">
              <path d="M126 154 C162 154 172 126 156 112 C148 122 152 138 128 142 Z" fill="url(#m-cat-fur)" />
            </g>
            <g class="m-torso">
              <ellipse cx="84" cy="172" rx="13" ry="9" fill="#1E1038" />
              <ellipse cx="116" cy="172" rx="13" ry="9" fill="#1E1038" />
              <path d="M68 118 L132 118 L138 168 L62 168 Z" fill="#2B1454" stroke="#42D6E8" stroke-width="2" />
              <path d="M86 118 Q100 132 114 118" fill="none" stroke="#F472B6" stroke-width="3" />
              <rect x="48" y="122" width="16" height="32" rx="8" fill="url(#m-cat-fur)" />
              <g class="m-arm-r">
                <rect x="136" y="122" width="16" height="32" rx="8" fill="url(#m-cat-fur)" />
              </g>
            </g>
            <g class="m-head">
              <path d="M58 64 L52 20 L88 46 Z" fill="url(#m-cat-fur)" />
              <path d="M62 58 L58 30 L82 48 Z" fill="#F472B6" />
              <path d="M142 64 L148 20 L112 46 Z" fill="url(#m-cat-fur)" />
              <path d="M138 58 L142 30 L118 48 Z" fill="#F472B6" />
              <ellipse cx="100" cy="80" rx="44" ry="38" fill="url(#m-cat-fur)" />
              <rect x="48" y="64" width="11" height="28" rx="5.5" fill="#0B0D19" stroke="#42D6E8" stroke-width="2" />
              <rect x="141" y="64" width="11" height="28" rx="5.5" fill="#0B0D19" stroke="#42D6E8" stroke-width="2" />
              <g class="m-eyes-open">
                <ellipse cx="81" cy="80" rx="10.5" ry="12.5" fill="#FFFFFF" />
                <ellipse cx="119" cy="80" rx="10.5" ry="12.5" fill="#FFFFFF" />
                <ellipse cx="82" cy="81" rx="7" ry="9" fill="#F59E0B" />
                <ellipse cx="118" cy="81" rx="7" ry="9" fill="#F59E0B" />
                <circle cx="82" cy="81" r="4.2" fill="#0B0D19" />
                <circle cx="118" cy="81" r="4.2" fill="#0B0D19" />
                <circle cx="85" cy="77" r="2.8" fill="#FFFFFF" />
                <circle cx="121" cy="77" r="2.8" fill="#FFFFFF" />
              </g>
              <g class="m-eyes-happy">
                <path d="M71 82 Q81 70 91 82" fill="none" stroke="#0B0D19" stroke-width="4" stroke-linecap="round" />
                <path d="M109 82 Q119 70 129 82" fill="none" stroke="#0B0D19" stroke-width="4" stroke-linecap="round" />
              </g>
              <polygon points="100,91 95,97 105,97" fill="#FF637C" />
              <path d="M88 102 Q94 108 100 101 Q106 108 112 102" fill="none" stroke="#1E1038" stroke-width="3" stroke-linecap="round" />
              <ellipse cx="100" cy="80" rx="44" ry="38" fill="url(#g3-gloss)" />
            </g>
          </svg>`,
  "frost-dragon": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" aria-hidden="true">
    <defs>
      <radialGradient id="g3-gloss" cx="30%" cy="22%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.52" />
      <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#050712" stop-opacity="0.34" />
      </radialGradient>
      <radialGradient id="g3-rim-cyan" cx="80%" cy="76%" r="65%">
      <stop offset="0%" stop-color="#42D6E8" stop-opacity="0.32" />
      <stop offset="65%" stop-color="#42D6E8" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="m-dragon-belly" cx="42%" cy="28%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="62%" stop-color="#C8F0FF" />
      <stop offset="100%" stop-color="#78C8E8" />
      </radialGradient>
      <linearGradient id="m-dragon-ice" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F0FBFF" />
      <stop offset="50%" stop-color="#7CE6FF" />
      <stop offset="100%" stop-color="#2563EB" />
      </linearGradient>
      <radialGradient id="m-dragon-skin" cx="35%" cy="28%" r="72%">
      <stop offset="0%" stop-color="#E0F7FF" />
      <stop offset="38%" stop-color="#48D4F5" />
      <stop offset="80%" stop-color="#0E8AC7" />
      <stop offset="100%" stop-color="#074B7A" />
      </radialGradient>
    </defs>
            <ellipse cx="100" cy="182" rx="44" ry="9" fill="#040712" opacity="0.55" />
            <g class="m-back">
              <path d="M74 128 C34 102 18 118 28 144 C42 138 56 144 74 148 Z" fill="url(#m-dragon-ice)" opacity="0.9" stroke="#C8F0FF" stroke-width="1.5" />
              <path d="M126 128 C166 102 182 118 172 144 C158 138 144 144 126 148 Z" fill="url(#m-dragon-ice)" opacity="0.9" stroke="#C8F0FF" stroke-width="1.5" />
              <path d="M128 158 C160 162 174 146 178 130 C168 136 158 148 132 146 Z" fill="url(#m-dragon-skin)" />
              <polygon points="178,120 188,134 172,138" fill="#E0F7FF" />
            </g>
            <g class="m-torso">
              <ellipse cx="82" cy="172" rx="15" ry="10" fill="#0B3E68" />
              <ellipse cx="118" cy="172" rx="15" ry="10" fill="#0B3E68" />
              <path d="M68 116 C66 148 72 172 100 172 C128 172 134 148 132 116 Z" fill="url(#m-dragon-skin)" />
              <path d="M82 120 C80 148 86 168 100 168 C114 168 120 148 118 120 Z" fill="url(#m-dragon-belly)" />
              <path d="M66 116 Q100 132 134 116 L128 130 Q100 142 72 130 Z" fill="#1E293B" stroke="#42D6E8" stroke-width="1.8" />
              <polygon points="100,122 109,134 100,146 91,134" fill="#42D6E8" stroke="#FFFFFF" stroke-width="1.5" />
              <path d="M68 122 C52 126 48 144 58 154 C66 158 74 148 74 136 Z" fill="url(#m-dragon-skin)" />
              <g class="m-arm-r">
                <path d="M132 122 C148 126 152 144 142 154 C134 158 126 148 126 136 Z" fill="url(#m-dragon-skin)" />
                <circle cx="144" cy="150" r="6" fill="#C8F0FF" />
              </g>
            </g>
            <g class="m-head">
              <path d="M68 54 C54 34 46 20 56 16 C66 18 76 34 82 48 Z" fill="url(#m-dragon-ice)" />
              <path d="M132 54 C146 34 154 20 144 16 C134 18 124 34 118 48 Z" fill="url(#m-dragon-ice)" />
              <polygon points="56,74 36,64 48,88" fill="#7CE6FF" />
              <polygon points="144,74 164,64 152,88" fill="#7CE6FF" />
              <ellipse cx="100" cy="80" rx="44" ry="38" fill="url(#m-dragon-skin)" />
              <ellipse cx="100" cy="96" rx="28" ry="18" fill="url(#m-dragon-belly)" />
              <circle cx="91" cy="91" r="2.6" fill="#0B4F7A" />
              <circle cx="109" cy="91" r="2.6" fill="#0B4F7A" />
              <polygon points="100,48 107,61 100,68 93,61" fill="#E0F7FF" />
              <g class="m-eyes-open">
                <ellipse cx="80" cy="78" rx="11" ry="12.5" fill="#FFFFFF" />
                <ellipse cx="120" cy="78" rx="11" ry="12.5" fill="#FFFFFF" />
                <ellipse cx="82" cy="79" rx="7.5" ry="9" fill="#0F766E" />
                <ellipse cx="118" cy="79" rx="7.5" ry="9" fill="#0F766E" />
                <circle cx="82" cy="79" r="4.5" fill="#0B0D19" />
                <circle cx="118" cy="79" r="4.5" fill="#0B0D19" />
                <circle cx="85" cy="75" r="3" fill="#FFFFFF" />
                <circle cx="121" cy="75" r="3" fill="#FFFFFF" />
              </g>
              <g class="m-eyes-happy">
                <path d="M70 80 Q80 68 90 80" fill="none" stroke="#0B0D19" stroke-width="4" stroke-linecap="round" />
                <path d="M110 80 Q120 68 130 80" fill="none" stroke="#0B0D19" stroke-width="4" stroke-linecap="round" />
              </g>
              <path d="M86 101 Q100 110 114 101" fill="none" stroke="#074B7A" stroke-width="3" stroke-linecap="round" />
              <polygon points="91,103 94,109 97,104" fill="#FFFFFF" />
              <ellipse cx="100" cy="80" rx="44" ry="38" fill="url(#g3-gloss)" />
              <ellipse cx="100" cy="80" rx="44" ry="38" fill="url(#g3-rim-cyan)" />
            </g>
          </svg>`,
  "solar-knight": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" aria-hidden="true">
    <defs>
      <radialGradient id="g3-gloss" cx="30%" cy="22%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.52" />
      <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#050712" stop-opacity="0.34" />
      </radialGradient>
      <linearGradient id="m-jacket-dark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2E3B63" />
      <stop offset="55%" stop-color="#171E36" />
      <stop offset="100%" stop-color="#0B0F1E" />
      </linearGradient>
      <radialGradient id="m-knight-gold" cx="32%" cy="24%" r="74%">
      <stop offset="0%" stop-color="#FFF7B3" />
      <stop offset="42%" stop-color="#F9B826" />
      <stop offset="80%" stop-color="#C9730A" />
      <stop offset="100%" stop-color="#6E3904" />
      </radialGradient>
    </defs>
            <ellipse cx="100" cy="182" rx="44" ry="9" fill="#040712" opacity="0.55" />
            <g class="m-back">
              <path d="M64 118 L44 170 L156 170 L136 118 Z" fill="#E11D48" />
            </g>
            <g class="m-torso">
              <ellipse cx="83" cy="172" rx="14" ry="9" fill="#1E293B" />
              <ellipse cx="117" cy="172" rx="14" ry="9" fill="#1E293B" />
              <path d="M66 116 L134 116 L138 166 L62 166 Z" fill="url(#m-jacket-dark)" stroke="#F9B826" stroke-width="2.2" />
              <circle cx="100" cy="140" r="12" fill="url(#m-knight-gold)" />
              <rect x="46" y="120" width="18" height="34" rx="9" fill="url(#m-knight-gold)" />
              <g class="m-arm-r">
                <rect x="136" y="120" width="18" height="34" rx="9" fill="url(#m-knight-gold)" />
              </g>
            </g>
            <g class="m-head">
              <path d="M88 34 C94 12 106 12 112 34 Z" fill="#FF637C" />
              <path d="M56 66 Q100 26 144 66 V98 Q100 122 56 98 Z" fill="url(#m-knight-gold)" />
              <rect x="64" y="66" width="72" height="28" rx="12" fill="#0B0D19" stroke="#FEF08A" stroke-width="1.8" />
              <g class="m-eyes-open">
                <rect x="75" y="74" width="16" height="10" rx="5" fill="#FEF08A" />
                <rect x="109" y="74" width="16" height="10" rx="5" fill="#FEF08A" />
              </g>
              <g class="m-eyes-happy">
                <path d="M74 82 Q83 71 92 82" fill="none" stroke="#FEF08A" stroke-width="4" stroke-linecap="round" />
                <path d="M108 82 Q117 71 126 82" fill="none" stroke="#FEF08A" stroke-width="4" stroke-linecap="round" />
              </g>
              <path d="M56 66 Q100 26 144 66 V98 Q100 122 56 98 Z" fill="url(#g3-gloss)" />
            </g>
          </svg>`,
  "shadow-ninja": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" aria-hidden="true">
    <defs>
      <radialGradient id="g3-gloss" cx="30%" cy="22%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.52" />
      <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#050712" stop-opacity="0.34" />
      </radialGradient>
      <radialGradient id="m-cream" cx="40%" cy="30%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="68%" stop-color="#FFEBD2" />
      <stop offset="100%" stop-color="#E2B891" />
      </radialGradient>
      <radialGradient id="m-ninja-suit" cx="34%" cy="24%" r="74%">
      <stop offset="0%" stop-color="#495782" />
      <stop offset="48%" stop-color="#232B47" />
      <stop offset="100%" stop-color="#0D1121" />
      </radialGradient>
    </defs>
            <ellipse cx="100" cy="182" rx="42" ry="9" fill="#040712" opacity="0.55" />
            <g class="m-back">
              <path d="M138 56 L176 42 L166 64 L138 66 Z" fill="#24C6B7" />
              <path d="M138 62 L170 68 L160 80 L134 72 Z" fill="#0E7490" />
            </g>
            <g class="m-torso">
              <ellipse cx="83" cy="172" rx="14" ry="9" fill="#0B0D19" />
              <ellipse cx="117" cy="172" rx="14" ry="9" fill="#0B0D19" />
              <path d="M68 118 L132 118 L136 168 L64 168 Z" fill="url(#m-ninja-suit)" stroke="#24C6B7" stroke-width="2" />
              <path d="M72 120 L128 162 M128 120 L72 162" stroke="#8757F7" stroke-width="4" opacity="0.8" />
              <rect x="48" y="122" width="16" height="32" rx="8" fill="url(#m-ninja-suit)" />
              <g class="m-arm-r">
                <rect x="136" y="122" width="16" height="32" rx="8" fill="url(#m-ninja-suit)" />
              </g>
            </g>
            <g class="m-head">
              <circle cx="100" cy="78" r="43" fill="url(#m-ninja-suit)" />
              <rect x="55" y="52" width="90" height="13" rx="6.5" fill="#24C6B7" />
              <rect x="66" y="65" width="68" height="26" rx="13" fill="url(#m-cream)" />
              <g class="m-eyes-open">
                <ellipse cx="83" cy="78" rx="8.5" ry="9.5" fill="#0B0D19" />
                <ellipse cx="117" cy="78" rx="8.5" ry="9.5" fill="#0B0D19" />
                <circle cx="85" cy="75" r="3" fill="#42D6E8" />
                <circle cx="119" cy="75" r="3" fill="#42D6E8" />
              </g>
              <g class="m-eyes-happy">
                <path d="M74 80 Q83 70 92 80" fill="none" stroke="#0B0D19" stroke-width="4" stroke-linecap="round" />
                <path d="M108 80 Q117 70 126 80" fill="none" stroke="#0B0D19" stroke-width="4" stroke-linecap="round" />
              </g>
              <circle cx="100" cy="78" r="43" fill="url(#g3-gloss)" />
            </g>
          </svg>`,
  "cosmic-panda": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" aria-hidden="true">
    <defs>
      <radialGradient id="g3-gloss" cx="30%" cy="22%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.52" />
      <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#050712" stop-opacity="0.34" />
      </radialGradient>
      <linearGradient id="m-jacket-dark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2E3B63" />
      <stop offset="55%" stop-color="#171E36" />
      <stop offset="100%" stop-color="#0B0F1E" />
      </linearGradient>
      <radialGradient id="m-panda-white" cx="36%" cy="26%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="66%" stop-color="#E7EDF8" />
      <stop offset="100%" stop-color="#9EB0CC" />
      </radialGradient>
    </defs>
            <ellipse cx="100" cy="182" rx="44" ry="9" fill="#040712" opacity="0.55" />
            <g class="m-torso">
              <ellipse cx="82" cy="172" rx="15" ry="10" fill="#0F172A" />
              <ellipse cx="118" cy="172" rx="15" ry="10" fill="#0F172A" />
              <path d="M64 118 C62 150 70 170 100 170 C130 170 138 150 136 118 Z" fill="url(#m-jacket-dark)" stroke="#39D99A" stroke-width="2" />
              <circle cx="100" cy="144" r="14" fill="#39D99A" opacity="0.22" stroke="#39D99A" stroke-width="2" />
              <rect x="46" y="122" width="18" height="32" rx="9" fill="#0F172A" />
              <g class="m-arm-r">
                <rect x="136" y="122" width="18" height="32" rx="9" fill="#0F172A" />
              </g>
            </g>
            <g class="m-head">
              <circle cx="62" cy="44" r="17" fill="#0F172A" />
              <circle cx="138" cy="44" r="17" fill="#0F172A" />
              <ellipse cx="100" cy="80" rx="45" ry="39" fill="url(#m-panda-white)" />
              <ellipse cx="79" cy="79" rx="14" ry="16" transform="rotate(-14 79 79)" fill="#0F172A" />
              <ellipse cx="121" cy="79" rx="14" ry="16" transform="rotate(14 121 79)" fill="#0F172A" />
              <g class="m-eyes-open">
                <circle cx="81" cy="78" r="6" fill="#39D99A" />
                <circle cx="119" cy="78" r="6" fill="#39D99A" />
                <circle cx="83" cy="75.5" r="2.5" fill="#FFFFFF" />
                <circle cx="121" cy="75.5" r="2.5" fill="#FFFFFF" />
              </g>
              <g class="m-eyes-happy">
                <path d="M72 80 Q80 70 88 80" fill="none" stroke="#39D99A" stroke-width="4" stroke-linecap="round" />
                <path d="M112 80 Q120 70 128 80" fill="none" stroke="#39D99A" stroke-width="4" stroke-linecap="round" />
              </g>
              <ellipse cx="100" cy="94" rx="7.5" ry="5" fill="#0F172A" />
              <path d="M89 103 Q100 111 111 103" fill="none" stroke="#0F172A" stroke-width="3" stroke-linecap="round" />
              <ellipse cx="100" cy="80" rx="45" ry="39" fill="url(#g3-gloss)" />
            </g>
          </svg>`,
  "wizard-owl": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" aria-hidden="true">
    <defs>
      <linearGradient id="g-violet-cyan" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8757F7" />
      <stop offset="100%" stop-color="#42D6E8" />
      </linearGradient>
      <radialGradient id="g3-gloss" cx="30%" cy="22%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.52" />
      <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#050712" stop-opacity="0.34" />
      </radialGradient>
      <radialGradient id="m-owl-plumage" cx="35%" cy="26%" r="74%">
      <stop offset="0%" stop-color="#F6C382" />
      <stop offset="46%" stop-color="#BD6F2C" />
      <stop offset="86%" stop-color="#7A3F13" />
      <stop offset="100%" stop-color="#4A2208" />
      </radialGradient>
    </defs>
            <ellipse cx="100" cy="182" rx="42" ry="9" fill="#040712" opacity="0.55" />
            <g class="m-torso">
              <path d="M64 118 L136 118 L146 172 L54 172 Z" fill="#312E81" stroke="#FFBE62" stroke-width="2" />
              <polygon points="100,126 108,140 100,154 92,140" fill="#42D6E8" />
              <path d="M64 122 C46 130 44 150 56 158 C64 156 70 146 70 136 Z" fill="url(#m-owl-plumage)" />
              <g class="m-arm-r">
                <path d="M136 122 C154 130 156 150 144 158 C136 156 130 146 130 136 Z" fill="url(#m-owl-plumage)" />
              </g>
            </g>
            <g class="m-head">
              <circle cx="100" cy="84" r="41" fill="url(#m-owl-plumage)" />
              <polygon points="100,8 58,56 142,56" fill="url(#g-violet-cyan)" />
              <ellipse cx="100" cy="56" rx="52" ry="10" fill="#4C1D95" stroke="#FFBE62" stroke-width="2" />
              <circle cx="80" cy="82" r="15" fill="#FEF3C7" stroke="#FFBE62" stroke-width="2.5" />
              <circle cx="120" cy="82" r="15" fill="#FEF3C7" stroke="#FFBE62" stroke-width="2.5" />
              <g class="m-eyes-open">
                <circle cx="80" cy="82" r="7.5" fill="#0B0D19" />
                <circle cx="120" cy="82" r="7.5" fill="#0B0D19" />
                <circle cx="83" cy="79" r="2.8" fill="#FFFFFF" />
                <circle cx="123" cy="79" r="2.8" fill="#FFFFFF" />
              </g>
              <g class="m-eyes-happy">
                <path d="M71 84 Q80 74 89 84" fill="none" stroke="#0B0D19" stroke-width="4" stroke-linecap="round" />
                <path d="M111 84 Q120 74 129 84" fill="none" stroke="#0B0D19" stroke-width="4" stroke-linecap="round" />
              </g>
              <polygon points="100,89 92,102 108,102" fill="#F59E0B" />
              <circle cx="100" cy="84" r="41" fill="url(#g3-gloss)" />
            </g>
          </svg>`,
  "hyper-alien": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" aria-hidden="true">
    <defs>
      <radialGradient id="g3-gloss" cx="30%" cy="22%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.52" />
      <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#050712" stop-opacity="0.34" />
      </radialGradient>
      <radialGradient id="m-alien-skin" cx="34%" cy="24%" r="74%">
      <stop offset="0%" stop-color="#C7FFCE" />
      <stop offset="42%" stop-color="#43E38B" />
      <stop offset="82%" stop-color="#149A57" />
      <stop offset="100%" stop-color="#0B5932" />
      </radialGradient>
    </defs>
            <ellipse cx="100" cy="182" rx="42" ry="9" fill="#040712" opacity="0.55" />
            <g class="m-torso">
              <ellipse cx="83" cy="172" rx="14" ry="9" fill="#064E3B" />
              <ellipse cx="117" cy="172" rx="14" ry="9" fill="#064E3B" />
              <rect x="68" y="118" width="64" height="50" rx="22" fill="#0F2E38" stroke="#42D6E8" stroke-width="2" />
              <circle cx="100" cy="142" r="11" fill="#8757F7" />
              <rect x="48" y="122" width="16" height="32" rx="8" fill="url(#m-alien-skin)" />
              <g class="m-arm-r">
                <rect x="136" y="122" width="16" height="32" rx="8" fill="url(#m-alien-skin)" />
              </g>
            </g>
            <g class="m-head">
              <line x1="76" y1="24" x2="84" y2="44" stroke="#39D99A" stroke-width="4.5" stroke-linecap="round" />
              <circle cx="74" cy="22" r="7" fill="#42D6E8" />
              <line x1="124" y1="24" x2="116" y2="44" stroke="#39D99A" stroke-width="4.5" stroke-linecap="round" />
              <circle cx="126" cy="22" r="7" fill="#42D6E8" />
              <ellipse cx="100" cy="80" rx="45" ry="38" fill="url(#m-alien-skin)" />
              <g class="m-eyes-open">
                <circle cx="76" cy="80" r="9.5" fill="#FFFFFF" />
                <circle cx="100" cy="68" r="11" fill="#FFFFFF" />
                <circle cx="124" cy="80" r="9.5" fill="#FFFFFF" />
                <circle cx="76" cy="80" r="5.5" fill="#0B0D19" />
                <circle cx="100" cy="68" r="6.5" fill="#0B0D19" />
                <circle cx="124" cy="80" r="5.5" fill="#0B0D19" />
                <circle cx="78" cy="77" r="2.2" fill="#FFFFFF" />
                <circle cx="103" cy="65" r="2.6" fill="#FFFFFF" />
                <circle cx="126" cy="77" r="2.2" fill="#FFFFFF" />
              </g>
              <g class="m-eyes-happy">
                <path d="M68 82 Q76 72 84 82" fill="none" stroke="#0B0D19" stroke-width="3.6" stroke-linecap="round" />
                <path d="M91 70 Q100 60 109 70" fill="none" stroke="#0B0D19" stroke-width="3.6" stroke-linecap="round" />
                <path d="M116 82 Q124 72 132 82" fill="none" stroke="#0B0D19" stroke-width="3.6" stroke-linecap="round" />
              </g>
              <path d="M84 100 Q100 110 116 100" fill="none" stroke="#064E3B" stroke-width="3.2" stroke-linecap="round" />
              <ellipse cx="100" cy="80" rx="45" ry="38" fill="url(#g3-gloss)" />
            </g>
          </svg>`,
  "pixel-bear": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" aria-hidden="true">
    <defs>
      <radialGradient id="g3-gloss" cx="30%" cy="22%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.52" />
      <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#050712" stop-opacity="0.34" />
      </radialGradient>
      <radialGradient id="m-bear-fur" cx="34%" cy="26%" r="74%">
      <stop offset="0%" stop-color="#F8BA6E" />
      <stop offset="46%" stop-color="#C86D24" />
      <stop offset="84%" stop-color="#853E0F" />
      <stop offset="100%" stop-color="#4D2106" />
      </radialGradient>
      <radialGradient id="m-cream" cx="40%" cy="30%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="68%" stop-color="#FFEBD2" />
      <stop offset="100%" stop-color="#E2B891" />
      </radialGradient>
    </defs>
            <ellipse cx="100" cy="182" rx="44" ry="9" fill="#040712" opacity="0.55" />
            <g class="m-torso">
              <ellipse cx="83" cy="172" rx="14" ry="9" fill="#451A03" />
              <ellipse cx="117" cy="172" rx="14" ry="9" fill="#451A03" />
              <rect x="64" y="118" width="72" height="50" rx="16" fill="#1E293B" stroke="#F59E0B" stroke-width="2.2" />
              <path d="M100 132 V152 M90 142 H110" stroke="#42D6E8" stroke-width="5" stroke-linecap="round" />
              <rect x="46" y="122" width="16" height="32" rx="8" fill="url(#m-bear-fur)" />
              <g class="m-arm-r">
                <rect x="138" y="122" width="16" height="32" rx="8" fill="url(#m-bear-fur)" />
              </g>
            </g>
            <g class="m-head">
              <rect x="52" y="30" width="26" height="26" rx="9" fill="#78350F" />
              <rect x="122" y="30" width="26" height="26" rx="9" fill="#78350F" />
              <rect x="56" y="42" width="88" height="76" rx="26" fill="url(#m-bear-fur)" />
              <rect x="74" y="80" width="52" height="30" rx="14" fill="url(#m-cream)" />
              <g class="m-eyes-open">
                <rect x="73" y="64" width="14" height="14" rx="4" fill="#0B0D19" />
                <rect x="113" y="64" width="14" height="14" rx="4" fill="#0B0D19" />
                <rect x="77" y="67" width="4.5" height="4.5" rx="1.5" fill="#42D6E8" />
                <rect x="117" y="67" width="4.5" height="4.5" rx="1.5" fill="#42D6E8" />
              </g>
              <g class="m-eyes-happy">
                <path d="M72 74 Q80 64 88 74" fill="none" stroke="#0B0D19" stroke-width="4" stroke-linecap="round" />
                <path d="M112 74 Q120 64 128 74" fill="none" stroke="#0B0D19" stroke-width="4" stroke-linecap="round" />
              </g>
              <rect x="93" y="86" width="14" height="9" rx="4" fill="#0B0D19" />
              <path d="M90 101 Q100 108 110 101" fill="none" stroke="#451A03" stroke-width="3" stroke-linecap="round" />
              <rect x="56" y="42" width="88" height="76" rx="26" fill="url(#g3-gloss)" />
            </g>
          </svg>`
});

/* --------------------------------------------------------------------------
   3. Five Original Aura Configurations (CSS-Compatible)
   -------------------------------------------------------------------------- */

export const AURAS = Object.freeze([
  Object.freeze({
    id: "cosmic-pulse",
    name: "Cosmic Pulse",
    description: "Signature violet-to-cyan arcade portal energy.",
    primaryColor: "#8757F7",
    secondaryColor: "#42D6E8",
    borderColor: "rgba(66, 214, 232, 0.58)",
    glowColor: "rgba(135, 87, 247, 0.44)",
    ringBackground: "conic-gradient(from 0deg, #8757F7, #42D6E8, #24C6B7, #8757F7)",
    boxShadow: "0 0 18px rgba(135, 87, 247, 0.44), 0 0 28px rgba(66, 214, 232, 0.26)",
    cssVars: Object.freeze({
      "--pv-aura-primary": "#8757F7",
      "--pv-aura-secondary": "#42D6E8",
      "--pv-aura-ring": "conic-gradient(from 0deg, #8757F7, #42D6E8, #24C6B7, #8757F7)",
      "--pv-aura-glow": "0 0 18px rgba(135, 87, 247, 0.44), 0 0 28px rgba(66, 214, 232, 0.26)",
    }),
  }),
  Object.freeze({
    id: "teal-nova",
    name: "Teal Nova",
    description: "Electric teal and emerald plasma ring.",
    primaryColor: "#24C6B7",
    secondaryColor: "#39D99A",
    borderColor: "rgba(57, 217, 154, 0.58)",
    glowColor: "rgba(36, 198, 183, 0.44)",
    ringBackground: "conic-gradient(from 0deg, #24C6B7, #39D99A, #42D6E8, #24C6B7)",
    boxShadow: "0 0 18px rgba(36, 198, 183, 0.44), 0 0 28px rgba(57, 217, 154, 0.24)",
    cssVars: Object.freeze({
      "--pv-aura-primary": "#24C6B7",
      "--pv-aura-secondary": "#39D99A",
      "--pv-aura-ring": "conic-gradient(from 0deg, #24C6B7, #39D99A, #42D6E8, #24C6B7)",
      "--pv-aura-glow": "0 0 18px rgba(36, 198, 183, 0.44), 0 0 28px rgba(57, 217, 154, 0.24)",
    }),
  }),
  Object.freeze({
    id: "solar-flare",
    name: "Solar Flare",
    description: "Radiant starlight gold with coral comet arcs.",
    primaryColor: "#F9B826",
    secondaryColor: "#FF637C",
    borderColor: "rgba(255, 190, 98, 0.62)",
    glowColor: "rgba(249, 184, 38, 0.42)",
    ringBackground: "conic-gradient(from 0deg, #F9B826, #FF637C, #FEF08A, #F9B826)",
    boxShadow: "0 0 18px rgba(249, 184, 38, 0.42), 0 0 28px rgba(255, 99, 124, 0.24)",
    cssVars: Object.freeze({
      "--pv-aura-primary": "#F9B826",
      "--pv-aura-secondary": "#FF637C",
      "--pv-aura-ring": "conic-gradient(from 0deg, #F9B826, #FF637C, #FEF08A, #F9B826)",
      "--pv-aura-glow": "0 0 18px rgba(249, 184, 38, 0.42), 0 0 28px rgba(255, 99, 124, 0.24)",
    }),
  }),
  Object.freeze({
    id: "nebula-prism",
    name: "Nebula Prism",
    description: "Synthwave violet, magenta, and cyan stardust.",
    primaryColor: "#A78BFA",
    secondaryColor: "#F472B6",
    borderColor: "rgba(244, 114, 182, 0.56)",
    glowColor: "rgba(167, 139, 250, 0.42)",
    ringBackground: "conic-gradient(from 0deg, #8757F7, #F472B6, #42D6E8, #8757F7)",
    boxShadow: "0 0 18px rgba(167, 139, 250, 0.42), 0 0 28px rgba(244, 114, 182, 0.24)",
    cssVars: Object.freeze({
      "--pv-aura-primary": "#A78BFA",
      "--pv-aura-secondary": "#F472B6",
      "--pv-aura-ring": "conic-gradient(from 0deg, #8757F7, #F472B6, #42D6E8, #8757F7)",
      "--pv-aura-glow": "0 0 18px rgba(167, 139, 250, 0.42), 0 0 28px rgba(244, 114, 182, 0.24)",
    }),
  }),
  Object.freeze({
    id: "glacier-halo",
    name: "Glacier Halo",
    description: "Crisp crystalline ice ring with cyan rim glow.",
    primaryColor: "#7CE6FF",
    secondaryColor: "#42D6E8",
    borderColor: "rgba(124, 230, 255, 0.62)",
    glowColor: "rgba(66, 214, 232, 0.44)",
    ringBackground: "conic-gradient(from 0deg, #E0F7FF, #42D6E8, #0E8AC7, #E0F7FF)",
    boxShadow: "0 0 18px rgba(66, 214, 232, 0.44), 0 0 28px rgba(124, 230, 255, 0.28)",
    cssVars: Object.freeze({
      "--pv-aura-primary": "#7CE6FF",
      "--pv-aura-secondary": "#42D6E8",
      "--pv-aura-ring": "conic-gradient(from 0deg, #E0F7FF, #42D6E8, #0E8AC7, #E0F7FF)",
      "--pv-aura-glow": "0 0 18px rgba(66, 214, 232, 0.44), 0 0 28px rgba(124, 230, 255, 0.28)",
    }),
  }),
]);

/* --------------------------------------------------------------------------
   4. Six Official PartyVerse Games (320x150, All Coming Soon)
   -------------------------------------------------------------------------- */

export const GAMES = Object.freeze([
  Object.freeze({
    id: "quiz_battle",
    name: "Quiz Battle",
    type: "Real-Time Trivia Arena",
    players: "2\u201310 Players",
    minPlayers: 2,
    maxPlayers: 10,
    shortDesc: "Answer fast, chain streaks, and climb the glowing trivia podium with your friends.",
    fullDesc: "Race your squad through high-energy trivia rounds inside a neon quiz arena. Faster correct answers award bonus streak points as the live holographic podium updates after every question.",
    tags: Object.freeze(["2\u201310 Players", "Real-Time Trivia", "Speed Scoring"]),
    steps: Object.freeze(["Join a private room with 2\u201310 friends and lock in Ready.", "Every player sees the same timed trivia question and four choices at once.", "Tap the right answer before the countdown hits zero \u2014 highest total score takes the trophy."]),
    status: "Coming Soon",
    isPlayable: false,
    statusNote: "Coming Soon \u2014 live multiplayer trivia matches are not playable yet in this standalone prototype.",
    accentColor: "#8757F7",
    width: 320,
    height: 150,
  }),
  Object.freeze({
    id: "ttt_tournament",
    name: "Tic-Tac-Toe Tournament",
    type: "1v1 Knockout Bracket",
    players: "2\u201310 Players",
    minPlayers: 2,
    maxPlayers: 10,
    shortDesc: "Battle through a rapid 1v1 knockout bracket on an illuminated holographic grid.",
    fullDesc: "Classic Tic-Tac-Toe reimagined as a fast-paced party tournament. Two friends duel live on a glowing holographic board while the rest of the room spectates and cheers until one player takes the crown.",
    tags: Object.freeze(["2\u201310 Players", "1v1 Bracket", "Live Spectators"]),
    steps: Object.freeze(["All room players are seeded into a quick knockout tournament bracket.", "Active duelists take turns placing glowing X and O pieces on a timed 3\u00d73 board.", "Match winners advance to the next bracket round until a single champion emerges."]),
    status: "Coming Soon",
    isPlayable: false,
    statusNote: "Coming Soon \u2014 tournament brackets and live matches are not playable yet in this standalone prototype.",
    accentColor: "#24C6B7",
    width: 320,
    height: 150,
  }),
  Object.freeze({
    id: "impostor_word",
    name: "Impostor Word",
    type: "Social Deduction",
    players: "3\u201310 Players",
    minPlayers: 3,
    maxPlayers: 10,
    shortDesc: "Drop clever one-word clues and expose the hidden impostor before time runs out.",
    fullDesc: "A tense social deduction showdown for friends. Everyone receives the same secret word except the hidden impostor \u2014 give sharp clues without revealing the word, read suspicious tells, and vote out the bluffer.",
    tags: Object.freeze(["3\u201310 Players", "Social Deduction", "Clue Rounds"]),
    steps: Object.freeze(["Every player secretly receives the round word, except the hidden impostor.", "Take turns sharing a single clever clue to prove you belong in the know.", "Debate suspicious clues and vote to unmask the impostor before they guess the word."]),
    status: "Coming Soon",
    isPlayable: false,
    statusNote: "Coming Soon \u2014 social deduction rooms are not playable yet in this standalone prototype.",
    accentColor: "#A78BFA",
    width: 320,
    height: 150,
  }),
  Object.freeze({
    id: "reaction_duel",
    name: "Fastest Finger / Reaction Duel",
    type: "Split-Second Reflex Arena",
    players: "2\u201310 Players",
    minPlayers: 2,
    maxPlayers: 10,
    shortDesc: "Watch the neon core charge up and tap in milliseconds to claim the reflex crown.",
    fullDesc: "Pure reflex intensity inside a glowing lightning reaction arena. Every millisecond counts as the target shifts from standby to flash \u2014 tap first to rack up points, but jump the gun and you lose the round.",
    tags: Object.freeze(["2\u201310 Players", "Reflex Arena", "Millisecond Timing"]),
    steps: Object.freeze(["Keep your eyes locked on the central neon lightning core as it charges.", "Tap the instant the arena signal flashes green \u2014 early taps trigger a fault.", "Fastest consistent millisecond times across the round set win the duel."]),
    status: "Coming Soon",
    isPlayable: false,
    statusNote: "Coming Soon \u2014 live reflex duels are not playable yet in this standalone prototype.",
    accentColor: "#42D6E8",
    width: 320,
    height: 150,
  }),
  Object.freeze({
    id: "truth_or_bluff",
    name: "Truth or Bluff Trivia",
    type: "Bluffing & Trivia",
    players: "2\u201310 Players",
    minPlayers: 2,
    maxPlayers: 10,
    shortDesc: "Spot outrageous bluffs or convince your squad that a wild trivia twist is true.",
    fullDesc: "A mind-game trivia showdown where facts and clever lies collide. Read surprising claims, judge whether your friends are bluffing, and earn bonus points every time your own bluff fools the room.",
    tags: Object.freeze(["2\u201310 Players", "Bluffing", "Trivia Twists"]),
    steps: Object.freeze(["A wild trivia statement or player-crafted bluff appears on the arena screen.", "Vote Truth or Bluff before the countdown ring runs out.", "Earn points for spotting the truth and for tricking rival players."]),
    status: "Coming Soon",
    isPlayable: false,
    statusNote: "Coming Soon \u2014 live Truth or Bluff rounds are not playable yet in this standalone prototype.",
    accentColor: "#39D99A",
    width: 320,
    height: 150,
  }),
  Object.freeze({
    id: "chain_word_bomb",
    name: "Chain Word Bomb",
    type: "Fast Word-Chain Survival",
    players: "2\u201310 Players",
    minPlayers: 2,
    maxPlayers: 10,
    shortDesc: "Chain valid words matching the letter prompt before the cartoon bomb detonates.",
    fullDesc: "Beat the ticking cosmic fuse in a rapid word-chain survival game. When the bomb lands on your turn, type a valid word containing the active letter prompt to pass it on \u2014 last player standing wins.",
    tags: Object.freeze(["2\u201310 Players", "Word Chain", "Survival"]),
    steps: Object.freeze(["A ticking cartoon word bomb passes around the circle of players.", "Type a valid word matching the glowing letter tile prompt before the fuse burns out.", "Survive escalating speed rounds to be the last player standing."]),
    status: "Coming Soon",
    isPlayable: false,
    statusNote: "Coming Soon \u2014 live word-bomb matches are not playable yet in this standalone prototype.",
    accentColor: "#FF637C",
    width: 320,
    height: 150,
  })
]);

const GAME_ART_TEMPLATES = Object.freeze({
  "quiz_battle": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 150" width="320" height="150" aria-hidden="true">
    <defs>
      <linearGradient id="g-gold-3d" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF7B3" />
      <stop offset="45%" stop-color="#F9B826" />
      <stop offset="85%" stop-color="#C9730A" />
      <stop offset="100%" stop-color="#78350F" />
      </linearGradient>
      <radialGradient id="g3-gloss" cx="30%" cy="22%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.52" />
      <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#050712" stop-opacity="0.34" />
      </radialGradient>
      <radialGradient id="qb-glow" cx="50%" cy="46%" r="55%">
      <stop offset="0%" stop-color="#8757F7" stop-opacity="0.52" />
      <stop offset="60%" stop-color="#42D6E8" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#0B0D19" stop-opacity="0" />
      </radialGradient>
    </defs>
            <rect width="320" height="150" fill="#151034" />
            <rect width="320" height="150" fill="url(#qb-glow)" />
            <!-- Quiz Arena Floor & Glowing Podium -->
            <path d="M26 150 L92 104 H228 L294 150 Z" fill="#0F162C" stroke="#42D6E8" stroke-opacity="0.45" stroke-width="1.6" />
            <rect x="122" y="102" width="76" height="48" rx="6" fill="#202842" stroke="#42D6E8" stroke-width="1.8" />
            <rect x="64" y="118" width="58" height="32" rx="6" fill="#171D32" stroke="#8757F7" stroke-width="1.5" />
            <rect x="198" y="124" width="58" height="26" rx="6" fill="#171D32" stroke="#24C6B7" stroke-width="1.5" />
            <ellipse cx="160" cy="102" rx="34" ry="7" fill="#42D6E8" fill-opacity="0.35" />
            <!-- 3D Golden Trophy -->
            <path d="M132 30 H188 L179 74 C176 88 144 88 141 74 Z" fill="url(#g-gold-3d)" />
            <path d="M132 30 H188 L179 74 C176 88 144 88 141 74 Z" fill="url(#g3-gloss)" />
            <path d="M132 40 C110 40 110 68 134 68 M188 40 C210 40 210 68 186 68" fill="none" stroke="#F9B826" stroke-width="5" stroke-linecap="round" />
            <rect x="153" y="84" width="14" height="14" fill="#B45309" />
            <rect x="136" y="95" width="48" height="9" rx="4" fill="url(#g-gold-3d)" />
            <!-- Quiz Star Emblem on Trophy -->
            <path d="M160 40 L164 51 L176 52 L167 59 L170 70 L160 64 L150 70 L153 59 L144 52 L156 51 Z" fill="#FFFFFF" />
            <!-- Floating Quiz Option Holograms -->
            <rect x="20" y="34" width="70" height="20" rx="10" fill="#171D32" stroke="#8757F7" stroke-width="1.5" />
            <circle cx="33" cy="44" r="5" fill="#8757F7" />
            <rect x="44" y="41" width="36" height="6" rx="3" fill="#CBD5E1" opacity="0.8" />
            <rect x="230" y="64" width="70" height="20" rx="10" fill="#171D32" stroke="#39D99A" stroke-width="1.5" />
            <circle cx="243" cy="74" r="5" fill="#39D99A" />
            <rect x="254" y="71" width="36" height="6" rx="3" fill="#86F0C5" />
          </svg>`,
  "ttt_tournament": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 150" width="320" height="150" aria-hidden="true">
    <defs>
      <linearGradient id="g-teal-em" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#24C6B7" />
      <stop offset="100%" stop-color="#39D99A" />
      </linearGradient>
      <radialGradient id="ttt-glow" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="#24C6B7" stop-opacity="0.34" />
      <stop offset="55%" stop-color="#8757F7" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#0B0D19" stop-opacity="0" />
      </radialGradient>
    </defs>
            <rect width="320" height="150" fill="#0E1C38" />
            <rect width="320" height="150" fill="url(#ttt-glow)" />
            <!-- Tournament Bracket Lines -->
            <path d="M22 40 H58 V110 H22 M58 75 H88" fill="none" stroke="#8757F7" stroke-width="2.6" stroke-linecap="round" opacity="0.75" />
            <path d="M298 40 H262 V110 H298 M262 75 H232" fill="none" stroke="#42D6E8" stroke-width="2.6" stroke-linecap="round" opacity="0.75" />
            <!-- Illuminated Holographic 3x3 Grid -->
            <rect x="94" y="18" width="132" height="114" rx="18" fill="#0B0D19" fill-opacity="0.88" stroke="url(#g-teal-em)" stroke-width="2.6" />
            <g stroke="#42D6E8" stroke-opacity="0.45" stroke-width="2.8" stroke-linecap="round">
              <line x1="138" y1="28" x2="138" y2="122" />
              <line x1="182" y1="28" x2="182" y2="122" />
              <line x1="106" y1="56" x2="214" y2="56" />
              <line x1="106" y1="94" x2="214" y2="94" />
            </g>
            <!-- Winning Diagonal Beam -->
            <line x1="112" y1="34" x2="208" y2="116" stroke="#8757F7" stroke-opacity="0.45" stroke-width="10" stroke-linecap="round" />
            <!-- Glowing X Pieces -->
            <g stroke="#C4B5FD" stroke-width="4.8" stroke-linecap="round">
              <line x1="108" y1="31" x2="124" y2="47" /><line x1="124" y1="31" x2="108" y2="47" />
              <line x1="152" y1="67" x2="168" y2="83" /><line x1="168" y1="67" x2="152" y2="83" />
              <line x1="196" y1="103" x2="212" y2="119" /><line x1="212" y1="103" x2="196" y2="119" />
            </g>
            <!-- Glowing O Pieces -->
            <circle cx="204" cy="39" r="9.5" fill="none" stroke="#42D6E8" stroke-width="4.5" />
            <circle cx="116" cy="111" r="9.5" fill="none" stroke="#39D99A" stroke-width="4.5" />
          </svg>`,
  "impostor_word": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 150" width="320" height="150" aria-hidden="true">
    <defs>
      <linearGradient id="g-violet-cyan" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8757F7" />
      <stop offset="100%" stop-color="#42D6E8" />
      </linearGradient>
      <radialGradient id="g3-gloss" cx="30%" cy="22%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.52" />
      <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#050712" stop-opacity="0.34" />
      </radialGradient>
      <radialGradient id="imp-glow" cx="50%" cy="48%" r="55%">
      <stop offset="0%" stop-color="#8757F7" stop-opacity="0.45" />
      <stop offset="100%" stop-color="#0B0D19" stop-opacity="0" />
      </radialGradient>
    </defs>
            <rect width="320" height="150" fill="#171033" />
            <rect width="320" height="150" fill="url(#imp-glow)" />
            <!-- Floating Secret Clue Cards -->
            <rect x="24" y="34" width="64" height="82" rx="12" transform="rotate(-10 56 75)" fill="#171D32" stroke="#42D6E8" stroke-width="1.8" />
            <line x1="40" y1="62" x2="72" y2="57" stroke="#42D6E8" stroke-width="3.5" stroke-linecap="round" />
            <line x1="42" y1="76" x2="66" y2="72" stroke="#7683A1" stroke-width="3" stroke-linecap="round" />
            <rect x="232" y="34" width="64" height="82" rx="12" transform="rotate(10 264 75)" fill="#171D32" stroke="#FF637C" stroke-width="1.8" />
            <text x="264" y="86" text-anchor="middle" fill="#FF637C" font-size="34" font-weight="900" transform="rotate(10 264 75)">?</text>
            <!-- Mystery Deduction Character Silhouette & Hat -->
            <path d="M116 144 C116 112 134 100 160 100 C186 100 204 112 204 144 Z" fill="#1E2642" stroke="#8757F7" stroke-width="2" />
            <path d="M124 64 C124 38 140 24 160 24 C180 24 196 38 196 64 V76 H124 Z" fill="url(#g-violet-cyan)" />
            <path d="M124 64 C124 38 140 24 160 24 C180 24 196 38 196 64 V76 H124 Z" fill="url(#g3-gloss)" />
            <rect x="108" y="72" width="104" height="11" rx="5.5" fill="#111629" stroke="#42D6E8" stroke-width="2" />
            <!-- Glowing Magnifying / Visor Eyes -->
            <circle cx="143" cy="98" r="11" fill="#0B0D19" stroke="#42D6E8" stroke-width="2.5" />
            <circle cx="177" cy="98" r="11" fill="#0B0D19" stroke="#42D6E8" stroke-width="2.5" />
            <circle cx="143" cy="98" r="3.8" fill="#39D99A" />
            <circle cx="177" cy="98" r="3.8" fill="#39D99A" />
          </svg>`,
  "reaction_duel": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 150" width="320" height="150" aria-hidden="true">
    <defs>
      <linearGradient id="g-flame-3d" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FEF08A" />
      <stop offset="50%" stop-color="#FB923C" />
      <stop offset="100%" stop-color="#FF637C" />
      </linearGradient>
      <linearGradient id="g-teal-em" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#24C6B7" />
      <stop offset="100%" stop-color="#39D99A" />
      </linearGradient>
      <radialGradient id="g3-gloss" cx="30%" cy="22%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.52" />
      <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#050712" stop-opacity="0.34" />
      </radialGradient>
      <radialGradient id="rd-glow" cx="50%" cy="50%" r="54%">
      <stop offset="0%" stop-color="#42D6E8" stop-opacity="0.44" />
      <stop offset="55%" stop-color="#24C6B7" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#0B0D19" stop-opacity="0" />
      </radialGradient>
    </defs>
            <rect width="320" height="150" fill="#0D1F34" />
            <rect width="320" height="150" fill="url(#rd-glow)" />
            <!-- Speed Arcs -->
            <path d="M40 75 H86 M234 75 H280 M62 45 L94 60 M258 45 L226 60 M62 105 L94 90 M258 105 L226 90" stroke="#42D6E8" stroke-width="2.4" stroke-linecap="round" opacity="0.55" />
            <!-- Glowing Reaction Target Rings -->
            <circle cx="160" cy="75" r="56" fill="#0B0D19" fill-opacity="0.82" stroke="url(#g-teal-em)" stroke-width="3" />
            <circle cx="160" cy="75" r="41" fill="none" stroke="#42D6E8" stroke-width="3.5" stroke-dasharray="10 7" />
            <circle cx="160" cy="75" r="26" fill="url(#g-flame-3d)" />
            <circle cx="160" cy="75" r="26" fill="url(#g3-gloss)" />
            <!-- Central Lightning Bolt -->
            <path d="M166 44 L144 77 H159 L152 106 L178 71 H162 Z" fill="#FFFFFF" />
          </svg>`,
  "truth_or_bluff": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 150" width="320" height="150" aria-hidden="true">
    <defs>
      <linearGradient id="g-teal-em" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#24C6B7" />
      <stop offset="100%" stop-color="#39D99A" />
      </linearGradient>
      <linearGradient id="g-violet-cyan" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8757F7" />
      <stop offset="100%" stop-color="#42D6E8" />
      </linearGradient>
      <radialGradient id="g3-gloss" cx="30%" cy="22%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.52" />
      <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#050712" stop-opacity="0.34" />
      </radialGradient>
    </defs>
            <rect width="320" height="150" fill="#181338" />
            <circle cx="122" cy="74" r="54" fill="#24C6B7" fill-opacity="0.24" />
            <circle cx="198" cy="74" r="54" fill="#8757F7" fill-opacity="0.28" />
            <!-- Truth Mask (Teal / Emerald) -->
            <path d="M96 34 H154 V78 C154 100 125 114 125 114 C125 114 96 100 96 78 Z" fill="url(#g-teal-em)" />
            <path d="M96 34 H154 V78 C154 100 125 114 125 114 C125 114 96 100 96 78 Z" fill="url(#g3-gloss)" />
            <circle cx="114" cy="64" r="5" fill="#0B0D19" />
            <circle cx="136" cy="64" r="5" fill="#0B0D19" />
            <path d="M112 84 Q125 94 138 84" fill="none" stroke="#0B0D19" stroke-width="3.6" stroke-linecap="round" />
            <!-- Bluff Mask (Violet / Cyan) -->
            <path d="M166 26 H224 V70 C224 92 195 106 195 106 C195 106 166 92 166 70 Z" fill="url(#g-violet-cyan)" />
            <path d="M166 26 H224 V70 C224 92 195 106 195 106 C195 106 166 92 166 70 Z" fill="url(#g3-gloss)" />
            <path d="M178 54 L189 60 M212 54 L201 60" stroke="#0B0D19" stroke-width="3.2" stroke-linecap="round" />
            <circle cx="184" cy="62" r="4.5" fill="#0B0D19" />
            <circle cx="206" cy="62" r="4.5" fill="#0B0D19" />
            <path d="M182 82 Q195 74 208 82" fill="none" stroke="#0B0D19" stroke-width="3.6" stroke-linecap="round" />
            <!-- VS Neon Divider -->
            <circle cx="160" cy="118" r="15" fill="#0B0D19" stroke="#42D6E8" stroke-width="2" />
            <text x="160" y="123" text-anchor="middle" fill="#42D6E8" font-size="11" font-weight="900">VS</text>
          </svg>`,
  "chain_word_bomb": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 150" width="320" height="150" aria-hidden="true">
    <defs>
      <radialGradient id="g-bomb-body" cx="34%" cy="28%" r="72%">
      <stop offset="0%" stop-color="#4B5B82" />
      <stop offset="48%" stop-color="#1E2642" />
      <stop offset="100%" stop-color="#0B0F1E" />
      </radialGradient>
      <linearGradient id="g-flame-3d" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FEF08A" />
      <stop offset="50%" stop-color="#FB923C" />
      <stop offset="100%" stop-color="#FF637C" />
      </linearGradient>
      <radialGradient id="g3-gloss" cx="30%" cy="22%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.52" />
      <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#050712" stop-opacity="0.34" />
      </radialGradient>
      <radialGradient id="cwb-glow" cx="50%" cy="54%" r="55%">
      <stop offset="0%" stop-color="#FF637C" stop-opacity="0.34" />
      <stop offset="60%" stop-color="#8757F7" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#0B0D19" stop-opacity="0" />
      </radialGradient>
    </defs>
            <rect width="320" height="150" fill="#23122D" />
            <rect width="320" height="150" fill="url(#cwb-glow)" />
            <!-- Floating Word Tiles -->
            <g transform="rotate(-10 56 64)">
              <rect x="34" y="42" width="44" height="44" rx="11" fill="#171D32" stroke="#42D6E8" stroke-width="2.2" />
              <text x="56" y="72" text-anchor="middle" fill="#42D6E8" font-size="24" font-weight="900">P</text>
            </g>
            <g transform="rotate(8 264 56)">
              <rect x="242" y="34" width="44" height="44" rx="11" fill="#171D32" stroke="#FFBE62" stroke-width="2.2" />
              <text x="264" y="64" text-anchor="middle" fill="#FFBE62" font-size="24" font-weight="900">V</text>
            </g>
            <g transform="rotate(-6 252 112)">
              <rect x="234" y="94" width="36" height="36" rx="9" fill="#171D32" stroke="#39D99A" stroke-width="2" />
              <text x="252" y="119" text-anchor="middle" fill="#39D99A" font-size="19" font-weight="900">Z</text>
            </g>
            <!-- Cartoon 3D Bomb -->
            <ellipse cx="154" cy="132" rx="34" ry="7" fill="#050712" opacity="0.6" />
            <circle cx="154" cy="86" r="40" fill="url(#g-bomb-body)" stroke="#FF637C" stroke-width="2.8" />
            <circle cx="154" cy="86" r="40" fill="url(#g3-gloss)" />
            <rect x="142" y="40" width="24" height="12" rx="4" fill="#475569" stroke="#94A3B8" stroke-width="1.4" />
            <!-- Sparking Fuse -->
            <path d="M162 41 C172 22 190 18 202 28" fill="none" stroke="#FFBE62" stroke-width="5" stroke-linecap="round" />
            <circle cx="205" cy="29" r="11" fill="url(#g-flame-3d)" />
            <circle cx="205" cy="29" r="5" fill="#FFFFFF" />
            <!-- Expressive Cartoon Bomb Eyes -->
            <circle cx="141" cy="84" r="5.5" fill="#FFFFFF" />
            <circle cx="167" cy="84" r="5.5" fill="#FFFFFF" />
            <circle cx="142" cy="84" r="2.6" fill="#0B0D19" />
            <circle cx="168" cy="84" r="2.6" fill="#0B0D19" />
          </svg>`
});

/* --------------------------------------------------------------------------
   5. Six Room Emotes & Local Demo Bot Pool (Clearly Separated from Real Users)
   -------------------------------------------------------------------------- */

export const EMOTES = Object.freeze([
  Object.freeze({ id: "fire", emoji: "🔥", label: "Hype", motion: "bounce" }),
  Object.freeze({ id: "bolt", emoji: "⚡", label: "Charged", motion: "pulse" }),
  Object.freeze({ id: "crown", emoji: "👑", label: "Champion", motion: "pop" }),
  Object.freeze({ id: "laugh", emoji: "😂", label: "Laugh", motion: "wiggle" }),
  Object.freeze({ id: "rocket", emoji: "🚀", label: "Launch", motion: "rise" }),
  Object.freeze({ id: "boom", emoji: "💥", label: "Boom", motion: "burst" }),
]);

/**
 * Local-only simulated bots for Private Room demo mode.
 * Explicitly tagged with isDemoBot: true and isRealPlayer: false so UI
 * never misrepresents them as live online multiplayer users.
 */
export const DEMO_BOTS = Object.freeze([
  Object.freeze({
    id: "demo-bot-nova",
    nickname: "NovaBot",
    mascotId: "astro-bot",
    auraId: "cosmic-pulse",
    defaultReady: true,
    isDemoBot: true,
    isRealPlayer: false,
    demoTag: "Demo Bot",
    chatLines: Object.freeze(["Ready for lift-off! 🚀", "Pick any game portal!", "Let's test the emotes!"]),
  }),
  Object.freeze({
    id: "demo-bot-vex",
    nickname: "VexByte",
    mascotId: "neon-cat",
    auraId: "nebula-prism",
    defaultReady: true,
    isDemoBot: true,
    isRealPlayer: false,
    demoTag: "Demo Bot",
    chatLines: Object.freeze(["Synthwave squad checking in ⚡", "Quiz Battle looks awesome!", "Locked in!"]),
  }),
  Object.freeze({
    id: "demo-bot-kairo",
    nickname: "KairoIce",
    mascotId: "frost-dragon",
    auraId: "glacier-halo",
    defaultReady: false,
    isDemoBot: true,
    isRealPlayer: false,
    demoTag: "Demo Bot",
    chatLines: Object.freeze(["Stay frosty, team ❄️", "Warming up my reflexes!", "Ready whenever you are."]),
  }),
  Object.freeze({
    id: "demo-bot-sol",
    nickname: "SolFlare",
    mascotId: "solar-knight",
    auraId: "solar-flare",
    defaultReady: true,
    isDemoBot: true,
    isRealPlayer: false,
    demoTag: "Demo Bot",
    chatLines: Object.freeze(["For glory and fun! 👑", "Who's taking the crown?", "Let's go!"]),
  }),
  Object.freeze({
    id: "demo-bot-kage",
    nickname: "KageZero",
    mascotId: "shadow-ninja",
    auraId: "teal-nova",
    defaultReady: false,
    isDemoBot: true,
    isRealPlayer: false,
    demoTag: "Demo Bot",
    chatLines: Object.freeze(["Silent and ready.", "Impostor Word is my turf.", "Count me in!"]),
  }),
  Object.freeze({
    id: "demo-bot-bamboo",
    nickname: "ZenPanda",
    mascotId: "cosmic-panda",
    auraId: "teal-nova",
    defaultReady: true,
    isDemoBot: true,
    isRealPlayer: false,
    demoTag: "Demo Bot",
    chatLines: Object.freeze(["Good vibes only ✨", "Best lounge in the galaxy!", "Ready!"]),
  }),
]);

/* --------------------------------------------------------------------------
   6. Lookup, Local Mascot Preference & Safe SVG Render Helpers
   -------------------------------------------------------------------------- */

const EMOJI_TO_MASCOT = Object.freeze({
  "🦊": "cyber-fox",
  "🤖": "astro-bot",
  "🐯": "neon-cat",
  "🐸": "frost-dragon",
  "🐙": "shadow-ninja",
  "🐼": "cosmic-panda",
  "🦉": "wizard-owl",
  "👾": "hyper-alien",
});

export function getMascotById(mascotId) {
  return MASCOTS.find((m) => m.id === mascotId) || MASCOTS[0];
}

export function getAuraById(auraId) {
  return AURAS.find((a) => a.id === auraId) || AURAS[0];
}

export function getGameById(gameId) {
  return GAMES.find((g) => g.id === gameId) || GAMES[0];
}

export function getEmoteById(emoteId) {
  return EMOTES.find((e) => e.id === emoteId) || EMOTES[0];
}

/**
 * Maps one of the 8 protected backend emoji avatars to a default 3D mascot ID.
 * Never alters or writes to backend profile avatars.
 * @param {string} emoji
 * @returns {string}
 */
export function mapEmojiToMascotId(emoji) {
  return EMOJI_TO_MASCOT[emoji] || DEFAULT_MASCOT_ID;
}

/**
 * Reads the isolated local-only mascot preference ("pv_mascot_id").
 * Falls back safely to the emoji mapping or Cyber Fox if unavailable.
 * @param {string} [fallbackEmoji]
 * @returns {string}
 */
export function loadSavedMascotId(fallbackEmoji = "") {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY_MASCOT);
    if (saved && MASCOTS.some((m) => m.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
  return fallbackEmoji ? mapEmojiToMascotId(fallbackEmoji) : DEFAULT_MASCOT_ID;
}

/**
 * Saves the selected 3D mascot ID strictly to localStorage ("pv_mascot_id").
 * Does not touch js/profile.js or Supabase.
 * @param {string} mascotId
 * @returns {string}
 */
export function saveMascotId(mascotId) {
  const valid = getMascotById(mascotId);
  try {
    window.localStorage.setItem(STORAGE_KEY_MASCOT, valid.id);
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
  return valid.id;
}

/**
 * Renders a self-contained 200x200 mascot SVG with unique, collision-free IDs.
 * @param {string} mascotId
 * @param {{ className?: string, label?: string }} [options]
 * @returns {string}
 */
export function renderMascotSvg(mascotId, options = {}) {
  const mascot = getMascotById(mascotId);
  const template = MASCOT_SVG_TEMPLATES[mascot.id] || MASCOT_SVG_TEMPLATES[DEFAULT_MASCOT_ID];
  const namespaced = namespaceSvgIds(template, `m-${mascot.id}`);
  return applyRootSvgAttrs(namespaced, options);
}

/**
 * Renders a self-contained 320x150 game illustration SVG with unique IDs.
 * @param {string} gameId
 * @param {{ className?: string, label?: string }} [options]
 * @returns {string}
 */
export function renderGameArtSvg(gameId, options = {}) {
  const game = getGameById(gameId);
  const template = GAME_ART_TEMPLATES[game.id] || GAME_ART_TEMPLATES.quiz_battle;
  const namespaced = namespaceSvgIds(template, `g-${game.id}`);
  return applyRootSvgAttrs(namespaced, options);
}

/**
 * Safely returns a fresh array of local demo bots excluding the player's mascot
 * where possible so the simulated squad has visual variety.
 * @param {string} [excludeMascotId]
 * @param {number} [count=3]
 */
export function pickDemoBots(excludeMascotId = "", count = 3) {
  const safeCount = Math.max(0, Math.min(Number(count) || 0, DEMO_BOTS.length));
  const preferred = DEMO_BOTS.filter((b) => b.mascotId !== excludeMascotId);
  const pool = preferred.length >= safeCount ? preferred : DEMO_BOTS;
  return pool.slice(0, safeCount).map((bot) => ({ ...bot }));
}
