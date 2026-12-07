// Tết Spring Visuals: Đào, Mai, Đèn Lồng, Rồng Phượng Vàng Khối & Pháo Hoa Rực Rỡ

export const LANTERN_SVG = (char = '福') => `
<svg viewBox="0 0 100 175" class="lixi-lantern-svg" aria-hidden="true">
  <defs>
    <radialGradient id="lanternGlow-${char}" cx="50%" cy="44%" r="55%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.98"/>
      <stop offset="32%" stop-color="#ef4444" stop-opacity="0.98"/>
      <stop offset="78%" stop-color="#b91c1c" stop-opacity="1"/>
      <stop offset="100%" stop-color="#7f1d1d" stop-opacity="1"/>
    </radialGradient>
    <linearGradient id="goldCap-${char}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#92400e"/>
      <stop offset="50%" stop-color="#fde047"/>
      <stop offset="100%" stop-color="#92400e"/>
    </linearGradient>
  </defs>
  <line x1="50" y1="0" x2="50" y2="22" stroke="#fde047" stroke-width="3"/>
  <rect x="33" y="20" width="34" height="10" rx="4" fill="url(#goldCap-${char})" stroke="#fef08a" stroke-width="1.5"/>
  <ellipse cx="50" cy="68" rx="36" ry="40" fill="url(#lanternGlow-${char})" stroke="#fbbf24" stroke-width="2.4"/>
  <ellipse cx="50" cy="68" rx="22" ry="40" fill="none" stroke="rgba(254,240,138,0.5)" stroke-width="1.3"/>
  <ellipse cx="50" cy="68" rx="10" ry="40" fill="none" stroke="rgba(254,240,138,0.35)" stroke-width="1"/>
  <rect x="33" y="106" width="34" height="10" rx="4" fill="url(#goldCap-${char})" stroke="#fef08a" stroke-width="1.5"/>
  <circle cx="50" cy="68" r="18" fill="rgba(127,29,29,0.55)" stroke="#fde047" stroke-width="1.4"/>
  <text x="50" y="76" text-anchor="middle" fill="#fef08a" font-size="24" font-weight="900" font-family="serif">${char}</text>
  <!-- Gold & Red Tassels -->
  <circle cx="50" cy="121" r="4.5" fill="#fde047"/>
  <line x1="41" y1="122" x2="37" y2="164" stroke="#ef4444" stroke-width="2.6" stroke-linecap="round"/>
  <line x1="46" y1="124" x2="45" y2="168" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round"/>
  <line x1="50" y1="125" x2="50" y2="171" stroke="#fde047" stroke-width="2.8" stroke-linecap="round"/>
  <line x1="54" y1="124" x2="55" y2="168" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round"/>
  <line x1="59" y1="122" x2="63" y2="164" stroke="#ef4444" stroke-width="2.6" stroke-linecap="round"/>
</svg>
`;

