const crypto = require('crypto');

const KNOWN_DB_ERRORS = ['INACTIVE', 'SLOTS_FULL', 'ALREADY', 'NOT_PENDING', 'NOTHING', 'NOT_FOUND'];

class AppError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

// Telegram Mini App initData imzosini tekshiradi va foydalanuvchini qaytaradi
function verifyInitData(initData) {
  const token = process.env.BOT_TOKEN;
  if (!token || !initData || typeof initData !== 'string') return null;

  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  const secret = crypto.createHmac('sha256', 'WebAppData').update(token).digest();
  const calc = crypto.createHmac('sha256', secret).update(dataCheckString).digest('hex');
  if (calc.length !== hash.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(calc), Buffer.from(hash))) return null;

  const authDate = Number(params.get('auth_date'));
  if (!authDate || Date.now() / 1000 - authDate > 86400) return null;

  try {
    const user = JSON.parse(params.get('user') || 'null');
    return user && Number.isInteger(user.id) ? user : null;
  } catch {
    return null;
  }
}

// Supabase REST so'rovi (faqat serverda, maxfiy kalit bilan)
async function sb(path, { method = 'GET', body, prefer } = {}) {
  const base = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_KEY || '';
  if (!base || !key) throw new Error('SUPABASE env vars are missing');

  const headers = { apikey: key, 'Content-Type': 'application/json' };
  // Eski service_role kaliti JWT bo'ladi; yangi sb_secret_ kalitida faqat apikey yetarli
  if (!key.startsWith('sb_')) headers.Authorization = `Bearer ${key}`;
  if (prefer) headers.Prefer = prefer;

  const r = await fetch(`${base}/rest/v1/${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }

  if (!r.ok) {
    const msg = (data && data.message) || '';
    if (KNOWN_DB_ERRORS.includes(msg)) throw new AppError(msg);
    throw new Error(`DB ${r.status}: ${msg || text}`);
  }
  return data;
}

const rpc = (fn, args) => sb(`rpc/${fn}`, { method: 'POST', body: args });

async function tgCall(method, params) {
  const r = await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return r.json();
}

// Xabar yuborish; xato bo'lsa asosiy ishni to'xtatmaydi. Yuborilsa true qaytaradi.
async function tgSend(chatId, text, extra = {}) {
  if (!chatId || String(chatId) === '0') return false;
  try {
    const r = await tgCall('sendMessage', { chat_id: chatId, text, ...extra });
    return !!(r && r.ok);
  } catch (e) {
    console.error('tgSend failed', e);
    return false;
  }
}

// Bot username (referal havola uchun), bir marta olinadi
let botUsernameCache = null;
async function getBotUsername() {
  if (botUsernameCache) return botUsernameCache;
  try {
    const r = await tgCall('getMe', {});
    if (r && r.ok) botUsernameCache = r.result.username;
  } catch (e) {
    console.error('getMe failed', e);
  }
  return botUsernameCache || '';
}

module.exports = { AppError, verifyInitData, sb, rpc, tgCall, tgSend, getBotUsername };
