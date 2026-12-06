/* ==========================================================================
   PartyVerse — Stage D3.4.3: Cosmic Arcade Private Room Controller (js/room.js)
   Local Demo Private Room mounted inside #view-room.
   Zero backend/Supabase calls, zero fake online multiplayer claims.
   Uses only verified js/fx.js exports & self-contained js/roomData.js SVGs.
   ========================================================================== */

import {
  MASCOTS,
  AURAS,
  GAMES,
  EMOTES,
  DEFAULT_AURA_ID,
  escapeHtml,
  getMascotById,
  getAuraById,
  getGameById,
  getEmoteById,
  saveMascotId,
  renderMascotSvg,
  renderGameArtSvg,
  pickDemoBots,
} from "./roomData.js";

const STORAGE_KEY_AURA = "pv_room_aura_id";

const noop = () => {};
const fallbackFx = {
  playTap: noop,
  playPop: noop,
  playCopy: noop,
  playSuccess: noop,
  playError: noop,
  playModalOpen: noop,
  playModalClose: noop,
  playReady: noop,
  playVictory: noop,
  pulseElement: noop,
  burstSparks: noop,
  showToast: noop,
  prefersReducedMotion: () => false,
};

let initialized = false;
let roomOpen = false;
let rootEl = null;
let fxApi = fallbackFx;
let onLeaveCb = null;
let onMascotChangeCb = null;
let lastModalFocus = null;

// Centralized timer registry — guaranteed cleared on closeRoom()
const activeTimers = new Set();
let countdownInterval = null;

const roomState = {
  mode: "host",
  code: "PV7X4Q",
  gameId: "quiz_battle",
  playerNickname: "Guest Player",
  mascotId: "cyber-fox",
  auraId: DEFAULT_AURA_ID,
  myReady: true,
  bots: [],
  chatMessages: [],
  unreadChat: 0,
  countdownValue: 0,
  countdownActive: false,
};

/* --------------------------------------------------------------------------
   Timer & Storage Helpers
   -------------------------------------------------------------------------- */

function scheduleTimer(fn, delayMs) {
  const id = window.setTimeout(() => {
    activeTimers.delete(id);
    fn();
  }, delayMs);
  activeTimers.add(id);
  return id;
}

function clearAllTimers() {
  activeTimers.forEach((id) => window.clearTimeout(id));
  activeTimers.clear();
  if (countdownInterval !== null) {
    window.clearInterval(countdownInterval);
    countdownInterval = null;
  }
}

function loadSavedAuraId() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY_AURA);
    if (saved && AURAS.some((a) => a.id === saved)) return saved;
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_AURA_ID;
}

function saveAuraId(auraId) {
  const valid = getAuraById(auraId);
  try {
    window.localStorage.setItem(STORAGE_KEY_AURA, valid.id);
  } catch {
    // Ignore storage errors
  }
  return valid.id;
}

function $room(id) {
  return document.getElementById(id);
}

/* --------------------------------------------------------------------------
   Room Shell Markup (Mounted Once Inside #view-room)
   -------------------------------------------------------------------------- */

