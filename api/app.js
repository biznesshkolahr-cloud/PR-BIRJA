const { AppError, verifyInitData, sb, rpc, tgSend, getBotUsername } = require('../lib/core');

const int = (v) => {
  const n = Number(v);
  if (!Number.isInteger(n)) throw new AppError('FIELDS');
  return n;
};
const str = (v, max) => String(v ?? '').trim().slice(0, max);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function cleanUrl(raw) {
  const s = String(raw ?? '').trim();
  if (!s || s.length > 500) throw new AppError('BAD_URL');
  let u;
  try { u = new URL(s); } catch { throw new AppError('BAD_URL'); }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new AppError('BAD_URL');
  return u.toString();
}

function taskFields(body) {
  const task = {
    title_uz: str(body.title_uz, 200),
    title_ru: str(body.title_ru, 200),
    desc_uz: str(body.desc_uz, 3000),
    desc_ru: str(body.desc_ru, 3000),
    platform: str(body.platform, 60),
    points: int(body.points),
    slots: int(body.slots),
  };
  if (!task.title_uz || !task.title_ru) throw new AppError('FIELDS');
  if (task.points < 0 || task.points > 100000 || task.slots < 1 || task.slots > 10000) throw new AppError('FIELDS');
  return task;
}

const MSG = {
  uz: {
    approved: (title, pts, total, pct) =>
      `✅ Tasdiqlandi: ${title}\n+${pts} ball${pct ? ` (daraja bonusi +${pct}%)` : ''}. Jami: ${total} ball`,
    rejected: (title, note) =>
      `❌ Rad etildi: ${title}${note ? `\nIzoh: ${note}` : ''}\nHavolani tuzatib, qayta yuborishingiz mumkin.`,
    suggAccepted: (title, note) => `💡 Taklifingiz qabul qilindi: ${title}${note ? `\nIzoh: ${note}` : ''}`,
    suggRejected: (title, note) => `💡 Taklifingiz rad etildi: ${title}${note ? `\nIzoh: ${note}` : ''}`,
    paid: (amount) => `💰 ${amount} ball uchun to'lov amalga oshirildi. Rahmat!`,
  },
  ru: {
    approved: (title, pts, total, pct) =>
      `✅ Принято: ${title}\n+${pts} баллов${pct ? ` (бонус уровня +${pct}%)` : ''}. Всего: ${total}`,
    rejected: (title, note) =>
      `❌ Отклонено: ${title}${note ? `\nКомментарий: ${note}` : ''}\nМожно исправить и отправить снова.`,
    suggAccepted: (title, note) => `💡 Ваше предложение принято: ${title}${note ? `\nКомментарий: ${note}` : ''}`,
    suggRejected: (title, note) => `💡 Ваше предложение отклонено: ${title}${note ? `\nКомментарий: ${note}` : ''}`,
    paid: (amount) => `💰 Выплата за ${amount} баллов произведена. Спасибо!`,
  },
};
const msgFor = (lang) => MSG[lang] || MSG.uz;

let APP_URL = '';

const ME_FIELDS = 'id,first_name,username,lang,points,paid_total,approved_count,ref_earned,ref_by,pro_until,created_at';

const isPro = (m) => !!(m && m.pro_until && new Date(m.pro_until) > new Date());

function cleanFileUrl(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  return cleanUrl(s);
}

function productFields(body) {
  const p = {
    kind: body.kind === 'shop' ? 'shop' : 'library',
    title_uz: str(body.title_uz, 200),
    title_ru: str(body.title_ru, 200),
    desc_uz: str(body.desc_uz, 3000),
    desc_ru: str(body.desc_ru, 3000),
    category: str(body.category, 60),
    price: int(body.price),
    pro_free: body.pro_free === true,
    file_url: cleanFileUrl(body.file_url),
  };
  if (!p.title_uz || !p.title_ru) throw new AppError('FIELDS');
  if (p.price < 0 || p.price > 100000000) throw new AppError('FIELDS');
  return p;
}

