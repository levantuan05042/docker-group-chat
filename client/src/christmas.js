import './christmas.css';
import QRCode from 'qrcode';
import { getRandomChristmasWish, TOTAL_CHRISTMAS_WISHES } from './christmasWishes.js';

class ChristmasMusicPlayer {
  constructor() {
    this.ctx = null;
    this.playing = false;
    this.timer = null;
    this.step = 0;
    // Jingle Bells chorus, music-box. Eighth = 0.22s.
    const e = 0.22;
    const q = 0.44;
    const h = 0.88;
    this.melody = [
      // Jingle bells, jingle bells, jingle all the way
      { f: 659.25, b: e, c: 261.63 }, // E5
      { f: 659.25, b: e },
      { f: 659.25, b: q },
      { f: 659.25, b: e, c: 261.63 },
      { f: 659.25, b: e },
      { f: 659.25, b: q },
      { f: 659.25, b: e, c: 261.63 },
      { f: 783.99, b: e },            // G5
      { f: 523.25, b: e },            // C5
      { f: 587.33, b: e },            // D5
      { f: 659.25, b: h, c: 261.63 }, // E5
      // Oh what fun it is to ride in a one-horse open sleigh
      { f: 698.46, b: e, c: 174.61 }, // F5
      { f: 698.46, b: e },
      { f: 698.46, b: e },
      { f: 698.46, b: e },
      { f: 698.46, b: e, c: 174.61 },
      { f: 659.25, b: e },
      { f: 659.25, b: e },
      { f: 659.25, b: e },
      { f: 659.25, b: e, c: 196.00 },
      { f: 587.33, b: e },            // D5
      { f: 587.33, b: e },
      { f: 659.25, b: e },
      { f: 587.33, b: h, c: 196.00 },
      // Jingle bells, jingle bells, jingle all the way
      { f: 659.25, b: e, c: 261.63 },
      { f: 659.25, b: e },
      { f: 659.25, b: q },
      { f: 659.25, b: e, c: 261.63 },
      { f: 659.25, b: e },
      { f: 659.25, b: q },
      { f: 659.25, b: e, c: 261.63 },
      { f: 783.99, b: e },
      { f: 523.25, b: e },
      { f: 587.33, b: e },
      { f: 659.25, b: h, c: 261.63 },
      // Oh what fun it is to ride in a one-horse open sleigh
      { f: 698.46, b: e, c: 174.61 },
      { f: 698.46, b: e },
      { f: 698.46, b: e },
      { f: 698.46, b: e },
      { f: 698.46, b: e, c: 174.61 },
      { f: 659.25, b: e },
      { f: 659.25, b: e },
      { f: 659.25, b: e },
      { f: 783.99, b: e, c: 261.63 }, // G5
      { f: 783.99, b: e },
      { f: 698.46, b: e },
      { f: 587.33, b: e },
      { f: 523.25, b: h, c: 261.63 }  // C5
    ];
  }

  playNote(freq, dur, vol = 0.14) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overGain = this.ctx.createGain();
    overGain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur * 1.15);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + dur * 1.2);
    overtone.stop(now + dur * 1.2);
  }

  ensureContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) this.ctx = new AudioCtx();
    return this.ctx;
  }

  async start() {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    if (ctx.state !== 'running') return false;
    if (this.playing) return true;
    this.playing = true;
    this.scheduleNext();
    return true;
  }

  scheduleNext() {
    if (!this.playing) return;
    if (!this.ctx || this.ctx.state !== 'running') {
      this.playing = false;
      return;
    }
    const note = this.melody[this.step % this.melody.length];
    this.playNote(note.f, note.b, 0.13);
    if (note.c) this.playNote(note.c, note.b * 1.8, 0.06);
    this.step++;
    this.timer = setTimeout(() => this.scheduleNext(), Math.round(note.b * 1000));
  }

  stop() {
    this.playing = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}

