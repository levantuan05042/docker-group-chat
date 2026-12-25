import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import QRCode from 'qrcode';
import { WebSocketServer } from 'ws';
import { fileURLToPath } from 'url';
import {
  getPublicStatus,
  drawLixi,
  createFund,
  loginAdmin,
  getTokenSession,
  logoutAdmin,
  getAdminState,
  updateAdminConfig,
  resetAdminConfig,
  clearAdminHistory
} from './lixiStore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Port from Render environment or default to 10000 (Render default) or 5000
const PORT = process.env.PORT || 10000;

// Locate client dist folder flexibly
const possibleDistPaths = [
  path.join(__dirname, '../client/dist'),
  path.join(__dirname, 'client/dist'),
  path.join(process.cwd(), '../client/dist'),
  path.join(process.cwd(), 'client/dist'),
  path.join(process.cwd(), 'dist')
];

let clientDistPath = possibleDistPaths[0];
for (const p of possibleDistPaths) {
  if (fs.existsSync(p)) {
    clientDistPath = p;
    break;
  }
}

console.log(`Serving static client files from: ${clientDistPath}`);
app.use(express.static(clientDistPath));

// ============================================================================
// LÌ XÌ API (Multi-fund server-side storage & per-fund admin auth)
// ============================================================================
function extractBearerToken(req) {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return '';
}

function requireLixiAdmin(req, res, next) {
  const token = extractBearerToken(req);
  const session = getTokenSession(token);
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.lixiToken = token;
  req.lixiFundId = session.fundId;
  next();
}

app.get('/api/lixi/status', (req, res) => {
  const fundId = req.query.fund || 'mac-dinh';
  res.json(getPublicStatus(fundId));
});

app.post('/api/lixi/draw', (req, res) => {
  const fundId = req.body?.fundId || 'mac-dinh';
  const outcome = drawLixi(fundId, req.body?.kidName);
  if (outcome.error === 'NOT_FOUND') {
    return res.status(404).json({ error: 'Fund not found' });
  }
  if (outcome.error === 'EMPTY_POOL') {
    return res.status(409).json({ error: 'Empty pool' });
  }
  const updatedState = getAdminState(outcome.result.fundId);
  io.to(`lixi-admin:${outcome.result.fundId}`).emit('lixiAdminUpdated', updatedState);
  res.json(outcome.result);
});

app.post('/api/lixi/funds', (req, res) => {
  const created = createFund(req.body || {});
  if (created.error) {
    return res.status(400).json({ error: created.error });
  }
  res.status(201).json(created);
});

app.post('/api/lixi/admin/login', (req, res) => {
  const fundId = req.body?.fundId || 'mac-dinh';
  const auth = loginAdmin(fundId, req.body?.pin);
  if (auth.error === 'NOT_FOUND') {
    return res.status(404).json({ error: 'Không tìm thấy mã quỹ này' });
  }
  if (auth.error === 'INVALID_PIN') {
    return res.status(401).json({ error: 'Mã PIN chưa đúng' });
  }
  res.json(auth);
});

app.post('/api/lixi/admin/logout', (req, res) => {
  logoutAdmin(extractBearerToken(req));
  res.json({ ok: true });
});

app.get('/api/lixi/admin/state', requireLixiAdmin, (req, res) => {
  const state = getAdminState(req.lixiFundId);
  if (!state) return res.status(404).json({ error: 'Not found' });
  res.json(state);
});

app.put('/api/lixi/admin/config', requireLixiAdmin, (req, res) => {
  const updated = updateAdminConfig(req.lixiFundId, req.body || {});
  if (!updated) return res.status(404).json({ error: 'Not found' });
  io.to(`lixi-admin:${req.lixiFundId}`).emit('lixiAdminUpdated', updated);
  res.json(updated);
});

app.post('/api/lixi/admin/reset', requireLixiAdmin, (req, res) => {
  const updated = resetAdminConfig(req.lixiFundId);
  if (!updated) return res.status(404).json({ error: 'Not found' });
  io.to(`lixi-admin:${req.lixiFundId}`).emit('lixiAdminUpdated', updated);
  res.json(updated);
});

app.delete('/api/lixi/admin/history', requireLixiAdmin, (req, res) => {
  const updated = clearAdminHistory(req.lixiFundId);
  if (!updated) return res.status(404).json({ error: 'Not found' });
  io.to(`lixi-admin:${req.lixiFundId}`).emit('lixiAdminUpdated', updated);
  res.json(updated);
});