const fmtSum = (n) => Number(n || 0).toLocaleString('ru-RU');
const fmtDay = (iso) => {
  const d = new Date(iso);
  return `${String(d.getUTCDate()).padStart(2, '0')}.${String(d.getUTCMonth() + 1).padStart(2, '0')}.${d.getUTCFullYear()}`;
};
const ORDER_MSG = {
  uz: {
    pro: (until) => `⭐ Muller Pro faollashtirildi! Amal qilish muddati: ${until} gacha.`,
    product: (title) => `📦 «${title}» sizga ochildi. Ilovadagi Do'kon bo'limidan oching.`,
    canceled: (title, note) => `Arizangiz bekor qilindi: ${title}${note ? `\nIzoh: ${note}` : ''}`,
  },
  ru: {
    pro: (until) => `⭐ Muller Pro активирован! Действует до ${until}.`,
    product: (title) => `📦 «${title}» открыт для вас. Откройте в разделе «Магазин» в приложении.`,
    canceled: (title, note) => `Заявка отменена: ${title}${note ? `\nКомментарий: ${note}` : ''}`,
  },
};

async function handle(action, body, tgUser, isAdmin) {
  const uid = tgUser.id;
  const adminId = String(process.env.ADMIN_ID || '').trim();

  switch (action) {
    case 'me': {
      const rows = await sb(`members?id=eq.${uid}&select=${ME_FIELDS}`);
      let me = rows[0];
      const names = { first_name: str(tgUser.first_name, 100), username: str(tgUser.username, 100) };
      if (!me) {
        const lang = String(tgUser.language_code || '').startsWith('ru') ? 'ru' : 'uz';
        [me] = await sb(`members?select=${ME_FIELDS}`, {
          method: 'POST', body: { id: uid, ...names, lang }, prefer: 'return=representation',
        });
      } else if (me.first_name !== names.first_name || me.username !== names.username) {
        [me] = await sb(`members?id=eq.${uid}&select=${ME_FIELDS}`, {
          method: 'PATCH', body: names, prefer: 'return=representation',
        });
      }
      const [botUsername, adminRows] = await Promise.all([
        getBotUsername(),
        /^\d+$/.test(adminId) ? sb(`members?id=eq.${adminId}&select=username`) : Promise.resolve([]),
      ]);
      return { user: me, isAdmin, botUsername, adminUsername: (adminRows[0] && adminRows[0].username) || '' };
    }

    case 'setLang': {
      const lang = body.lang === 'ru' ? 'ru' : 'uz';
      await sb(`members?id=eq.${uid}`, { method: 'PATCH', body: { lang } });
      return { lang };
    }

    case 'tasks': {
      const [tasks, subs, me] = await Promise.all([
        sb('tasks_public?active=eq.true&order=created_at.desc'),
        sb(`submissions?user_id=eq.${uid}&select=id,task_id,url,status,admin_note,awarded,created_at,tasks(title_uz,title_ru,platform,points)&order=created_at.desc`),
        sb(`members?id=eq.${uid}&select=${ME_FIELDS}`),
      ]);
      return { tasks, subs, me: me[0] || null };
    }

    case 'submit': {
      const taskId = int(body.taskId);
      const url = cleanUrl(body.url);
      const comment = str(body.comment, 1000);
      const res = await rpc('submit_link', { p_task: taskId, p_user: uid, p_url: url, p_comment: comment });
      const who = `${tgUser.first_name || ''}${tgUser.username ? ` (@${tgUser.username})` : ''}`;
      await tgSend(adminId, `🆕 Yangi havola #${res.id}\n${res.title_uz}\n${who}\n${url}`, {
        link_preview_options: { is_disabled: true },
      });
      return res;
    }

    case 'rating':
      return rpc('leaderboard', { p_user: uid });

    case 'profile': {
      const [friends, payouts] = await Promise.all([
        sb(`members?ref_by=eq.${uid}&select=first_name,approved_count,created_at&order=created_at.desc&limit=200`),
        sb(`payouts?user_id=eq.${uid}&select=amount,note,created_at&order=created_at.desc&limit=50`),
      ]);
      return { friends, payouts };
    }

    case 'suggestions':
      return sb(`suggestions?user_id=eq.${uid}&select=id,title,details,status,admin_note,created_at&order=created_at.desc&limit=50`);

    case 'suggest': {
      const title = str(body.title, 200);
      const details = str(body.details, 2000);
      if (!title) throw new AppError('FIELDS');
      const pending = await sb(`suggestions?user_id=eq.${uid}&status=eq.pending&select=id`);
      if (pending.length >= 5) throw new AppError('TOO_MANY');
      const [row] = await sb('suggestions', {
        method: 'POST', body: { user_id: uid, title, details }, prefer: 'return=representation',
      });
      const who = `${tgUser.first_name || ''}${tgUser.username ? ` (@${tgUser.username})` : ''}`;
      await tgSend(adminId, `💡 Yangi taklif\n${title}\n${who}${details ? `\n\n${details}` : ''}`);
      return row;
    }

    case 'market': {
      const [settingsRows, products, access, orders, meRows] = await Promise.all([
        sb('settings?id=eq.1&select=pro_month,pro_year'),
        sb('products?active=eq.true&order=created_at.desc'),
        sb(`product_access?user_id=eq.${uid}&select=product_id`),
        sb(`orders?user_id=eq.${uid}&status=eq.new&select=id,kind,plan,product_id,title,created_at`),
        sb(`members?id=eq.${uid}&select=pro_until`),
      ]);
      const pro = isPro(meRows[0]);
      const owned = new Set(access.map((a) => a.product_id));
      const list = products.map((p) => {
        const open = p.price === 0 || owned.has(p.id) || (p.pro_free && pro);
        const { file_url, ...rest } = p;
        return { ...rest, open, file_url: open ? file_url : '' };
      });
      return {
        settings: settingsRows[0] || { pro_month: 0, pro_year: 0 },
        products: list,
        orders,
        pro,
        pro_until: meRows[0] ? meRows[0].pro_until : null,
      };
    }

    case 'order': {
      const kind = body.kind === 'pro' ? 'pro' : 'product';
      const phone = str(body.phone, 30);
      const note = str(body.note, 500);
      if (phone.replace(/\D/g, '').length < 7) throw new AppError('PHONE');

      const pending = await sb(`orders?user_id=eq.${uid}&status=eq.new&select=id,kind,product_id`);
      if (pending.length >= 5) throw new AppError('TOO_MANY');

      const order = { user_id: uid, kind, phone, note };
      if (kind === 'pro') {
        const plan = body.plan === 'year' ? 'year' : 'month';
        if (pending.some((o) => o.kind === 'pro')) throw new AppError('ORDER_EXISTS');
        const [s] = await sb('settings?id=eq.1&select=pro_month,pro_year');
        Object.assign(order, {
          plan,
          title: plan === 'year' ? 'Muller Pro — 1 yil' : 'Muller Pro — 1 oy',
          amount: s ? (plan === 'year' ? s.pro_year : s.pro_month) : 0,
        });
      } else {
        const productId = int(body.productId);
        if (pending.some((o) => o.product_id === productId)) throw new AppError('ORDER_EXISTS');
        const [p] = await sb(`products?id=eq.${productId}&active=eq.true&select=id,title_uz,price`);
        if (!p) throw new AppError('NOT_FOUND');
        if (p.price === 0) throw new AppError('FREE');
        const owned = await sb(`product_access?user_id=eq.${uid}&product_id=eq.${productId}&select=product_id`);
        if (owned.length) throw new AppError('OWNED');
        Object.assign(order, { product_id: p.id, title: p.title_uz, amount: p.price });
      }

      const [row] = await sb('orders', { method: 'POST', body: order, prefer: 'return=representation' });
      const who = `${tgUser.first_name || ''}${tgUser.username ? ` (@${tgUser.username})` : ''}`;
      await tgSend(adminId,
        `🛒 Yangi ariza #${row.id}\n${row.title}\nSumma: ${fmtSum(row.amount)} so'm\n${who}\nTel: ${phone}${note ? `\nIzoh: ${note}` : ''}`);
      return row;
    }
  }

  // ---------------- Faqat admin ----------------
  if (!isAdmin) throw new AppError('FORBIDDEN');

  switch (action) {
    case 'adminPending': {
      const [subs, suggestions] = await Promise.all([
        sb('submissions?status=eq.pending&select=id,url,comment,created_at,tasks(title_uz,title_ru,points),members(first_name,username)&order=created_at.asc'),
        sb('suggestions?status=eq.pending&select=id,title,details,created_at,members(first_name,username)&order=created_at.asc'),
      ]);
      return { subs, suggestions };
    }

    case 'adminTasks':
      return sb('tasks_public?order=created_at.desc');

    case 'review': {
      const res = await rpc('review_submission', {
        p_id: int(body.id), p_approve: body.approve === true, p_note: str(body.note, 500),
      });
      const m = msgFor(res.lang);
      const title = res.lang === 'ru' ? res.title_ru : res.title_uz;
      await tgSend(res.user_id, res.approve
        ? m.approved(title, res.points, res.total, res.bonus_pct)
        : m.rejected(title, res.note));
      return res;
    }

    case 'reviewSuggestion': {
      const accept = body.accept === true;
      const note = str(body.note, 500);
      const rows = await sb(`suggestions?id=eq.${int(body.id)}&status=eq.pending&select=id,title,user_id,members(lang)`, {
        method: 'PATCH',
        body: { status: accept ? 'accepted' : 'rejected', admin_note: note, reviewed_at: new Date().toISOString() },
        prefer: 'return=representation',
      });
      if (!rows.length) throw new AppError('NOT_PENDING');
      const s = rows[0];
      const m = msgFor(s.members && s.members.lang);
      await tgSend(s.user_id, accept ? m.suggAccepted(s.title, note) : m.suggRejected(s.title, note));
      return { ok: true };
    }

    case 'createTask': {
      const [row] = await sb('tasks', { method: 'POST', body: taskFields(body), prefer: 'return=representation' });
      if (body.notify === true) {
        const members = await sb('members?select=id,lang&limit=5000');
        let notified = 0;
        for (const m of members) {
          if (String(m.id) === adminId) continue;
          const ru = m.lang === 'ru';
          const text = ru
            ? `🆕 Новое задание: ${row.title_ru}\n${row.platform ? row.platform + ' · ' : ''}+${row.points} баллов · мест: ${row.slots}`
            : `🆕 Yangi topshiriq: ${row.title_uz}\n${row.platform ? row.platform + ' · ' : ''}+${row.points} ball · ${row.slots} ta joy`;
          const extra = APP_URL ? { reply_markup: { inline_keyboard: [[{ text: ru ? 'Открыть' : 'Ochish', web_app: { url: APP_URL } }]] } } : {};
          if (await tgSend(m.id, text, extra)) notified += 1;
          await sleep(40);
        }
        return { ...row, notified };
      }
      return row;
    }

    case 'updateTask': {
      const rows = await sb(`tasks?id=eq.${int(body.id)}`, {
        method: 'PATCH', body: taskFields(body), prefer: 'return=representation',
      });
      if (!rows.length) throw new AppError('NOT_FOUND');
      return rows[0];
    }

    case 'deleteTask': {
      const id = int(body.id);
      const used = await sb(`submissions?task_id=eq.${id}&select=id&limit=1`);
      if (used.length) throw new AppError('HAS_SUBS');
      await sb(`tasks?id=eq.${id}`, { method: 'DELETE' });
      return { ok: true };
    }

    case 'toggleTask': {
      await sb(`tasks?id=eq.${int(body.id)}`, { method: 'PATCH', body: { active: body.active === true } });
      return { ok: true };
    }

    case 'adminMembers': {
      const members = await sb(`members?select=${ME_FIELDS}&order=points.desc,approved_count.desc&limit=1000`);
      const byId = new Map(members.map((m) => [m.id, m]));
      const friendCount = new Map();
      members.forEach((m) => { if (m.ref_by) friendCount.set(m.ref_by, (friendCount.get(m.ref_by) || 0) + 1); });
      return members.map((m) => ({
        ...m,
        friends: friendCount.get(m.id) || 0,
        invited_by: m.ref_by && byId.get(m.ref_by) ? byId.get(m.ref_by).first_name : '',
      }));
    }

    case 'payMember': {
      const res = await rpc('pay_member', { p_id: int(body.id), p_note: str(body.note, 300) });
      await tgSend(res.user_id, msgFor(res.lang).paid(res.amount));
      return res;
    }

    case 'adminStats':
      return rpc('admin_stats', {});

    case 'adminOrders':
      return sb('orders?select=id,kind,plan,product_id,title,amount,phone,note,status,created_at,handled_at,members(first_name,username)&order=created_at.desc&limit=150');

    case 'orderDone': {
      const res = await rpc('complete_order', { p_id: int(body.id) });
      const m = ORDER_MSG[res.lang] || ORDER_MSG.uz;
      await tgSend(res.user_id, res.kind === 'pro' ? m.pro(fmtDay(res.pro_until)) : m.product(res.title));
      return res;
    }

    case 'orderCancel': {
      const note = str(body.note, 300);
      const rows = await sb(`orders?id=eq.${int(body.id)}&status=eq.new&select=id,title,user_id,members(lang)`, {
        method: 'PATCH',
        body: { status: 'canceled', handled_at: new Date().toISOString(), note },
        prefer: 'return=representation',
      });
      if (!rows.length) throw new AppError('NOT_PENDING');
      const o = rows[0];
      const m = ORDER_MSG[(o.members && o.members.lang)] || ORDER_MSG.uz;
      await tgSend(o.user_id, m.canceled(o.title, note));
      return { ok: true };
    }

    case 'adminProducts':
      return sb('products?order=created_at.desc');

    case 'createProduct': {
      const [row] = await sb('products', { method: 'POST', body: productFields(body), prefer: 'return=representation' });
      return row;
    }

    case 'updateProduct': {
      const rows = await sb(`products?id=eq.${int(body.id)}`, {
        method: 'PATCH', body: productFields(body), prefer: 'return=representation',
      });
      if (!rows.length) throw new AppError('NOT_FOUND');
      return rows[0];
    }

    case 'toggleProduct': {
      await sb(`products?id=eq.${int(body.id)}`, { method: 'PATCH', body: { active: body.active === true } });
      return { ok: true };
    }

    case 'deleteProduct': {
      const id = int(body.id);
      const used = await sb(`orders?product_id=eq.${id}&select=id&limit=1`);
      if (used.length) throw new AppError('HAS_ORDERS');
      await sb(`products?id=eq.${id}`, { method: 'DELETE' });
      return { ok: true };
    }

    case 'adminSettings': {
      const rows = await sb('settings?id=eq.1&select=pro_month,pro_year');
      return rows[0] || { pro_month: 0, pro_year: 0 };
    }

    case 'saveSettings': {
      const s = { pro_month: int(body.pro_month), pro_year: int(body.pro_year) };
      if (s.pro_month < 0 || s.pro_year < 0 || s.pro_month > 100000000 || s.pro_year > 100000000) throw new AppError('FIELDS');
      await sb('settings', { method: 'POST', body: { id: 1, ...s }, prefer: 'resolution=merge-duplicates' });
      return s;
    }

    case 'broadcast': {
      const text = str(body.text, 3500);
      if (!text) throw new AppError('FIELDS');
      const members = await sb('members?select=id&limit=5000');
      let sent = 0;
      for (const m of members) {
        if (await tgSend(m.id, text)) sent += 1;
        await sleep(40); // Telegram cheklovi: sekundiga ~25 xabar
      }
      return { sent, total: members.length };
    }
  }

  throw new AppError('UNKNOWN');
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'METHOD' });
  const body = req.body && typeof req.body === 'object' ? req.body : {};

  const tgUser = verifyInitData(body.initData);
  if (!tgUser) return res.status(401).json({ ok: false, error: 'AUTH' });

  const adminId = String(process.env.ADMIN_ID || '').trim();
  const isAdmin = adminId !== '' && adminId === String(tgUser.id);
  const host = (req.headers && (req.headers['x-forwarded-host'] || req.headers.host)) || '';
  APP_URL = /^[a-z0-9.-]+$/i.test(host) ? `https://${host}` : '';

  try {
    const data = await handle(String(body.action || ''), body, tgUser, isAdmin);
    res.status(200).json({ ok: true, data });
  } catch (e) {
    if (e instanceof AppError) return res.status(400).json({ ok: false, error: e.code });
    console.error(e);
    res.status(500).json({ ok: false, error: 'SERVER' });
  }
};