function blossomCluster(cx, cy, petalColor, innerColor, centerColor, scale = 1) {
  const petals = [0, 72, 144, 216, 288]
    .map(deg => `
      <g transform="rotate(${deg})">
        <ellipse cx="0" cy="-10" rx="6.2" ry="9.5" fill="${petalColor}"/>
        <ellipse cx="0" cy="-7" rx="3.2" ry="5" fill="${innerColor}" opacity="0.55"/>
      </g>
    `)
    .join('');
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      ${petals}
      <circle cx="0" cy="0" r="3.8" fill="${centerColor}"/>
    </g>
  `;
}

// Cành Đào Hồng Rực Rỡ (Top-Left Corner)
export const DAO_BRANCH_SVG = `
<svg viewBox="0 0 320 260" class="lixi-branch-svg" aria-hidden="true">
  <path d="M-10,18 C55,44 108,34 168,84 C206,116 244,124 282,144" fill="none" stroke="#4a2210" stroke-width="9" stroke-linecap="round"/>
  <path d="M62,38 C88,78 90,118 114,162" fill="none" stroke="#4a2210" stroke-width="5.5" stroke-linecap="round"/>
  <path d="M132,60 C168,38 206,36 244,18" fill="none" stroke="#4a2210" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M196,104 C186,142 192,178 176,214" fill="none" stroke="#4a2210" stroke-width="3.8" stroke-linecap="round"/>
  <ellipse cx="98" cy="30" rx="12" ry="4.5" fill="#16a34a" transform="rotate(-22 98 30)"/>
  <ellipse cx="222" cy="64" rx="13" ry="4.5" fill="#22c55e" transform="rotate(24 222 64)"/>
  <ellipse cx="128" cy="136" rx="11" ry="4" fill="#15803d" transform="rotate(-38 128 136)"/>
  ${blossomCluster(46, 36, '#f472b6', '#fdf2f8', '#fde047', 1.25)}
  ${blossomCluster(114, 52, '#ec4899', '#fbcfe8', '#fef08a', 1.35)}
  ${blossomCluster(178, 36, '#f9a8d4', '#fdf2f8', '#fde047', 1.05)}
  ${blossomCluster(234, 24, '#f472b6', '#fbcfe8', '#fef08a', 0.95)}
  ${blossomCluster(86, 102, '#f9a8d4', '#fdf2f8', '#fde047', 1.1)}
  ${blossomCluster(116, 160, '#ec4899', '#fbcfe8', '#fef08a', 1.2)}
  ${blossomCluster(188, 104, '#f472b6', '#fdf2f8', '#fde047', 1.3)}
  ${blossomCluster(268, 138, '#f9a8d4', '#fbcfe8', '#fef08a', 1.05)}
  ${blossomCluster(178, 194, '#f472b6', '#fdf2f8', '#fde047', 0.98)}
  <circle cx="152" cy="74" r="5.5" fill="#ec4899"/>
  <circle cx="224" cy="118" r="5" fill="#f472b6"/>
</svg>
`;

// Cành Mai Vàng Rực Rỡ (Top-Right Corner)
export const MAI_BRANCH_SVG = `
<svg viewBox="0 0 320 260" class="lixi-branch-svg" aria-hidden="true">
  <path d="M330,18 C265,44 212,34 152,84 C114,116 76,124 38,144" fill="none" stroke="#451f0e" stroke-width="9" stroke-linecap="round"/>
  <path d="M258,38 C232,78 230,118 206,162" fill="none" stroke="#451f0e" stroke-width="5.5" stroke-linecap="round"/>
  <path d="M188,60 C152,38 114,36 76,18" fill="none" stroke="#451f0e" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M124,104 C134,142 128,178 144,214" fill="none" stroke="#451f0e" stroke-width="3.8" stroke-linecap="round"/>
  <ellipse cx="222" cy="30" rx="12" ry="4.5" fill="#65a30d" transform="rotate(22 222 30)"/>
  <ellipse cx="98" cy="64" rx="13" ry="4.5" fill="#84cc16" transform="rotate(-24 98 64)"/>
  <ellipse cx="192" cy="136" rx="11" ry="4" fill="#65a30d" transform="rotate(38 192 136)"/>
  ${blossomCluster(274, 36, '#facc15', '#fef9c3', '#dc2626', 1.25)}
  ${blossomCluster(206, 52, '#eab308', '#fef08a', '#b91c1c', 1.35)}
  ${blossomCluster(142, 36, '#fde047', '#fef9c3', '#dc2626', 1.05)}
  ${blossomCluster(86, 24, '#facc15', '#fef08a', '#b91c1c', 0.95)}
  ${blossomCluster(234, 102, '#fde047', '#fef9c3', '#dc2626', 1.1)}
  ${blossomCluster(204, 160, '#facc15', '#fef08a', '#b91c1c', 1.2)}
  ${blossomCluster(132, 104, '#fde047', '#fef9c3', '#dc2626', 1.3)}
  ${blossomCluster(52, 138, '#facc15', '#fef08a', '#b91c1c', 1.05)}
  ${blossomCluster(142, 194, '#fde047', '#fef9c3', '#dc2626', 0.98)}
  <circle cx="168" cy="74" r="5.5" fill="#facc15"/>
  <circle cx="96" cy="118" r="5" fill="#fde047"/>
</svg>
`;

// Rồng Vàng & Phượng Hoàng Chầu Ngọc (Transparent PNG Artwork)
export const DRAGON_PHOENIX_SVG = `
<img src="/lixi/dragon-phoenix.png" class="lixi-dragon-phoenix-img" alt="" aria-hidden="true" />
`;

export class SpringBackdrop {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.fireworks = [];
    this.sparks = [];
    this.petals = [];
    this.raf = null;
    this.nextFireworkAt = 0;

    this.resize();
    this.initPetals();
    window.addEventListener('resize', () => this.resize());
    this.start();
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  initPetals() {
    const count = Math.min(34, Math.max(16, Math.floor(window.innerWidth / 40)));
    this.petals = Array.from({ length: count }, () => this.makePetal(true));
  }

  makePetal(randomY = false) {
    const isMai = Math.random() > 0.48;
    return {
      x: Math.random() * this.canvas.width,
      y: randomY ? Math.random() * this.canvas.height : -16,
      size: 5 + Math.random() * 5.5,
      vy: 0.6 + Math.random() * 0.9,
      vx: (Math.random() - 0.5) * 0.75,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.015 + Math.random() * 0.02,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.03,
      color: isMai ? 'rgba(253, 224, 71, 0.88)' : 'rgba(249, 168, 212, 0.9)'
    };
  }

  spawnFirework() {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const palette = ['#fde047', '#fb7185', '#fb923c', '#facc15', '#f472b6', '#fef08a'];
    const color = palette[Math.floor(Math.random() * palette.length)];
    // Favor left & right sky areas on wide screens so fireworks frame the center UI
    const onLeft = Math.random() > 0.5;
    const x = w > 900
      ? (onLeft ? w * (0.08 + Math.random() * 0.24) : w * (0.68 + Math.random() * 0.24))
      : w * (0.14 + Math.random() * 0.72);
    const targetY = h * (0.14 + Math.random() * 0.36);

    this.fireworks.push({
      x,
      y: h * 0.94,
      targetY,
      vy: -(7.2 + Math.random() * 2.6),
      vx: (Math.random() - 0.5) * 1.2,
      color
    });
  }

  burstFirework(x, y, color) {
    const count = 38 + Math.floor(Math.random() * 18);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const speed = (i % 2 === 0 ? 2.4 : 1.3) + Math.random() * 2.8;
      this.sparks.push({
        x,
        y,
        prevX: x,
        prevY: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        life: 1,
        decay: 0.012 + Math.random() * 0.008,
        size: 2.0 + Math.random() * 2.0
      });
    }
  }

  start() {
    const tick = (now) => {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (now >= this.nextFireworkAt) {
        this.spawnFirework();
        if (w > 1000 && Math.random() > 0.45) this.spawnFirework();
        this.nextFireworkAt = now + 750 + Math.random() * 850;
      }

      // Rising rockets
      for (let i = this.fireworks.length - 1; i >= 0; i--) {
        const fw = this.fireworks[i];
        fw.x += fw.vx;
        fw.y += fw.vy;
        fw.vy += 0.085;

        ctx.save();
        ctx.shadowColor = fw.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(fw.x, fw.y, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = '#fffbeb';
        ctx.fill();
        ctx.restore();

        if (fw.y <= fw.targetY || fw.vy >= -0.8) {
          this.burstFirework(fw.x, fw.y, fw.color);
          this.fireworks.splice(i, 1);
        }
      }

      // Firework spark trails
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.prevX = s.x;
        s.prevY = s.y;
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.042;
        s.vx *= 0.982;
        s.life -= s.decay;

        if (s.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = s.life * 0.92;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.prevX, s.prevY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
        ctx.restore();
      }

      // Falling đào & mai petals
      for (let i = 0; i < this.petals.length; i++) {
        const p = this.petals[i];
        p.swayPhase += p.swaySpeed;
        p.x += p.vx + Math.sin(p.swayPhase) * 0.6;
        p.y += p.vy;
        p.rot += p.vRot;

        if (p.y > h + 20 || p.x < -30 || p.x > w + 30) {
          this.petals[i] = this.makePetal(false);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
}