const PORTAL_ADMIN_USER = process.env.PORTAL_ADMIN_USER || 'admin';
const PORTAL_ADMIN_PASS = process.env.PORTAL_ADMIN_PASS || 'admin2468';
const portalAdminTokens = new Set();
const portalConfigPath = path.join(__dirname, 'data', 'portal-routes.json');
const DEFAULT_PORTAL_ROUTES = { lixi: true, giangsinh: true, tuchua: true, longtieng: true, photobooth: true };

function readPortalRoutes() {
  try {
    if (fs.existsSync(portalConfigPath)) {
      return { ...DEFAULT_PORTAL_ROUTES, ...JSON.parse(fs.readFileSync(portalConfigPath, 'utf8')) };
    }
  } catch {}
  return { ...DEFAULT_PORTAL_ROUTES };
}

function writePortalRoutes(routes) {
  fs.mkdirSync(path.dirname(portalConfigPath), { recursive: true });
  fs.writeFileSync(portalConfigPath, JSON.stringify(routes, null, 2), 'utf8');
}

function requirePortalAdmin(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token || !portalAdminTokens.has(token)) {
    return res.status(401).json({ error: 'Chưa đăng nhập Admin.' });
  }
  next();
}

app.get('/api/status', (req, res) => {
  res.json({ ok: true, status: 'up', timestamp: Date.now() });
});

app.get('/api/portal/routes', (req, res) => {
  res.json({ routes: readPortalRoutes() });
});

app.post('/api/portal/admin/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (username === PORTAL_ADMIN_USER && password === PORTAL_ADMIN_PASS) {
    const { randomBytes } = await import('node:crypto');
    const token = randomBytes(24).toString('hex');
    portalAdminTokens.add(token);
    return res.json({ token, routes: readPortalRoutes() });
  }
  res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu.' });
});

app.get('/api/portal/admin/routes', requirePortalAdmin, (req, res) => {
  res.json({ routes: readPortalRoutes() });
});

app.post('/api/portal/admin/routes', requirePortalAdmin, (req, res) => {
  const incoming = req.body?.routes || {};
  const next = { ...readPortalRoutes() };
  for (const key of Object.keys(DEFAULT_PORTAL_ROUTES)) {
    if (typeof incoming[key] === 'boolean') next[key] = incoming[key];
  }
  writePortalRoutes(next);
  res.json({ routes: next });
});

