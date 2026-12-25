(() => {
  const video = document.getElementById('cameraVideo');
  const cameraSelect = document.getElementById('cameraSelect');
  const refreshCamBtn = document.getElementById('refreshCamBtn');
  const mirrorBtn = document.getElementById('mirrorBtn');
  const gridBtn = document.getElementById('gridBtn');
  const gridOverlay = document.getElementById('gridOverlay');
  const flashOverlay = document.getElementById('flashOverlay');
  const countdownOverlay = document.getElementById('countdownOverlay');
  const shotBadge = document.getElementById('shotBadge');
  const cameraError = document.getElementById('cameraError');
  const cameraErrorText = document.getElementById('cameraErrorText');
  const retryCamBtn = document.getElementById('retryCamBtn');

  const startShootBtn = document.getElementById('startShootBtn');
  const shootBtnLabel = document.getElementById('shootBtnLabel');
  const resetShotsBtn = document.getElementById('resetShotsBtn');
  const shotsTray = document.getElementById('shotsTray');

  const resultCanvas = document.getElementById('resultCanvas');
  const ctx = resultCanvas.getContext('2d');
  const downloadBtn = document.getElementById('downloadBtn');
  const qrShareBtn = document.getElementById('qrShareBtn');
  const printBtn = document.getElementById('printBtn');
  const printImage = document.getElementById('printImage');

  const captionInput = document.getElementById('captionInput');
  const fontSelect = document.getElementById('fontSelect');
  const dateToggle = document.getElementById('dateToggle');
  const radiusSlider = document.getElementById('radiusSlider');
  const paddingSlider = document.getElementById('paddingSlider');
  const stickerOverlayCanvas = document.getElementById('stickerOverlayCanvas');
  const liveDecorCanvas = document.getElementById('liveDecorCanvas');
  const stickerSizeSlider = document.getElementById('stickerSizeSlider');
  const resetStickerPosBtn = document.getElementById('resetStickerPosBtn');
  const arTrackToggle = document.getElementById('arTrackToggle');
  const arStatusText = document.getElementById('arStatusText');

  const snapCanvas = document.getElementById('snapCanvas');
  const snapLensBar = document.getElementById('snapLensBar');
  const openSnapModalBtn = document.getElementById('openSnapModalBtn');
  const snapModal = document.getElementById('snapModal');
  const closeSnapModalBtn = document.getElementById('closeSnapModalBtn');
  const snapTokenInput = document.getElementById('snapTokenInput');
  const snapGroupInput = document.getElementById('snapGroupInput');
  const saveSnapBtn = document.getElementById('saveSnapBtn');
  const disableSnapBtn = document.getElementById('disableSnapBtn');
  const snapSaveMsg = document.getElementById('snapSaveMsg');

  const openPhoneModalBtn = document.getElementById('openPhoneModalBtn');
  const toggleSidebarBtn = document.getElementById('toggleSidebarBtn');
  const workspaceEl = document.querySelector('.workspace');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const closePhoneModalBtn = document.getElementById('closePhoneModalBtn');
  const viewportWrapper = document.getElementById('viewportWrapper');
  const aiEnhanceBtn = document.getElementById('aiEnhanceBtn');
  const switchFacingBtn = document.getElementById('switchFacingBtn');
  const ringLightBtn = document.getElementById('ringLightBtn');
  const soundBtn = document.getElementById('soundBtn');
  const aiPoseBtn = document.getElementById('aiPoseBtn');
  const aiTipBanner = document.getElementById('aiTipBanner');

  const openHistoryBtn = document.getElementById('openHistoryBtn');
  const historyCount = document.getElementById('historyCount');
  const historyModal = document.getElementById('historyModal');
  const closeHistoryModalBtn = document.getElementById('closeHistoryModalBtn');
  const clearHistoryBtn = document.getElementById('clearHistoryBtn');
  const historyGrid = document.getElementById('historyGrid');
  const historyEmpty = document.getElementById('historyEmpty');

  const reviewModal = document.getElementById('reviewModal');
  const closeReviewModalBtn = document.getElementById('closeReviewModalBtn');
  const reviewImg = document.getElementById('reviewImg');
  const reviewDownloadBtn = document.getElementById('reviewDownloadBtn');
  const reviewPrintBtn = document.getElementById('reviewPrintBtn');
  const reviewDriveBtn = document.getElementById('reviewDriveBtn');
  const reviewDriveStatus = document.getElementById('reviewDriveStatus');
  const reviewQrImg = document.getElementById('reviewQrImg');
  const reviewDirectLink = document.getElementById('reviewDirectLink');
  const reviewNewShootBtn = document.getElementById('reviewNewShootBtn');

  const openDriveModalBtn = document.getElementById('openDriveModalBtn');
  const driveModal = document.getElementById('driveModal');
  const closeDriveModalBtn = document.getElementById('closeDriveModalBtn');
  const driveFolderInput = document.getElementById('driveFolderInput');
  const driveScriptInput = document.getElementById('driveScriptInput');
  const driveAutoUpload = document.getElementById('driveAutoUpload');
  const saveDriveBtn = document.getElementById('saveDriveBtn');
  const openDriveFolderLink = document.getElementById('openDriveFolderLink');
  const driveSaveMsg = document.getElementById('driveSaveMsg');
  const copyScriptBtn = document.getElementById('copyScriptBtn');
  const appsScriptCode = document.getElementById('appsScriptCode');
  const phoneModal = document.getElementById('phoneModal');
  const pairingQrImg = document.getElementById('pairingQrImg');
  const pairingUrlText = document.getElementById('pairingUrlText');
  const remoteStatusBadge = document.getElementById('remoteStatusBadge');

  const shareModal = document.getElementById('shareModal');
  const closeShareModalBtn = document.getElementById('closeShareModalBtn');
  const shareQrImg = document.getElementById('shareQrImg');
  const shareDirectLink = document.getElementById('shareDirectLink');

  const FILTER_CSS = {
    none: 'none',
    korea: 'brightness(1.09) contrast(0.95) saturate(1.12) sepia(8%)',
    bw: 'grayscale(100%) contrast(1.18)',
    noir: 'grayscale(100%) contrast(1.42) brightness(0.9)',
    vintage: 'sepia(35%) contrast(1.1) brightness(0.98) saturate(1.15)',
    fuji: 'contrast(1.06) saturate(1.14) hue-rotate(-8deg) brightness(1.04)',
    warm: 'sepia(24%) saturate(1.32) brightness(1.04)',
    cool: 'hue-rotate(14deg) saturate(1.08) contrast(1.08) brightness(1.03)',
    dreamy: 'brightness(1.1) contrast(0.9) saturate(1.18)',
    cyber: 'contrast(1.22) saturate(1.45) hue-rotate(-18deg)',
    retro90: 'sepia(45%) contrast(0.95) brightness(1.05) saturate(0.85)',
    vivid: 'contrast(1.14) saturate(1.35) brightness(1.03)'
  };

  const THEMES = {
    none: { bg: 'transparent', text: '#111827', sub: '#6b7280', border: 'transparent', style: 'none' },
    midnight: { bg: '#0f172a', text: '#f8fafc', sub: '#94a3b8', border: '#334155', style: 'double' },
    classic: { bg: '#ffffff', text: '#111827', sub: '#6b7280', border: '#d1d5db', style: 'solid' },
    glassos: { bg: 'rgba(241, 245, 249, 0.86)', bg2: 'rgba(224, 231, 255, 0.88)', text: '#0f172a', sub: '#475569', border: '#ffffff', style: 'glassos' },
    magazine: { bg: '#fafaf9', text: '#1c1917', sub: '#57534e', border: '#1c1917', style: 'magazine' },
    receipt: { bg: '#f4f4f5', text: '#18181b', sub: '#52525b', border: '#27272a', style: 'receipt' },
    aurora: { bg: '#a5f3fc', bg2: '#f0abfc', text: '#1e1b4b', sub: '#4c1d95', border: '#ffffff', style: 'aurora' },
    chrome: { bg: '#e2e8f0', bg2: '#94a3b8', text: '#0f172a', sub: '#334155', border: '#f8fafc', style: 'chrome' },
    tet2027: { bg: '#881337', bg2: '#b91c1c', text: '#fef08a', sub: '#fde047', border: '#f59e0b', style: 'tet2027' },
    noel: { bg: '#14532d', bg2: '#7f1d1d', text: '#ffffff', sub: '#bbf7d0', border: '#f8fafc', style: 'noel' },
    film: { bg: '#18181b', text: '#facc15', sub: '#a1a1aa', border: '#27272a', style: 'film' },
    sakura: { bg: '#fdf2f8', bg2: '#fbcfe8', text: '#9d174d', sub: '#db2777', border: '#f472b6', style: 'sakura' },
    gold: { bg: '#1c1917', bg2: '#292524', text: '#fbbf24', sub: '#d6d3d1', border: '#f59e0b', style: 'festive' }
  };

  const LAYOUT_COUNTS = { '1x4': 4, '2x2': 4, '1x3': 3, '1x1': 1 };

  const state = {
    stream: null,
    remoteStream: null,
    usingRemoteCam: false,
    mirrored: true,
    facingMode: 'user',
    aiEnhance: true,
    beauty: {
      smooth: true,
      blush: false,
      lip: false,
      freckles: false
    },
    soundEnabled: true,
    ringLight: false,
    countdownSec: 3,
    aspectRatio: '3:4',
    layout: '1x1',
    filter: 'none',
    effect: 'none',
    theme: 'midnight',
    cellRadius: 14,
    framePadding: 32,
    fontStyle: 'sans',
    sticker: 'none',
    stickerX: 0.5,
    stickerY: 0.28,
    stickerSize: 100,
    arTracking: true,
    arPose: null,
    shots: [],
    isShooting: false,
    roomId: Math.random().toString(36).slice(2, 8).toUpperCase(),
    ws: null,
    pc: null
  };

  // --- Audio (Web Audio API) ---
  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    return audioCtx;
  }

  function playBeep(freq = 880, dur = 0.08) {
    if (!state.soundEnabled) return;
    const ac = getAudioCtx();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  }

  function playShutterSound() {
    if (!state.soundEnabled) return;
    const ac = getAudioCtx();
    if (!ac) return;
    const bufferSize = ac.sampleRate * 0.09;
    const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }
    const noise = ac.createBufferSource();
    noise.buffer = buffer;
    const gain = ac.createGain();
    gain.gain.value = 0.25;
    noise.connect(gain);
    gain.connect(ac.destination);
    noise.start();
  }

  // --- Camera Management ---
  async function loadDevices() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoInputs = devices.filter((d) => d.kind === 'videoinput');
    const prevVal = cameraSelect.value;

    cameraSelect.innerHTML = '';
    videoInputs.forEach((dev, idx) => {
      const opt = document.createElement('option');
      opt.value = dev.deviceId;
      opt.textContent = dev.label || `Camera ${idx + 1}`;
      cameraSelect.appendChild(opt);
    });

    if (state.remoteStream) {
      const opt = document.createElement('option');
      opt.value = '__remote__';
      opt.textContent = '📱 Camera Điện Thoại (Từ xa)';
      cameraSelect.appendChild(opt);
    }

    if (prevVal && [...cameraSelect.options].some((o) => o.value === prevVal)) {
      cameraSelect.value = prevVal;
    }
  }

  async function startCamera(deviceId) {
    cameraError.classList.add('hidden');
    if (deviceId === '__remote__' && state.remoteStream) {
      state.usingRemoteCam = true;
      video.srcObject = state.remoteStream;
      applyVideoPreviewStyle();
      return;
    }

    state.usingRemoteCam = false;
    if (state.stream) {
      state.stream.getTracks().forEach((t) => t.stop());
      state.stream = null;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showCamError('Trình duyệt không hỗ trợ camera hoặc trang chưa chạy trên HTTPS / localhost.');
      return;
    }

    const constraints = {
      video: deviceId
        ? { deviceId: { exact: deviceId }, width: { ideal: 3840 }, height: { ideal: 2160 } }
        : { facingMode: state.facingMode, width: { ideal: 3840 }, height: { ideal: 2160 } },
      audio: false
    };

    try {
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      state.stream = stream;
      video.srcObject = stream;
      applyVideoPreviewStyle();
      await loadDevices();
      const track = stream.getVideoTracks()[0];
      const settings = track.getSettings ? track.getSettings() : {};
      if (settings.deviceId) {
        cameraSelect.value = settings.deviceId;
      }
    } catch (err) {
      showCamError(`Chưa kết nối được camera (${err.name || 'Lỗi quyền truy cập'}). Hãy cắm camera/webcam và cấp quyền cho trình duyệt.`);
    }
  }

  function showCamError(msg) {
    cameraErrorText.textContent = msg;
    cameraError.classList.remove('hidden');
  }

  function applyVideoPreviewStyle() {
    video.classList.toggle('mirrored', state.mirrored);
    const f = FILTER_CSS[state.filter] || 'none';
    video.style.filter = f;
    if (snapCanvas) snapCanvas.style.filter = f;
  }

  // --- Capture & Countdown ---
  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  function broadcastBoothStatus(text) {
    if (state.ws && state.ws.readyState === 1) {
      state.ws.send(JSON.stringify({ type: 'booth-status', text }));
    }
  }

  async function setTorch(enabled) {
    try {
      const track = state.stream?.getVideoTracks?.()[0];
      if (!track || !track.getCapabilities) return;
      const caps = track.getCapabilities();
      if (caps.torch) {
        await track.applyConstraints({ advanced: [{ torch: enabled }] });
      }
    } catch {}
  }

  async function runCountdown(seconds) {
    if (seconds <= 0) return;
    countdownOverlay.classList.remove('hidden');
    for (let s = seconds; s >= 1; s--) {
      countdownOverlay.textContent = String(s);
      broadcastBoothStatus(`⏳ Đếm ngược ${s}...`);
      playBeep(760, 0.08);
      await sleep(1000);
    }
    countdownOverlay.classList.add('hidden');
  }

  function triggerFlash() {
    flashOverlay.classList.add('active');
    if (!state.ringLight) setTorch(true);
    setTimeout(() => {
      flashOverlay.classList.remove('active');
      if (!state.ringLight) setTorch(false);
    }, 220);
  }

  function getTargetDimensions(ratio) {
    if (ratio === '3:4') return { w: 1800, h: 2400 };
    if (ratio === '1:1') return { w: 2000, h: 2000 };
    if (ratio === '9:16') return { w: 1440, h: 2560 };
    if (ratio === '16:9') return { w: 2560, h: 1440 };
    if (ratio === '2:3') return { w: 1600, h: 2400 };
    return { w: 2400, h: 1800 };
  }

  // Spring physics state for cute 3D swaying/bouncing
  const spring = {
    angle: 0,
    vel: 0,
    prevX: 0.5,
    prevY: 0.3,
    yaw: 0
  };

  function draw3DEllipse(ctx, x, y, rx, ry, cTop, cBot, stroke) {
    const g = ctx.createLinearGradient(x - rx * 0.4, y - ry, x + rx * 0.6, y + ry);
    g.addColorStop(0, cTop);
    g.addColorStop(1, cBot);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    // Glossy 3D specular highlight
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(x - rx * 0.28, y - ry * 0.35, rx * 0.28, ry * 0.22, -0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  // Preload photorealistic 3D studio prop PNGs
  const PHOTO_PROPS = [
    'bunny', 'bunny_L', 'bunny_R',
    'cat', 'cat_L', 'cat_R',
    'puppy', 'puppy_L', 'puppy_R',
    'glasses', 'crown', 'bow', 'santa', 'duck'
  ];
  const propImageCache = {};
  PHOTO_PROPS.forEach((name) => {
    const img = new Image();
    img.src = `/props/${name}.png?v=3`;
    propImageCache[name] = img;
  });

  function drawStickerProp(targetCtx, type, cx, cy, size, angle = 0, sway = 0, timeSec = 0, yaw = 0) {
    if (!type || type === 'none') return;
    targetCtx.save();
    targetCtx.translate(cx, cy);
    if (angle) targetCtx.rotate(angle);
    const s = size / 100;
    const yawScale = Math.max(0.65, 1 - Math.abs(yaw) * 0.35);
    targetCtx.scale(s * yawScale, s);

    targetCtx.shadowColor = 'rgba(0, 0, 0, 0.38)';
    targetCtx.shadowBlur = 14;
    targetCtx.shadowOffsetY = 6;

    const bob = Math.sin(timeSec * 3.4) * 3.5;

    // Separate left & right ears (no ugly headband hoop!) for TikTok-style head hugging
    const earL = propImageCache[`${type}_L`];
    const earR = propImageCache[`${type}_R`];
    if (earL && earR && earL.complete && earR.complete && earL.naturalWidth > 0 && earR.naturalWidth > 0) {
      const earW = type === 'bunny' ? 46 : 54;
      const spreadX = type === 'puppy' ? 58 : 42;
      const baseY = type === 'puppy' ? 14 : -14;

      [[-spreadX, earL, 1], [spreadX, earR, -1]].forEach(([ox, img, side]) => {
        const earH = earW * (img.naturalHeight / img.naturalWidth);
        targetCtx.save();
        targetCtx.translate(ox, baseY + bob * 0.6);
        targetCtx.rotate(sway * 1.15 + Math.sin(timeSec * 3.4 + side) * 0.05);
        targetCtx.drawImage(img, -earW / 2, -earH * 0.72, earW, earH);
        targetCtx.restore();
      });
      targetCtx.restore();
      return;
    }

    // Use real photorealistic 3D PNG if available
    const photoImg = propImageCache[type];
    if (photoImg && photoImg.complete && photoImg.naturalWidth > 0) {
      const targetW = type === 'glasses' ? 108 : type === 'duck' ? 88 : 132;
      const targetH = targetW * (photoImg.naturalHeight / photoImg.naturalWidth);
      const yOffset = type === 'glasses' ? 0 : -targetH * 0.35 + bob;
      targetCtx.rotate(sway * 0.75 + Math.sin(timeSec * 2.8) * 0.03);
      targetCtx.drawImage(photoImg, -targetW / 2, -targetH / 2 + yOffset, targetW, targetH);
      targetCtx.restore();
      return;
    }

    if (type === 'bunny') {
      [[-34, -0.18, 1], [34, 0.18, -1]].forEach(([ox, baseRot, side]) => {
        targetCtx.save();
        targetCtx.translate(ox, 0);
        targetCtx.rotate(baseRot + sway * 1.35 + Math.sin(timeSec * 4 + side) * 0.08);
        draw3DEllipse(targetCtx, 0, -46, 19, 58, '#ffffff', '#e2e8f0', '#f472b6');
        draw3DEllipse(targetCtx, 0, -43, 9.5, 39, '#fbcfe8', '#f472b6');
        targetCtx.restore();
      });
    } else if (type === 'cat') {
      [[-42, -1], [42, 1]].forEach(([ox, dir]) => {
        targetCtx.save();
        targetCtx.translate(ox, 0);
        targetCtx.rotate(sway * 0.65 + Math.sin(timeSec * 3.8 + dir) * 0.04);
        const g = targetCtx.createLinearGradient(-20, -48, 20, 16);
        g.addColorStop(0, '#3f3f46');
        g.addColorStop(1, '#09090b');
        targetCtx.fillStyle = g;
        targetCtx.strokeStyle = '#f472b6';
        targetCtx.lineWidth = 3;
        targetCtx.beginPath();
        targetCtx.moveTo(-25 * dir, 15);
        targetCtx.quadraticCurveTo(0, -58, 25 * dir, 15);
        targetCtx.closePath();
        targetCtx.fill();
        targetCtx.stroke();
        draw3DEllipse(targetCtx, 0, -10, 10, 18, '#fbcfe8', '#ec4899');
        targetCtx.restore();
      });
    } else if (type === 'puppy') {
      [[-50, 0.25, 1], [50, -0.25, -1]].forEach(([ox, baseRot, side]) => {
        targetCtx.save();
        targetCtx.translate(ox, 8);
        targetCtx.rotate(baseRot + sway * 1.6 + Math.sin(timeSec * 3.5 + side) * 0.1);
        draw3DEllipse(targetCtx, 0, 26, 22, 48, '#f59e0b', '#92400e', '#78350f');
        draw3DEllipse(targetCtx, 0, 28, 11, 30, '#fde68a', '#d97706');
        targetCtx.restore();
      });
    } else if (type === 'panda') {
      [[-46, -1], [46, 1]].forEach(([ox, dir]) => {
        targetCtx.save();
        targetCtx.translate(ox, -6);
        targetCtx.rotate(sway * 0.5 + Math.sin(timeSec * 3.2 + dir) * 0.05);
        draw3DEllipse(targetCtx, 0, 0, 24, 24, '#3f3f46', '#09090b', '#e4e4e7');
        targetCtx.restore();
      });
    } else if (type === 'bear') {
      [[-46, -1], [46, 1]].forEach(([ox, dir]) => {
        targetCtx.save();
        targetCtx.translate(ox, -6);
        targetCtx.rotate(sway * 0.5 + Math.sin(timeSec * 3.2 + dir) * 0.05);
        draw3DEllipse(targetCtx, 0, 0, 25, 25, '#d97706', '#78350f', '#fde68a');
        draw3DEllipse(targetCtx, 0, 2, 12, 12, '#fef3c7', '#f59e0b');
        targetCtx.restore();
      });
    } else if (type === 'frog') {
      // Cute 3D frog eyes headband
      [[-32, -1], [32, 1]].forEach(([ox, dir]) => {
        targetCtx.save();
        targetCtx.translate(ox, -10 + bob * 0.6);
        targetCtx.rotate(sway * 0.5);
        draw3DEllipse(targetCtx, 0, 0, 24, 24, '#84cc16', '#3f6212');
        draw3DEllipse(targetCtx, 0, -2, 15, 15, '#ffffff', '#e2e8f0');
        draw3DEllipse(targetCtx, dir * 2, -2, 7, 8, '#18181b', '#000000');
        targetCtx.restore();
      });
    } else if (type === 'duck') {
      // Bouncing 3D little yellow duck sitting on head
      targetCtx.save();
      targetCtx.translate(0, -18 + bob * 1.4);
      targetCtx.rotate(sway * 0.9);
      draw3DEllipse(targetCtx, 0, 6, 30, 24, '#fef08a', '#eab308');
      draw3DEllipse(targetCtx, 0, -22, 22, 20, '#fef08a', '#facc15');
      // Beak
      draw3DEllipse(targetCtx, 0, -16, 10, 6, '#fb923c', '#ea580c');
      // Cute eyes & blush
      targetCtx.fillStyle = '#18181b';
      [-9, 9].forEach((ex) => {
        targetCtx.beginPath();
        targetCtx.arc(ex, -25, 3.2, 0, Math.PI * 2);
        targetCtx.fill();
      });
      targetCtx.fillStyle = 'rgba(244, 63, 94, 0.5)';
      [-14, 14].forEach((bx) => {
        targetCtx.beginPath();
        targetCtx.arc(bx, -19, 4.5, 0, Math.PI * 2);
        targetCtx.fill();
      });
      targetCtx.restore();
    } else if (type === 'halo') {
      targetCtx.save();
      targetCtx.translate(0, -34 + bob * 1.5);
      targetCtx.rotate(sway * 0.4);
      targetCtx.shadowColor = '#fde047';
      targetCtx.shadowBlur = 22;
      const g = targetCtx.createLinearGradient(-50, -12, 50, 12);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.5, '#f59e0b');
      g.addColorStop(1, '#fef08a');
      targetCtx.strokeStyle = g;
      targetCtx.lineWidth = 10;
      targetCtx.beginPath();
      targetCtx.ellipse(0, 0, 48, 13, 0, 0, Math.PI * 2);
      targetCtx.stroke();
      targetCtx.restore();
    } else if (type === 'devil') {
      [[-36, -0.35, -1], [36, 0.35, 1]].forEach(([ox, rot, dir]) => {
        targetCtx.save();
        targetCtx.translate(ox, -6);
        targetCtx.rotate(rot + sway * 0.6);
        const g = targetCtx.createLinearGradient(0, -45, 0, 15);
        g.addColorStop(0, '#fb7185');
        g.addColorStop(1, '#991b1b');
        targetCtx.fillStyle = g;
        targetCtx.beginPath();
        targetCtx.moveTo(-14, 14);
        targetCtx.quadraticCurveTo(dir * 16, -24, dir * 6, -46);
        targetCtx.quadraticCurveTo(-dir * 8, -22, 14, 14);
        targetCtx.closePath();
        targetCtx.fill();
        targetCtx.restore();
      });
    } else if (type === 'bow') {
      targetCtx.save();
      targetCtx.translate(0, -10 + bob * 0.8);
      targetCtx.rotate(sway * 1.1);
      // Swaying ribbons
      [-1, 1].forEach((dir) => {
        targetCtx.save();
        targetCtx.rotate(dir * 0.3 + Math.sin(timeSec * 4 + dir) * 0.08);
        draw3DEllipse(targetCtx, dir * 16, 22, 10, 22, '#f9a8d4', '#db2777');
        targetCtx.restore();
      });
      draw3DEllipse(targetCtx, -28, 0, 28, 20, '#fbcfe8', '#ec4899');
      draw3DEllipse(targetCtx, 28, 0, 28, 20, '#fbcfe8', '#ec4899');
      draw3DEllipse(targetCtx, 0, 0, 12, 12, '#fdf2f8', '#db2777');
      targetCtx.restore();
    } else if (type === 'crown') {
      targetCtx.save();
      targetCtx.translate(0, -16 + bob);
      targetCtx.rotate(sway * 0.6);
      const g = targetCtx.createLinearGradient(-45, -40, 45, 20);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.5, '#f59e0b');
      g.addColorStop(1, '#b45309');
      targetCtx.fillStyle = g;
      targetCtx.beginPath();
      targetCtx.moveTo(-42, 18);
      targetCtx.lineTo(-48, -26);
      targetCtx.lineTo(-20, -4);
      targetCtx.lineTo(0, -40);
      targetCtx.lineTo(20, -4);
      targetCtx.lineTo(48, -26);
      targetCtx.lineTo(42, 18);
      targetCtx.closePath();
      targetCtx.fill();
      // Sparkling gems
      [[-24, 4, '#ec4899'], [0, -2, '#38bdf8'], [24, 4, '#ec4899']].forEach(([gx, gy, gc]) => {
        draw3DEllipse(targetCtx, gx, gy, 5.5, 5.5, '#ffffff', gc);
      });
      targetCtx.restore();
    } else if (type === 'whiskers') {
      // 3D Blush + pink nose + swaying whiskers
      [-48, 48].forEach((bx) => {
        const bg = targetCtx.createRadialGradient(bx, 10, 2, bx, 10, 22);
        bg.addColorStop(0, 'rgba(251, 113, 133, 0.75)');
        bg.addColorStop(1, 'rgba(251, 113, 133, 0)');
        targetCtx.fillStyle = bg;
        targetCtx.beginPath();
        targetCtx.arc(bx, 10, 22, 0, Math.PI * 2);
        targetCtx.fill();
      });
      draw3DEllipse(targetCtx, 0, 0, 11, 8, '#fda4af', '#e11d48');
      targetCtx.strokeStyle = '#ffffff';
      targetCtx.lineWidth = 3.5;
      targetCtx.lineCap = 'round';
      [-1, 1].forEach((dir) => {
        [-12, 0, 12].forEach((dy, idx) => {
          targetCtx.beginPath();
          targetCtx.moveTo(dir * 24, dy);
          targetCtx.lineTo(dir * 80, dy + (idx - 1) * 10 + Math.sin(timeSec * 5 + idx) * 3);
          targetCtx.stroke();
        });
      });
    } else if (type === 'blush') {
      // Kawaii glowing cheeks + floating mini 3D hearts
      [-52, 52].forEach((bx, idx) => {
        const bg = targetCtx.createRadialGradient(bx, 6, 2, bx, 6, 26);
        bg.addColorStop(0, 'rgba(244, 114, 182, 0.85)');
        bg.addColorStop(1, 'rgba(244, 114, 182, 0)');
        targetCtx.fillStyle = bg;
        targetCtx.beginPath();
        targetCtx.arc(bx, 6, 26, 0, Math.PI * 2);
        targetCtx.fill();

        const hy = -10 + Math.sin(timeSec * 4 + idx * 2) * 6;
        targetCtx.font = '24px "Segoe UI Emoji", sans-serif';
        targetCtx.textAlign = 'center';
        targetCtx.fillText('💖', bx, hy);
      });
    } else if (type === 'glasses') {
      targetCtx.save();
      targetCtx.rotate(sway * 0.25);
      [-38, 38].forEach((lx) => {
        const lg = targetCtx.createLinearGradient(lx - 26, -20, lx + 26, 20);
        lg.addColorStop(0, '#1e293b');
        lg.addColorStop(1, '#020617');
        targetCtx.fillStyle = lg;
        targetCtx.strokeStyle = '#f8fafc';
        targetCtx.lineWidth = 4;
        targetCtx.beginPath();
        targetCtx.roundRect(lx - 28, -20, 56, 36, 12);
        targetCtx.fill();
        targetCtx.stroke();
        // Lens glare
        targetCtx.fillStyle = 'rgba(255,255,255,0.28)';
        targetCtx.beginPath();
        targetCtx.moveTo(lx - 18, -14);
        targetCtx.lineTo(lx - 4, -14);
        targetCtx.lineTo(lx - 18, 8);
        targetCtx.closePath();
        targetCtx.fill();
      });
      targetCtx.strokeStyle = '#f8fafc';
      targetCtx.lineWidth = 4;
      targetCtx.beginPath();
      targetCtx.moveTo(-10, -6);
      targetCtx.lineTo(10, -6);
      targetCtx.stroke();
      targetCtx.restore();
    } else if (type === 'santa') {
      targetCtx.save();
      targetCtx.translate(0, -10);
      targetCtx.rotate(sway * 0.7);
      // Red plush cone
      const rg = targetCtx.createLinearGradient(-45, -60, 45, 10);
      rg.addColorStop(0, '#ef4444');
      rg.addColorStop(1, '#991b1b');
      targetCtx.fillStyle = rg;
      targetCtx.beginPath();
      targetCtx.moveTo(-48, 12);
      targetCtx.quadraticCurveTo(-10, -68, 36 + Math.sin(timeSec * 3.5) * 6, -48);
      targetCtx.quadraticCurveTo(38, -12, 48, 12);
      targetCtx.closePath();
      targetCtx.fill();
      // White fluffy trim
      draw3DEllipse(targetCtx, 0, 14, 52, 13, '#ffffff', '#e2e8f0');
      // Swaying pom-pom
      draw3DEllipse(targetCtx, 38 + Math.sin(timeSec * 3.5) * 8, -46 + bob, 14, 14, '#ffffff', '#cbd5e1');
      targetCtx.restore();
    }
    targetCtx.restore();
  }

  function drawBeautyMakeup(targetCtx, w, h, lms, isComposite = false) {
    if (!lms) return;
    const { blush, lip, freckles } = state.beauty;
    if (!blush && !lip && !freckles) return;

    // Apples of the cheeks (landmarks 50 & 280), NOT outer ears (116 & 345)
    const leftCheek = mapRawLandmarkToViewport(lms[50]);
    const rightCheek = mapRawLandmarkToViewport(lms[280]);
    const leftEdge = mapRawLandmarkToViewport(lms[234]);
    const rightEdge = mapRawLandmarkToViewport(lms[454]);
    const faceW = Math.hypot(rightEdge.x - leftEdge.x, rightEdge.y - leftEdge.y) * w;
    const noseBridge = mapRawLandmarkToViewport(lms[195]);

    targetCtx.save();
    if (isComposite) {
      targetCtx.globalCompositeOperation = 'soft-light';
    }

    if (blush) {
      const r = Math.max(14, faceW * 0.17);
      [leftCheek, rightCheek].forEach((c) => {
        const cx = c.x * w;
        const cy = c.y * h;
        const g = targetCtx.createRadialGradient(cx, cy, 2, cx, cy, r);
        g.addColorStop(0, 'rgba(255, 110, 130, 0.34)');
        g.addColorStop(0.55, 'rgba(255, 130, 145, 0.14)');
        g.addColorStop(1, 'rgba(255, 130, 145, 0)');
        targetCtx.fillStyle = g;
        targetCtx.beginPath();
        targetCtx.arc(cx, cy, r, 0, Math.PI * 2);
        targetCtx.fill();
      });
    }

    if (freckles) {
      targetCtx.save();
      if (isComposite) targetCtx.globalCompositeOperation = 'multiply';
      targetCtx.fillStyle = 'rgba(120, 68, 42, 0.22)';
      const spread = faceW * 0.24;
      const nx = noseBridge.x * w;
      const ny = noseBridge.y * h + faceW * 0.04;
      const dotR = Math.max(0.9, faceW * 0.0045);
      const dots = [
        [-0.85, 0.12], [-0.68, 0.02], [-0.52, 0.16], [-0.36, 0.06], [-0.14, -0.02],
        [0.14, 0.0], [0.38, 0.07], [0.55, 0.14], [0.7, 0.01], [0.85, 0.11]
      ];
      dots.forEach(([dx, dy]) => {
        targetCtx.beginPath();
        targetCtx.arc(nx + dx * spread, ny + dy * spread, dotR, 0, Math.PI * 2);
        targetCtx.fill();
      });
      targetCtx.restore();
    }

    if (lip) {
      targetCtx.save();
      targetCtx.filter = `blur(${Math.max(2, Math.round(faceW * 0.012))}px)`;
      const outerLipIdx = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146];
      const innerLipIdx = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95];
      targetCtx.fillStyle = 'rgba(215, 55, 85, 0.34)';
      targetCtx.beginPath();
      outerLipIdx.forEach((id, i) => {
        const pt = mapRawLandmarkToViewport(lms[id]);
        if (i === 0) targetCtx.moveTo(pt.x * w, pt.y * h);
        else targetCtx.lineTo(pt.x * w, pt.y * h);
      });
      targetCtx.closePath();
      innerLipIdx.forEach((id, i) => {
        const pt = mapRawLandmarkToViewport(lms[id]);
        if (i === 0) targetCtx.moveTo(pt.x * w, pt.y * h);
        else targetCtx.lineTo(pt.x * w, pt.y * h);
      });
      targetCtx.closePath();
      targetCtx.fill('evenodd');
      targetCtx.restore();
    }
    targetCtx.restore();
  }

  function renderStickerOverlay() {
    const rect = viewportWrapper.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    if (stickerOverlayCanvas.width !== w || stickerOverlayCanvas.height !== h) {
      stickerOverlayCanvas.width = w;
      stickerOverlayCanvas.height = h;
    }
    const octx = stickerOverlayCanvas.getContext('2d');
    octx.clearRect(0, 0, w, h);
    if (state.arLandmarks) {
      drawBeautyMakeup(octx, w, h, state.arLandmarks);
    }

    if (state.sticker !== 'none') {
      const timeSec = performance.now() / 1000;
      const scaleFactor = w / 380;
      if (state.arTracking && state.arPose) {
        drawStickerProp(
          octx,
          state.sticker,
          state.arPose.x * w,
          state.arPose.y * h,
          state.arPose.size * w * (state.stickerSize / 100),
          state.arPose.angle,
          spring.angle,
          timeSec,
          spring.yaw
        );
      } else {
        drawStickerProp(
          octx,
          state.sticker,
          state.stickerX * w,
          state.stickerY * h,
          state.stickerSize * scaleFactor,
          0,
          Math.sin(timeSec * 3) * 0.08,
          timeSec,
          0
        );
      }
    }
  }

  // --- TikTok-style Real-time Face AR (MediaPipe FaceLandmarker) ---
  let faceLandmarker = null;
  let faceModelLoading = false;
  let arRafId = null;

  async function initFaceLandmarker() {
    if (faceLandmarker || faceModelLoading) return;
    faceModelLoading = true;
    if (arStatusText) arStatusText.textContent = '⏳ Đang tải AI nhận diện khuôn mặt...';
    try {
      const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');
      const fileset = await vision.FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
      );
      faceLandmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
          delegate: 'GPU'
        },
        runningMode: 'VIDEO',
        numFaces: 1
      });
      if (arStatusText) arStatusText.textContent = '✅ AI đang tự động bám theo khuôn mặt bạn!';
      startARLoop();
    } catch (err) {
      if (arStatusText) {
        arStatusText.textContent = '⚠️ Chưa tải được AI bám mặt (bạn có thể kéo thả icon thủ công).';
      }
    } finally {
      faceModelLoading = false;
    }
  }

  function mapRawLandmarkToViewport(lm) {
    const vw = video.videoWidth || 1280;
    const vh = video.videoHeight || 960;
    const { w, h } = getTargetDimensions(state.aspectRatio);
    const videoRatio = vw / vh;
    const targetRatio = w / h;

    let vx = lm.x;
    let vy = lm.y;
    if (videoRatio > targetRatio) {
      const sw = vh * targetRatio;
      const sx = (vw - sw) / 2;
      vx = (lm.x * vw - sx) / sw;
    } else {
      const sh = vw / targetRatio;
      const sy = (vh - sh) / 2;
      vy = (lm.y * vh - sy) / sh;
    }
    if (state.mirrored) {
      vx = 1 - vx;
    }
    return { x: vx, y: vy };
  }

  function startARLoop() {
    if (arRafId) cancelAnimationFrame(arRafId);
    const tick = () => {
      const needsFaceAR =
        (state.sticker !== 'none' && state.arTracking) ||
        state.beauty.blush ||
        state.beauty.lip ||
        state.beauty.freckles;

      if (needsFaceAR && faceLandmarker && video.readyState >= 2) {
        try {
          const res = faceLandmarker.detectForVideo(video, performance.now());
          const lms = res?.faceLandmarks?.[0];
          state.arLandmarks = lms || null;
          if (lms && state.sticker !== 'none' && state.arTracking) {
            const leftEye = mapRawLandmarkToViewport(lms[33]);
            const rightEye = mapRawLandmarkToViewport(lms[263]);
            const forehead = mapRawLandmarkToViewport(lms[10]);
            const chin = mapRawLandmarkToViewport(lms[152]);
            const nose = mapRawLandmarkToViewport(lms[1]);
            const lip = mapRawLandmarkToViewport(lms[13]);
            const leftCheek = mapRawLandmarkToViewport(lms[234]);
            const rightCheek = mapRawLandmarkToViewport(lms[454]);

            const dx = rightEye.x - leftEye.x;
            const dy = rightEye.y - leftEye.y;
            let angle = Math.atan2(dy, dx);
            if (state.mirrored) {
              // Because leftEye/rightEye swapped horizontally when mirrored
              angle = Math.atan2(leftEye.y - rightEye.y, leftEye.x - rightEye.x);
            }

            const faceW = Math.hypot(rightCheek.x - leftCheek.x, rightCheek.y - leftCheek.y);
            const faceH = Math.hypot(chin.x - forehead.x, chin.y - forehead.y);

            let px = forehead.x;
            let py = forehead.y;
            let sizeRatio = faceW * 0.85;

            const headProps = ['bunny', 'cat', 'puppy', 'panda', 'bear', 'frog', 'duck', 'halo', 'devil', 'bow', 'crown', 'santa'];
            if (headProps.includes(state.sticker)) {
              const upX = Math.sin(angle);
              const upY = -Math.cos(angle);
              const isSplitEars = ['bunny', 'cat', 'puppy'].includes(state.sticker);
              const offset = faceH * (isSplitEars ? 0.22 : 0.42);
              px = forehead.x + upX * offset;
              py = forehead.y + upY * offset;
              sizeRatio = faceW * 0.95;
            } else if (state.sticker === 'glasses') {
              px = (leftEye.x + rightEye.x) / 2;
              py = (leftEye.y + rightEye.y) / 2;
              sizeRatio = faceW * 0.95;
            } else if (state.sticker === 'whiskers' || state.sticker === 'blush') {
              px = nose.x;
              py = nose.y;
              sizeRatio = faceW * 0.92;
            }

            // Spring-damper physics for natural swaying when head moves
            const dxMove = px - spring.prevX;
            spring.prevX = px;
            spring.vel += (-dxMove * 18 - spring.angle * 0.18);
            spring.vel *= 0.82;
            spring.angle = Math.max(-0.45, Math.min(0.45, spring.angle + spring.vel));
            spring.yaw = Math.max(-1, Math.min(1, (nose.x - (leftCheek.x + rightCheek.x) / 2) / (faceW * 0.35 || 0.1)));

            state.arPose = { x: px, y: py, size: sizeRatio, angle };
          } else {
            state.arPose = null;
          }
        } catch {}
      }
      if (needsFaceAR) {
        renderStickerOverlay();
        arRafId = requestAnimationFrame(tick);
      } else {
        arRafId = null;
      }
    };
    arRafId = requestAnimationFrame(tick);
  }

  function captureFrameFromVideo() {
    const useSnap = snapState.active && snapCanvas.width > 0 && snapCanvas.height > 0;
    const sourceEl = useSnap ? snapCanvas : video;
    const vw = (useSnap ? snapCanvas.width : video.videoWidth) || 1280;
    const vh = (useSnap ? snapCanvas.height : video.videoHeight) || 960;
    const { w, h } = getTargetDimensions(state.aspectRatio);

    const temp = document.createElement('canvas');
    temp.width = w;
    temp.height = h;
    const tctx = temp.getContext('2d');

    // Exact object-fit: cover crop matching the WYSIWYG viewport
    const videoRatio = vw / vh;
    const targetRatio = w / h;
    let sx = 0;
    let sy = 0;
    let sw = vw;
    let sh = vh;

    if (videoRatio > targetRatio) {
      sw = vh * targetRatio;
      sx = (vw - sw) / 2;
    } else {
      sh = vw / targetRatio;
      sy = (vh - sh) / 2;
    }

    tctx.save();
    if (!useSnap && state.mirrored) {
      tctx.translate(w, 0);
      tctx.scale(-1, 1);
    }
    if (state.aiEnhance) {
      tctx.filter = 'brightness(1.06) contrast(1.04) saturate(1.08)';
    }
    tctx.drawImage(sourceEl, sx, sy, sw, sh, 0, 0, w, h);
    tctx.restore();

    if (state.arLandmarks) {
      drawBeautyMakeup(tctx, w, h, state.arLandmarks, true);
    }

    if (state.sticker !== 'none') {
      const scaleFactor = w / 380;
      if (state.arTracking && state.arPose) {
        drawStickerProp(
          tctx,
          state.sticker,
          state.arPose.x * w,
          state.arPose.y * h,
          state.arPose.size * w * (state.stickerSize / 100),
          state.arPose.angle,
          spring.angle,
          performance.now() / 1000,
          spring.yaw
        );
      } else {
        drawStickerProp(tctx, state.sticker, state.stickerX * w, state.stickerY * h, state.stickerSize * scaleFactor, 0, 0, performance.now() / 1000, 0);
      }
    }

    return temp.toDataURL('image/png');
  }

  const AI_POSES = [
    '✌️ Giơ tay chữ V + nghiêng đầu nhẹ 15°',
    '🫶 Tạo hình trái tim bằng hai tay trước ngực',
    '😎 Chống cằm cực ngầu, nhìn thẳng ống kính',
    '🤩 Cười thật tươi + nháy một mắt tinh nghịch',
    '🫰 Bắn tim mini + quay góc mặt 3/4',
    '🙌 Hai tay tạo khung chữ nhật quanh mặt'
  ];

  function analyzeLightingAndSuggestPose() {
    let lightText = 'Ánh sáng ổn định';
    if (video.videoWidth > 0) {
      const probe = document.createElement('canvas');
      probe.width = 64;
      probe.height = 48;
      const pctx = probe.getContext('2d');
      pctx.drawImage(video, 0, 0, 64, 48);
      const data = pctx.getImageData(0, 0, 64, 48).data;
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) {
        sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      }
      const avg = sum / (data.length / 4);
      if (avg < 70) lightText = 'Hơi thiếu sáng (bật thêm đèn nhé!)';
      else if (avg > 205) lightText = 'Hơi chói sáng (giảm đèn nền)';
      else lightText = 'Ánh sáng studio rất đẹp!';
    }
    const pose = AI_POSES[Math.floor(Math.random() * AI_POSES.length)];
    aiTipBanner.textContent = `🤖 ${lightText} • Gợi ý: ${pose}`;
    aiTipBanner.classList.remove('hidden');
    clearTimeout(aiTipBanner._timer);
    aiTipBanner._timer = setTimeout(() => aiTipBanner.classList.add('hidden'), 6000);
  }

  async function captureSingleAt(index) {
    const total = LAYOUT_COUNTS[state.layout];
    shotBadge.textContent = `Tấm ${index + 1} / ${total}`;
    shotBadge.classList.remove('hidden');

    await runCountdown(state.countdownSec);
    playShutterSound();
    triggerFlash();

    const dataUrl = captureFrameFromVideo();
    state.shots[index] = dataUrl;
    renderShotsTray();
    await renderComposite();
    shotBadge.classList.add('hidden');
  }

  async function startBurstShoot() {
    if (state.isShooting) return;
    if (!video.srcObject) {
      showCamError('Chưa có nguồn camera. Hãy kết nối camera hoặc điện thoại trước.');
      return;
    }

    state.isShooting = true;
    startShootBtn.disabled = true;
    resetShotsBtn.disabled = true;

    const total = LAYOUT_COUNTS[state.layout];
    state.shots = new Array(total).fill(null);
    renderShotsTray();

    for (let i = 0; i < total; i++) {
      await captureSingleAt(i);
      if (i < total - 1) {
        await sleep(700);
      }
    }

    saveCurrentToHistory();
    state.isShooting = false;
    startShootBtn.disabled = false;
    resetShotsBtn.disabled = false;

    const finalDataUrl = resultCanvas.toDataURL('image/png');
    const fastUploadUrl = resultCanvas.toDataURL('image/jpeg', 0.92);
    broadcastBoothStatus('📸 Đã chụp xong! Đang gửi ảnh...');
    openReviewModal(finalDataUrl, true, fastUploadUrl);
  }

  function renderShotsTray() {
    if (!shotsTray) return;
    const total = LAYOUT_COUNTS[state.layout];
    shotsTray.style.gridTemplateColumns = `repeat(${total}, 1fr)`;
    shotsTray.innerHTML = '';

    for (let i = 0; i < total; i++) {
      const cell = document.createElement('div');
      cell.className = 'shot-thumb';
      if (state.shots[i]) {
        const img = document.createElement('img');
        img.src = state.shots[i];
        img.style.filter = FILTER_CSS[state.filter] || 'none';
        cell.appendChild(img);

        const btn = document.createElement('button');
        btn.className = 'retake-mini';
        btn.textContent = 'Chụp lại';
        btn.onclick = async () => {
          if (state.isShooting) return;
          state.isShooting = true;
          startShootBtn.disabled = true;
          await captureSingleAt(i);
          state.isShooting = false;
          startShootBtn.disabled = false;
        };
        cell.appendChild(btn);
      } else {
        cell.textContent = `Ảnh ${i + 1}`;
      }
      shotsTray.appendChild(cell);
    }
  }

  // --- Composite Rendering ---
  function drawSparkleStar(ctx, x, y, r, color = '#ffffff') {
    ctx.save();
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = r * 1.8;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fill();
    ctx.restore();
  }

  function drawVectorBlossom(ctx, x, y, r, petalColor = '#fda4af', centerColor = '#fef08a') {
    ctx.save();
    ctx.translate(x, y);
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 5);
      const g = ctx.createRadialGradient(0, -r * 0.45, 1, 0, -r * 0.45, r * 0.65);
      g.addColorStop(0, '#fff1f2');
      g.addColorStop(1, petalColor);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.52, r * 0.34, r * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = centerColor;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawVectorLantern(ctx, x, y, s = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    // Hanging string
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(0, -12);
    ctx.stroke();
    // Red silk lantern body
    const lg = ctx.createRadialGradient(-4, -2, 2, 0, 0, 16);
    lg.addColorStop(0, '#fb7185');
    lg.addColorStop(1, '#991b1b');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    // Gold caps & tassel
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-7, -15, 14, 3);
    ctx.fillRect(-7, 12, 14, 3);
    ctx.strokeStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(0, 15);
    ctx.lineTo(0, 26);
    ctx.stroke();
    ctx.restore();
  }

  function drawVectorSnowflake(ctx, x, y, r, color = '#ffffff') {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(-r * 0.28, -r * 0.78);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(r * 0.28, -r * 0.78);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function addInnerMaskSubpath(ctx, x, y, w, h, shape) {
    if (shape === 'arch') {
      const archR = w / 2;
      ctx.moveTo(x, y + h - 14);
      ctx.lineTo(x, y + archR);
      ctx.arc(x + archR, y + archR, archR, Math.PI, 0, false);
      ctx.lineTo(x + w, y + h - 14);
      ctx.quadraticCurveTo(x + w, y + h, x + w - 14, y + h);
      ctx.lineTo(x + 14, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - 14);
      ctx.closePath();
    } else if (shape === 'chamfer') {
      const c = Math.min(w, h) * 0.11;
      ctx.moveTo(x + c, y);
      ctx.lineTo(x + w - c, y);
      ctx.lineTo(x + w, y + c);
      ctx.lineTo(x + w, y + h - c);
      ctx.lineTo(x + w - c, y + h);
      ctx.lineTo(x + c, y + h);
      ctx.lineTo(x, y + h - c);
      ctx.lineTo(x, y + c);
      ctx.closePath();
    } else if (shape === 'scallop') {
      const r = 18;
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.roundRect(x, y, w, h, 18);
    }
  }

  function drawFrameDecor(targetCtx, rawW, rawH, theme, timeSec = 0) {
    targetCtx.save();
    const s = Math.max(0.5, rawW / 490);
    targetCtx.scale(s, s);
    const w = rawW / s;
    const h = rawH / s;
    const pulse = 0.65 + 0.35 * Math.sin(timeSec * 3.2);

    if (theme.style === 'film') {
      targetCtx.fillStyle = '#f4f4f5';
      const holeW = 10;
      const holeH = 15;
      for (let y = 18; y < h - 22; y += 28) {
        targetCtx.beginPath();
        targetCtx.roundRect(7, y, holeW, holeH, 3);
        targetCtx.roundRect(w - 7 - holeW, y, holeW, holeH, 3);
        targetCtx.fill();
      }
      targetCtx.fillStyle = '#facc15';
      targetCtx.font = '700 11px "Consolas", monospace';
      targetCtx.textAlign = 'center';
      targetCtx.fillText('KODAK PORTRA 400 • 01A', w / 2, h - 10);
    } else if (theme.style === 'neon') {
      const grad = targetCtx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#ec4899');
      grad.addColorStop(0.5, '#a855f7');
      grad.addColorStop(1, '#22d3ee');
      targetCtx.shadowColor = '#ec4899';
      targetCtx.shadowBlur = 18 * pulse + 6;
      targetCtx.strokeStyle = grad;
      targetCtx.lineWidth = 4;
      targetCtx.beginPath();
      addInnerMaskSubpath(targetCtx, 16, 16, w - 32, h - 42, 'chamfer');
      targetCtx.stroke();

      targetCtx.shadowBlur = 4;
      targetCtx.strokeStyle = 'rgba(255,255,255,0.85)';
      targetCtx.lineWidth = 1.2;
      targetCtx.stroke();

      [[20, 20], [w - 20, 20], [20, h - 30], [w - 20, h - 30]].forEach(([sx, sy], i) => {
        drawSparkleStar(targetCtx, sx, sy, 7 + (i % 2) * 3 * pulse, '#67e8f9');
      });
    } else if (theme.style === 'tet2027') {
      // Gold arch trim + vector peach blossom branches + hanging silk lanterns
      const g = targetCtx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.5, '#f59e0b');
      g.addColorStop(1, '#fde047');
      targetCtx.shadowColor = '#f59e0b';
      targetCtx.shadowBlur = 10;
      targetCtx.strokeStyle = g;
      targetCtx.lineWidth = 3.5;
      targetCtx.beginPath();
      addInnerMaskSubpath(targetCtx, 16, 18, w - 32, h - 54, 'arch');
      targetCtx.stroke();

      // Vector peach blossom branches
      targetCtx.save();
      targetCtx.shadowBlur = 0;
      targetCtx.strokeStyle = '#78350f';
      targetCtx.lineWidth = 3.5;
      targetCtx.lineCap = 'round';
      targetCtx.beginPath();
      targetCtx.moveTo(6, 95);
      targetCtx.quadraticCurveTo(32, 48, 86, 22);
      targetCtx.moveTo(w - 6, 95);
      targetCtx.quadraticCurveTo(w - 32, 48, w - 86, 22);
      targetCtx.stroke();
      targetCtx.restore();

      // Blooming 5-petal peach blossoms
      drawVectorBlossom(targetCtx, 28, 62, 13, '#fb7185');
      drawVectorBlossom(targetCtx, 52, 38, 15, '#fda4af');
      drawVectorBlossom(targetCtx, 82, 24, 11, '#f43f5e');
      drawVectorBlossom(targetCtx, w - 28, 62, 13, '#fb7185');
      drawVectorBlossom(targetCtx, w - 52, 38, 15, '#fda4af');
      drawVectorBlossom(targetCtx, w - 82, 24, 11, '#f43f5e');

      // Hanging silk lanterns
      drawVectorLantern(targetCtx, 24, 108, 0.85);
      drawVectorLantern(targetCtx, w - 24, 108, 0.85);

      for (let i = 0; i < 10; i++) {
        const sx = i % 2 === 0 ? 12 : w - 12;
        const sy = 140 + ((i * 57) % Math.max(40, h - 180));
        drawSparkleStar(targetCtx, sx, sy, 4 + ((i + Math.floor(timeSec * 3)) % 3) * 2, '#fef08a');
      }

      targetCtx.fillStyle = '#fef08a';
      targetCtx.font = '800 13px "Outfit", sans-serif';
      targetCtx.textAlign = 'center';
      targetCtx.fillText('CHÚC MỪNG NĂM MỚI • 2027', w / 2, h - 14);
    } else if (theme.style === 'noel') {
      targetCtx.shadowColor = '#bae6fd';
      targetCtx.shadowBlur = 10;
      targetCtx.strokeStyle = '#ffffff';
      targetCtx.lineWidth = 3.5;
      targetCtx.setLineDash([12, 8]);
      targetCtx.beginPath();
      addInnerMaskSubpath(targetCtx, 16, 18, w - 32, h - 54, 'scallop');
      targetCtx.stroke();
      targetCtx.setLineDash([]);

      drawVectorSnowflake(targetCtx, 26, 28, 13, '#ffffff');
      drawVectorSnowflake(targetCtx, w - 26, 28, 13, '#ffffff');
      drawVectorSnowflake(targetCtx, 26, h - 32, 11, '#e0f2fe');
      drawVectorSnowflake(targetCtx, w - 26, h - 32, 11, '#e0f2fe');

      for (let i = 0; i < 12; i++) {
        const sx = i % 2 === 0 ? 12 : w - 12;
        const sy = 60 + ((i * 63) % Math.max(40, h - 110));
        drawSparkleStar(targetCtx, sx, sy, 4 + ((i + Math.floor(timeSec * 4)) % 3) * 2, '#e0f2fe');
      }

      targetCtx.fillStyle = '#ffffff';
      targetCtx.font = '800 13px "Outfit", sans-serif';
      targetCtx.textAlign = 'center';
      targetCtx.fillText('MERRY CHRISTMAS', w / 2, h - 14);
    } else if (theme.style === 'sakura') {
      targetCtx.strokeStyle = '#f472b6';
      targetCtx.lineWidth = 2.5;
      targetCtx.beginPath();
      addInnerMaskSubpath(targetCtx, 16, 18, w - 32, h - 50, 'arch');
      targetCtx.stroke();
      drawVectorBlossom(targetCtx, 28, 34, 15, '#f9a8d4', '#fef08a');
      drawVectorBlossom(targetCtx, 54, 22, 11, '#fbcfe8', '#fef08a');
      drawVectorBlossom(targetCtx, w - 28, 34, 15, '#f9a8d4', '#fef08a');
      drawVectorBlossom(targetCtx, w - 34, h - 26, 13, '#f472b6', '#fef08a');
      drawVectorBlossom(targetCtx, 34, h - 26, 13, '#f472b6', '#fef08a');
    } else if (theme.style === 'festive') {
      const g = targetCtx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.5, '#f59e0b');
      g.addColorStop(1, '#ffffff');
      targetCtx.strokeStyle = g;
      targetCtx.lineWidth = 3.5;
      targetCtx.beginPath();
      addInnerMaskSubpath(targetCtx, 16, 16, w - 32, h - 46, 'chamfer');
      targetCtx.stroke();
      [[22, 22], [w - 22, 22], [22, h - 34], [w - 22, h - 34]].forEach(([cx, cy], idx) => {
        drawSparkleStar(targetCtx, cx, cy, 7 + ((idx + Math.floor(timeSec * 3)) % 2) * 3, '#fef08a');
      });
    } else if (theme.style === 'glassos') {
      // Sleek iOS/macOS Camera HUD frame
      targetCtx.strokeStyle = 'rgba(255,255,255,0.95)';
      targetCtx.lineWidth = 2;
      targetCtx.beginPath();
      addInnerMaskSubpath(targetCtx, 16, 16, w - 32, h - 48, 'round');
      targetCtx.stroke();
      // Top REC dot + 4K badge
      targetCtx.fillStyle = '#ef4444';
      targetCtx.beginPath();
      targetCtx.arc(28, 28, 4.5, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.fillStyle = '#0f172a';
      targetCtx.font = '800 11px "Outfit", sans-serif';
      targetCtx.textAlign = 'left';
      targetCtx.fillText('REC • 4K STUDIO', 38, 32);
      targetCtx.textAlign = 'right';
      targetCtx.fillStyle = '#475569';
      targetCtx.fillText('1.0×', w - 24, 32);
    } else if (theme.style === 'magazine') {
      // High-fashion editorial cover + barcode
      targetCtx.strokeStyle = '#1c1917';
      targetCtx.lineWidth = 2;
      targetCtx.strokeRect(14, 36, w - 28, h - 78);
      targetCtx.fillStyle = '#1c1917';
      targetCtx.font = '800 20px Georgia, serif';
      targetCtx.textAlign = 'center';
      targetCtx.fillText('VĂN HÓA SỐ', w / 2, 26);
      targetCtx.font = '700 10px "Plus Jakarta Sans", sans-serif';
      targetCtx.textAlign = 'left';
      targetCtx.fillText('ISSUE NO. 2027 • SPECIAL EDITION', 16, h - 18);
      // Mini barcode on bottom right
      for (let bx = w - 68, i = 0; bx < w - 16; bx += 4, i++) {
        targetCtx.fillRect(bx, h - 30, i % 3 === 0 ? 2.5 : 1.2, 16);
      }
    } else if (theme.style === 'receipt') {
      // Gen-Z Thermal Receipt style
      targetCtx.strokeStyle = '#27272a';
      targetCtx.lineWidth = 1.5;
      targetCtx.setLineDash([4, 4]);
      targetCtx.strokeRect(14, 30, w - 28, h - 74);
      targetCtx.setLineDash([]);
      targetCtx.fillStyle = '#18181b';
      targetCtx.font = '700 11px "Consolas", monospace';
      targetCtx.textAlign = 'center';
      targetCtx.fillText('*** RECEIPT • PHOTOBOOTH ***', w / 2, 20);
      targetCtx.fillText('THANK YOU • 100% CUTE', w / 2, h - 22);
      for (let bx = w / 2 - 40, i = 0; bx < w / 2 + 40; bx += 3.5, i++) {
        targetCtx.fillRect(bx, h - 15, i % 2 === 0 ? 2 : 1, 9);
      }
    } else if (theme.style === 'aurora') {
      targetCtx.strokeStyle = 'rgba(255,255,255,0.9)';
      targetCtx.lineWidth = 3;
      targetCtx.beginPath();
      addInnerMaskSubpath(targetCtx, 16, 16, w - 32, h - 46, 'arch');
      targetCtx.stroke();
      for (let i = 0; i < 10; i++) {
        const sx = i % 2 === 0 ? 12 : w - 12;
        const sy = 40 + ((i * 63) % Math.max(40, h - 90));
        drawSparkleStar(targetCtx, sx, sy, 4 + ((i + Math.floor(timeSec * 3)) % 3) * 2, '#ffffff');
      }
    } else if (theme.style === 'chrome') {
      // Y2K Liquid Silver Chrome
      const cg = targetCtx.createLinearGradient(0, 0, w, h);
      cg.addColorStop(0, '#ffffff');
      cg.addColorStop(0.5, '#64748b');
      cg.addColorStop(1, '#f8fafc');
      targetCtx.strokeStyle = cg;
      targetCtx.lineWidth = 3.5;
      targetCtx.beginPath();
      addInnerMaskSubpath(targetCtx, 16, 16, w - 32, h - 46, 'chamfer');
      targetCtx.stroke();
      [[22, 22], [w - 22, 22], [22, h - 32], [w - 22, h - 32]].forEach(([cx, cy], idx) => {
        drawSparkleStar(targetCtx, cx, cy, 8 + ((idx + Math.floor(timeSec * 3)) % 2) * 3, '#ffffff');
      });
    } else {
      targetCtx.strokeStyle = theme.border;
      targetCtx.lineWidth = 2;
      targetCtx.beginPath();
      addInnerMaskSubpath(targetCtx, 14, 14, w - 28, h - 48, 'round');
      targetCtx.stroke();
    }
    targetCtx.restore();
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function drawCover(targetCtx, img, x, y, w, h, filterCss) {
    targetCtx.save();
    targetCtx.beginPath();
    const r = state.cellRadius;
    targetCtx.roundRect(x, y, w, h, r);
    targetCtx.clip();

    targetCtx.filter = filterCss || 'none';

    const imgRatio = img.width / img.height;
    const boxRatio = w / h;
    let dw = w;
    let dh = h;
    let dx = x;
    let dy = y;

    if (imgRatio > boxRatio) {
      dw = h * imgRatio;
      dx = x - (dw - w) / 2;
    } else {
      dh = w / imgRatio;
      dy = y - (dh - h) / 2;
    }

    targetCtx.drawImage(img, dx, dy, dw, dh);
    targetCtx.filter = 'none';

    drawPhotoEffect(targetCtx, x, y, w, h, state.effect);

    targetCtx.restore();
  }

  function drawPhotoEffect(targetCtx, x, y, w, h, effect) {
    if (!effect || effect === 'none') return;
    targetCtx.save();
    if (effect === 'vignette') {
      const vg = targetCtx.createRadialGradient(
        x + w / 2,
        y + h / 2,
        Math.min(w, h) * 0.28,
        x + w / 2,
        y + h / 2,
        Math.max(w, h) * 0.72
      );
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.48)');
      targetCtx.fillStyle = vg;
      targetCtx.fillRect(x, y, w, h);
    } else if (effect === 'grain') {
      targetCtx.fillStyle = 'rgba(255,255,255,0.06)';
      for (let i = 0; i < 420; i++) {
        const gx = x + ((i * 73) % Math.max(1, w));
        const gy = y + ((i * 137) % Math.max(1, h));
        targetCtx.fillRect(gx, gy, 2, 2);
      }
      targetCtx.fillStyle = 'rgba(0,0,0,0.07)';
      for (let i = 0; i < 420; i++) {
        const gx = x + ((i * 109) % Math.max(1, w));
        const gy = y + ((i * 193) % Math.max(1, h));
        targetCtx.fillRect(gx, gy, 2, 2);
      }
    } else if (effect === 'sparkle') {
      targetCtx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (let i = 0; i < 16; i++) {
        const sx = x + 20 + ((i * 97) % Math.max(1, w - 40));
        const sy = y + 20 + ((i * 151) % Math.max(1, h - 40));
        const rSize = 5 + (i % 4) * 3;
        targetCtx.beginPath();
        targetCtx.moveTo(sx, sy - rSize);
        targetCtx.quadraticCurveTo(sx, sy, sx + rSize, sy);
        targetCtx.quadraticCurveTo(sx, sy, sx, sy + rSize);
        targetCtx.quadraticCurveTo(sx, sy, sx - rSize, sy);
        targetCtx.quadraticCurveTo(sx, sy, sx, sy - rSize);
        targetCtx.fill();
      }
    } else if (effect === 'datecam') {
      const d = new Date();
      const stamp = `'98 ${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getDate()).padStart(2, '0')}`;
      targetCtx.font = '700 20px "Consolas", monospace';
      targetCtx.fillStyle = '#fb923c';
      targetCtx.shadowColor = 'rgba(234, 88, 12, 0.9)';
      targetCtx.shadowBlur = 8;
      targetCtx.textAlign = 'right';
      targetCtx.fillText(stamp, x + w - 16, y + h - 18);
      targetCtx.shadowBlur = 0;
    }
    targetCtx.restore();
  }

  function renderLiveDecorOverlay() {
    if (!liveDecorCanvas) return;
    const rect = viewportWrapper.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    if (liveDecorCanvas.width !== w || liveDecorCanvas.height !== h) {
      liveDecorCanvas.width = w;
      liveDecorCanvas.height = h;
    }
    const dctx = liveDecorCanvas.getContext('2d');
    dctx.clearRect(0, 0, w, h);

    // 1. Live Photo Effect on viewport
    drawPhotoEffect(dctx, 0, 0, w, h, state.effect);

    // 2. Live Shaped Frame Mat (evenodd cutout: Arch, Scallop, Chamfer, Polaroid)
    const theme = THEMES[state.theme] || THEMES.midnight;
    if (theme.style === 'none') return;
    const timeSec = performance.now() / 1000;
    dctx.save();
    if (theme.bg2) {
      const grad = dctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, theme.bg);
      grad.addColorStop(1, theme.bg2);
      dctx.fillStyle = grad;
    } else {
      dctx.fillStyle = theme.bg;
    }

    const shapeMap = {
      tet2027: 'arch',
      sakura: 'arch',
      aurora: 'arch',
      noel: 'scallop',
      neon: 'chamfer',
      chrome: 'chamfer',
      festive: 'chamfer'
    };
    const shape = shapeMap[theme.style] || 'round';
    const topPad = ['magazine', 'receipt', 'glassos'].includes(theme.style) ? 36 : 16;
    const botPad = ['tet2027', 'noel', 'sakura', 'solid', 'magazine', 'receipt', 'glassos'].includes(theme.style) ? 64 : 38;

    dctx.beginPath();
    dctx.rect(0, 0, w, h);
    addInnerMaskSubpath(dctx, 16, topPad, w - 32, h - botPad, shape);
    dctx.fill('evenodd');
    dctx.restore();

    drawFrameDecor(dctx, w, h, theme, timeSec);
  }

  // Gentle live twinkle animation for 3D sparkling frames
  setInterval(() => {
    if (liveDecorCanvas && !document.hidden) {
      renderLiveDecorOverlay();
    }
  }, 150);

  async function renderComposite() {
    const total = LAYOUT_COUNTS[state.layout];
    const theme = THEMES[state.theme] || THEMES.midnight;
    const isBorderless = theme.style === 'none';
    const pad = isBorderless ? (state.layout === '1x1' ? 0 : 16) : state.framePadding * 2;
    const gap = isBorderless ? 16 : Math.max(24, Math.round(pad * 0.65));
    const footerH = isBorderless ? 0 : 200;

    let cols = 1;
    let rows = total;
    let cellW = 900;
    let cellH = 1200;

    const ratioDims = {
      '3:4': [900, 1200],
      '4:3': [1120, 840],
      '1:1': [1000, 1000],
      '9:16': [720, 1280],
      '16:9': [1280, 720],
      '2:3': [840, 1260]
    };
    [cellW, cellH] = ratioDims[state.aspectRatio] || [900, 1200];

    if (state.layout === '2x2') {
      cols = 2;
      rows = 2;
      cellW = Math.round(cellW * 0.9);
      cellH = Math.round(cellH * 0.9);
    } else if (state.layout === '1x1') {
      cols = 1;
      rows = 1;
      cellW = Math.round(cellW * 1.6);
      cellH = Math.round(cellH * 1.6);
    }

    const canvasW = pad * 2 + cols * cellW + (cols - 1) * gap;
    const canvasH = pad * 2 + rows * cellH + (rows - 1) * gap + footerH;

    resultCanvas.width = canvasW;
    resultCanvas.height = canvasH;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Background fill
    const gradStyles = ['gradient', 'sakura', 'galaxy', 'kawaii', 'tet2027', 'noel', 'valentine', 'birthday', 'halloween'];
    if ((gradStyles.includes(theme.style) || theme.bg2) && theme.bg2) {
      const grad = ctx.createLinearGradient(0, 0, canvasW, canvasH);
      grad.addColorStop(0, theme.bg);
      grad.addColorStop(1, theme.bg2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvasW, canvasH);
    } else if (theme.style === 'checker') {
      const size = 24;
      for (let y = 0; y < canvasH; y += size) {
        for (let x = 0; x < canvasW; x += size) {
          const isDark = ((x / size) + (y / size)) % 2 === 0;
          ctx.fillStyle = isDark ? '#18181b' : '#f8fafc';
          ctx.fillRect(x, y, size, size);
        }
      }
      // Inner solid mat for readability
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(18, 18, canvasW - 36, canvasH - 36, 16);
      ctx.fill();
    } else {
      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, canvasW, canvasH);
    }

    // Decorative frame borders
    if (!isBorderless) {
      drawFrameDecor(ctx, canvasW, canvasH, theme);
    }

    const filterCss = FILTER_CSS[state.filter] || 'none';

    for (let i = 0; i < total; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = pad + col * (cellW + gap);
      const y = pad + row * (cellH + gap);

      if (state.shots[i]) {
        const img = await loadImage(state.shots[i]);
        drawCover(ctx, img, x, y, cellW, cellH, filterCss);
      } else {
        ctx.save();
        ctx.fillStyle = 'rgba(128,128,128,0.14)';
        ctx.beginPath();
        ctx.roundRect(x, y, cellW, cellH, 14);
        ctx.fill();
        ctx.fillStyle = theme.sub;
        ctx.font = '600 22px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Chờ ảnh ${i + 1}`, x + cellW / 2, y + cellH / 2);
        ctx.restore();
      }
    }

    // Footer caption + date
    if (!isBorderless) {
      const caption = captionInput.value.trim() || 'VĂN HÓA SỐ • PHOTOBOOTH';
      const footerCenterY = canvasH - footerH / 2 - (dateToggle.checked ? 10 : 0);
      const fontFamily =
        state.fontStyle === 'serif'
          ? 'Georgia, "Times New Roman", serif'
          : state.fontStyle === 'mono'
          ? '"Consolas", "Courier New", monospace'
          : '"Segoe UI", sans-serif';

      ctx.fillStyle = theme.text;
      ctx.font = `800 50px ${fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption, canvasW / 2, footerCenterY);

      if (dateToggle.checked) {
        const now = new Date();
        const dateStr = now.toLocaleDateString('vi-VN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        });
        ctx.fillStyle = theme.sub;
        ctx.font = '600 32px "Plus Jakarta Sans", "Segoe UI", sans-serif';
        ctx.fillText(dateStr, canvasW / 2, footerCenterY + 58);
      }
    }

    const hasAnyShot = state.shots.some(Boolean);
    if (downloadBtn) downloadBtn.disabled = !hasAnyShot;
    if (qrShareBtn) qrShareBtn.disabled = !hasAnyShot;
    if (printBtn) printBtn.disabled = !hasAnyShot;
  }

  // --- WebSocket + WebRTC Phone Pairing ---
  function initWebSocket() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${location.host}/ws`);
    state.ws = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'join', room: state.roomId, role: 'host' }));
    };

    ws.onmessage = async (event) => {
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }

      if (msg.type === 'remote-status') {
        remoteStatusBadge.textContent = msg.connected
          ? `ĐT: Đã kết nối (${msg.remoteCount})`
          : 'ĐT: Chưa kết nối';
        remoteStatusBadge.classList.toggle('online', msg.connected);
      } else if (msg.type === 'trigger-capture') {
        if (!state.isShooting) {
          startBurstShoot();
        }
      } else if (msg.type === 'webrtc-offer') {
        await handleRemoteOffer(msg.offer);
      } else if (msg.type === 'webrtc-ice' && state.pc && msg.candidate) {
        try {
          await state.pc.addIceCandidate(msg.candidate);
        } catch {}
      }
    };

    ws.onclose = () => {
      setTimeout(initWebSocket, 3000);
    };
  }

  async function handleRemoteOffer(offer) {
    if (state.pc) state.pc.close();
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    });
    state.pc = pc;

    pc.onicecandidate = (e) => {
      if (e.candidate && state.ws && state.ws.readyState === 1) {
        state.ws.send(JSON.stringify({ type: 'webrtc-ice', candidate: e.candidate }));
      }
    };

    pc.ontrack = async (e) => {
      if (e.streams && e.streams[0]) {
        state.remoteStream = e.streams[0];
        await loadDevices();
        cameraSelect.value = '__remote__';
        startCamera('__remote__');
      }
    };

    await pc.setRemoteDescription(offer);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    if (state.ws && state.ws.readyState === 1) {
      state.ws.send(JSON.stringify({ type: 'webrtc-answer', answer }));
    }
  }

  // --- UI Event Listeners ---
  cameraSelect.addEventListener('change', () => {
    startCamera(cameraSelect.value);
  });

  refreshCamBtn.addEventListener('click', loadDevices);
  retryCamBtn.addEventListener('click', () => startCamera(cameraSelect.value));

  mirrorBtn.addEventListener('click', () => {
    state.mirrored = !state.mirrored;
    mirrorBtn.classList.toggle('active', state.mirrored);
    applyVideoPreviewStyle();
  });

  gridBtn?.addEventListener('click', () => {
    const active = gridOverlay.classList.toggle('hidden');
    gridBtn.classList.toggle('active', !active);
  });

  document.querySelectorAll('.timer-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.timer-opt').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.countdownSec = Number(btn.dataset.sec);
    });
  });

  document.querySelectorAll('#sidebarTabs .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#sidebarTabs .tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab)?.classList.add('active');
    });
  });

  document.querySelectorAll('#ratioOptions .opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#ratioOptions .opt-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.aspectRatio = btn.dataset.ratio;
      viewportWrapper.classList.remove('ratio-3x4', 'ratio-4x3', 'ratio-1x1', 'ratio-9x16', 'ratio-16x9', 'ratio-2x3');
      viewportWrapper.classList.add(`ratio-${state.aspectRatio.replace(':', 'x')}`);
      requestAnimationFrame(() => {
        renderStickerOverlay();
        renderLiveDecorOverlay();
      });
      renderComposite();
    });
  });

  radiusSlider?.addEventListener('input', () => {
    state.cellRadius = Number(radiusSlider.value);
    renderComposite();
  });

  paddingSlider?.addEventListener('input', () => {
    state.framePadding = Number(paddingSlider.value);
    renderComposite();
  });

  fontSelect?.addEventListener('change', () => {
    state.fontStyle = fontSelect.value;
    renderComposite();
  });

  arTrackToggle?.addEventListener('change', () => {
    state.arTracking = arTrackToggle.checked;
    if (state.arTracking && state.sticker !== 'none') {
      initFaceLandmarker();
    } else {
      state.arPose = null;
      if (arStatusText) {
        arStatusText.textContent = state.arTracking
          ? 'Chọn một phụ kiện ở trên để bật AI bám mặt tự động.'
          : 'Đang ở chế độ kéo thả thủ công trên khung camera.';
      }
    }
    renderStickerOverlay();
  });

  document.querySelectorAll('#stickerOptions .opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#stickerOptions .opt-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.sticker = btn.dataset.sticker;
      // Smart default Y position by prop type
      if (['bunny', 'cat', 'puppy', 'panda', 'bear', 'frog', 'duck', 'halo', 'devil', 'bow', 'crown', 'santa'].includes(state.sticker)) {
        state.stickerY = 0.24;
      } else if (['glasses', 'whiskers', 'blush'].includes(state.sticker)) {
        state.stickerY = 0.48;
      }
      state.stickerX = 0.5;
      if (state.sticker !== 'none') {
        if (state.arTracking) initFaceLandmarker();
        if (!arRafId) startARLoop();
      }
      renderStickerOverlay();
    });
  });

  stickerSizeSlider?.addEventListener('input', () => {
    state.stickerSize = Number(stickerSizeSlider.value);
    renderStickerOverlay();
  });

  resetStickerPosBtn?.addEventListener('click', () => {
    state.stickerX = 0.5;
    state.stickerY = 0.35;
    renderStickerOverlay();
  });

  // Drag sticker on viewport; quick click without drag still triggers capture
  let isDraggingSticker = false;
  let dragMoved = false;
  let dragStartX = 0;
  let dragStartY = 0;

  stickerOverlayCanvas.addEventListener('pointerdown', (e) => {
    if (state.sticker === 'none') return;
    isDraggingSticker = true;
    dragMoved = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    stickerOverlayCanvas.setPointerCapture?.(e.pointerId);
  });

  stickerOverlayCanvas.addEventListener('pointermove', (e) => {
    if (!isDraggingSticker) return;
    if (Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) > 5) {
      dragMoved = true;
    }
    if (dragMoved) {
      const rect = stickerOverlayCanvas.getBoundingClientRect();
      state.stickerX = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
      state.stickerY = Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / rect.height));
      renderStickerOverlay();
    }
  });

  stickerOverlayCanvas.addEventListener('pointerup', () => {
    isDraggingSticker = false;
  });

  window.addEventListener('resize', () => {
    renderStickerOverlay();
    renderLiveDecorOverlay();
  });

  document.querySelectorAll('#layoutOptions .opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#layoutOptions .opt-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.layout = btn.dataset.layout;
      const total = LAYOUT_COUNTS[state.layout];
      shootBtnLabel.textContent = `Bắt đầu chụp (${total} tấm)`;
      state.shots = new Array(total).fill(null);
      renderShotsTray();
      renderComposite();
    });
  });

  document.querySelectorAll('#beautyOptions .opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.beauty;
      state.beauty[key] = !state.beauty[key];
      btn.classList.toggle('active', state.beauty[key]);
      if (key === 'smooth') {
        state.aiEnhance = state.beauty.smooth;
        applyVideoPreviewStyle();
      } else if (state.beauty.blush || state.beauty.lip || state.beauty.freckles) {
        initFaceLandmarker();
        if (!arRafId) startARLoop();
      }
      renderStickerOverlay();
    });
  });

  document.querySelectorAll('#filterOptions .opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#filterOptions .opt-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.filter = btn.dataset.filter;
      applyVideoPreviewStyle();
      renderShotsTray();
      renderComposite();
    });
  });

  document.querySelectorAll('#effectOptions .opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#effectOptions .opt-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.effect = btn.dataset.effect;
      renderLiveDecorOverlay();
      renderComposite();
    });
  });

  document.querySelectorAll('#themeOptions .theme-dot').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#themeOptions .theme-dot').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.theme = btn.dataset.theme;
      renderLiveDecorOverlay();
      renderComposite();
    });
  });

  captionInput.addEventListener('input', renderComposite);
  dateToggle.addEventListener('change', renderComposite);

  startShootBtn.addEventListener('click', startBurstShoot);
  resetShotsBtn.addEventListener('click', () => {
    const total = LAYOUT_COUNTS[state.layout];
    state.shots = new Array(total).fill(null);
    resetShotsBtn.disabled = true;
    renderShotsTray();
    renderComposite();
  });

  downloadBtn?.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = `vanhoaso-photobooth-${Date.now()}.png`;
    link.href = resultCanvas.toDataURL('image/png');
    link.click();
  });

  printBtn?.addEventListener('click', () => {
    printImage.src = resultCanvas.toDataURL('image/png');
    setTimeout(() => window.print(), 100);
  });

  qrShareBtn?.addEventListener('click', async () => {
    qrShareBtn.disabled = true;
    qrShareBtn.textContent = 'Đang tạo QR...';
    try {
      const imageDataUrl = resultCanvas.toDataURL('image/png');
      const res = await fetch('/api/photos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageDataUrl })
      });
      const data = await res.json();
      if (data.qrDataUrl) {
        shareQrImg.src = data.qrDataUrl;
        shareDirectLink.href = data.shareUrl;
        shareDirectLink.textContent = data.shareUrl;
        shareModal.classList.remove('hidden');
      }
    } catch (err) {
      alert('Không tạo được mã QR. Vui lòng thử lại.');
    } finally {
      qrShareBtn.disabled = false;
      qrShareBtn.textContent = '📲 Mã QR tải về';
    }
  });

  openPhoneModalBtn.addEventListener('click', async () => {
    const pairUrl = `${location.origin}/photobooth/remote.html?room=${state.roomId}`;
    pairingUrlText.textContent = pairUrl;
    phoneModal.classList.remove('hidden');
    try {
      const res = await fetch(`/api/qr?text=${encodeURIComponent(pairUrl)}`);
      const data = await res.json();
      if (data.qrDataUrl) pairingQrImg.src = data.qrDataUrl;
    } catch {}
  });

  closePhoneModalBtn.addEventListener('click', () => phoneModal.classList.add('hidden'));
  closeShareModalBtn.addEventListener('click', () => shareModal.classList.add('hidden'));

  fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
      fullscreenBtn.textContent = '⛶ Thoát toàn màn';
    } else {
      document.exitFullscreen?.();
      fullscreenBtn.textContent = '⛶';
    }
  });

  toggleSidebarBtn?.addEventListener('click', () => {
    const hidden = workspaceEl.classList.toggle('sidebar-hidden');
    toggleSidebarBtn.textContent = hidden ? '⚙️ Hiện bảng chỉnh' : '👁 Ẩn bảng chỉnh';
    requestAnimationFrame(() => {
      renderStickerOverlay();
      renderLiveDecorOverlay();
    });
  });

  // --- AI Studio Controls ---
  aiEnhanceBtn?.addEventListener('click', () => {
    state.aiEnhance = !state.aiEnhance;
    aiEnhanceBtn.classList.toggle('active', state.aiEnhance);
  });

  switchFacingBtn?.addEventListener('click', () => {
    state.facingMode = state.facingMode === 'user' ? 'environment' : 'user';
    state.mirrored = state.facingMode === 'user';
    mirrorBtn?.classList.toggle('active', state.mirrored);
    switchFacingBtn.textContent = state.facingMode === 'environment' ? '📱 Cam Sau' : '📱 Cam Trước';
    startCamera();
  });

  ringLightBtn?.addEventListener('click', () => {
    state.ringLight = !state.ringLight;
    document.body.classList.toggle('ring-light-on', state.ringLight);
    ringLightBtn.classList.toggle('active', state.ringLight);
    setTorch(state.ringLight);
  });

  soundBtn?.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    soundBtn.classList.toggle('active', state.soundEnabled);
    soundBtn.textContent = state.soundEnabled ? '🔊 Âm' : '🔇 Tắt âm';
  });

  aiPoseBtn?.addEventListener('click', analyzeLightingAndSuggestPose);

  // --- Spacebar & Left-Click Capture ---
  viewportWrapper.addEventListener('click', (e) => {
    if (e.target.closest('#cameraError')) return;
    if (dragMoved) {
      dragMoved = false;
      return;
    }
    if (!state.isShooting) startBurstShoot();
  });

  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space') return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const anyModalOpen = [phoneModal, shareModal, historyModal, reviewModal, driveModal, snapModal].some(
      (m) => !m.classList.contains('hidden')
    );
    if (anyModalOpen) return;
    e.preventDefault();
    if (!state.isShooting) startBurstShoot();
  });

  // --- History / Review Old Photos ---
  const HISTORY_KEY = 'vanhoaso_photobooth_history';

  function loadHistory() {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveHistory(list) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
    } catch {
      // If quota exceeded, trim oldest and retry once
      if (list.length > 1) {
        try {
          localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, Math.floor(list.length / 2))));
        } catch {}
      }
    }
    historyCount.textContent = String(loadHistory().length);
  }

  function saveCurrentToHistory() {
    const dataUrl = resultCanvas.toDataURL('image/jpeg', 0.88);
    const list = loadHistory();
    list.unshift({
      id: Date.now(),
      dataUrl,
      time: new Date().toLocaleString('vi-VN')
    });
    saveHistory(list.slice(0, 15));
  }

  function renderHistoryModal() {
    const list = loadHistory();
    historyCount.textContent = String(list.length);
    historyGrid.innerHTML = '';
    historyEmpty.classList.toggle('hidden', list.length > 0);

    list.forEach((item, idx) => {
      const card = document.createElement('div');
      card.className = 'history-item';

      const img = document.createElement('img');
      img.src = item.dataUrl;
      img.alt = `Ảnh ${idx + 1}`;
      img.style.cursor = 'pointer';
      img.title = 'Bấm để phóng to & lấy mã QR';
      img.onclick = () => {
        historyModal.classList.add('hidden');
        openReviewModal(item.dataUrl, false);
      };
      card.appendChild(img);

      const meta = document.createElement('div');
      meta.className = 'history-meta';
      meta.textContent = item.time;
      card.appendChild(meta);

      const actions = document.createElement('div');
      actions.className = 'history-actions';

      const dl = document.createElement('button');
      dl.className = 'btn btn-secondary';
      dl.textContent = '⬇ Tải';
      dl.onclick = () => {
        const a = document.createElement('a');
        a.download = `vanhoaso-${item.id}.jpg`;
        a.href = item.dataUrl;
        a.click();
      };

      const pr = document.createElement('button');
      pr.className = 'btn btn-primary';
      pr.textContent = '🖨 In';
      pr.onclick = () => {
        printImage.src = item.dataUrl;
        setTimeout(() => window.print(), 100);
      };

      actions.appendChild(dl);
      actions.appendChild(pr);
      card.appendChild(actions);
      historyGrid.appendChild(card);
    });
  }

  openHistoryBtn.addEventListener('click', () => {
    renderHistoryModal();
    historyModal.classList.remove('hidden');
  });

  closeHistoryModalBtn.addEventListener('click', () => historyModal.classList.add('hidden'));
  clearHistoryBtn.addEventListener('click', () => {
    saveHistory([]);
    renderHistoryModal();
  });

  historyCount.textContent = String(loadHistory().length);

  // --- Zoomed Review Modal (with QR, Print, Download, Google Drive) ---
  let currentReviewDataUrl = '';
  let currentUploadDataUrl = '';

  async function openReviewModal(imageDataUrl, autoDrive = false, uploadDataUrl = '') {
    currentReviewDataUrl = imageDataUrl;
    currentUploadDataUrl = uploadDataUrl || imageDataUrl;
    reviewImg.src = imageDataUrl;
    reviewQrImg.removeAttribute('src');
    reviewDirectLink.textContent = 'Đang tạo mã QR...';
    reviewDirectLink.href = '#';
    reviewDriveStatus.textContent = '';
    reviewModal.classList.remove('hidden');

    // Generate QR for downloading to phone (use lightweight JPEG so it's instant)
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      const res = await fetch('/api/photos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageDataUrl: currentUploadDataUrl }),
        signal: controller.signal
      });
      clearTimeout(timer);
      const data = await res.json();
      if (data.qrDataUrl) {
        reviewQrImg.src = data.qrDataUrl;
        reviewDirectLink.href = data.shareUrl;
        reviewDirectLink.textContent = 'Mở link tải ảnh';
      } else {
        reviewDirectLink.textContent = 'Không tạo được mã QR';
      }
    } catch {
      reviewDirectLink.textContent = 'Lỗi tạo mã QR (hãy thử chụp lại)';
    }

    // Auto-upload to Google Drive if configured
    const cfg = getDriveConfig();
    if (autoDrive && cfg.autoUpload && cfg.scriptUrl) {
      uploadToGoogleDrive(currentUploadDataUrl);
    } else if (cfg.folderUrl && !cfg.scriptUrl) {
      reviewDriveStatus.textContent = 'Đã gắn link Drive (cần thêm Apps Script URL để tự động lưu).';
    }
  }

  reviewDownloadBtn.addEventListener('click', () => {
    if (!currentReviewDataUrl) return;
    const a = document.createElement('a');
    a.download = `vanhoaso-photobooth-${Date.now()}.png`;
    a.href = currentReviewDataUrl;
    a.click();
  });

  reviewPrintBtn.addEventListener('click', () => {
    if (!currentReviewDataUrl) return;
    printImage.src = currentReviewDataUrl;
    setTimeout(() => window.print(), 100);
  });

  reviewDriveBtn.addEventListener('click', () => {
    if (!currentUploadDataUrl) return;
    uploadToGoogleDrive(currentUploadDataUrl);
  });

  closeReviewModalBtn.addEventListener('click', () => reviewModal.classList.add('hidden'));
  reviewNewShootBtn.addEventListener('click', () => {
    reviewModal.classList.add('hidden');
    const total = LAYOUT_COUNTS[state.layout];
    state.shots = new Array(total).fill(null);
    resetShotsBtn.disabled = true;
    renderShotsTray();
    renderComposite();
  });

  // --- Google Drive Integration ---
  const DRIVE_CFG_KEY = 'vanhoaso_drive_config';

  function extractDriveFolderId(url) {
    if (!url) return '';
    const match = String(url).match(/\/folders\/([a-zA-Z0-9_-]+)/);
    if (match) return match[1];
    const idParam = String(url).match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (idParam) return idParam[1];
    return String(url).trim();
  }

  function getDriveConfig() {
    try {
      return JSON.parse(localStorage.getItem(DRIVE_CFG_KEY) || '{}');
    } catch {
      return {};
    }
  }

  function updateDriveBadge() {
    const cfg = getDriveConfig();
    const ready = Boolean(cfg.scriptUrl);
    openDriveModalBtn.textContent = ready ? '☁️ Drive: Đã kết nối' : '☁️ Google Drive';
    openDriveModalBtn.style.borderColor = ready ? 'rgba(16, 185, 129, 0.5)' : '';
  }

  async function uploadToGoogleDrive(imageDataUrl) {
    const cfg = getDriveConfig();
    if (!cfg.scriptUrl) {
      reviewDriveStatus.textContent = 'Chưa cấu hình Google Drive. Bấm "☁️ Google Drive" ở góc trên để dán link.';
      return;
    }
    reviewDriveBtn.disabled = true;
    reviewDriveStatus.textContent = '⏳ Đang lưu ảnh lên Google Drive...';
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 25000);
      const res = await fetch('/api/drive-upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scriptUrl: cfg.scriptUrl,
          folderId: extractDriveFolderId(cfg.folderUrl),
          filename: `photobooth-${Date.now()}.jpg`,
          imageDataUrl
        }),
        signal: controller.signal
      });
      clearTimeout(timer);
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || 'Lỗi upload');
      reviewDriveStatus.textContent = '✅ Đã lưu vào thư mục Google Drive của bạn!';
    } catch (err) {
      reviewDriveStatus.textContent = `❌ Lỗi lưu Drive: ${err.message}`;
    } finally {
      reviewDriveBtn.disabled = false;
    }
  }

  openDriveModalBtn.addEventListener('click', () => {
    const cfg = getDriveConfig();
    driveFolderInput.value = cfg.folderUrl || '';
    driveScriptInput.value = cfg.scriptUrl || '';
    driveAutoUpload.checked = cfg.autoUpload !== false;
    openDriveFolderLink.href = cfg.folderUrl || 'https://drive.google.com';
    driveSaveMsg.textContent = '';
    driveModal.classList.remove('hidden');
  });

  closeDriveModalBtn.addEventListener('click', () => driveModal.classList.add('hidden'));

  saveDriveBtn.addEventListener('click', () => {
    const cfg = {
      folderUrl: driveFolderInput.value.trim(),
      scriptUrl: driveScriptInput.value.trim(),
      autoUpload: driveAutoUpload.checked
    };
    localStorage.setItem(DRIVE_CFG_KEY, JSON.stringify(cfg));
    openDriveFolderLink.href = cfg.folderUrl || 'https://drive.google.com';
    updateDriveBadge();
    driveSaveMsg.textContent = '✅ Đã lưu cấu hình Google Drive!';
  });

  copyScriptBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(appsScriptCode.textContent);
      copyScriptBtn.textContent = '✅ Đã copy!';
      setTimeout(() => {
        copyScriptBtn.textContent = '📋 Copy mã Apps Script';
      }, 1800);
    } catch {}
  });

  updateDriveBadge();

  // --- Snap Camera Kit (Hướng 1: Real 3D TikTok-style Lenses) ---
  const SNAP_CFG_KEY = 'vanhoaso_snap_config';
  const snapState = {
    active: false,
    cameraKit: null,
    session: null,
    lenses: [],
    currentLensId: null
  };

  function getSnapConfig() {
    try {
      return JSON.parse(localStorage.getItem(SNAP_CFG_KEY) || '{}');
    } catch {
      return {};
    }
  }

  async function initSnapCameraKit(apiToken, groupId) {
    if (!apiToken || !groupId) return;
    const activeStream = state.usingRemoteCam ? state.remoteStream : state.stream;
    if (!activeStream) {
      snapSaveMsg.textContent = '⚠️ Cần kết nối camera trước khi bật Snap AR.';
      return;
    }

    snapSaveMsg.textContent = '⏳ Đang kết nối Snap Camera Kit...';
    snapLensBar.innerHTML = '<span class="hint-text">⏳ Đang tải kho filter 3D Snap...</span>';

    try {
      const ck = await import('/photobooth/vendor/camera-kit.js');
      if (snapState.session) {
        try {
          await snapState.session.pause();
        } catch {}
      }

      const cameraKit = await ck.bootstrapCameraKit({ apiToken });
      const session = await cameraKit.createSession({ liveRenderTarget: snapCanvas });
      const source = ck.createMediaStreamSource(activeStream, {
        transform: state.mirrored ? ck.Transform2D.MirrorX : undefined,
        cameraType: 'front'
      });

      await session.setSource(source);
      await session.play();

      const { lenses } = await cameraKit.lensRepository.loadLensGroups([groupId]);
      snapState.cameraKit = cameraKit;
      snapState.session = session;
      snapState.lenses = lenses || [];
      snapState.active = true;

      snapCanvas.classList.remove('hidden');
      renderSnapLensBar();

      if (snapState.lenses.length > 0) {
        await applySnapLens(snapState.lenses[0]);
      }
      snapSaveMsg.textContent = `✅ Đã kết nối! Tìm thấy ${snapState.lenses.length} filter 3D.`;
    } catch (err) {
      snapState.active = false;
      snapCanvas.classList.add('hidden');
      snapSaveMsg.textContent = `❌ Lỗi Snap Camera Kit: ${err.message || err}`;
      snapLensBar.innerHTML = '<span class="hint-text">Kết nối Snap thất bại. Kiểm tra lại API Token / Group ID.</span>';
    }
  }

  async function applySnapLens(lens) {
    if (!snapState.session) return;
    if (!lens) {
      await snapState.session.removeLens();
      snapState.currentLensId = null;
    } else {
      await snapState.session.applyLens(lens);
      snapState.currentLensId = lens.id;
    }
    renderSnapLensBar();
  }

  function renderSnapLensBar() {
    snapLensBar.innerHTML = '';
    const noneBtn = document.createElement('button');
    noneBtn.className = `snap-lens-chip ${!snapState.currentLensId ? 'active' : ''}`;
    noneBtn.textContent = '🚫 Gốc';
    noneBtn.onclick = () => applySnapLens(null);
    snapLensBar.appendChild(noneBtn);

    snapState.lenses.forEach((lens) => {
      const chip = document.createElement('button');
      chip.className = `snap-lens-chip ${snapState.currentLensId === lens.id ? 'active' : ''}`;
      if (lens.iconUrl) {
        const ic = document.createElement('img');
        ic.src = lens.iconUrl;
        ic.alt = lens.name || 'Lens';
        chip.appendChild(ic);
      }
      const lbl = document.createElement('span');
      lbl.textContent = lens.name || 'Lens 3D';
      chip.appendChild(lbl);
      chip.onclick = () => applySnapLens(lens);
      snapLensBar.appendChild(chip);
    });
  }

  async function disableSnapCameraKit() {
    if (snapState.session) {
      try {
        await snapState.session.pause();
      } catch {}
    }
    snapState.active = false;
    snapState.currentLensId = null;
    snapCanvas.classList.add('hidden');
    snapLensBar.innerHTML = '<span class="hint-text">Đã tắt Snap AR. Bấm "⚙️ Cài Snap Key" để bật lại.</span>';
  }

  openSnapModalBtn.addEventListener('click', () => {
    const cfg = getSnapConfig();
    snapTokenInput.value = cfg.apiToken || '';
    snapGroupInput.value = cfg.groupId || '';
    snapSaveMsg.textContent = '';
    snapModal.classList.remove('hidden');
  });

  closeSnapModalBtn.addEventListener('click', () => snapModal.classList.add('hidden'));

  saveSnapBtn.addEventListener('click', async () => {
    const apiToken = snapTokenInput.value.trim();
    const groupId = snapGroupInput.value.trim();
    localStorage.setItem(SNAP_CFG_KEY, JSON.stringify({ apiToken, groupId }));
    if (apiToken && groupId) {
      await initSnapCameraKit(apiToken, groupId);
    } else {
      snapSaveMsg.textContent = 'Vui lòng nhập đủ API Token và Lens Group ID.';
    }
  });

  disableSnapBtn.addEventListener('click', async () => {
    localStorage.removeItem(SNAP_CFG_KEY);
    await disableSnapCameraKit();
    snapModal.classList.add('hidden');
  });

  // Init
  renderShotsTray();
  renderComposite();
  renderLiveDecorOverlay();
  initWebSocket();
  startCamera();
})();
