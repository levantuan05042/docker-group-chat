import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = path.join(__dirname, 'lixi-state.json');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const DEFAULT_FUND_ID = 'mac-dinh';

const DEFAULT_DENOMINATIONS = [
  { id: 'd10', amount: 10000, title: 'Lộc Khởi Đầu', enabled: true, weight: 30, count: 10 },
  { id: 'd20', amount: 20000, title: 'Bình An Như Ý', enabled: true, weight: 30, count: 8 },
  { id: 'd50', amount: 50000, title: 'Tấn Tài Tấn Lộc', enabled: true, weight: 22, count: 5 },
  { id: 'd100', amount: 100000, title: 'Đại Cát Đại Lợi', enabled: true, weight: 12, count: 3 },
  { id: 'd200', amount: 200000, title: 'Phú Quý An Khang', enabled: true, weight: 5, count: 1 },
  { id: 'd500', amount: 500000, title: 'Lộc Vàng Thượng Hạng ⭐', enabled: false, weight: 1, count: 1 }
];

const BLESSINGS = [
  'Chúc cháu hay ăn chóng lớn, học hành tấn tới, cả năm vui vẻ như hoa mai nở!',
  'Chăm ngoan vâng lời ông bà cha mẹ, mắt sáng lòng trong, vạn sự hanh thông!',
  'Năm mới lộc đầy tay, điểm mười đầy vở, sức khỏe dồi dào, tiếng cười rộn rã!',
  'Tâm bình thế giới bình — chúc cháu luôn bình an, tự tin và gặp thật nhiều điều may mắn!',
  'Khai xuân đại cát! Chúc cháu thông minh lanh lợi, bước vào năm mới rạng ngời niềm vui!',
  'Một quẻ lì xì, ngàn điều như ý — chúc cháu bình an, ngoan hiền và tỏa sáng mỗi ngày!'
];

const FORTUNE_TIERS = [
  'Thượng Thượng Cát',
  'Đại Cát Đại Lợi',
  'Khai Xuân Như Ý',
  'Phước Lộc Viên Mãn',
  'Cát Tường An Lạc'
];

// token -> { fundId, expiresAt }
const adminTokens = new Map();

function cloneDefaults() {
  return DEFAULT_DENOMINATIONS.map(d => ({ ...d }));
}

export function sanitizeFundId(raw) {
  return String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
}

function createDefaultFund(id = DEFAULT_FUND_ID, name = 'Quỹ Lộc Xuân Chung', pin = process.env.LIXI_ADMIN_PIN || '8888') {
  return {
    id,
    name: String(name || 'Quỹ Lì Xì Đầu Xuân').slice(0, 50),
    adminPin: String(pin || '8888').trim(),
    mode: 'weighted',
    denominations: cloneDefaults(),
    history: [],
    createdAt: Date.now()
  };
}

function loadStore() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      // Already multi-fund schema
      if (parsed && parsed.funds && typeof parsed.funds === 'object') {
        if (!parsed.funds[DEFAULT_FUND_ID]) {
          parsed.funds[DEFAULT_FUND_ID] = createDefaultFund();
        }
        return { funds: parsed.funds };
      }
      // Auto-migrate legacy single-fund file
      if (parsed && Array.isArray(parsed.denominations)) {
        const legacy = createDefaultFund(DEFAULT_FUND_ID, 'Quỹ Lộc Xuân Chung', parsed.adminPin || '8888');
        legacy.mode = parsed.mode === 'inventory' ? 'inventory' : 'weighted';
        legacy.denominations = parsed.denominations;
        legacy.history = Array.isArray(parsed.history) ? parsed.history : [];
        return { funds: { [DEFAULT_FUND_ID]: legacy } };
      }
    }
  } catch {
    // Fallback to clean defaults on parse error
  }
  return {
    funds: {
      [DEFAULT_FUND_ID]: createDefaultFund()
    }
  };
}

let store = loadStore();

function persistStore() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf8');
  } catch {
    // Keep running in-memory if disk write fails
  }
}

function getFund(rawFundId) {
  const fundId = sanitizeFundId(rawFundId) || DEFAULT_FUND_ID;
  return store.funds[fundId] || null;
}

function getAvailablePool(fund) {
  if (!fund) return [];
  return fund.denominations.filter(d => {
    if (!d.enabled) return false;
    if (fund.mode === 'inventory') {
      return (Number(d.count) || 0) > 0;
    }
    return (Number(d.weight) || 0) > 0;
  });
}

function pickDenomination(fund, pool) {
  const getWeight = (item) =>
    fund.mode === 'inventory'
      ? Math.max(0, Number(item.count) || 0)
      : Math.max(0, Number(item.weight) || 0);

  const totalWeight = pool.reduce((sum, item) => sum + getWeight(item), 0);
  if (totalWeight <= 0) return pool[0];

  let roll = Math.random() * totalWeight;
  for (const item of pool) {
    roll -= getWeight(item);
    if (roll <= 0) return item;
  }
  return pool[pool.length - 1];
}

export function getPublicStatus(rawFundId) {
  const fundId = sanitizeFundId(rawFundId) || DEFAULT_FUND_ID;
  const fund = getFund(fundId);
  if (!fund) {
    return { exists: false, fundId, fundName: '', available: false };
  }
  return {
    exists: true,
    fundId: fund.id,
    fundName: fund.name,
    available: getAvailablePool(fund).length > 0
  };
}