app.post('/api/tts', async (req, res) => {
  try {
    const { text, voice = 'vi-VN-HoaiMyNeural', rate = 0, pitch = 0 } = req.body || {};
    const cleanText = String(text || '').trim();
    if (!cleanText) return res.status(400).json({ error: 'Vui lòng nhập nội dung cần đọc.' });
    if (cleanText.length > 3000) return res.status(400).json({ error: 'Nội dung tối đa 3000 ký tự mỗi lần.' });

    const { execFile } = await import('node:child_process');
    const os = await import('node:os');
    const tmpFile = path.join(os.tmpdir(), `tts-${Date.now()}-${Math.random().toString(36).slice(2)}.mp3`);
    const args = ['-m', 'edge_tts', '--voice', voice, '--text', cleanText, '--write-media', tmpFile];
    if (Number(rate)) args.push(`--rate=${Number(rate) > 0 ? '+' : ''}${Number(rate)}%`);
    if (Number(pitch)) args.push(`--pitch=${Number(pitch) > 0 ? '+' : ''}${Number(pitch)}Hz`);

    let finalBuffer = null;
    try {
      await new Promise((resolve, reject) => {
        execFile('python', args, { timeout: 25000 }, (err) => (err ? reject(err) : resolve()));
      });
      finalBuffer = fs.readFileSync(tmpFile);
    } catch (edgeErr) {
      console.warn('edge_tts failed, falling back to Google TTS:', edgeErr.message);
      const lang = voice.startsWith('en-') ? 'en' : voice.startsWith('ja-') ? 'ja' : voice.startsWith('ko-') ? 'ko' : 'vi';
      const chunks = [];
      let remaining = cleanText;
      while (remaining.length > 0) {
        if (remaining.length <= 180) { chunks.push(remaining); break; }
        let cut = remaining.lastIndexOf('.', 180);
        if (cut < 60) cut = remaining.lastIndexOf(',', 180);
        if (cut < 60) cut = remaining.lastIndexOf(' ', 180);
        if (cut < 30) cut = 180;
        chunks.push(remaining.slice(0, cut + 1).trim());
        remaining = remaining.slice(cut + 1).trim();
      }
      const buffers = [];
      for (const chunk of chunks) {
        const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(chunk)}&tl=${lang}&client=tw-ob`;
        const resp = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' } });
        if (!resp.ok) throw new Error(`TTS upstream error: ${resp.status}`);
        buffers.push(Buffer.from(await resp.arrayBuffer()));
      }
      finalBuffer = Buffer.concat(buffers);
    } finally {
      fs.unlink(tmpFile, () => {});
    }

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', finalBuffer.length);
    res.send(finalBuffer);
  } catch (err) {
    console.error('TTS error:', err);
    if (!res.headersSent) res.status(500).json({ error: err.message || 'Lỗi server TTS.' });
  }
});

// ============================================================================
// PHOTOBOOTH API (QR share, Google Drive proxy, Phone Remote WS)
// ============================================================================
const photoboothStore = new Map();
const MAX_PHOTOBOOTH_PHOTOS = 60;

app.get('/api/qr', async (req, res) => {
  const text = String(req.query.text || '').trim();
  if (!text) return res.status(400).json({ error: 'Missing text parameter' });
  try {
    const qrDataUrl = await QRCode.toDataURL(text, {
      width: 280,
      margin: 2,
      color: { dark: '#111827', light: '#ffffff' }
    });
    res.json({ qrDataUrl });
  } catch {
    res.status(500).json({ error: 'Failed to generate QR' });
  }
});

app.post('/api/photos', async (req, res) => {
  const { imageDataUrl } = req.body || {};
  if (!imageDataUrl || typeof imageDataUrl !== 'string' || !imageDataUrl.startsWith('data:image/')) {
    return res.status(400).json({ error: 'Invalid image data' });
  }
  const id = crypto.randomBytes(4).toString('hex');
  if (photoboothStore.size >= MAX_PHOTOBOOTH_PHOTOS) {
    photoboothStore.delete(photoboothStore.keys().next().value);
  }
  photoboothStore.set(id, { imageDataUrl, createdAt: Date.now() });

  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const host = req.headers['x-forwarded-host'] || req.get('host');
  const shareUrl = `${proto}://${host}/photobooth/photo.html?id=${id}`;
  const payload = JSON.stringify({ type: 'new-photo', id, shareUrl, createdAt: Date.now() });
  pbWss.clients.forEach((client) => {
    if (client.readyState === 1) client.send(payload);
  });

  try {
    const qrDataUrl = await QRCode.toDataURL(shareUrl, {
      width: 280,
      margin: 2,
      color: { dark: '#111827', light: '#ffffff' }
    });
    res.json({ id, shareUrl, qrDataUrl });
  } catch {
    res.json({ id, shareUrl, qrDataUrl: null });
  }
});

app.get('/api/photos/:id', (req, res) => {
  const item = photoboothStore.get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Photo not found or expired' });
  res.json(item);
});

app.post('/api/drive-upload', async (req, res) => {
  const { scriptUrl, folderId, filename, imageDataUrl } = req.body || {};
  if (!scriptUrl || !String(scriptUrl).startsWith('https://script.google.com/')) {
    return res.status(400).json({ error: 'Invalid Google Apps Script URL' });
  }
  if (!imageDataUrl || !String(imageDataUrl).startsWith('data:image/')) {
    return res.status(400).json({ error: 'Invalid image data' });
  }
  const isJpeg = String(imageDataUrl).startsWith('data:image/jpeg');
  const base64 = String(imageDataUrl).split(',')[1] || '';
  try {
    const resp = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        folderId: folderId || '',
        filename: filename || `photobooth-${Date.now()}.${isJpeg ? 'jpg' : 'png'}`,
        mimeType: isJpeg ? 'image/jpeg' : 'image/png',
        base64
      })
    });
    const text = await resp.text();
    let parsed = {};
    try { parsed = JSON.parse(text); } catch { parsed = { raw: text }; }
    if (!resp.ok || parsed.error) {
      return res.status(502).json({ error: parsed.error || `Drive upload failed (${resp.status})` });
    }
    res.json({ ok: true, ...parsed });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Drive upload error' });
  }
});

