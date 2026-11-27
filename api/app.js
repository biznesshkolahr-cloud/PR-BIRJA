const { AppError, verifyInitData, sb, rpc, tgSend } = require('../lib/core');

const int = (v) => {
  const n = Number(v);
  if (!Number.isInteger(n)) throw new AppError('FIELDS');
  return n;
};
const str = (v, max) => String(v ?? '').trim().slice(0, max);

function cleanUrl(raw) {
  const s = String(raw ?? '').trim();
  if (!s || s.length > 500) throw new AppError('BAD_URL');
  let u;
  try { u = new URL(s); } catch { throw new AppError('BAD_URL'); }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new AppError('BAD_URL');
  return u.toString();
}

const MSG = {
  uz: {
    approved: (title, pts, total) => `✅ Tasdiqlandi: ${title}\n+${pts} ball. Jami: ${total} ball`,
    rejected: (title, note) => `❌ Rad etildi: ${title}${note ? `\nIzoh: ${note}` : ''}\nHavolani tuzatib, qayta yuborishingiz mumkin.`,
  },
  ru: {
    approved: (title, pts, total) => `✅ Принято: ${title}\n+${pts} баллов. Всего: ${total}`,
    rejected: (title, note) => `❌ Отклонено: ${title}${note ? `\nКомментарий: ${note}` : ''}\nМожно исправить и отправить снова.`,
  },
};

async function handle(action, body, tgUser, isAdmin) {
  const uid = tgUser.id;

  switch (action) {
    case 'me': {
      const rows = await sb(`members?id=eq.${uid}&select=*`);
      let me = rows[0];
      const names = { first_name: str(tgUser.first_name, 100), username: str(tgUser.username, 100) };
      if (!me) {
        const lang = String(tgUser.language_code || '').startsWith('ru') ? 'ru' : 'uz';
        [me] = await sb('members', {
          method: 'POST',
          body: { id: uid, ...names, lang },
          prefer: 'return=representation',
        });
      } else if (me.first_name !== names.first_name || me.username !== names.username) {
        [me] = await sb(`members?id=eq.${uid}`, { method: 'PATCH', body: names, prefer: 'return=representation' });
      }
      return { user: me, isAdmin };
    }

    case 'setLang': {
      const lang = body.lang === 'ru' ? 'ru' : 'uz';
      await sb(`members?id=eq.${uid}`, { method: 'PATCH', body: { lang } });
      return { lang };
    }

    case 'tasks': {
      const [tasks, subs, me] = await Promise.all([
        sb('tasks_public?active=eq.true&order=created_at.desc'),
        sb(`submissions?user_id=eq.${uid}&select=id,task_id,url,status,admin_note,created_at,tasks(title_uz,title_ru,platform,points)&order=created_at.desc`),
        sb(`members?id=eq.${uid}&select=points`),
      ]);
      return { tasks, subs, points: me[0] ? me[0].points : 0 };
    }

    case 'submit': {
      const taskId = int(body.taskId);
      const url = cleanUrl(body.url);
      const comment = str(body.comment, 1000);
      const res = await rpc('submit_link', { p_task: taskId, p_user: uid, p_url: url, p_comment: comment });
      const who = `${tgUser.first_name || ''}${tgUser.username ? ` (@${tgUser.username})` : ''}`;
      await tgSend(process.env.ADMIN_ID, `🆕 Yangi havola #${res.id}\n${res.title_uz}\n${who}\n${url}`, {
        link_preview_options: { is_disabled: true },
      });
      return res;
    }
  }

  // ---- Faqat admin ----
  if (!isAdmin) throw new AppError('FORBIDDEN');

  switch (action) {
    case 'adminPending':
      return sb('submissions?status=eq.pending&select=id,url,comment,created_at,tasks(title_uz,title_ru,points),members(first_name,username)&order=created_at.asc');

    case 'adminTasks':
      return sb('tasks_public?order=created_at.desc');

    case 'review': {
      const res = await rpc('review_submission', {
        p_id: int(body.id),
        p_approve: body.approve === true,
        p_note: str(body.note, 500),
      });
      const m = MSG[res.lang] || MSG.uz;
      const title = res.lang === 'ru' ? res.title_ru : res.title_uz;
      await tgSend(res.user_id, res.approve ? m.approved(title, res.points, res.total) : m.rejected(title, res.note));
      return res;
    }

    case 'createTask': {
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
      const [row] = await sb('tasks', { method: 'POST', body: task, prefer: 'return=representation' });
      return row;
    }

    case 'toggleTask': {
      await sb(`tasks?id=eq.${int(body.id)}`, { method: 'PATCH', body: { active: body.active === true } });
      return { ok: true };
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

  try {
    const data = await handle(String(body.action || ''), body, tgUser, isAdmin);
    res.status(200).json({ ok: true, data });
  } catch (e) {
    if (e instanceof AppError) return res.status(400).json({ ok: false, error: e.code });
    console.error(e);
    res.status(500).json({ ok: false, error: 'SERVER' });
  }
};