function startSnowfall(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  const flakes = Array.from({ length: 130 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 1.5 + Math.random() * 3.8,
    vy: 0.7 + Math.random() * 1.6,
    vx: (Math.random() - 0.5) * 0.85,
    sway: Math.random() * Math.PI * 2,
    alpha: 0.45 + Math.random() * 0.55
  }));

  const tick = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const f of flakes) {
      f.sway += 0.02;
      f.x += f.vx + Math.sin(f.sway) * 0.35;
      f.y += f.vy;
      if (f.y > canvas.height + 10) {
        f.y = -10;
        f.x = Math.random() * canvas.width;
      }
      if (f.x < -10) f.x = canvas.width + 10;
      if (f.x > canvas.width + 10) f.x = -10;

      ctx.save();
      ctx.shadowColor = 'rgba(4, 70, 34, 0.28)';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function downloadWishImage(wish) {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1040;
  const ctx = canvas.getContext('2d');
  const logoImg = new Image();
  logoImg.src = '/giangsinh/agribank-logo.png';

  const grad = ctx.createLinearGradient(0, 0, 900, 1040);
  grad.addColorStop(0, '#e9f8ef');
  grad.addColorStop(0.42, '#fffdf8');
  grad.addColorStop(1, '#fff4e4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 900, 1040);

  ctx.strokeStyle = '#00843d';
  ctx.lineWidth = 10;
  ctx.strokeRect(28, 28, 844, 984);
  ctx.strokeStyle = '#e8b931';
  ctx.lineWidth = 3;
  ctx.strokeRect(46, 46, 808, 948);

  const finalize = () => {
    ctx.textAlign = 'center';
    if (logoImg && logoImg.complete && logoImg.naturalWidth) {
      const lh = 42;
      const lw = lh * (logoImg.naturalWidth / logoImg.naturalHeight);
      ctx.drawImage(logoImg, 450 - lw / 2, 448, lw, lh);
    }

    ctx.fillStyle = '#b42318';
    ctx.font = 'bold 24px "Be Vietnam Pro", sans-serif';
    ctx.fillText(`Lời chúc #${wish.number}  •  ${wish.category}`, 450, 518);

    ctx.fillStyle = '#14532d';
    ctx.font = 'bold 34px "Playfair Display", Georgia, serif';
    const words = wish.text.split(' ');
    const lines = [];
    let line = '';
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 740) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);

    let y = 590;
    for (const l of lines) {
      ctx.fillText(l, 450, y);
      y += 50;
    }

    ctx.fillStyle = '#0d5c32';
    ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText('Ban Ngân hàng số chúc mừng Giáng Sinh', 450, 940);
    ctx.fillStyle = '#b42318';
    ctx.font = '600 20px "Be Vietnam Pro", sans-serif';
    ctx.fillText('Merry Christmas & Happy New Year', 450, 976);

    const a = document.createElement('a');
    a.download = `loi-chuc-giang-sinh-${wish.number}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  const finalizeWhenReady = () => {
    if (!logoImg.complete) {
      logoImg.onload = finalize;
      logoImg.onerror = finalize;
      return;
    }
    finalize();
  };

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const ratio = Math.min(620 / img.width, 360 / img.height);
    const dw = img.width * ratio;
    const dh = img.height * ratio;
    ctx.drawImage(img, (900 - dw) / 2, 70, dw, dh);
    finalizeWhenReady();
  };
  img.onerror = finalizeWhenReady;
  img.src = '/giangsinh/santa-tree-reindeer.png';
}

export function initChristmasApp(mode = 'wish') {
  document.documentElement.classList.add('xmas-active');
  document.body.classList.add('xmas-active');

  ['canvas-container', 'css2d-container', 'ui-overlay'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });

  const isQrMode = mode === 'qr';
  document.title = isQrMode
    ? 'In Mã QR Giáng Sinh • Ban Ngân hàng số'
    : 'Giáng Sinh An Lành • Ban Ngân hàng số';

  const wish = getRandomChristmasWish();
  const targetUrl = `${window.location.origin}/giangsinh?v=2`;

  const lightsMarkup = Array.from({ length: 18 }, (_, i) =>
    `<span class="xmas-bulb xmas-bulb-${i % 4}" style="animation-delay:${(i * 0.18).toFixed(2)}s"></span>`
  ).join('');

  const dancingIcons = [
    { icon: '🎄', left: '4%', top: '18%', delay: '0s' },
    { icon: '🎁', left: '8%', top: '42%', delay: '0.3s' },
    { icon: '🔔', left: '5%', top: '66%', delay: '0.6s' },
    { icon: '⛄', left: '9%', top: '84%', delay: '0.9s' },
    { icon: '⭐', left: '14%', top: '28%', delay: '1.1s' },
    { icon: '🧦', left: '13%', top: '56%', delay: '0.45s' },
    { icon: '🎅', left: '92%', top: '20%', delay: '0.2s' },
    { icon: '🦌', left: '88%', top: '44%', delay: '0.55s' },
    { icon: '🎀', left: '93%', top: '68%', delay: '0.85s' },
    { icon: '🕯️', left: '86%', top: '82%', delay: '1.2s' },
    { icon: '❄️', left: '84%', top: '30%', delay: '0.7s' },
    { icon: '🍪', left: '85%', top: '58%', delay: '1.0s' }
  ];
  const dancingMarkup = dancingIcons
    .map(d => `<span class="xmas-dance-icon" style="left:${d.left};top:${d.top};animation-delay:${d.delay}">${d.icon}</span>`)
    .join('');

  const root = document.createElement('div');
  root.id = 'xmas-root';
  root.className = 'xmas-page';
  root.innerHTML = `
    <canvas class="xmas-snow-canvas" id="xmas-snow"></canvas>
    <div class="xmas-fairy-lights" aria-hidden="true">${lightsMarkup}</div>
    <div class="xmas-dancing-layer" aria-hidden="true">${dancingMarkup}</div>
    <div class="xmas-sleigh-track" aria-hidden="true">
      <div class="xmas-sleigh">
        <img src="/giangsinh/santa-sleigh.png" class="xmas-sleigh-img" alt="" />
      </div>
    </div>
    <div class="xmas-hoppers" aria-hidden="true">
      <span class="xmas-hop" style="left:3%;top:16%">🎁</span>
      <span class="xmas-hop" style="left:7%;bottom:12%;animation-delay:.35s">🔔</span>
      <span class="xmas-hop" style="right:4%;top:20%;animation-delay:.7s">⭐</span>
      <span class="xmas-hop" style="right:6%;bottom:14%;animation-delay:1.05s">⛄</span>
      <span class="xmas-hop xmas-hop-sm" style="left:18%;top:8%;animation-delay:.15s">🎀</span>
      <span class="xmas-hop xmas-hop-sm" style="right:16%;bottom:8%;animation-delay:.85s">🍬</span>
    </div>
    <div class="xmas-shell">
      <header class="xmas-header">
        <div class="xmas-brand">
          <div style="display:flex;flex-direction:column;align-items:center;gap:2px;">
            <img src="/giangsinh/agribank-logo.png" class="xmas-logo" alt="Agribank" style="height:18px;width:auto;object-fit:contain;" />
            <span style="font-size:0.68rem;font-weight:800;color:#ae1c3f;letter-spacing:0.2px;white-space:nowrap;">Ban Ngân hàng số</span>
          </div>
          <div>
            <h1>${isQrMode ? 'In Mã QR Giáng Sinh' : 'Giáng Sinh An Lành'}</h1>
            <p>Chúc mừng mùa an lành và thịnh vượng</p>
          </div>
        </div>
        <div class="xmas-actions">
          ${isQrMode
            ? ''
            : '<button id="xmas-btn-chime" class="xmas-pill">🔊 Nhạc: Chạm để nghe</button><button id="xmas-btn-save-wish" class="xmas-pill">📸 Lưu Lời Chúc</button>'
          }
        </div>
      </header>

      ${isQrMode ? `
        <section class="xmas-card">
          <div class="xmas-qr-poster" id="xmas-qr-poster">
            <img src="/giangsinh/santa-tree-reindeer.png" class="xmas-poster-art" alt="Ông già Noel, Cây thông và Tuần lộc" />
            <img src="/giangsinh/agribank-logo.png" class="xmas-logo xmas-logo-qr" alt="Agribank" />
            <h2>Merry Christmas</h2>
            <p>Quét mã để nhận lời chúc Giáng Sinh an lành</p>
            <canvas id="xmas-qr-canvas" class="xmas-qr-canvas"></canvas>
            <p>✨ Vô vàn lời chúc dành riêng cho bạn ✨</p>
          </div>

          <div class="xmas-btn-row xmas-no-print">
            <button id="xmas-btn-print" class="xmas-primary-btn">🖨️ In Mã QR Ngay</button>
            <button id="xmas-btn-download" class="xmas-pill" style="padding:12px 18px;">⬇️ Tải Ảnh QR (PNG)</button>
          </div>
        </section>
      ` : `
        <section class="xmas-card">
          <div class="xmas-ribbon">Ban Ngân hàng số chúc mừng Giáng Sinh</div>
          <div class="xmas-hero-wrap">
            <img src="/giangsinh/santa-tree-reindeer.png" class="xmas-hero-art" alt="Ông già Noel, Cây thông và Tuần lộc" />
            <div class="xmas-tree-sparkles" aria-hidden="true">
              <span class="xmas-sp xmas-sp-star" style="left:50%;top:10%">✦</span>
              <span class="xmas-sp xmas-sp-gold" style="left:47%;top:28%;animation-delay:0.2s"></span>
              <span class="xmas-sp xmas-sp-red" style="left:53%;top:36%;animation-delay:0.5s"></span>
              <span class="xmas-sp xmas-sp-blue" style="left:45%;top:48%;animation-delay:0.8s"></span>
              <span class="xmas-sp xmas-sp-gold" style="left:54%;top:54%;animation-delay:1.1s"></span>
              <span class="xmas-sp xmas-sp-green" style="left:44%;top:64%;animation-delay:0.35s"></span>
              <span class="xmas-sp xmas-sp-red" style="left:56%;top:68%;animation-delay:0.75s"></span>
              <span class="xmas-sp xmas-sp-gold" style="left:49%;top:72%;animation-delay:1.3s"></span>
            </div>
          </div>
          <div class="xmas-badge-row">
            <span class="xmas-badge" id="xmas-wish-num">Lời chúc #${wish.number}</span>
            <span class="xmas-badge green" id="xmas-wish-cat">✨ ${wish.category}</span>
          </div>
          <div style="margin:6px auto 4px;max-width:360px;">
            <input id="xmas-to-input" type="text" placeholder="✏️ Nhập tên bạn / người nhận (tùy chọn)..." style="width:100%;padding:7px 12px;border-radius:999px;border:1px solid rgba(180,83,9,0.35);background:rgba(255,255,255,0.9);color:#14532d;font-size:0.84rem;text-align:center;box-sizing:border-box;outline:none;" />
          </div>
          <div class="xmas-wish-box" id="xmas-wish-text">${wish.text}</div>
          <div class="xmas-btn-row">
            <button id="xmas-btn-next" class="xmas-primary-btn">🎁 Nhận Thêm Lời Chúc Khác</button>
          </div>
        </section>
      `}
      <footer class="xmas-footer">Agribank · Ban Ngân hàng số</footer>
    </div>
  `;

  document.body.appendChild(root);
  startSnowfall(document.getElementById('xmas-snow'));

  if (isQrMode) {
    const qrCanvas = document.getElementById('xmas-qr-canvas');
    QRCode.toCanvas(qrCanvas, targetUrl, {
      width: 240,
      margin: 2,
      color: { dark: '#14532d', light: '#ffffff' }
    }).catch(() => {});

    document.getElementById('xmas-btn-print')?.addEventListener('click', () => window.print());
    document.getElementById('xmas-btn-download')?.addEventListener('click', () => {
      if (!qrCanvas) return;
      const link = document.createElement('a');
      link.download = 'ma-qr-giang-sinh.png';
      link.href = qrCanvas.toDataURL('image/png');
      link.click();
    });
  } else {
    let currentWish = wish;
    let musicEnabled = true;
    const player = new ChristmasMusicPlayer();
    const chimeBtn = document.getElementById('xmas-btn-chime');

    const syncMusicLabel = (running) => {
      if (!chimeBtn) return;
      if (!musicEnabled) chimeBtn.textContent = '🔇 Nhạc: Tắt';
      else chimeBtn.textContent = running ? '🔊 Nhạc: Bật' : '🔊 Nhạc: Chạm để nghe';
    };

    const tryStart = () => {
      if (!musicEnabled) return Promise.resolve(false);
      return player.start().then((ok) => {
        syncMusicLabel(!!ok);
        if (ok) removeUnlock();
        return ok;
      });
    };

    const unlock = (event) => {
      if (chimeBtn && (event.target === chimeBtn || chimeBtn.contains(event.target))) return;
      tryStart();
    };
    const unlockEvents = ['pointerdown', 'touchstart', 'keydown'];
    const removeUnlock = () => {
      unlockEvents.forEach((ev) => window.removeEventListener(ev, unlock, true));
    };
    unlockEvents.forEach((ev) => window.addEventListener(ev, unlock, true));

    tryStart();
    let autoplayTries = 0;
    const autoplayRetry = setInterval(() => {
      autoplayTries += 1;
      if (!musicEnabled || player.ctx?.state === 'running' || autoplayTries > 6) {
        clearInterval(autoplayRetry);
        return;
      }
      tryStart();
    }, 600);

    chimeBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (musicEnabled && player.playing) {
        musicEnabled = false;
        player.stop();
        syncMusicLabel(false);
        return;
      }
      musicEnabled = true;
      tryStart();
    });

    const toInput = document.getElementById('xmas-to-input');
    const urlTo = new URLSearchParams(window.location.search).get('to') || '';
    if (toInput && urlTo) toInput.value = urlTo;

    const applyWishDisplay = (w) => {
      const numEl = document.getElementById('xmas-wish-num');
      const catEl = document.getElementById('xmas-wish-cat');
      const textEl = document.getElementById('xmas-wish-text');
      const recipient = (toInput?.value || '').trim();
      if (numEl) numEl.textContent = `Lời chúc #${w.number}`;
      if (catEl) catEl.textContent = `✨ ${w.category}`;
      if (textEl) {
        textEl.innerHTML = recipient
          ? `<div style="font-size:0.88rem;color:#b91c1c;font-weight:800;margin-bottom:6px;">💌 Gửi ${recipient.replace(/</g, '&lt;')} thân mến,</div>${w.text}`
          : w.text;
      }
    };
    applyWishDisplay(currentWish);
    toInput?.addEventListener('input', () => applyWishDisplay(currentWish));

    document.getElementById('xmas-btn-save-wish')?.addEventListener('click', () => {
      const recipient = (toInput?.value || '').trim();
      const wishToSave = recipient ? { ...currentWish, text: `Gửi ${recipient} thân mến,\n${currentWish.text}` } : currentWish;
      downloadWishImage(wishToSave);
    });
    document.getElementById('xmas-btn-next')?.addEventListener('click', () => {
      const next = getRandomChristmasWish();
      currentWish = next;
      const textEl = document.getElementById('xmas-wish-text');
      if (textEl) {
        textEl.style.animation = 'none';
        void textEl.offsetWidth;
        textEl.style.animation = '';
      }
      applyWishDisplay(next);
      if (musicEnabled) tryStart();
    });
  }
}