const pbWss = new WebSocketServer({ server, path: '/ws' });
const pbRooms = new Map();
pbWss.on('connection', (ws) => {
  let currentRoom = null;
  let currentRole = null;
  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (msg.type === 'join' && msg.room) {
      currentRoom = String(msg.room).slice(0, 24);
      currentRole = msg.role === 'host' ? 'host' : 'remote';
      if (!pbRooms.has(currentRoom)) pbRooms.set(currentRoom, { host: null, remotes: new Set() });
      const room = pbRooms.get(currentRoom);
      if (currentRole === 'host') {
        room.host = ws;
        ws.send(JSON.stringify({ type: 'joined', role: 'host', remoteCount: room.remotes.size }));
      } else {
        room.remotes.add(ws);
        ws.send(JSON.stringify({ type: 'joined', role: 'remote', hasHost: Boolean(room.host) }));
        if (room.host && room.host.readyState === 1) {
          room.host.send(JSON.stringify({ type: 'remote-status', connected: true, remoteCount: room.remotes.size }));
        }
      }
      return;
    }
    if (!currentRoom || !pbRooms.has(currentRoom)) return;
    const room = pbRooms.get(currentRoom);
    if (currentRole === 'remote' && room.host && room.host.readyState === 1) {
      room.host.send(JSON.stringify(msg));
    } else if (currentRole === 'host') {
      for (const remote of room.remotes) {
        if (remote.readyState === 1) remote.send(JSON.stringify(msg));
      }
    }
  });
  ws.on('close', () => {
    if (!currentRoom || !pbRooms.has(currentRoom)) return;
    const room = pbRooms.get(currentRoom);
    if (currentRole === 'host' && room.host === ws) {
      room.host = null;
      for (const r of room.remotes) {
        if (r.readyState === 1) r.send(JSON.stringify({ type: 'host-disconnected' }));
      }
    } else if (currentRole === 'remote') {
      room.remotes.delete(ws);
      if (room.host && room.host.readyState === 1) {
        room.host.send(JSON.stringify({ type: 'remote-status', connected: room.remotes.size > 0, remoteCount: room.remotes.size }));
      }
    }
    if (!room.host && room.remotes.size === 0) pbRooms.delete(currentRoom);
  });
});

// Fallback to index.html for SPA (with route-specific <title> so QR scanners/Zalo preview the right title!)
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/socket.io')) return next();
  const indexPath = path.join(clientDistPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    const p = req.path.replace(/\/+$/, '');
    const routes = readPortalRoutes();
    const disabledRoute =
      ((p === '/lixi' || p.startsWith('/lixi/')) && !routes.lixi) ||
      ((p === '/giangsinh' || p === '/giangxinh' || p === '/noel' || p === '/giangsinh/qr') && !routes.giangsinh) ||
      (p === '/tuchua' && !routes.tuchua) ||
      (p === '/longtieng' && !routes.longtieng) ||
      ((p === '/photobooth' || p.startsWith('/photobooth/')) && !routes.photobooth);

    if (disabledRoute) {
      return res.status(403).type('html').send(`<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tạm đóng</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#f8fafc;font-family:system-ui,sans-serif;text-align:center;padding:20px}.box{background:#1e293b;border:1px solid rgba(148,163,184,.25);border-radius:16px;padding:28px;max-width:400px}a{display:inline-block;margin-top:16px;padding:10px 18px;background:#38bdf8;color:#0f172a;text-decoration:none;border-radius:10px;font-weight:700}</style></head><body><div class="box"><div style="font-size:2.4rem">🔒</div><h2>Chương trình tạm đóng</h2><p style="color:#cbd5e1;font-size:.92rem">Liên kết này hiện đang được quản trị viên tạm khóa.</p><a href="/">🏠 Về Trang Chủ</a></div></body></html>`);
    }

    if (p === '/photobooth') {
      const pbIndex = path.join(clientDistPath, 'photobooth', 'index.html');
      if (fs.existsSync(pbIndex)) return res.sendFile(pbIndex);
    }

    if (p === '/admin') {
      const html = fs.readFileSync(indexPath, 'utf8').replace(
        /<title>[\s\S]*?<\/title>/i,
        '<title>⚙️ Quản Trị Hệ Thống • Văn Hóa Số</title>'
      );
      return res.type('html').send(html);
    }
    if (p === '/giangsinh' || p === '/giangxinh' || p === '/noel' || p === '/giangsinh/qr' || p === '/giangxinh/qr') {
      const html = fs.readFileSync(indexPath, 'utf8')
        .replace(
          /<title>[\s\S]*?<\/title>/i,
          '<title>🎄 Giáng Sinh An Lành • Lời Chúc Noel</title>'
        )
        .replace(
          '<html lang="vi">',
          '<html lang="vi" class="route-cover route-cover-xmas">'
        );
      return res.type('html').send(html);
    }
    if (p === '/lixi' || p.startsWith('/lixi/')) {
      const html = fs.readFileSync(indexPath, 'utf8')
        .replace(
          /<title>[\s\S]*?<\/title>/i,
          '<title>🧧 Lắc Quẻ Lì Xì Đầu Xuân</title>'
        )
        .replace(
          '<html lang="vi">',
          '<html lang="vi" class="route-cover route-cover-lixi">'
        );
      return res.type('html').send(html);
    }
    if (p === '/longtieng') {
      const html = fs.readFileSync(indexPath, 'utf8').replace(
        /<title>[\s\S]*?<\/title>/i,
        '<title>🎙️ Lồng Tiếng AI • Giọng Đọc Tự Nhiên</title>'
      );
      return res.type('html').send(html);
    }
    if (p === '/tuchua') {
      const html = fs.readFileSync(indexPath, 'utf8').replace(
        /<title>[\s\S]*?<\/title>/i,
        '<title>🪷 Chùa Vừa Làm Vừa Tu 3D • Làm Việc Chánh Niệm</title>'
      );
      return res.type('html').send(html);
    }
    res.sendFile(indexPath);
  } else {
    res.send('Chùa Online 3D Backend is running. Building frontend assets...');
  }
});

