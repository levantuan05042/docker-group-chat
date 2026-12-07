import './christmas.css';
import QRCode from 'qrcode';
import { getRandomChristmasWish, TOTAL_CHRISTMAS_WISHES } from './christmasWishes.js';

function playChristmasChime() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    // Gentle "Jingle Bells" opening motif: E5 E5 E5 - E5 E5 E5 - E5 G5 C5 D5 E5
    const notes = [
      { f: 659.25, t: 0.0, d: 0.16 },
      { f: 659.25, t: 0.18, d: 0.16 },
      { f: 659.25, t: 0.36, d: 0.32 },
      { f: 659.25, t: 0.72, d: 0.16 },
      { f: 659.25, t: 0.90, d: 0.16 },
      { f: 659.25, t: 1.08, d: 0.32 },
      { f: 659.25, t: 1.44, d: 0.16 },
      { f: 783.99, t: 1.62, d: 0.16 },
      { f: 523.25, t: 1.80, d: 0.22 },
      { f: 587.33, t: 2.04, d: 0.14 },
      { f: 659.25, t: 2.20, d: 0.45 }
    ];
    const now = ctx.currentTime;
    notes.forEach(({ f, t, d }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + t);
      gain.gain.setValueAtTime(0.001, now + t);
      gain.gain.linearRampToValueAtTime(0.18, now + t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + d + 0.02);
    });
  } catch {
    // Ignore audio errors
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

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
      ctx.fill();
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

  // Festive dark pine-green & crimson gradient background
  const grad = ctx.createLinearGradient(0, 0, 900, 1040);
  grad.addColorStop(0, '#072418');
  grad.addColorStop(0.55, '#0d3624');
  grad.addColorStop(1, '#2a0c0e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 900, 1040);

  // Gold border frame
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 852, 992);

  const finalize = () => {
    // Badge
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 26px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`🎄 Lời chúc #${wish.number}  •  ${wish.category} ✨`, 450, 510);

    // Wrapped wish text
    ctx.fillStyle = '#fef9c3';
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

    ctx.fillStyle = '#bbf7d0';
    ctx.font = '600 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText('Merry Christmas & Happy New Year ❄️', 450, 960);

    const a = document.createElement('a');
    a.download = `loi-chuc-giang-sinh-${wish.number}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const ratio = Math.min(620 / img.width, 360 / img.height);
    const dw = img.width * ratio;
    const dh = img.height * ratio;
    ctx.drawImage(img, (900 - dw) / 2, 70, dw, dh);
    finalize();
  };
  img.onerror = finalize;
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
    ? 'In Mã QR Lời Chúc Giáng Sinh • Chùa Vừa Làm Vừa Tu'
    : 'Lời Chúc Giáng Sinh An Lành • Chùa Vừa Làm Vừa Tu';

  const wish = getRandomChristmasWish();
  const targetUrl = `${window.location.origin}/giangsinh`;

  const lightsMarkup = Array.from({ length: 18 }, (_, i) =>
    `<span class="xmas-bulb xmas-bulb-${i % 4}" style="animation-delay:${(i * 0.18).toFixed(2)}s"></span>`
  ).join('');

  const root = document.createElement('div');
  root.id = 'xmas-root';
  root.className = 'xmas-page';
  root.innerHTML = `
    <canvas class="xmas-snow-canvas" id="xmas-snow"></canvas>
    <div class="xmas-fairy-lights" aria-hidden="true">${lightsMarkup}</div>
    <div class="xmas-sleigh-track" aria-hidden="true">
      <div class="xmas-sleigh">
        <img src="/giangsinh/santa-sleigh.png" class="xmas-sleigh-img" alt="" />
      </div>
    </div>
    <div class="xmas-shell">
      <header class="xmas-header">
        <div class="xmas-brand">
          <div class="xmas-brand-icon">🎄</div>
          <div>
            <h1>${isQrMode ? 'In Mã QR Giáng Sinh' : 'Giáng Sinh An Lành'}</h1>
            <p>Kho Vô Vàn Lời Chúc Noel Ngẫu Nhiên</p>
          </div>
        </div>
        <div class="xmas-actions">
          ${isQrMode
            ? ''
            : '<button id="xmas-btn-chime" class="xmas-pill">🔊 Nhạc: Bật</button><button id="xmas-btn-save-wish" class="xmas-pill">📸 Lưu Lời Chúc</button>'
          }
        </div>
      </header>

      ${isQrMode ? `
        <section class="xmas-card">
          <div class="xmas-qr-poster" id="xmas-qr-poster">
            <img src="/giangsinh/santa-tree-reindeer.png" class="xmas-poster-art" alt="Ông già Noel, Cây thông và Tuần lộc" />
            <h2>🎄 MERRY CHRISTMAS 🎅</h2>
            <p>Quét mã QR để nhận lời chúc Giáng Sinh an lành</p>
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
          <div class="xmas-ribbon">❄️ Merry Christmas • Giáng Sinh An Lành ❄️</div>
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
          <div class="xmas-wish-box" id="xmas-wish-text">${wish.text}</div>
          <div class="xmas-btn-row">
            <button id="xmas-btn-next" class="xmas-primary-btn">🎁 Nhận Thêm Lời Chúc Khác</button>
          </div>
        </section>
      `}
      <footer class="xmas-footer">✨ Nhóm Văn hóa số - Phòng Chiến Lược ✨</footer>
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
    const chimeBtn = document.getElementById('xmas-btn-chime');

    // Auto-play chime on load (and fallback on first tap if browser blocks autoplay)
    playChristmasChime();
    const unlockOnce = () => {
      if (musicEnabled) playChristmasChime();
      window.removeEventListener('pointerdown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { once: true });

    chimeBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      musicEnabled = !musicEnabled;
      chimeBtn.textContent = musicEnabled ? '🔊 Nhạc: Bật' : '🔇 Nhạc: Tắt';
      if (musicEnabled) playChristmasChime();
    });

    document.getElementById('xmas-btn-save-wish')?.addEventListener('click', () => downloadWishImage(currentWish));
    document.getElementById('xmas-btn-next')?.addEventListener('click', () => {
      const next = getRandomChristmasWish();
      currentWish = next;
      const numEl = document.getElementById('xmas-wish-num');
      const catEl = document.getElementById('xmas-wish-cat');
      const textEl = document.getElementById('xmas-wish-text');
      if (numEl) numEl.textContent = `Lời chúc #${next.number}`;
      if (catEl) catEl.textContent = `✨ ${next.category}`;
      if (textEl) {
        textEl.textContent = next.text;
        textEl.style.animation = 'none';
        void textEl.offsetWidth;
        textEl.style.animation = '';
      }
      if (musicEnabled) playChristmasChime();
    });
  }
}