function buildRoomMarkup() {
  return `
    <header class="pv-room-header">
      <div class="pv-room-header-inner">
        <div class="pv-room-header-left">
          <button id="room-btn-leave" type="button" class="pv-room-icon-btn" aria-label="Leave Private Room">
            <span aria-hidden="true">←</span>
            <span>Leave</span>
          </button>
          <button id="room-btn-copy-code" type="button" class="pv-room-code-pill" aria-label="Copy demo room code">
            <span id="room-code-value">PV7X4Q</span>
            <span aria-hidden="true">📋</span>
          </button>
        </div>

        <div class="pv-room-header-right">
          <span id="room-player-count" class="pv-room-count-pill">4 / 10</span>
          <button id="room-btn-customize" type="button" class="pv-room-icon-btn" aria-label="Customize mascot and aura">
            <span aria-hidden="true">✨</span>
            <span>Style</span>
          </button>
        </div>
      </div>
    </header>

    <div class="pv-room-body">
      <div id="room-demo-banner" class="pv-room-demo-banner" role="status">
        <span>Local Demo Private Room — simulated bots only. Live multiplayer is coming soon.</span>
      </div>

      <!-- Selected Game Portal Stage -->
      <section class="pv-room-portal-card" aria-labelledby="room-portal-title">
        <div id="room-portal-art" class="pv-room-portal-art" aria-hidden="true"></div>
        <div class="pv-room-portal-meta">
          <div class="pv-room-portal-tags">
            <span id="room-portal-type" class="pv-room-badge pv-room-badge--cyan">Real-Time Trivia Arena</span>
            <span id="room-portal-players" class="pv-room-badge pv-room-badge--violet">2–10 Players</span>
            <span class="pv-room-badge pv-room-badge--soon">Coming Soon</span>
          </div>
          <h2 id="room-portal-title" class="pv-room-portal-title">Quiz Battle</h2>
          <p id="room-portal-desc" class="pv-room-portal-desc"></p>
          <div class="pv-room-portal-actions">
            <button id="room-btn-change-game" type="button" class="pv-room-icon-btn">
              🎮 Change Game
            </button>
            <button id="room-btn-add-bot" type="button" class="pv-room-icon-btn">
              ➕ Add Demo Bot
            </button>
          </div>
        </div>
      </section>

      <!-- Ready Progress Meter -->
      <div class="pv-room-ready-meter" aria-label="Squad ready progress">
        <div class="pv-room-ready-head">
          <span>Squad Ready Meter</span>
          <span id="room-ready-text">3 / 4 Ready</span>
        </div>
        <div class="pv-room-ready-track" aria-hidden="true">
          <div id="room-ready-fill" class="pv-room-ready-fill"></div>
        </div>
      </div>

      <!-- Cosmic Squad Grid -->
      <section aria-labelledby="room-squad-heading">
        <div class="pv-room-section-head" style="margin-bottom: 10px;">
          <h3 id="room-squad-heading" class="pv-room-section-title">Cosmic Squad</h3>
          <span id="room-role-badge" class="pv-room-badge pv-room-badge--violet">Host Demo</span>
        </div>
        <div id="room-roster-grid" class="pv-room-roster-grid"></div>
      </section>

      <!-- Quick Emotes Dock -->
      <section aria-label="Room emotes">
        <div id="room-emote-dock" class="pv-room-emote-dock"></div>
      </section>
    </div>

    <!-- Sticky Room Footer -->
    <footer class="pv-room-footer">
      <div class="pv-room-footer-inner">
        <button id="room-btn-primary" type="button" class="pv-room-primary-btn">
          🚀 Start Demo Countdown
        </button>
        <button id="room-btn-chat" type="button" class="pv-room-chat-btn" aria-label="Open local demo chat">
          <span aria-hidden="true">💬</span>
          <span>Chat</span>
          <span id="room-chat-unread" class="pv-room-unread-dot" hidden>0</span>
        </button>
      </div>
    </footer>

    <!-- Modal 1: Game Portal Picker -->
    <div id="room-modal-games" class="pv-room-modal-backdrop" hidden>
      <div class="pv-room-modal-sheet" role="dialog" aria-modal="true" aria-labelledby="room-mg-title">
        <div class="pv-room-modal-head">
          <h3 id="room-mg-title" class="pv-room-modal-title">Select Game Portal (Coming Soon)</h3>
          <button type="button" class="pv-room-icon-btn" data-room-close="room-modal-games" aria-label="Close game selector">✕</button>
        </div>
        <div id="room-games-picker-body" class="pv-room-modal-body"></div>
      </div>
    </div>

    <!-- Modal 2: Mascot & Aura Customizer -->
    <div id="room-modal-customize" class="pv-room-modal-backdrop" hidden>
      <div class="pv-room-modal-sheet" role="dialog" aria-modal="true" aria-labelledby="room-mc-title">
        <div class="pv-room-modal-head">
          <h3 id="room-mc-title" class="pv-room-modal-title">Mascot &amp; Aura Style</h3>
          <button type="button" class="pv-room-icon-btn" data-room-close="room-modal-customize" aria-label="Close customizer">✕</button>
        </div>
        <div class="pv-room-modal-body">
          <div style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: var(--pv-brand-cyan);">
            Choose Glow Aura (5 Originals)
          </div>
          <div id="room-aura-row" class="pv-room-aura-row"></div>

          <div style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: var(--pv-brand-cyan); margin-top: 4px;">
            Choose 3D Mascot (10 Originals)
          </div>
          <div id="room-mascot-picker" class="pv-room-picker-grid"></div>
        </div>
        <div class="pv-room-modal-foot">
          <button type="button" class="pv-room-primary-btn" style="width: 100%;" data-room-close="room-modal-customize">Done ✨</button>
        </div>
      </div>
    </div>

    <!-- Modal 3: Local Demo Chat -->
    <div id="room-modal-chat" class="pv-room-modal-backdrop" hidden>
      <div class="pv-room-modal-sheet" role="dialog" aria-modal="true" aria-labelledby="room-mchat-title">
        <div class="pv-room-modal-head">
          <h3 id="room-mchat-title" class="pv-room-modal-title">Squad Chat (Local Demo)</h3>
          <button type="button" class="pv-room-icon-btn" data-room-close="room-modal-chat" aria-label="Close chat">✕</button>
        </div>
        <div id="room-chat-list" class="pv-room-modal-body pv-room-chat-list" aria-live="polite"></div>
        <div class="pv-room-modal-foot">
          <form id="room-chat-form" class="pv-room-chat-form" novalidate>
            <label for="room-chat-input" class="sr-only">Type a demo chat message</label>
            <input
              id="room-chat-input"
              class="pv-room-chat-input"
              type="text"
              maxlength="120"
              autocomplete="off"
              placeholder="Say hi to demo bots..."
            />
            <button type="submit" class="pv-room-icon-btn">Send</button>
          </form>
        </div>
      </div>
    </div>

    <!-- Active Demo Countdown Overlay -->
    <div id="room-countdown-overlay" class="pv-room-countdown" hidden role="dialog" aria-modal="true" aria-labelledby="room-cd-title">
      <div id="room-cd-title" style="font-size: 0.85rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; color: var(--pv-brand-cyan);">
        Demo Launch Countdown
      </div>
      <div id="room-countdown-num" class="pv-room-countdown-ring">3</div>
      <div id="room-countdown-sub" style="font-size: 0.88rem; color: var(--pv-text-secondary); max-width: 34ch;">
        Previewing launch sequence — live mini-games are Coming Soon.
      </div>
      <div class="pv-room-countdown-actions">
        <button id="room-btn-cancel-countdown" type="button" class="pv-room-icon-btn">Cancel</button>
        <button id="room-btn-leave-countdown" type="button" class="pv-room-icon-btn">Leave Room</button>
      </div>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   Rendering Functions
   -------------------------------------------------------------------------- */

function getRoster() {
  const isHost = roomState.mode === "host";
  const me = {
    id: "me",
    nickname: roomState.playerNickname,
    mascotId: roomState.mascotId,
    auraId: roomState.auraId,
    ready: roomState.myReady,
    isMe: true,
    isHost,
    isDemoBot: false,
  };
  return [me, ...roomState.bots];
}

function renderRoomPortal() {
  const game = getGameById(roomState.gameId);
  const isHost = roomState.mode === "host";

  $room("room-code-value").textContent = roomState.code;
  $room("room-portal-art").innerHTML = renderGameArtSvg(game.id);
  $room("room-portal-type").textContent = game.type;
  $room("room-portal-players").textContent = game.players;
  $room("room-portal-title").textContent = game.name;
  $room("room-portal-desc").textContent = game.shortDesc;

  $room("room-btn-change-game").hidden = !isHost;
  $room("room-btn-add-bot").hidden = !isHost || roomState.bots.length >= 9;
  $room("room-role-badge").textContent = isHost ? "Host • Local Demo" : "Guest • Local Demo";

  $room("room-demo-banner").textContent = isHost
    ? `Local Demo Private Room (${roomState.code}) — simulated bots only. Live multiplayer is coming soon.`
    : `Local Demo Navigation: Joined simulated room "${roomState.code}" locally — live multiplayer is coming soon.`;
}

function renderRoomRoster() {
  const roster = getRoster();
  const isHost = roomState.mode === "host";
  const readyCount = roster.filter((p) => p.ready).length;
  const pct = roster.length ? Math.round((readyCount / roster.length) * 100) : 0;

  $room("room-player-count").textContent = `${roster.length} / 10`;
  $room("room-ready-text").textContent = `${readyCount} / ${roster.length} Ready`;
  $room("room-ready-fill").style.width = `${pct}%`;

  $room("room-roster-grid").innerHTML = roster
    .map((p) => {
      const aura = getAuraById(p.auraId);
      const mascot = getMascotById(p.mascotId);
      const auraStyle = `--pv-aura-ring:${aura.ringBackground};--pv-aura-glow:${aura.boxShadow};`;
      const kickHtml =
        isHost && p.isDemoBot
          ? `<button type="button" class="pv-room-kick-btn" data-room-kick="${escapeHtml(p.id)}" aria-label="Remove ${escapeHtml(p.nickname)}"><span class="pv-room-kick-dot" aria-hidden="true">✕</span></button>`
          : "";

      return `
        <div class="pv-room-pod ${p.ready ? "pv-room-pod--ready" : ""} ${p.isMe ? "pv-room-pod--me" : ""}" data-room-pod="${escapeHtml(p.id)}">
          ${kickHtml}
          <div class="pv-room-pod-avatar-wrap" style="${auraStyle}" aria-hidden="true">
            <div class="pv-room-pod-aura"></div>
            <div class="pv-room-pod-mascot">${renderMascotSvg(mascot.id)}</div>
          </div>
          <div class="pv-room-pod-name">${escapeHtml(p.nickname)}${p.isMe ? " (You)" : ""}</div>
          <div class="pv-room-pod-meta">
            ${p.isHost ? "<span>👑 Host</span>" : ""}
            ${p.isDemoBot ? "<span>Demo Bot</span>" : ""}
            <span class="pv-room-ready-tag ${p.ready ? "pv-room-ready-tag--yes" : "pv-room-ready-tag--no"}">
              ${p.ready ? "✓ Ready" : "Waiting"}
            </span>
          </div>
        </div>
      `;
    })
    .join("");

  const primaryBtn = $room("room-btn-primary");
  if (isHost) {
    primaryBtn.textContent = roomState.myReady
      ? "🚀 Start Demo Countdown"
      : "⚡ Ready Up (Host)";
  } else {
    primaryBtn.textContent = roomState.myReady
      ? "✓ Ready (Tap to Unready)"
      : "⚡ Ready Up (Demo)";
  }
}

function renderRoomEmotes() {
  $room("room-emote-dock").innerHTML = EMOTES.map(
    (em) => `
      <button
        type="button"
        class="pv-room-emote-btn"
        data-room-emote="${escapeHtml(em.id)}"
        aria-label="Send ${escapeHtml(em.label)} emote"
      >
        ${em.emoji}
      </button>
    `
  ).join("");
}

function renderGamesPicker() {
  $room("room-games-picker-body").innerHTML = GAMES.map((g) => {
    const active = g.id === roomState.gameId;
    return `
      <button
        type="button"
        class="pv-room-icon-btn"
        data-room-select-game="${escapeHtml(g.id)}"
        aria-pressed="${active}"
        style="width:100%;justify-content:space-between;padding:10px 12px;border-color:${active ? "var(--pv-brand-cyan)" : "var(--pv-border-default)"};background:${active ? "var(--pv-brand-cyan-soft)" : "var(--pv-surface-card)"};"
      >
        <span style="text-align:left;">
          <strong style="display:block;font-size:0.88rem;">${escapeHtml(g.name)}</strong>
          <span style="display:block;font-size:0.72rem;color:var(--pv-text-secondary);font-weight:600;">${escapeHtml(g.type)} • ${escapeHtml(g.players)}</span>
        </span>
        <span class="pv-room-badge pv-room-badge--soon">${active ? "Selected" : "Coming Soon"}</span>
      </button>
    `;
  }).join("");
}

function renderCustomizer() {
  $room("room-aura-row").innerHTML = AURAS.map((a) => {
    const active = a.id === roomState.auraId;
    const style = `--pv-aura-ring:${a.ringBackground};--pv-aura-glow:${a.boxShadow};`;
    return `
      <button
        type="button"
        class="pv-room-aura-btn ${active ? "is-selected" : ""}"
        data-room-pick-aura="${escapeHtml(a.id)}"
        aria-pressed="${active}"
        style="${style}"
      >
        <span class="pv-room-aura-swatch" aria-hidden="true"></span>
        <span>${escapeHtml(a.name.split(" ")[0])}</span>
      </button>
    `;
  }).join("");

  $room("room-mascot-picker").innerHTML = MASCOTS.map((m) => {
    const active = m.id === roomState.mascotId;
    return `
      <button
        type="button"
        class="pv-room-pick-item ${active ? "is-selected" : ""}"
        data-room-pick-mascot="${escapeHtml(m.id)}"
        aria-pressed="${active}"
      >
        ${renderMascotSvg(m.id)}
        <span>${escapeHtml(m.name)}</span>
      </button>
    `;
  }).join("");
}

function renderChat() {
  const list = $room("room-chat-list");
  list.innerHTML = roomState.chatMessages
    .map(
      (msg) => `
        <div class="pv-room-chat-msg ${msg.isMe ? "pv-room-chat-msg--me" : ""}">
          <div class="pv-room-chat-author">${escapeHtml(msg.author)}</div>
          <div>${escapeHtml(msg.text)}</div>
        </div>
      `
    )
    .join("");
  list.scrollTop = list.scrollHeight;

  const badge = $room("room-chat-unread");
  if (roomState.unreadChat > 0) {
    badge.textContent = String(Math.min(roomState.unreadChat, 9));
    badge.hidden = false;
  } else {
    badge.hidden = true;
  }
}

/* --------------------------------------------------------------------------
   Emote, Modal & Countdown Controllers
   -------------------------------------------------------------------------- */

function popPodEmote(podId, emoji) {
  const pod = rootEl?.querySelector(`[data-room-pod="${podId}"]`);
  if (!pod) return;

  const pop = document.createElement("span");
  pop.className = "pv-room-emote-pop";
  pop.textContent = emoji;
  pod.appendChild(pop);
  scheduleTimer(() => pop.remove(), 1180);

  const rig = pod.querySelector(".pv-room-pod-mascot");
  if (rig && !fxApi.prefersReducedMotion()) {
    rig.classList.remove("is-reacting");
    void rig.offsetWidth;
    rig.classList.add("is-reacting");
    scheduleTimer(() => rig.classList.remove("is-reacting"), 1200);
  }
}

function getOpenRoomModal() {
  const ids = ["room-modal-games", "room-modal-customize", "room-modal-chat"];
  for (let i = 0; i < ids.length; i += 1) {
    const el = $room(ids[i]);
    if (el && !el.hidden) return el;
  }
  return null;
}

function openRoomModal(id, opener) {
  lastModalFocus = opener || document.activeElement;
  const el = $room(id);
  if (!el) return;

  if (id === "room-modal-games") renderGamesPicker();
  if (id === "room-modal-customize") renderCustomizer();
  if (id === "room-modal-chat") {
    roomState.unreadChat = 0;
    renderChat();
  }

  el.hidden = false;
  fxApi.playModalOpen();

  const first = el.querySelector("input, button");
  if (first) first.focus();
}

function closeRoomModal(id) {
  const el = $room(id);
  if (!el || el.hidden) return;
  el.hidden = true;
  fxApi.playModalClose();
  if (lastModalFocus && typeof lastModalFocus.focus === "function") {
    lastModalFocus.focus();
    lastModalFocus = null;
  }
}

function cancelCountdown(showNotice = true) {
  if (countdownInterval !== null) {
    window.clearInterval(countdownInterval);
    countdownInterval = null;
  }
  roomState.countdownActive = false;
  const overlay = $room("room-countdown-overlay");
  if (overlay) overlay.hidden = true;
  if (showNotice) {
    fxApi.playTap();
    fxApi.showToast("Demo countdown canceled", "info");
  }
}

function startDemoCountdown() {
  if (roomState.countdownActive) return;
  roomState.countdownActive = true;
  roomState.countdownValue = 3;

  const game = getGameById(roomState.gameId);
  const overlay = $room("room-countdown-overlay");
  const numEl = $room("room-countdown-num");
  const subEl = $room("room-countdown-sub");

  numEl.textContent = "3";
  subEl.textContent = `Launching ${game.name} preview — live multiplayer games are Coming Soon.`;
  overlay.hidden = false;
  fxApi.playReady();
  $room("room-btn-cancel-countdown").focus();

  countdownInterval = window.setInterval(() => {
    roomState.countdownValue -= 1;
    if (roomState.countdownValue > 0) {
      numEl.textContent = String(roomState.countdownValue);
      fxApi.playTap();
      return;
    }

    window.clearInterval(countdownInterval);
    countdownInterval = null;
    roomState.countdownActive = false;
    overlay.hidden = true;
    fxApi.playVictory();
    fxApi.showToast(`${game.name} is Coming Soon — demo countdown complete`, "info");
  }, 1000);
}

/* --------------------------------------------------------------------------
   Event Binding (Idempotent)
   -------------------------------------------------------------------------- */

function bindRoomEvents() {
  rootEl.addEventListener("click", async (event) => {
    const closeBtn = event.target.closest("[data-room-close]");
    if (closeBtn) {
      closeRoomModal(closeBtn.dataset.roomClose);
      return;
    }

    if (event.target.classList.contains("pv-room-modal-backdrop")) {
      closeRoomModal(event.target.id);
      return;
    }

    const selectGameBtn = event.target.closest("[data-room-select-game]");
    if (selectGameBtn) {
      roomState.gameId = selectGameBtn.dataset.roomSelectGame;
      fxApi.playPop();
      renderRoomPortal();
      renderGamesPicker();
      closeRoomModal("room-modal-games");
      fxApi.showToast(`Selected ${getGameById(roomState.gameId).name} (Coming Soon)`, "info");
      return;
    }

    const pickAuraBtn = event.target.closest("[data-room-pick-aura]");
    if (pickAuraBtn) {
      roomState.auraId = saveAuraId(pickAuraBtn.dataset.roomPickAura);
      fxApi.playPop();
      renderCustomizer();
      renderRoomRoster();
      return;
    }

    const pickMascotBtn = event.target.closest("[data-room-pick-mascot]");
    if (pickMascotBtn) {
      roomState.mascotId = saveMascotId(pickMascotBtn.dataset.roomPickMascot);
      fxApi.playSuccess();
      renderCustomizer();
      renderRoomRoster();
      if (typeof onMascotChangeCb === "function") {
        onMascotChangeCb(roomState.mascotId);
      }
      fxApi.showToast(`Equipped ${getMascotById(roomState.mascotId).name}`, "ok");
      return;
    }

    const kickBtn = event.target.closest("[data-room-kick]");
    if (kickBtn) {
      const botId = kickBtn.dataset.roomKick;
      const target = roomState.bots.find((b) => b.id === botId);
      roomState.bots = roomState.bots.filter((b) => b.id !== botId);
      fxApi.playTap();
      renderRoomPortal();
      renderRoomRoster();
      if (target) fxApi.showToast(`Removed ${target.nickname} (Demo Bot)`, "info");
      return;
    }

    const emoteBtn = event.target.closest("[data-room-emote]");
    if (emoteBtn) {
      const em = getEmoteById(emoteBtn.dataset.roomEmote);
      fxApi.playPop();
      fxApi.pulseElement(emoteBtn);
      popPodEmote("me", em.emoji);

      if (roomState.bots.length > 0) {
        const buddy = roomState.bots[Math.floor(Math.random() * roomState.bots.length)];
        scheduleTimer(() => {
          if (roomOpen) popPodEmote(buddy.id, em.emoji);
        }, 420);
      }
      return;
    }

    if (event.target.closest("#room-btn-leave")) {
      closeRoom();
      return;
    }

    if (event.target.closest("#room-btn-copy-code")) {
      const btn = $room("room-btn-copy-code");
      try {
        if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error();
        await navigator.clipboard.writeText(roomState.code);
        fxApi.playCopy();
        fxApi.burstSparks(btn);
        fxApi.showToast(`Copied Demo Room Code: ${roomState.code}`, "ok");
      } catch {
        fxApi.showToast(`Demo Room Code: ${roomState.code}`, "info");
      }
      return;
    }

    if (event.target.closest("#room-btn-customize")) {
      openRoomModal("room-modal-customize", $room("room-btn-customize"));
      return;
    }

    if (event.target.closest("#room-btn-change-game")) {
      openRoomModal("room-modal-games", $room("room-btn-change-game"));
      return;
    }

    if (event.target.closest("#room-btn-add-bot")) {
      if (roomState.bots.length >= 9) return;
      const usedMascots = new Set([roomState.mascotId, ...roomState.bots.map((b) => b.mascotId)]);
      const nextMascot = MASCOTS.find((m) => !usedMascots.has(m.id)) || MASCOTS[roomState.bots.length % MASCOTS.length];
      const nextAura = AURAS[roomState.bots.length % AURAS.length];
      roomState.bots.push({
        id: `demo-bot-extra-${Date.now()}-${roomState.bots.length}`,
        nickname: `Bot_${nextMascot.name.split(" ")[0]}`,
        mascotId: nextMascot.id,
        auraId: nextAura.id,
        ready: true,
        isHost: false,
        isDemoBot: true,
        isRealPlayer: false,
      });
      fxApi.playPop();
      renderRoomPortal();
      renderRoomRoster();
      return;
    }

    if (event.target.closest("#room-btn-chat")) {
      openRoomModal("room-modal-chat", $room("room-btn-chat"));
      return;
    }

    if (event.target.closest("#room-btn-primary")) {
      if (roomState.mode === "host") {
        if (!roomState.myReady) {
          roomState.myReady = true;
          fxApi.playReady();
          renderRoomRoster();
          return;
        }
        startDemoCountdown();
      } else {
        roomState.myReady = !roomState.myReady;
        roomState.myReady ? fxApi.playReady() : fxApi.playTap();
        renderRoomRoster();
      }
      return;
    }

    if (event.target.closest("#room-btn-cancel-countdown")) {
      cancelCountdown(true);
      return;
    }

    if (event.target.closest("#room-btn-leave-countdown")) {
      closeRoom();
    }
  });

  rootEl.addEventListener("submit", (event) => {
    if (event.target.id !== "room-chat-form") return;
    event.preventDefault();

    const input = $room("room-chat-input");
    const text = String(input?.value || "").trim().slice(0, 120);
    if (!text) return;

    roomState.chatMessages.push({
      author: `${roomState.playerNickname} (You)`,
      text,
      isMe: true,
    });
    input.value = "";
    fxApi.playPop();
    renderChat();

    if (roomState.bots.length > 0) {
      const bot = roomState.bots[Math.floor(Math.random() * roomState.bots.length)];
      const replyLines = Array.isArray(bot.chatLines) && bot.chatLines.length
        ? bot.chatLines
        : ["Nice! Ready for the next round ✨", "Cosmic Arcade vibes! 🚀"];
      const reply = replyLines[Math.floor(Math.random() * replyLines.length)];

      scheduleTimer(() => {
        if (!roomOpen) return;
        roomState.chatMessages.push({
          author: `${bot.nickname} (Demo Bot)`,
          text: reply,
          isMe: false,
        });
        const chatModal = $room("room-modal-chat");
        if (chatModal && chatModal.hidden) {
          roomState.unreadChat += 1;
        }
        renderChat();
      }, 680);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!roomOpen) return;

    if (event.key === "Escape") {
      if (roomState.countdownActive) {
        event.preventDefault();
        cancelCountdown(true);
        return;
      }
      const openModal = getOpenRoomModal();
      if (openModal) {
        event.preventDefault();
        closeRoomModal(openModal.id);
      }
      return;
    }

    if (event.key === "Tab") {
      const activeLayer = roomState.countdownActive
        ? $room("room-countdown-overlay")
        : getOpenRoomModal();
      if (!activeLayer || activeLayer.hidden) return;

      const focusables = Array.from(
        activeLayer.querySelectorAll("button:not([disabled]):not([hidden]), input:not([disabled]):not([hidden])")
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

/* --------------------------------------------------------------------------
   Public Exports
   -------------------------------------------------------------------------- */

export function initRoomController() {
  if (initialized) return;
  rootEl = document.getElementById("view-room");
  if (!rootEl) return;

  rootEl.innerHTML = buildRoomMarkup();
  renderRoomEmotes();
  bindRoomEvents();
  initialized = true;
}

export function isRoomOpen() {
  return roomOpen;
}

export function openRoom({
  mode = "host",
  roomCode = "PV7X4Q",
  nickname = "Guest Player",
  mascotId = "cyber-fox",
  gameId = "quiz_battle",
  fx = null,
  onLeave = null,
  onMascotChange = null,
} = {}) {
  initRoomController();
  if (!rootEl) return;

  clearAllTimers();

  fxApi = fx ? { ...fallbackFx, ...fx } : fallbackFx;
  onLeaveCb = typeof onLeave === "function" ? onLeave : null;
  onMascotChangeCb = typeof onMascotChange === "function" ? onMascotChange : null;

  roomState.mode = mode === "guest" ? "guest" : "host";
  roomState.code = String(roomCode || "PV7X4Q").toUpperCase().slice(0, 6);
  roomState.playerNickname = String(nickname || "Guest Player").trim() || "Guest Player";
  roomState.mascotId = getMascotById(mascotId).id;
  roomState.auraId = loadSavedAuraId();
  roomState.gameId = getGameById(gameId).id;
  roomState.myReady = roomState.mode === "host";
  roomState.unreadChat = 0;
  roomState.countdownActive = false;

  const isGuest = roomState.mode === "guest";
  roomState.bots = pickDemoBots(roomState.mascotId, 3).map((bot, idx) => ({
    ...bot,
    ready: Boolean(bot.defaultReady),
    isHost: isGuest && idx === 0,
  }));

  roomState.chatMessages = [
    {
      author: "PartyVerse Demo",
      text: "Welcome to the Local Demo Private Room. Bots below are simulated locally.",
      isMe: false,
    },
  ];

  // Hide all other views and activate full-screen Room mode
  document.querySelectorAll(".view").forEach((v) => {
    v.classList.toggle("is-active", v.id === "view-room");
  });

  rootEl.hidden = false;
  rootEl.classList.add("is-active");
  document.body.classList.add("pv-in-room");
  roomOpen = true;

  renderRoomPortal();
  renderRoomRoster();
  renderChat();

  window.scrollTo({ top: 0 });
  fxApi.playModalOpen();
}

export function closeRoom() {
  if (!roomOpen || !rootEl) return;

  clearAllTimers();
  roomState.countdownActive = false;
  roomOpen = false;

  // Close any open overlays & remove ephemeral emote pops
  ["room-modal-games", "room-modal-customize", "room-modal-chat", "room-countdown-overlay"].forEach((id) => {
    const el = $room(id);
    if (el) el.hidden = true;
  });
  rootEl.querySelectorAll(".pv-room-emote-pop").forEach((node) => node.remove());

  rootEl.classList.remove("is-active");
  rootEl.hidden = true;
  document.body.classList.remove("pv-in-room");

  fxApi.playModalClose();

  if (typeof onLeaveCb === "function") {
    const cb = onLeaveCb;
    onLeaveCb = null;
    cb();
  }
}