// State
const rooms = new Map();

function getOrCreateRoom(roomId = 'dai-hung-bao-dien') {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      id: roomId,
      name: roomId === 'dai-hung-bao-dien' ? 'Chùa Vừa Làm Vừa Tu' : `Phòng Thiền ${roomId}`,
      players: new Map(),
      totalMerit: 0,
      activeIncense: 0,
      bellStrikes: 0,
      chatHistory: []
    });
  }
  return rooms.get(roomId);
}

// 32 Quẻ xăm Phật Pháp & Lời Phật Dạy An Lạc
const FORTUNES = [
  { id: 1, title: 'Thượng Thượng: Tâm Bình Thế Giới Bình', poem: 'Tâm an vạn sự tự an bài\nTrí sáng lòng trong vượt chông gai\nHoa sen nở rộ đài thanh tịnh\nPhước đức đong đầy đón tương lai.', advice: 'Hôm nay tâm trí sáng suốt, mọi sự hanh thông, hãy mỉm cười và hoan hỷ đón nhận.' },
  { id: 2, title: 'Đại Cát: Bát Nhã Tâm Kinh', poem: 'Gieo hạt từ bi gặt phước lành\nĐường đời thênh thang bước bộ hành\nThị phi gác lại bên thềm vắng\nMột đóa sen hồng ngát cành xanh.', advice: 'Tâm từ bi xua tan muộn phiền, công việc và học tập có quý nhân phù trợ.' },
  { id: 3, title: 'Thượng Cát: Vạn Sự Tùy Duyên', poem: 'Đến đi như gió thoảng mây trôi\nVướng bận làm chi chuyện lỡ rồi\nNở một nụ cười buông chấp niệm\nBình yên ngay tại chốn này thôi.', advice: 'Đừng quá cưỡng cầu, thuận theo tự nhiên sẽ đạt được kết quả êm đẹp ngoài mong đợi.' },
  { id: 4, title: 'Trung Cát: Nhẫn Nhục Ba La Mật', poem: 'Nhẫn một chút gió yên sóng lặng\nLùi một bước biển rộng trời cao\nLời thô tiếng ác đừng lưu giữ\nTâm định như trăng sáng dạt dào.', advice: 'Hôm nay nên nói lời ái ngữ, giữ hòa khí, tránh tranh cãi với người khác.' },
  { id: 5, title: 'Thượng Thượng: Hoa Khai Kiến Phật', poem: 'Mỗi bước chân đi chạm đất lành\nChuông chiều ngân vọng chốn thiền thanh\nTài lộc duyên may cùng hội tụ\nCông đức vun bồi phúc tự sinh.', advice: 'Rất may mắn về tình bạn bè, thi cử và công việc. Nhớ chia sẻ niềm vui với người thân.' },
  { id: 6, title: 'Cát: Tự Tại Tiêu Dao', poem: 'Sáng ngắm mây bay chiều gió đưa\nLòng không vướng bận chuyện hơn thua\nCơm chay thanh đạm vui ngày tháng\nPhước báo lưu truyền tựa bóng xưa.', advice: 'Tâm hồn thảnh thơi, hãy dành thời gian chăm sóc sức khỏe và ngủ một giấc thật ngon.' },
  { id: 7, title: 'Đại Cát: Lục Độ Vạn Hạnh', poem: 'Bố thí cho đi phước lại về\nĐoạn trừ chấp trước khỏi u mê\nÁnh sáng Như Lai soi muôn lối\nCùng nhau vượt khỏi chốn bến mê.', advice: 'Làm việc thiện nhỏ hôm nay sẽ mang lại may mắn lớn vào ngày mai.' },
  { id: 8, title: 'Thượng Cát: Tĩnh Lặng Quán Chiếu', poem: 'Ngồi lại bên nhau tĩnh lặng thiền\nBao nhiêu phiền não hóa mây yên\nMõ khua tỉnh giấc người mê ngủ\nÁnh mắt trao nhau vẹn chữ duyên.', advice: 'Hãy chậm lại một nhịp trước khi ra quyết định quan trọng.' }
];

