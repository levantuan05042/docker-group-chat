import './lixi.css';
import { io } from 'socket.io-client';
import {
  LANTERN_SVG,
  DAO_BRANCH_SVG,
  MAI_BRANCH_SVG,
  DRAGON_PHOENIX_SVG,
  SpringBackdrop
} from './lixiFestive.js';

const ADMIN_TOKEN_KEY = 'chua_lixi_admin_token';
const ADMIN_FUND_KEY = 'chua_lixi_admin_fund';
const DEFAULT_FUND_ID = 'mac-dinh';

class LixiAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lastRattleAt = 0;
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playRattle() {
    const nowMs = performance.now();
    if (nowMs - this.lastRattleAt < 90) return;
    this.lastRattleAt = nowMs;

    const ctx = this.ensureCtx();
    if (!ctx) return;

    const hits = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < hits; i++) {
      const t = ctx.currentTime + i * 0.028;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520 + Math.random() * 420, t);
      osc.frequency.exponentialRampToValueAtTime(180 + Math.random() * 80, t + 0.04);

      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.048);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.05);
    }
  }

  playStickPop() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(980, t + 0.14);

    gain.gain.setValueAtTime(0.28, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  playFanfare() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];

    notes.forEach((freq, idx) => {
      const t = now + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.22, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.85);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.9);
    });
  }
}

function formatVND(amount) {
  return `${Number(amount).toLocaleString('vi-VN')}đ`;
}

function buildFundPlayUrl(fundId) {
  const base = `${window.location.origin}/lixi`;
  if (!fundId || fundId === DEFAULT_FUND_ID) return base;
  return `${base}?quy=${encodeURIComponent(fundId)}`;
}

function buildFundAdminUrl(fundId) {
  const base = `${window.location.origin}/lixi/admin`;
  if (!fundId || fundId === DEFAULT_FUND_ID) return '/lixi/admin';
  return `/lixi/admin?quy=${encodeURIComponent(fundId)}`;
}

function parseRouteLocation() {
  const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const parts = normalizedPath.split('/').filter(Boolean);
  let view = 'play';
  let pathFundId = '';
  if (parts.length === 2 && parts[1] === 'admin') {
    view = 'admin';
  } else if (parts.length === 2) {
    pathFundId = parts[1];
  } else if (parts.length >= 3 && parts[2] === 'admin') {
    view = 'admin';
    pathFundId = parts[1];
  }
  const queryFundId = new URLSearchParams(window.location.search).get('quy') || '';
  const hasExplicitFund = Boolean(queryFundId || pathFundId);
  const fundId = (queryFundId || pathFundId || DEFAULT_FUND_ID).trim().toLowerCase();
  return { view, fundId, hasExplicitFund };
}

class LixiApp {
  constructor(opts = {}) {
    try {
      localStorage.removeItem('chua_lixi_state_v1');
    } catch {
      // Ignore
    }

    const initial = typeof opts === 'string'
      ? { view: opts, fundId: DEFAULT_FUND_ID, hasExplicitFund: false }
      : { view: opts.view || 'play', fundId: opts.fundId || DEFAULT_FUND_ID, hasExplicitFund: Boolean(opts.hasExplicitFund) };

    this.view = initial.view === 'admin' ? 'admin' : 'play';
    this.hasExplicitFund = initial.hasExplicitFund;
    this.playFundId = initial.fundId || DEFAULT_FUND_ID;
    this.playFundName = 'Chùa Vừa Làm Vừa Tu • Xin Lộc May Mắn';
    this.fundExists = true;
    this.poolAvailable = true;

    this.audio = new LixiAudio();
    this.adminToken = sessionStorage.getItem(ADMIN_TOKEN_KEY) || '';
    this.adminFundId = sessionStorage.getItem(ADMIN_FUND_KEY) || this.playFundId;
    this.adminState = { fundId: this.adminFundId, fundName: '', mode: 'weighted', denominations: [], history: [] };
    this.adminSocket = null;
    this.authTab = 'login';

    this.shakeProgress = 0;
    this.isShaking = false;
    this.isCharging = false;
    this.isRevealing = false;
    this.holdInterval = null;
    this.decayInterval = null;
    this.autoShakeRaf = null;
    this.motionEnabled = false;
    this.hasAccelSample = false;
    this.lastMotionTime = 0;
    this.lastShakeVisualAt = 0;
    this.lastAccel = { x: 0, y: 0, z: 0 };
    this.dragActive = false;
    this.lastDragPoint = null;
    this.confettiParticles = [];
    this.confettiRaf = null;

    this.mount();
    this.bindEvents();
    this.applyView(this.view, false);
    this.startDecayLoop();
    this.tryAutoBindMotion();
  }

  mount() {
    document.documentElement.classList.add('lixi-active');
    document.body.classList.add('lixi-active');

    ['canvas-container', 'css2d-container', 'ui-overlay'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });

    const sticksMarkup = Array.from({ length: 11 }, (_, idx) => {
      const left = 10 + idx * 8.2;
      const rot = -14 + idx * 2.8;
      const height = 84 + ((idx * 17) % 18);
      return `<div class="lixi-stick" style="left:${left}px;height:${height}px;--base-rot:${rot}deg;transform:rotate(${rot}deg)"></div>`;
    }).join('');