export function drawLixi(rawFundId, rawKidName) {
  const fund = getFund(rawFundId);
  if (!fund) {
    return { error: 'NOT_FOUND' };
  }
  const pool = getAvailablePool(fund);
  if (pool.length === 0) {
    return { error: 'EMPTY_POOL' };
  }

  const chosen = pickDenomination(fund, pool);
  if (fund.mode === 'inventory') {
    chosen.count = Math.max(0, (Number(chosen.count) || 0) - 1);
  }

  const stickNumber = String(Math.floor(Math.random() * 68) + 1).padStart(2, '0');
  const tier = FORTUNE_TIERS[Math.floor(Math.random() * FORTUNE_TIERS.length)];
  const blessing = BLESSINGS[Math.floor(Math.random() * BLESSINGS.length)];
  const kidName = (String(rawKidName || '').trim().slice(0, 32)) || `Lượt #${fund.history.length + 1}`;
  const time = new Date().toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Ho_Chi_Minh'
  });

  const record = {
    id: Date.now(),
    kidName,
    stickNumber,
    amount: chosen.amount,
    title: chosen.title,
    time
  };

  fund.history.unshift(record);
  if (fund.history.length > 200) {
    fund.history.length = 200;
  }
  persistStore();

  return {
    result: {
      fundId: fund.id,
      fundName: fund.name,
      stickNumber,
      tier,
      blessing,
      kidName,
      amount: chosen.amount,
      title: chosen.title,
      time
    }
  };
}

function issueToken(fundId) {
  const token = crypto.randomBytes(24).toString('hex');
  adminTokens.set(token, { fundId, expiresAt: Date.now() + TOKEN_TTL_MS });
  return token;
}

export function createFund({ fundName, fundId: requestedId, pin }) {
  const cleanName = String(fundName || '').trim().slice(0, 50);
  const cleanPin = String(pin || '').trim();
  if (!cleanName) {
    return { error: 'Vui lòng nhập tên quỹ lì xì' };
  }
  if (cleanPin.length < 4) {
    return { error: 'Mã PIN cần tối thiểu 4 ký tự' };
  }

  let slug = sanitizeFundId(requestedId || cleanName);
  if (!slug || slug.length < 2) {
    slug = 'quy-' + crypto.randomBytes(2).toString('hex');
  }
  if (store.funds[slug]) {
    if (requestedId && sanitizeFundId(requestedId)) {
      return { error: `Mã quỹ "${slug}" đã tồn tại, hãy chọn mã khác` };
    }
    slug = `${slug}-${crypto.randomBytes(2).toString('hex')}`;
  }

  const newFund = createDefaultFund(slug, cleanName, cleanPin);
  store.funds[slug] = newFund;
  persistStore();

  const token = issueToken(slug);
  return { token, fundId: slug, state: getAdminState(slug) };
}

export function loginAdmin(rawFundId, pin) {
  const fundId = sanitizeFundId(rawFundId) || DEFAULT_FUND_ID;
  const fund = getFund(fundId);
  if (!fund) {
    return { error: 'NOT_FOUND' };
  }
  const entered = String(pin ?? '').trim();
  const expected = String(fund.adminPin || '8888').trim();
  if (!entered || entered !== expected) {
    return { error: 'INVALID_PIN' };
  }
  const token = issueToken(fund.id);
  return { token, fundId: fund.id, state: getAdminState(fund.id) };
}

export function getTokenSession(token) {
  if (!token) return null;
  const session = adminTokens.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    adminTokens.delete(token);
    return null;
  }
  if (!store.funds[session.fundId]) {
    adminTokens.delete(token);
    return null;
  }
  return session;
}

export function logoutAdmin(token) {
  if (token) adminTokens.delete(token);
}

export function getAdminState(fundId) {
  const fund = getFund(fundId);
  if (!fund) return null;
  return {
    fundId: fund.id,
    fundName: fund.name,
    mode: fund.mode,
    denominations: fund.denominations,
    history: fund.history
  };
}

export function updateAdminConfig(fundId, { fundName, mode, denominations, newPin }) {
  const fund = getFund(fundId);
  if (!fund) return null;

  if (typeof fundName === 'string' && fundName.trim()) {
    fund.name = fundName.trim().slice(0, 50);
  }
  if (mode === 'weighted' || mode === 'inventory') {
    fund.mode = mode;
  }
  if (Array.isArray(denominations) && denominations.length > 0) {
    fund.denominations = denominations
      .map(d => ({
        id: String(d.id || 'c_' + Date.now()),
        amount: Math.max(1000, parseInt(d.amount, 10) || 10000),
        title: String(d.title || 'Lộc Xuân').slice(0, 40),
        enabled: Boolean(d.enabled),
        weight: Math.max(0, Math.min(999, parseInt(d.weight, 10) || 0)),
        count: Math.max(0, Math.min(999, parseInt(d.count, 10) || 0))
      }))
      .sort((a, b) => a.amount - b.amount);
  }
  if (typeof newPin === 'string' && newPin.trim().length >= 4) {
    fund.adminPin = newPin.trim().slice(0, 12);
  }
  persistStore();
  return getAdminState(fund.id);
}

export function resetAdminConfig(fundId) {
  const fund = getFund(fundId);
  if (!fund) return null;
  fund.denominations = cloneDefaults();
  persistStore();
  return getAdminState(fund.id);
}

export function clearAdminHistory(fundId) {
  const fund = getFund(fundId);
  if (!fund) return null;
  fund.history = [];
  persistStore();
  return getAdminState(fund.id);
}