io.on('connection', (socket) => {
  let currentRoomId = 'dai-hung-bao-dien';
  let playerInfo = null;

  socket.on('joinLixiAdmin', ({ token }) => {
    const session = getTokenSession(token);
    if (session) {
      socket.join(`lixi-admin:${session.fundId}`);
    }
  });

  socket.on('join', ({ name, roomId = 'dai-hung-bao-dien', robeColor = '#E69500', hat = 'none', beads = true }) => {
    currentRoomId = roomId || 'dai-hung-bao-dien';
    const room = getOrCreateRoom(currentRoomId);
    socket.join(currentRoomId);

    // Xuất phát từ Cửa Chùa (Temple Entrance Door)
    const spawnX = (Math.random() - 0.5) * 2.2;
    const spawnZ = 18.2;

    playerInfo = {
      id: socket.id,
      name: name || `Đồng tu #${socket.id.slice(0, 4)}`,
      robeColor: robeColor || '#E69500',
      hat: hat || 'none',
      beads: beads !== false,
      x: spawnX,
      y: 0,
      z: spawnZ,
      rotY: Math.PI, // Facing Buddha into the hall
      action: 'stand',
      merit: 0,
      currentBubble: null,
      bubbleTimer: null
    };

    room.players.set(socket.id, playerInfo);

    socket.emit('initRoom', {
      yourId: socket.id,
      roomId: currentRoomId,
      roomName: room.name,
      totalMerit: room.totalMerit,
      activeIncense: room.activeIncense,
      bellStrikes: room.bellStrikes,
      players: Array.from(room.players.values()).map(p => ({
        id: p.id,
        name: p.name,
        robeColor: p.robeColor,
        hat: p.hat,
        beads: p.beads,
        x: p.x,
        y: p.y,
        z: p.z,
        rotY: p.rotY,
        action: p.action,
        merit: p.merit,
        currentBubble: p.currentBubble
      })),
      chatHistory: room.chatHistory.slice(-20)
    });

    socket.to(currentRoomId).emit('playerJoined', {
      id: playerInfo.id,
      name: playerInfo.name,
      robeColor: playerInfo.robeColor,
      hat: playerInfo.hat,
      beads: playerInfo.beads,
      x: playerInfo.x,
      y: playerInfo.y,
      z: playerInfo.z,
      rotY: playerInfo.rotY,
      action: playerInfo.action,
      merit: playerInfo.merit
    });

    const systemMsg = {
      id: 'sys_' + Date.now(),
      senderId: 'system',
      senderName: 'Chính Điện',
      text: `Đồng tu [${playerInfo.name}] đã bước vào Chùa Vừa Làm Vừa Tu. Vừa làm vừa tu, deadline không quạu! Nam Mô A Di Đà Phật!`,
      timestamp: Date.now()
    };
    room.chatHistory.push(systemMsg);
    io.to(currentRoomId).emit('newChatMessage', systemMsg);
  });

  // Update profile (Change Name / Robe Color without adding a duplicate avatar!)
  socket.on('updateProfile', ({ name, robeColor }) => {
    const room = rooms.get(currentRoomId);
    if (!room || !playerInfo) return;

    const oldName = playerInfo.name;
    if (name && name.trim()) {
      playerInfo.name = name.trim().slice(0, 30);
    }
    if (robeColor) {
      playerInfo.robeColor = robeColor;
    }

    io.to(currentRoomId).emit('playerProfileUpdated', {
      id: socket.id,
      name: playerInfo.name,
      robeColor: playerInfo.robeColor
    });

    if (oldName !== playerInfo.name) {
      const updateMsg = {
        id: 'sys_' + Date.now(),
        senderId: 'system',
        senderName: 'Chính Điện',
        text: `Đồng tu [${oldName}] đã đổi pháp danh thành [${playerInfo.name}].`,
        timestamp: Date.now()
      };
      room.chatHistory.push(updateMsg);
      io.to(currentRoomId).emit('newChatMessage', updateMsg);
    }
  });

  socket.on('move', (coords) => {
    const room = rooms.get(currentRoomId);
    if (!room || !playerInfo) return;

    playerInfo.x = coords.x;
    playerInfo.y = coords.y || 0;
    playerInfo.z = coords.z;
    if (typeof coords.rotY === 'number') {
      playerInfo.rotY = coords.rotY;
    }

    socket.to(currentRoomId).emit('playerMoved', {
      id: socket.id,
      x: playerInfo.x,
      y: playerInfo.y,
      z: playerInfo.z,
      rotY: playerInfo.rotY
    });
  });

  socket.on('action', ({ action }) => {
    const room = rooms.get(currentRoomId);
    if (!room || !playerInfo) return;

    playerInfo.action = action;
    io.to(currentRoomId).emit('playerActionChanged', {
      id: socket.id,
      action
    });
  });

  // Chat message (appears above head in 3D & in chatbox)
  socket.on('chat', ({ text }) => {
    const room = rooms.get(currentRoomId);
    if (!room || !playerInfo) return;

    const trimmed = (text || '').trim().slice(0, 150);
    if (!trimmed) return;

    const msgObj = {
      id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      senderId: socket.id,
      senderName: playerInfo.name,
      text: trimmed,
      timestamp: Date.now()
    };

    room.chatHistory.push(msgObj);
    if (room.chatHistory.length > 50) room.chatHistory.shift();

    playerInfo.currentBubble = {
      text: trimmed,
      expireAt: Date.now() + 6000
    };

    io.to(currentRoomId).emit('newChatMessage', msgObj);
    io.to(currentRoomId).emit('showBubble', {
      playerId: socket.id,
      text: trimmed,
      duration: 6000
    });
  });

  socket.on('strikeWoodfish', () => {
    const room = rooms.get(currentRoomId);
    if (!room || !playerInfo) return;

    playerInfo.merit += 1;
    room.totalMerit += 1;

    io.to(currentRoomId).emit('woodfishStruck', {
      playerId: socket.id,
      playerName: playerInfo.name,
      playerMerit: playerInfo.merit,
      totalMerit: room.totalMerit
    });
  });

  socket.on('strikeBell', () => {
    const room = rooms.get(currentRoomId);
    if (!room || !playerInfo) return;

    room.bellStrikes += 1;
    playerInfo.merit += 5;
    room.totalMerit += 5;

    io.to(currentRoomId).emit('bellStruck', {
      playerId: socket.id,
      playerName: playerInfo.name,
      playerMerit: playerInfo.merit,
      totalMerit: room.totalMerit
    });
  });

  socket.on('lightIncense', () => {
    const room = rooms.get(currentRoomId);
    if (!room || !playerInfo) return;

    room.activeIncense += 3;
    playerInfo.merit += 3;
    room.totalMerit += 3;

    io.to(currentRoomId).emit('incenseLit', {
      playerId: socket.id,
      playerName: playerInfo.name,
      activeIncense: room.activeIncense,
      totalMerit: room.totalMerit
    });
  });

  socket.on('drawFortune', () => {
    const room = rooms.get(currentRoomId);
    if (!room || !playerInfo) return;

    const randomFortune = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
    playerInfo.merit += 2;
    room.totalMerit += 2;

    socket.emit('fortuneResult', randomFortune);

    const announce = {
      id: 'fortune_' + Date.now(),
      senderId: 'system',
      senderName: 'Xin Xăm Quán Âm',
      text: `Đồng tu [${playerInfo.name}] vừa gieo được quẻ: "${randomFortune.title}"! Chúc vạn sự cát tường!`,
      timestamp: Date.now()
    };
    room.chatHistory.push(announce);
    io.to(currentRoomId).emit('newChatMessage', announce);
  });

  // =========================================================================
  // MINI-GAMES & TÍNH NĂNG MỚI: PHÓNG SINH, CHƠI CỜ, TRÀ ĐẠO
  // =========================================================================

  // 1. Phóng Sinh Cá / Thả Hoa Đăng vào Hồ Sen
  socket.on('releaseCreature', ({ creatureType = 'carp', prayerText = '' }) => {
    const room = rooms.get(currentRoomId);
    if (!room || !playerInfo) return;

    const meritMap = {
      carp: 10,
      goldfish: 15,
      koi: 25,
      turtle: 50,
      lantern: 20
    };
    const earnedMerit = meritMap[creatureType] || 10;
    playerInfo.merit += earnedMerit;
    room.totalMerit += earnedMerit;

    const creatureNameMap = {
      carp: 'Cá Chép Đỏ May Mắn 🐟',
      goldfish: 'Cá Vàng An Lạc 🐠',
      koi: 'Cá Koi Ngũ Sắc 🎏',
      turtle: 'Cụ Rùa Trường Thọ 🐢',
      lantern: 'Đèn Hoa Đăng Cầu An 🪷'
    };
    const cName = creatureNameMap[creatureType] || 'Sinh linh';

    io.to(currentRoomId).emit('creatureReleased', {
      playerId: socket.id,
      playerName: playerInfo.name,
      creatureType,
      prayerText,
      earnedMerit,
      playerMerit: playerInfo.merit,
      totalMerit: room.totalMerit
    });

    const sysMsg = {
      id: 'release_' + Date.now(),
      senderId: 'system',
      senderName: 'Hồ Sen Phóng Sinh',
      text: `Đồng tu [${playerInfo.name}] vừa phóng sinh một chú ${cName} (+${earnedMerit} Công Đức) với tâm nguyện: "${prayerText || 'Cầu muôn loài an lạc, deadline không quạu!'}". Nam Mô A Di Đà Phật!`,
      timestamp: Date.now()
    };
    room.chatHistory.push(sysMsg);
    io.to(currentRoomId).emit('newChatMessage', sysMsg);
  });

  // 2. Thưởng Trà Đàm Đạo
  socket.on('drinkTea', () => {
    const room = rooms.get(currentRoomId);
    if (!room || !playerInfo) return;

    playerInfo.merit += 5;
    room.totalMerit += 5;

    io.to(currentRoomId).emit('teaDrunk', {
      playerId: socket.id,
      playerName: playerInfo.name,
      playerMerit: playerInfo.merit,
      totalMerit: room.totalMerit
    });

    const sysMsg = {
      id: 'tea_' + Date.now(),
      senderId: 'system',
      senderName: 'Trà Đạo Chánh Niệm',
      text: `Đồng tu [${playerInfo.name}] vừa nâng chén trà sen tĩnh tâm (+5 Công Đức). Tâm tĩnh như nước, trí tuệ sáng ngời!`,
      timestamp: Date.now()
    };
    room.chatHistory.push(sysMsg);
    io.to(currentRoomId).emit('newChatMessage', sysMsg);
  });

  // 3. Hệ thống Cờ Chánh Niệm Multiplayer (PvP Online Chess)
  socket.on('chessInvite', ({ targetPlayerId }) => {
    if (!playerInfo) return;
    io.to(targetPlayerId).emit('chessInviteReceived', {
      inviterId: socket.id,
      inviterName: playerInfo.name
    });
  });

  socket.on('chessRespondInvite', ({ inviterId, accept }) => {
    if (!playerInfo) return;
    io.to(inviterId).emit('chessInviteResponse', {
      opponentId: socket.id,
      opponentName: playerInfo.name,
      accept
    });
  });

  socket.on('chessMove', (data) => {
    if (data && data.targetPlayerId) {
      io.to(data.targetPlayerId).emit('chessMoveMade', data);
    }
  });

  socket.on('chessResign', ({ targetPlayerId }) => {
    io.to(targetPlayerId).emit('chessOpponentResigned');
  });

  socket.on('chessDrawRequest', ({ targetPlayerId }) => {
    io.to(targetPlayerId).emit('chessDrawRequested', { fromId: socket.id, fromName: playerInfo?.name });
  });

  socket.on('chessDrawResponse', ({ targetPlayerId, accept }) => {
    io.to(targetPlayerId).emit('chessDrawResponded', { accept });
  });

  socket.on('chessGameOver', ({ winnerId, loserId, winnerName, reason }) => {
    const room = rooms.get(currentRoomId);
    if (winnerId && playerInfo && socket.id === winnerId) {
      playerInfo.merit += 50;
      if (room) room.totalMerit += 50;
    }
    const sysMsg = {
      id: 'chess_' + Date.now(),
      senderId: 'system',
      senderName: 'Kỳ Đài Chánh Niệm',
      text: `Trận cờ chánh niệm đã kết thúc! Kỳ thủ [${winnerName}] đã giành chiến thắng (+50 Công Đức). Kỳ Đạo Đàm Đạo, tâm bình thế giới bình!`,
      timestamp: Date.now()
    };
    if (room) {
      room.chatHistory.push(sysMsg);
      io.to(currentRoomId).emit('newChatMessage', sysMsg);
    }
  });

  socket.on('disconnect', () => {
    const room = rooms.get(currentRoomId);
    if (room && playerInfo) {
      room.players.delete(socket.id);
      socket.to(currentRoomId).emit('playerLeft', { id: socket.id, name: playerInfo.name });
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`===============================================`);
  console.log(`🌸 CHÙA ONLINE 3D METAVERSE ĐANG HOẠT ĐỘNG 🌸`);
  console.log(`👉 Cổng máy chủ: http://0.0.0.0:${PORT}`);
  console.log(`===============================================`);
});