    const root = document.createElement('div');
    root.id = 'lixi-root';
    root.className = 'lixi-page';
    root.innerHTML = `
      <canvas class="lixi-spring-bg-canvas" id="lixi-spring-bg"></canvas>
      <canvas class="lixi-confetti-canvas" id="lixi-confetti"></canvas>
      <div class="lixi-branch lixi-branch-dao">${DAO_BRANCH_SVG}</div>
      <div class="lixi-branch lixi-branch-mai">${MAI_BRANCH_SVG}</div>
      <div class="lixi-lantern lixi-lantern-left">${LANTERN_SVG('福')}</div>
      <div class="lixi-lantern lixi-lantern-right">${LANTERN_SVG('祿')}</div>
      <aside class="lixi-couplet lixi-couplet-left" id="lixi-couplet-left" aria-hidden="true">
        <span>TÂN</span><span>NIÊN</span><span>HẠNH</span><span>PHÚC</span><span>BÌNH</span><span>AN</span><span>TIẾN</span>
      </aside>
      <aside class="lixi-couplet lixi-couplet-right" id="lixi-couplet-right" aria-hidden="true">
        <span>XUÂN</span><span>NHẬT</span><span>VINH</span><span>HOA</span><span>PHÚ</span><span>QUÝ</span><span>LAI</span>
      </aside>
      <div class="lixi-shell" id="lixi-shell">
        <!-- Header for Play Screen (/lixi) -->
        <header class="lixi-header" id="lixi-header-play">
          <div class="lixi-brand">
            <div class="lixi-brand-icon">🧧</div>
            <div>
              <h1>Lắc Quẻ Lì Xì Đầu Xuân</h1>
              <p id="lixi-play-fund-subtitle">Chùa Vừa Làm Vừa Tu • Xin Lộc May Mắn</p>
            </div>
          </div>
          <div class="lixi-header-actions">
            <button id="lixi-btn-motion" class="lixi-pill-btn" title="Bật cảm biến lắc điện thoại">📱 Lắc Máy: Chờ</button>
            <button id="lixi-btn-sound" class="lixi-pill-btn active" title="Bật/Tắt âm thanh">🔊 Âm Thanh</button>
            <button id="lixi-btn-open-admin" class="lixi-lock-btn" title="Chủ quỹ đăng nhập chỉnh quỹ">🔒</button>
          </div>
        </header>

        <!-- Header for Admin Screen (/lixi/admin) -->
        <header class="lixi-header lixi-view-hidden" id="lixi-header-admin">
          <div class="lixi-brand">
            <div class="lixi-brand-icon">⚙️</div>
            <div>
              <h1 id="lixi-admin-header-title">Quản Lý Quỹ Lì Xì</h1>
              <p id="lixi-admin-header-sub">Cài Đặt Kín Mệnh Giá &amp; Theo Dõi Sổ Lộc Trực Tiếp</p>
            </div>
          </div>
          <div class="lixi-header-actions">
            <button id="lixi-btn-goto-play" class="lixi-pill-btn active">🧧 Khóa &amp; Sang Màn Lắc</button>
            <button id="lixi-btn-logout-admin" class="lixi-pill-btn">🔒 Đổi / Đăng Xuất Quỹ</button>
          </div>
        </header>

        <!-- SCREEN 1: Kid Play View (/lixi or /lixi?quy=...) -->
        <section class="lixi-card lixi-stage" id="lixi-play-view">
          <div class="lixi-spring-banner" id="lixi-play-fund-banner">🧧 Quỹ: Quỹ Lộc Xuân Chung</div>

          <div class="lixi-cylinder-zone" id="lixi-cylinder-zone" title="Kéo qua lại hoặc lắc điện thoại để xóc ống quẻ!">
            <div class="lixi-aura"></div>
            <div class="lixi-dragon-phoenix">${DRAGON_PHOENIX_SVG}</div>
            <div class="lixi-cylinder-wrap" id="lixi-cylinder-wrap">
              <div class="lixi-winning-stick" id="lixi-winning-stick">
                <span id="lixi-stick-num">08</span>
              </div>
              <div class="lixi-sticks-bundle">${sticksMarkup}</div>
              <div class="lixi-tube">
                <div class="lixi-tube-rim"></div>
                <div class="lixi-tube-badge"><span>Lộc<br/>Xuân</span></div>
                <div class="lixi-tube-band"></div>
              </div>
            </div>
          </div>

          <div class="lixi-meter-box">
            <div class="lixi-meter-label">
              <span>Độ tụ lộc khi lắc</span>
              <b id="lixi-meter-pct">0%</b>
            </div>
            <div class="lixi-meter-track">
              <div class="lixi-meter-fill" id="lixi-meter-fill"></div>
            </div>
          </div>

          <div class="lixi-controls-row">
            <button id="lixi-btn-shake" class="lixi-primary-btn">🎋 Giữ Hoặc Nhấn Để Lắc</button>
          </div>

          <div class="lixi-mode-tabs" id="lixi-mode-tabs">
            <button class="lixi-mode-tab active" data-mode="shake">🎋 Lắc Ống Quẻ</button>
            <button class="lixi-mode-tab" data-mode="pick">🧧 Chọn Bao Lì Xì</button>
          </div>

          <div class="lixi-pick-grid lixi-view-hidden" id="lixi-pick-grid">
            ${['Lộc Phát', 'An Khang', 'Thịnh Vượng', 'Vạn Sự', 'Tài Lộc', 'Như Ý'].map((label, i) => `
              <button class="lixi-env-card" data-env="${i}">
                <div class="lixi-env-flap"></div>
                <div class="lixi-env-seal">福</div>
                <div class="lixi-env-label">${label}</div>
              </button>
            `).join('')}
          </div>

          <p class="lixi-hint" id="lixi-play-hint">
            Mẹo: Nhấn hoặc giữ nút <b>Giữ Hoặc Nhấn Để Lắc</b> để tăng độ tụ lộc, <b>thả tay</b> để ống quẻ lắc &amp; rút lì xì (hoặc lắc điện thoại / kéo ống quẻ).
          </p>
        </section>

        <!-- SCREEN 2: Admin View (/lixi/admin) - Isolated per fund -->
        <main class="lixi-admin-grid lixi-view-hidden" id="lixi-admin-view">
          <!-- Share Bar -->
          <section class="lixi-card lixi-share-bar">
            <div class="lixi-share-info">
              <div class="lixi-share-title" id="lixi-share-fund-name">Quỹ Lộc Xuân</div>
              <div class="lixi-share-code">Mã quỹ riêng: <b id="lixi-share-fund-id">mac-dinh</b></div>
            </div>
            <div class="lixi-share-link-box">
              <input id="lixi-share-url-input" class="lixi-input" type="text" readonly />
              <button id="lixi-btn-copy-link" class="lixi-secondary-btn">📋 Copy Link</button>
            </div>
          </section>

          <section class="lixi-card">
            <h2 class="lixi-section-title">
              <span>⚙️ Quỹ Lì Xì &amp; Mệnh Giá</span>
              <button id="lixi-btn-reset-cfg" class="lixi-mini-btn">↺ Mặc định</button>
            </h2>

            <div class="lixi-stats-grid">
              <div class="lixi-stat-box">
                <div class="lixi-stat-label">Đã lì xì</div>
                <div class="lixi-stat-val" id="lixi-stat-count">0 lượt</div>
              </div>
              <div class="lixi-stat-box">
                <div class="lixi-stat-label">Tổng đã phát</div>
                <div class="lixi-stat-val" id="lixi-stat-total">0đ</div>
              </div>
            </div>

            <div class="lixi-mode-toggle" role="group" aria-label="Chế độ rút lì xì">
              <button id="lixi-mode-weighted" class="lixi-mode-btn">🎲 Tỷ lệ vô hạn</button>
              <button id="lixi-mode-inventory" class="lixi-mode-btn">🧧 Theo số tờ còn</button>
            </div>

            <div class="lixi-denom-list" id="lixi-denom-list"></div>

            <div class="lixi-add-row">
              <input id="lixi-custom-amount" class="lixi-input" type="number" min="1000" step="1000" placeholder="Thêm mệnh giá (VD: 30000)" />
              <button id="lixi-btn-add-denom" class="lixi-secondary-btn">+ Thêm</button>
            </div>

            <div class="lixi-pin-row">
              <div>
                <div class="lixi-denom-label" style="font-size:0.82rem;">🔐 Đổi mã PIN của quỹ này</div>
                <div class="lixi-denom-sub">Tối thiểu 4 ký tự</div>
              </div>
              <div style="display:flex;gap:6px;align-items:center;">
                <input id="lixi-admin-pin-input" class="lixi-input lixi-pin-input-sm" type="password" inputmode="numeric" maxlength="12" placeholder="PIN mới" />
                <button id="lixi-btn-save-pin" class="lixi-mini-btn">Lưu</button>
              </div>
            </div>
          </section>

          <section class="lixi-card">
            <h2 class="lixi-section-title">
              <span>📜 Sổ Lộc Đầu Xuân</span>
              <button id="lixi-btn-clear-history" class="lixi-mini-btn">🗑️ Xóa sổ</button>
            </h2>
            <div class="lixi-history-list" id="lixi-history-list"></div>
          </section>
        </main>
      </div>

      <!-- Result Overlay -->
      <div class="lixi-result-backdrop hidden" id="lixi-result-modal">
        <div class="lixi-envelope-card">
          <div class="lixi-envelope-flap" id="lixi-result-stick">Quẻ Số 08 • Đại Cát</div>
          <p class="lixi-envelope-kid">🧧 Lộc lì xì may mắn đầu xuân</p>
          <div class="lixi-amount-box">
            <div class="lixi-amount-value" id="lixi-result-amount">50.000đ</div>
            <div class="lixi-amount-tier" id="lixi-result-tier">Tấn Tài Tấn Lộc</div>
          </div>
          <p class="lixi-blessing" id="lixi-result-blessing"></p>
          <button id="lixi-btn-next" class="lixi-primary-btn" style="width:100%;">🎋 Lắc Lượt Tiếp Theo</button>
        </div>
      </div>

      <!-- Multi-Fund Auth / Create Modal -->
      <div class="lixi-result-backdrop hidden" id="lixi-pin-modal">
        <div class="lixi-pin-card">
          <h3>🔐 Quỹ Lì Xì Riêng</h3>
          <p>Mỗi gia đình/nhóm có quỹ, mệnh giá và sổ lộc riêng biệt</p>

          <div class="lixi-auth-tabs">
            <button id="lixi-tab-login" class="lixi-auth-tab active">Mở Quỹ Đã Tạo</button>
            <button id="lixi-tab-create" class="lixi-auth-tab">✨ Tạo Quỹ Mới</button>
          </div>

          <div id="lixi-pane-login" class="lixi-auth-fields">
            <input id="lixi-login-fund-input" class="lixi-input" type="text" maxlength="36" placeholder="Mã quỹ (VD: nha-bac-tuan)" />
            <input id="lixi-pin-verify-input" class="lixi-input" style="text-align:center;letter-spacing:4px;font-weight:800;" type="password" inputmode="numeric" maxlength="12" placeholder="Mã PIN quỹ" />
          </div>

          <div id="lixi-pane-create" class="lixi-auth-fields lixi-view-hidden">
            <input id="lixi-create-name-input" class="lixi-input" type="text" maxlength="50" placeholder="Tên quỹ (VD: Nhà Bác Tuấn)" />
            <input id="lixi-create-id-input" class="lixi-input" type="text" maxlength="36" placeholder="Mã quỹ tùy chọn (để trống tự tạo)" />
            <input id="lixi-create-pin-input" class="lixi-input" style="text-align:center;letter-spacing:3px;font-weight:800;" type="password" inputmode="numeric" maxlength="12" placeholder="Đặt mã PIN (tối thiểu 4 ký tự)" />
          </div>

          <div class="lixi-pin-actions">
            <button id="lixi-pin-cancel" class="lixi-secondary-btn" style="flex:1;">Đóng</button>
            <button id="lixi-pin-confirm" class="lixi-primary-btn" style="flex:1;min-width:0;padding:10px 12px;">Mở Khóa</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(root);

    const springBgCanvas = document.getElementById('lixi-spring-bg');
    if (springBgCanvas) {
      this.springBackdrop = new SpringBackdrop(springBgCanvas);
    }

    this.els = {
      shell: document.getElementById('lixi-shell'),
      headerPlay: document.getElementById('lixi-header-play'),
      headerAdmin: document.getElementById('lixi-header-admin'),
      playFundSubtitle: document.getElementById('lixi-play-fund-subtitle'),
      playFundBanner: document.getElementById('lixi-play-fund-banner'),
      btnSwitchFund: document.getElementById('lixi-btn-switch-fund'),
      adminHeaderTitle: document.getElementById('lixi-admin-header-title'),
      adminHeaderSub: document.getElementById('lixi-admin-header-sub'),
      playView: document.getElementById('lixi-play-view'),
      adminView: document.getElementById('lixi-admin-view'),
      coupletLeft: document.getElementById('lixi-couplet-left'),
      coupletRight: document.getElementById('lixi-couplet-right'),
      btnOpenAdmin: document.getElementById('lixi-btn-open-admin'),
      btnGotoPlay: document.getElementById('lixi-btn-goto-play'),
      btnLogoutAdmin: document.getElementById('lixi-btn-logout-admin'),
      shareFundName: document.getElementById('lixi-share-fund-name'),
      shareFundId: document.getElementById('lixi-share-fund-id'),
      shareUrlInput: document.getElementById('lixi-share-url-input'),
      btnCopyLink: document.getElementById('lixi-btn-copy-link'),
      zone: document.getElementById('lixi-cylinder-zone'),
      wrap: document.getElementById('lixi-cylinder-wrap'),
      winningStick: document.getElementById('lixi-winning-stick'),
      stickNum: document.getElementById('lixi-stick-num'),
      meterPct: document.getElementById('lixi-meter-pct'),
      meterFill: document.getElementById('lixi-meter-fill'),
      btnShake: document.getElementById('lixi-btn-shake'),
      playHint: document.getElementById('lixi-play-hint'),
      btnMotion: document.getElementById('lixi-btn-motion'),
      btnSound: document.getElementById('lixi-btn-sound'),
      btnResetCfg: document.getElementById('lixi-btn-reset-cfg'),
      modeWeighted: document.getElementById('lixi-mode-weighted'),
      modeInventory: document.getElementById('lixi-mode-inventory'),
      denomList: document.getElementById('lixi-denom-list'),
      customAmount: document.getElementById('lixi-custom-amount'),
      btnAddDenom: document.getElementById('lixi-btn-add-denom'),
      adminPinInput: document.getElementById('lixi-admin-pin-input'),
      btnSavePin: document.getElementById('lixi-btn-save-pin'),
      btnClearHistory: document.getElementById('lixi-btn-clear-history'),
      historyList: document.getElementById('lixi-history-list'),
      statCount: document.getElementById('lixi-stat-count'),
      statTotal: document.getElementById('lixi-stat-total'),
      modal: document.getElementById('lixi-result-modal'),
      resStick: document.getElementById('lixi-result-stick'),
      resAmount: document.getElementById('lixi-result-amount'),
      resTier: document.getElementById('lixi-result-tier'),
      resBlessing: document.getElementById('lixi-result-blessing'),
      btnNext: document.getElementById('lixi-btn-next'),
      pinModal: document.getElementById('lixi-pin-modal'),
      tabLogin: document.getElementById('lixi-tab-login'),
      tabCreate: document.getElementById('lixi-tab-create'),
      paneLogin: document.getElementById('lixi-pane-login'),
      paneCreate: document.getElementById('lixi-pane-create'),
      loginFundInput: document.getElementById('lixi-login-fund-input'),
      pinVerifyInput: document.getElementById('lixi-pin-verify-input'),
      createNameInput: document.getElementById('lixi-create-name-input'),
      createIdInput: document.getElementById('lixi-create-id-input'),
      createPinInput: document.getElementById('lixi-create-pin-input'),
      pinCancel: document.getElementById('lixi-pin-cancel'),
      pinConfirm: document.getElementById('lixi-pin-confirm'),
      confetti: document.getElementById('lixi-confetti')
    };
  }

  async apiFetch(url, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (options.body && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    if (this.adminToken && url.includes('/api/lixi/admin')) {
      headers.Authorization = `Bearer ${this.adminToken}`;
    }
    const res = await fetch(url, { ...options, headers });
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    return { ok: res.ok, status: res.status, data };
  }

  async applyView(view, pushHistory = false) {
    const targetAdmin = view === 'admin';

    if (targetAdmin) {
      if (!this.adminToken) {
        this.showAdminGateOnly();
        return;
      }
      const res = await this.apiFetch('/api/lixi/admin/state');
      if (!res.ok || !res.data) {
        this.clearAdminSession();
        this.showAdminGateOnly();
        return;
      }
      this.adminState = res.data;
      this.adminFundId = res.data.fundId;
      this.playFundId = res.data.fundId;
      sessionStorage.setItem(ADMIN_FUND_KEY, this.adminFundId);
      this.connectAdminSocket();
    } else {
      // Bare /lixi without ?quy=... -> show Login / Register Fund screen ONLY (no shake view behind)
      if (!this.hasExplicitFund && !pushHistory) {
        this.showAdminGateOnly();
        return;
      }
      this.els.pinModal.classList.add('hidden');
      this.disconnectAdminSocket();
      await this.refreshPlayStatus();
    }

    this.view = targetAdmin ? 'admin' : 'play';
    this.els.shell.classList.toggle('lixi-shell-play', !targetAdmin);
    this.els.headerPlay.classList.toggle('lixi-view-hidden', targetAdmin);
    this.els.playView.classList.toggle('lixi-view-hidden', targetAdmin);
    this.els.headerAdmin.classList.toggle('lixi-view-hidden', !targetAdmin);
    this.els.adminView.classList.toggle('lixi-view-hidden', !targetAdmin);
    this.els.coupletLeft?.classList.toggle('lixi-view-hidden', targetAdmin);
    this.els.coupletRight?.classList.toggle('lixi-view-hidden', targetAdmin);

    document.title = targetAdmin
      ? `Quản Lý: ${this.adminState.fundName || 'Quỹ Lì Xì'} • Chùa Vừa Làm Vừa Tu`
      : `${this.playFundName || 'Lắc Quẻ Lì Xì'} • Chùa Vừa Làm Vừa Tu`;

    if (pushHistory) {
      const targetUrl = targetAdmin
        ? buildFundAdminUrl(this.adminFundId)
        : (this.playFundId === DEFAULT_FUND_ID ? '/lixi' : `/lixi?quy=${encodeURIComponent(this.playFundId)}`);
      if (`${window.location.pathname}${window.location.search}` !== targetUrl) {
        window.history.pushState({ lixiView: this.view, fundId: targetAdmin ? this.adminFundId : this.playFundId }, '', targetUrl);
      }
    }

    if (targetAdmin) {
      this.renderAdminHeaderAndShare();
      this.renderConfig();
      this.renderHistory();
    }
  }

  showAdminGateOnly() {
    this.view = 'admin';
    this.els.shell.classList.remove('lixi-shell-play');
    this.els.headerPlay.classList.add('lixi-view-hidden');
    this.els.playView.classList.add('lixi-view-hidden');
    this.els.headerAdmin.classList.add('lixi-view-hidden');
    this.els.adminView.classList.add('lixi-view-hidden');
    this.els.coupletLeft?.classList.add('lixi-view-hidden');
    this.els.coupletRight?.classList.add('lixi-view-hidden');
    document.title = 'Đăng Nhập Chủ Quỹ Lì Xì • Chùa Vừa Làm Vừa Tu';
    this.openPinModal('login');
  }

  setAuthTab(tab) {
    this.authTab = tab === 'create' ? 'create' : 'login';
    const isCreate = this.authTab === 'create';
    this.els.tabLogin.classList.toggle('active', !isCreate);
    this.els.tabCreate.classList.toggle('active', isCreate);
    this.els.paneLogin.classList.toggle('lixi-view-hidden', isCreate);
    this.els.paneCreate.classList.toggle('lixi-view-hidden', !isCreate);
    this.els.pinConfirm.textContent = isCreate ? 'Tạo Quỹ Mới' : 'Mở Khóa';
  }

  openPinModal(defaultTab = 'login') {
    this.setAuthTab(defaultTab);
    this.els.loginFundInput.value = this.playFundId || DEFAULT_FUND_ID;
    this.els.pinVerifyInput.value = '';
    this.els.createNameInput.value = '';
    this.els.createIdInput.value = '';
    this.els.createPinInput.value = '';
    this.els.pinModal.classList.remove('hidden');
    setTimeout(() => {
      if (defaultTab === 'create') this.els.createNameInput.focus();
      else this.els.pinVerifyInput.focus();
    }, 50);
  }

  clearAdminSession() {
    if (this.adminToken) {
      fetch('/api/lixi/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${this.adminToken}` }
      }).catch(() => {});
    }
    this.adminToken = '';
    this.adminState = { fundId: this.playFundId, fundName: '', mode: 'weighted', denominations: [], history: [] };
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    sessionStorage.removeItem(ADMIN_FUND_KEY);
    this.disconnectAdminSocket();
  }

  connectAdminSocket() {
    if (this.adminSocket || !this.adminToken) return;
    this.adminSocket = io({ transports: ['websocket', 'polling'] });
    this.adminSocket.on('connect', () => {
      this.adminSocket.emit('joinLixiAdmin', { token: this.adminToken });
    });
    this.adminSocket.on('lixiAdminUpdated', (nextState) => {
      if (this.view === 'admin' && nextState && nextState.fundId === this.adminFundId) {
        this.adminState = nextState;
        this.renderAdminHeaderAndShare();
        this.renderConfig();
        this.renderHistory();
      }
    });
  }

  disconnectAdminSocket() {
    if (this.adminSocket) {
      this.adminSocket.disconnect();
      this.adminSocket = null;
    }
  }

  async refreshPlayStatus() {
    try {
      const res = await this.apiFetch(`/api/lixi/status?fund=${encodeURIComponent(this.playFundId)}`);
      if (res.ok && res.data) {
        this.fundExists = Boolean(res.data.exists);
        this.poolAvailable = Boolean(res.data.available);
        this.playFundName = res.data.fundName || 'Chùa Vừa Làm Vừa Tu • Xin Lộc May Mắn';
        this.els.playFundSubtitle.textContent = this.fundExists
          ? `Mã quỹ: ${this.playFundId}`
          : `Không tìm thấy quỹ "${this.playFundId}"`;
        if (this.els.playFundBanner) {
          this.els.playFundBanner.textContent = this.fundExists
            ? `🧧 Quỹ: ${this.playFundName}`
            : `❌ Không tìm thấy quỹ "${this.playFundId}"`;
        }
        this.els.btnShake.disabled = !this.fundExists;
        if (!this.fundExists) {
          this.els.btnShake.textContent = '❌ Không Tìm Thấy Quỹ Này';
          this.els.playHint.innerHTML = 'Link quỹ không tồn tại hoặc mã quỹ chưa đúng. Bấm <b>🔒</b> ở góc trên để tạo quỹ mới hoặc mở quỹ của bạn.';
        } else {
          if (!this.isCharging && !this.autoShakeRaf) {
            this.els.btnShake.textContent = '🎋 Giữ Hoặc Nhấn Để Lắc';
          }
          this.els.playHint.innerHTML = 'Mẹo: Nhấn hoặc giữ nút <b>Giữ Hoặc Nhấn Để Lắc</b> để tăng độ tụ lộc, <b>thả tay</b> để ống quẻ lắc &amp; rút lì xì (hoặc lắc điện thoại / kéo ống quẻ).';
        }
      }
    } catch {
      // Keep current state on transient error
    }
  }

  renderAdminHeaderAndShare() {
    const fId = this.adminState.fundId || this.adminFundId;
    const fName = this.adminState.fundName || 'Quỹ Lì Xì';
    this.els.adminHeaderTitle.textContent = fName;
    this.els.adminHeaderSub.textContent = `Mã quỹ: ${fId} • Theo dõi trực tiếp & tách biệt hoàn toàn`;
    this.els.shareFundName.textContent = fName;
    this.els.shareFundId.textContent = fId;
    this.els.shareUrlInput.value = buildFundPlayUrl(fId);
  }

  bindEvents() {
    window.addEventListener('popstate', () => {
      const route = parseRouteLocation();
      this.playFundId = route.fundId;
      this.applyView(route.view, false);
    });

    this.els.btnSwitchFund?.addEventListener('click', () => {
      const nextId = window.prompt('Nhập mã quỹ bạn muốn lắc (ví dụ: nha-bac-tuan):', this.playFundId);
      if (nextId === null) return;
      const clean = nextId.trim().toLowerCase();
      if (!clean) return;
      this.playFundId = clean;
      this.applyView('play', true);
    });

    if (this.els.btnOpenAdmin) {
      this.els.btnOpenAdmin.addEventListener('click', () => {
        if (this.adminToken) {
          this.applyView('admin', true);
        } else {
          this.openPinModal('login');
        }
      });
    }

    this.els.tabLogin.addEventListener('click', () => this.setAuthTab('login'));
    this.els.tabCreate.addEventListener('click', () => this.setAuthTab('create'));

    const submitAuthModal = async () => {
      if (this.authTab === 'create') {
        const fundName = (this.els.createNameInput.value || '').trim();
        const fundId = (this.els.createIdInput.value || '').trim();
        const pin = (this.els.createPinInput.value || '').trim();
        if (!fundName) {
          this.showToast('Vui lòng nhập tên quỹ lì xì');
          return;
        }
        if (pin.length < 4) {
          this.showToast('Mã PIN cần tối thiểu 4 ký tự');
          return;
        }
        this.els.pinConfirm.disabled = true;
        const res = await this.apiFetch('/api/lixi/funds', {
          method: 'POST',
          body: JSON.stringify({ fundName, fundId, pin })
        });
        this.els.pinConfirm.disabled = false;

        if (res.ok && res.data?.token) {
          this.adminToken = res.data.token;
          this.adminFundId = res.data.fundId;
          this.playFundId = res.data.fundId;
          this.adminState = res.data.state;
          sessionStorage.setItem(ADMIN_TOKEN_KEY, this.adminToken);
          sessionStorage.setItem(ADMIN_FUND_KEY, this.adminFundId);
          this.els.pinModal.classList.add('hidden');
          this.applyView('admin', true);
          this.showToast(`Đã tạo quỹ "${res.data.state.fundName}"!`);
        } else {
          this.showToast(res.data?.error || 'Không thể tạo quỹ mới');
        }
        return;
      }

      const fundId = (this.els.loginFundInput.value || '').trim() || DEFAULT_FUND_ID;
      const entered = (this.els.pinVerifyInput.value || '').trim();
      if (!entered) {
        this.showToast('Vui lòng nhập mã PIN');
        return;
      }
      this.els.pinConfirm.disabled = true;
      const res = await this.apiFetch('/api/lixi/admin/login', {
        method: 'POST',
        body: JSON.stringify({ fundId, pin: entered })
      });
      this.els.pinConfirm.disabled = false;

      if (res.ok && res.data?.token) {
        this.adminToken = res.data.token;
        this.adminFundId = res.data.fundId;
        this.playFundId = res.data.fundId;
        this.adminState = res.data.state;
        sessionStorage.setItem(ADMIN_TOKEN_KEY, this.adminToken);
        sessionStorage.setItem(ADMIN_FUND_KEY, this.adminFundId);
        this.els.pinModal.classList.add('hidden');
        this.applyView('admin', true);
      } else {
        this.showToast(res.data?.error || 'Mã quỹ hoặc mã PIN chưa đúng!');
        this.els.pinVerifyInput.select();
      }
    };

    this.els.pinConfirm.addEventListener('click', submitAuthModal);
    [this.els.pinVerifyInput, this.els.loginFundInput, this.els.createPinInput, this.els.createNameInput, this.els.createIdInput].forEach(inp => {
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') submitAuthModal();
        if (e.key === 'Escape') this.els.pinModal.classList.add('hidden');
      });
    });

    this.els.pinCancel.addEventListener('click', () => {
      this.els.pinModal.classList.add('hidden');
      this.applyView('play', true);
    });

    this.els.btnCopyLink.addEventListener('click', async () => {
      const url = this.els.shareUrlInput.value;
      try {
        await navigator.clipboard.writeText(url);
        this.showToast('Đã sao chép link lì xì gửi các cháu!');
      } catch {
        this.els.shareUrlInput.select();
        this.showToast('Hãy copy đường dẫn trong ô bên cạnh');
      }
    });

    // Lock session and jump to play screen for THIS fund
    this.els.btnGotoPlay.addEventListener('click', () => {
      const fundToPlay = this.adminFundId || this.playFundId;
      this.clearAdminSession();
      this.playFundId = fundToPlay;
      this.applyView('play', true);
      this.showToast('Đã khóa quản trị & mở màn lắc cho quỹ này');
    });

    this.els.btnLogoutAdmin.addEventListener('click', () => {
      this.clearAdminSession();
      this.applyView('play', true);
      this.showToast('Đã đăng xuất quỹ');
    });

    // Save new admin PIN
    this.els.btnSavePin.addEventListener('click', async () => {
      const newPin = (this.els.adminPinInput.value || '').trim();
      if (newPin.length < 4) {
        this.showToast('Mã PIN cần tối thiểu 4 ký tự');
        return;
      }
      await this.saveAdminConfig({ newPin });
      this.els.adminPinInput.value = '';
      this.showToast('Đã đổi mã PIN cho quỹ này');
    });

    // Sound toggle
    this.els.btnSound.addEventListener('click', () => {
      this.audio.muted = !this.audio.muted;
      this.els.btnSound.textContent = this.audio.muted ? '🔇 Đang Tắt' : '🔊 Âm Thanh';
      this.els.btnSound.classList.toggle('active', !this.audio.muted);
    });

    this.els.btnMotion.addEventListener('click', () => this.requestMotionPermission());

    // Hold/press to charge luck meter (green -> yellow -> red), release to shake & draw
    const startCharge = async (e) => {
      e.preventDefault();
      if (this.isRevealing || this.autoShakeRaf || this.isCharging) return;
      await this.refreshPlayStatus();
      if (!this.fundExists) {
        this.showToast('Không tìm thấy quỹ lì xì này!');
        return;
      }
      if (!this.poolAvailable) {
        this.showToast('Ống quẻ đã hết lộc rồi, hãy đưa máy lại cho chủ quỹ nhé!');
        return;
      }

      this.isCharging = true;
      this.els.wrap.classList.add('charging');
      this.els.btnShake.textContent = '🔥 Đang Tụ Lộc... Thả Tay Để Lắc!';
      this.shakeProgress = Math.max(this.shakeProgress, 6);
      this.updateMeter();

      if (this.holdInterval) clearInterval(this.holdInterval);
      this.holdInterval = setInterval(() => {
        if (!this.isCharging) return;
        this.shakeProgress = Math.min(100, this.shakeProgress + 1.1);
        this.updateMeter();
      }, 50);
    };

    const releaseToShake = () => {
      if (!this.isCharging) return;
      this.isCharging = false;
      if (this.holdInterval) {
        clearInterval(this.holdInterval);
        this.holdInterval = null;
      }
      this.els.wrap.classList.remove('charging');
      this.releaseAndShake(this.shakeProgress);
    };

    this.els.btnShake.addEventListener('pointerdown', startCharge);
    window.addEventListener('pointerup', releaseToShake);
    window.addEventListener('pointercancel', releaseToShake);

    // Mode switcher: Lắc Ống Quẻ vs Chọn Bao Lì Xì
    const modeTabs = document.querySelectorAll('#lixi-mode-tabs .lixi-mode-tab');
    const pickGrid = document.getElementById('lixi-pick-grid');
    const meterBox = document.querySelector('.lixi-meter-box');
    const controlsRow = document.querySelector('.lixi-controls-row');
    modeTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const mode = tab.dataset.mode;
        modeTabs.forEach(t => t.classList.toggle('active', t === tab));
        if (mode === 'pick') {
          this.els.zone?.classList.add('lixi-view-hidden');
          meterBox?.classList.add('lixi-view-hidden');
          controlsRow?.classList.add('lixi-view-hidden');
          pickGrid?.classList.remove('lixi-view-hidden');
          if (this.els.playHint) this.els.playHint.innerHTML = 'Mẹo: Chạm vào <b>1 bao lì xì</b> bất kỳ bên trên để mở lộc đầu xuân!';
        } else {
          this.els.zone?.classList.remove('lixi-view-hidden');
          meterBox?.classList.remove('lixi-view-hidden');
          controlsRow?.classList.remove('lixi-view-hidden');
          pickGrid?.classList.add('lixi-view-hidden');
          if (this.els.playHint) this.els.playHint.innerHTML = 'Mẹo: Nhấn hoặc giữ nút <b>Giữ Hoặc Nhấn Để Lắc</b> để tăng độ tụ lộc, <b>thả tay</b> để ống quẻ lắc &amp; rút lì xì (hoặc lắc điện thoại / kéo ống quẻ).';
        }
      });
    });

    document.querySelectorAll('#lixi-pick-grid .lixi-env-card').forEach((card) => {
      card.addEventListener('click', () => {
        if (this.isRevealing || this.autoShakeRaf || !this.fundExists) return;
        this.releaseAndShake(100);
      });
    });

    // Drag/shake directly on the bamboo cylinder
    this.els.zone.addEventListener('pointerdown', (e) => {
      if (this.isRevealing || this.autoShakeRaf || !this.fundExists) return;
      this.dragActive = true;
      this.lastDragPoint = { x: e.clientX, y: e.clientY };
      this.els.zone.setPointerCapture?.(e.pointerId);
      this.addShakeEnergy(8);
    });

    this.els.zone.addEventListener('pointermove', (e) => {
      if (!this.dragActive || this.isRevealing || this.autoShakeRaf || !this.lastDragPoint) return;
      const dx = e.clientX - this.lastDragPoint.x;
      const dy = e.clientY - this.lastDragPoint.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 10) {
        this.lastDragPoint = { x: e.clientX, y: e.clientY };
        this.addShakeEnergy(Math.min(18, dist * 0.28));
      }
    });

    const endDrag = () => {
      this.dragActive = false;
      this.lastDragPoint = null;
    };
    this.els.zone.addEventListener('pointerup', endDrag);
    this.els.zone.addEventListener('pointercancel', endDrag);

    // Admin mode switch
    this.els.modeWeighted.addEventListener('click', () => {
      this.saveAdminConfig({ mode: 'weighted' });
    });
    this.els.modeInventory.addEventListener('click', () => {
      this.saveAdminConfig({ mode: 'inventory' });
    });

    // Add custom denomination
    this.els.btnAddDenom.addEventListener('click', () => this.addCustomDenomination());
    this.els.customAmount.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.addCustomDenomination();
    });

    // Reset config / clear history
    this.els.btnResetCfg.addEventListener('click', async () => {
      const res = await this.apiFetch('/api/lixi/admin/reset', { method: 'POST' });
      if (res.ok && res.data) {
        this.adminState = res.data;
        this.renderConfig();
        this.showToast('Đã khôi phục bảng mệnh giá mặc định');
      }
    });

    this.els.btnClearHistory.addEventListener('click', async () => {
      const res = await this.apiFetch('/api/lixi/admin/history', { method: 'DELETE' });
      if (res.ok && res.data) {
        this.adminState = res.data;
        this.renderHistory();
        this.showToast('Đã xóa sổ lịch sử của quỹ này');
      }
    });

    // Close result modal for next turn
    this.els.btnNext.addEventListener('click', () => {
      this.els.modal.classList.add('hidden');
      this.els.winningStick.classList.remove('popped');
      this.isRevealing = false;
      this.isCharging = false;
      this.shakeProgress = 0;
      this.updateMeter();
      this.els.btnShake.disabled = false;
      this.els.btnShake.textContent = '🎋 Giữ Hoặc Nhấn Để Lắc';
      this.refreshPlayStatus();
    });
  }

  async saveAdminConfig(patch = {}) {
    const payload = {
      mode: patch.mode ?? this.adminState.mode,
      denominations: patch.denominations ?? this.adminState.denominations,
      ...(patch.newPin ? { newPin: patch.newPin } : {})
    };
    const res = await this.apiFetch('/api/lixi/admin/config', {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    if (res.status === 401) {
      this.clearAdminSession();
      this.openPinModal('login');
      return;
    }
    if (res.ok && res.data) {
      this.adminState = res.data;
      this.renderConfig();
      if (!patch.newPin) {
        this.showToast('✓ Đã lưu cấu hình quỹ');
      }
    }
  }

  tryAutoBindMotion() {
    if (!window.isSecureContext && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      this.els.btnMotion.textContent = '📱 Lắc Máy (Cần HTTPS)';
      return;
    }
    if (typeof window.DeviceMotionEvent === 'undefined') {
      this.els.btnMotion.textContent = '📱 Không Có Cảm Biến';
      return;
    }
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
      this.els.btnMotion.textContent = '📱 Bật Lắc Máy';
    } else {
      this.enableMotionListener();
    }
  }

  async requestMotionPermission() {
    if (!window.isSecureContext && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      this.showToast('Cảm biến lắc trên điện thoại cần chạy qua HTTPS (khi lên web Render sẽ lắc được ngay)!');
      return;
    }
    if (typeof window.DeviceMotionEvent === 'undefined') {
      this.showToast('Thiết bị này không hỗ trợ cảm biến lắc, hãy giữ nút hoặc kéo ống quẻ nhé!');
      return;
    }
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
      try {
        const res = await DeviceMotionEvent.requestPermission();
        if (res === 'granted') {
          this.enableMotionListener();
          this.showToast('Đã bật cảm biến lắc! Hãy lắc điện thoại như xin xăm!');
        } else {
          this.showToast('Bạn chưa cấp quyền cảm biến chuyển động');
        }
      } catch {
        this.showToast('Không thể bật cảm biến trên trình duyệt này (hãy mở bằng HTTPS / Safari)');
      }
    } else {
      this.enableMotionListener();
      this.showToast('Cảm biến lắc đã sẵn sàng — hãy lắc mạnh điện thoại!');
    }
  }

  enableMotionListener() {
    if (this.motionEnabled) return;
    this.motionEnabled = true;
    this.hasAccelSample = false;
    this.els.btnMotion.textContent = '📱 Lắc Máy: Bật';
    this.els.btnMotion.classList.add('active');

    window.addEventListener('devicemotion', (e) => {
      if (this.view !== 'play' || this.isRevealing || this.autoShakeRaf || !this.fundExists) return;

      let force = 0;
      const lin = e.acceleration;
      if (lin && typeof lin.x === 'number' && typeof lin.y === 'number' && typeof lin.z === 'number') {
        force = Math.hypot(lin.x, lin.y, lin.z);
      } else {
        const acc = e.accelerationIncludingGravity;
        if (!acc || typeof acc.x !== 'number') return;
        const x = acc.x || 0;
        const y = acc.y || 0;
        const z = acc.z || 0;
        if (!this.hasAccelSample) {
          this.lastAccel = { x, y, z };
          this.hasAccelSample = true;
          return;
        }
        force = Math.abs(x - this.lastAccel.x) + Math.abs(y - this.lastAccel.y) + Math.abs(z - this.lastAccel.z);
        this.lastAccel = { x, y, z };
      }

      const now = performance.now();
      if (force > 11 && now - this.lastMotionTime > 85) {
        this.lastMotionTime = now;
        this.addShakeEnergy(Math.min(22, Math.max(8, (force - 8) * 0.9)));
      }
    });
  }

  startDecayLoop() {
    this.decayInterval = setInterval(() => {
      if (this.view !== 'play' || this.isRevealing || this.isCharging || this.holdInterval || this.autoShakeRaf) return;
      if (this.isShaking && performance.now() - this.lastShakeVisualAt > 260) {
        this.setShakingVisual(false);
      }
      if (this.shakeProgress > 0) {
        this.shakeProgress = Math.max(0, this.shakeProgress - 2.2);
        this.updateMeter();
      }
    }, 90);
  }

  setShakingVisual(active) {
    this.isShaking = active;
    this.els.wrap.classList.toggle('shaking', active);
  }

  updateMeter() {
    const pct = Math.min(100, Math.round(this.shakeProgress));
    this.els.meterPct.textContent = `${pct}%`;
    this.els.meterFill.style.width = `${pct}%`;

    const hue = pct <= 50
      ? 128 - (pct / 50) * 80
      : 48 - ((pct - 50) / 50) * 44;
    const color = `hsl(${Math.round(hue)}, 88%, 50%)`;
    this.els.meterFill.style.backgroundColor = color;
    this.els.meterFill.style.boxShadow = pct > 0 ? `0 0 12px hsla(${Math.round(hue)}, 92%, 55%, 0.65)` : 'none';
    this.els.meterPct.style.color = pct > 0 ? color : '#fde68a';
  }

  addShakeEnergy(delta) {
    if (this.isRevealing || !this.fundExists) return;
    if (!this.poolAvailable) {
      this.showToast('Ống quẻ đã hết lộc rồi, hãy đưa máy lại cho chủ quỹ nhé!');
      this.setShakingVisual(false);
      return;
    }

    this.lastShakeVisualAt = performance.now();
    this.setShakingVisual(true);
    this.audio.playRattle();
    navigator.vibrate?.(25);
    this.shakeProgress = Math.min(100, this.shakeProgress + delta);
    this.updateMeter();

    if (this.shakeProgress >= 100) {
      this.completeShakeAndDraw();
    }
  }

  releaseAndShake(chargePct = 25) {
    if (this.isRevealing || this.autoShakeRaf) return;
    if (!this.poolAvailable || !this.fundExists) {
      this.showToast('Ống quẻ đã hết lộc rồi, hãy đưa máy lại cho chủ quỹ nhé!');
      this.els.btnShake.textContent = '🎋 Giữ Hoặc Nhấn Để Lắc';
      return;
    }

    this.els.btnShake.disabled = true;
    this.els.btnShake.textContent = '🎋 Đang Lắc Ống Quẻ...';
    const start = performance.now();
    const duration = 850 + Math.round(Math.min(100, Math.max(0, chargePct)) * 6.5);

    const step = (now) => {
      const ratio = Math.min(1, (now - start) / duration);
      this.setShakingVisual(true);
      this.audio.playRattle();

      if (ratio < 1) {
        this.autoShakeRaf = requestAnimationFrame(step);
      } else {
        this.autoShakeRaf = null;
        this.els.btnShake.disabled = false;
        this.els.btnShake.textContent = '🎋 Giữ Hoặc Nhấn Để Lắc';
        this.completeShakeAndDraw();
      }
    };
    this.autoShakeRaf = requestAnimationFrame(step);
  }

  async completeShakeAndDraw() {
    if (this.isRevealing) return;
    this.isRevealing = true;
    if (this.holdInterval) {
      clearInterval(this.holdInterval);
      this.holdInterval = null;
    }
    this.setShakingVisual(false);

    const res = await this.apiFetch('/api/lixi/draw', {
      method: 'POST',
      body: JSON.stringify({ fundId: this.playFundId })
    });

    if (!res.ok || !res.data) {
      this.isRevealing = false;
      this.poolAvailable = false;
      this.shakeProgress = 0;
      this.updateMeter();
      this.showToast('Ống quẻ đã hết lộc rồi, hãy đưa máy lại cho chủ quỹ nhé!');
      return;
    }

    const result = res.data;
    this.els.stickNum.textContent = result.stickNumber;
    this.els.winningStick.classList.add('popped');
    this.audio.playStickPop();
    navigator.vibrate?.([40, 30, 85]);

    setTimeout(() => {
      this.els.resStick.textContent = `Quẻ Số ${result.stickNumber} • ${result.tier}`;
      this.els.resAmount.textContent = formatVND(result.amount);
      this.els.resTier.textContent = result.title;
      this.els.resBlessing.textContent = result.blessing;
      this.els.modal.classList.remove('hidden');
      this.audio.playFanfare();
      this.launchConfetti();
    }, 520);
  }

  addCustomDenomination() {
    const val = parseInt(this.els.customAmount.value, 10);
    if (!Number.isFinite(val) || val < 1000) {
      this.showToast('Hãy nhập mệnh giá hợp lệ (tối thiểu 1.000đ)');
      return;
    }
    const nextList = this.adminState.denominations.map(d => ({ ...d }));
    const existing = nextList.find(d => d.amount === val);
    if (existing) {
      existing.enabled = true;
      if (this.adminState.mode === 'inventory' && existing.count <= 0) existing.count = 1;
    } else {
      nextList.push({
        id: 'c_' + Date.now(),
        amount: val,
        title: 'Lộc Tự Chọn ✨',
        enabled: true,
        weight: 10,
        count: 2
      });
    }
    this.els.customAmount.value = '';
    this.saveAdminConfig({ denominations: nextList });
    this.showToast(`Đã thêm mệnh giá ${formatVND(val)}`);
  }

  renderConfig() {
    const isInv = this.adminState.mode === 'inventory';
    this.els.modeWeighted.classList.toggle('active', !isInv);
    this.els.modeInventory.classList.toggle('active', isInv);

    this.els.denomList.innerHTML = '';
    this.adminState.denominations.forEach((denom) => {
      const row = document.createElement('div');
      row.className = `lixi-denom-row${denom.enabled ? '' : ' disabled'}`;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = !!denom.enabled;
      checkbox.addEventListener('change', () => {
        denom.enabled = checkbox.checked;
        this.saveAdminConfig();
      });

      const info = document.createElement('div');
      info.innerHTML = `
        <div class="lixi-denom-label">${formatVND(denom.amount)}</div>
        <div class="lixi-denom-sub">${this.escapeHtml(denom.title)}</div>
      `;

      const qtyLabel = document.createElement('span');
      qtyLabel.className = 'lixi-denom-sub';
      qtyLabel.textContent = isInv ? 'Số tờ:' : 'Tỷ lệ:';

      const qtyInput = document.createElement('input');
      qtyInput.type = 'number';
      qtyInput.min = '0';
      qtyInput.max = '999';
      qtyInput.className = 'lixi-qty-input';
      qtyInput.value = isInv ? (denom.count ?? 0) : (denom.weight ?? 1);
      qtyInput.addEventListener('change', () => {
        const num = Math.max(0, parseInt(qtyInput.value, 10) || 0);
        if (isInv) denom.count = num;
        else denom.weight = num;
        this.saveAdminConfig();
      });

      row.append(checkbox, info, qtyLabel, qtyInput);
      this.els.denomList.appendChild(row);
    });
  }

  renderHistory() {
    const history = this.adminState.history || [];
    const totalCount = history.length;
    const totalSum = history.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    this.els.statCount.textContent = `${totalCount} lượt`;
    this.els.statTotal.textContent = formatVND(totalSum);

    if (totalCount === 0) {
      this.els.historyList.innerHTML = '<div class="lixi-empty">Chưa có lượt lắc quẻ nào trong quỹ này.</div>';
      return;
    }

    this.els.historyList.innerHTML = history.map((item, idx) => `
      <div class="lixi-history-item">
        <div>
          <b>${this.escapeHtml(item.kidName || `Lượt #${totalCount - idx}`)}</b>
          <span style="opacity:0.72;font-size:0.75rem;"> • Quẻ #${this.escapeHtml(item.stickNumber)} (${this.escapeHtml(item.time)})</span>
        </div>
        <span class="lixi-history-amount">+${formatVND(item.amount)}</span>
      </div>
    `).join('');
  }

  launchConfetti() {
    const canvas = this.els.confetti;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#fde047', '#ef4444', '#fbbf24', '#f97316', '#fef08a'];
    this.confettiParticles = Array.from({ length: 75 }, () => ({
      x: canvas.width * (0.2 + Math.random() * 0.6),
      y: canvas.height * 0.45,
      vx: (Math.random() - 0.5) * 11,
      vy: -Math.random() * 11 - 4,
      size: 6 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.25,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1
    }));

    if (this.confettiRaf) cancelAnimationFrame(this.confettiRaf);
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      for (const p of this.confettiParticles) {
        if (p.life <= 0) continue;
        alive++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.34;
        p.rot += p.vRot;
        p.life -= 0.014;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      }
      if (alive > 0) {
        this.confettiRaf = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        this.confettiRaf = null;
      }
    };
    this.confettiRaf = requestAnimationFrame(tick);
  }

  showToast(msg) {
    const prev = document.querySelector('.lixi-toast');
    if (prev) prev.remove();
    const toast = document.createElement('div');
    toast.className = 'lixi-toast';
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2600);
  }

  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = String(str ?? '');
    return div.innerHTML;
  }
}

export function initLixiApp(opts = 'play') {
  return new LixiApp(opts);
}
