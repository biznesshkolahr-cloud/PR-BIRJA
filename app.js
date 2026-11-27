(function () {
  'use strict';

  const tg = window.Telegram && window.Telegram.WebApp;
  const $app = document.getElementById('app');
  const $toast = document.getElementById('toast');

  const I18N = {
    uz: {
      points: 'ball',
      tabTasks: 'Topshiriqlar', tabMine: 'Mening ishlarim', tabAdmin: 'Admin',
      noTasks: 'Hozircha topshiriq yo‘q', slots: 'joy',
      linkLabel: 'Chop etilgan maqola havolasi', commentLabel: 'Izoh (ixtiyoriy)',
      submitTitle: 'Natijani yuborish', send: 'Yuborish', resend: 'Qayta yuborish',
      sent: 'Yuborildi! Admin tekshiradi.', full: 'Bu topshiriqda joy qolmagan',
      status_pending: 'Tekshiruvda', status_approved: 'Tasdiqlandi', status_rejected: 'Rad etildi',
      yourLink: 'Sizning havolangiz', adminNote: 'Admin izohi',
      noSubs: 'Siz hali hech narsa yubormagansiz',
      pendingTitle: 'Tekshirish kerak', noPending: 'Tekshiriladigan ish yo‘q',
      approve: 'Tasdiqlash', reject: 'Rad etish', notePh: 'Izoh (frilanserga boradi)',
      approved: 'Tasdiqlandi', rejected: 'Rad etildi',
      newTask: 'Yangi topshiriq', titleUz: 'Nomi (o‘zbekcha)', titleRu: 'Nomi (ruscha)',
      descUz: 'Talablar (o‘zbekcha)', descRu: 'Talablar (ruscha)', platform: 'Platforma',
      pointsLabel: 'Ball', slotsLabel: 'Joylar soni', create: 'Topshiriq qo‘shish', created: 'Topshiriq qo‘shildi',
      allTasks: 'Barcha topshiriqlar', hide: 'Yashirish', show: 'Faollashtirish', hidden: 'Yashirilgan',
      openInTg: 'Bu ilovani Telegram bot orqali oching.',
      err_BAD_URL: 'Havola https:// bilan boshlanishi kerak',
      err_SLOTS_FULL: 'Joylar tugagan', err_ALREADY: 'Siz bu topshiriqqa allaqachon yuborgansiz',
      err_INACTIVE: 'Topshiriq yopilgan', err_NOT_PENDING: 'Bu ish allaqachon tekshirilgan',
      err_AUTH: 'Kirishda xato. Ilovani yopib, qayta oching', err_FORBIDDEN: 'Ruxsat yo‘q',
      err_FIELDS: 'Maydonlarni to‘g‘ri to‘ldiring', err_default: 'Xatolik yuz berdi. Qayta urinib ko‘ring',
    },
    ru: {
      points: 'баллов',
      tabTasks: 'Задания', tabMine: 'Мои работы', tabAdmin: 'Админ',
      noTasks: 'Пока заданий нет', slots: 'мест',
      linkLabel: 'Ссылка на опубликованную статью', commentLabel: 'Комментарий (необязательно)',
      submitTitle: 'Отправить результат', send: 'Отправить', resend: 'Отправить снова',
      sent: 'Отправлено! Админ проверит.', full: 'Мест в этом задании не осталось',
      status_pending: 'На проверке', status_approved: 'Принято', status_rejected: 'Отклонено',
      yourLink: 'Ваша ссылка', adminNote: 'Комментарий админа',
      noSubs: 'Вы ещё ничего не отправляли',
      pendingTitle: 'Нужно проверить', noPending: 'Нет работ на проверку',
      approve: 'Принять', reject: 'Отклонить', notePh: 'Комментарий (увидит фрилансер)',
      approved: 'Принято', rejected: 'Отклонено',
      newTask: 'Новое задание', titleUz: 'Название (узб.)', titleRu: 'Название (рус.)',
      descUz: 'Требования (узб.)', descRu: 'Требования (рус.)', platform: 'Платформа',
      pointsLabel: 'Баллы', slotsLabel: 'Кол-во мест', create: 'Добавить задание', created: 'Задание добавлено',
      allTasks: 'Все задания', hide: 'Скрыть', show: 'Включить', hidden: 'Скрыто',
      openInTg: 'Откройте это приложение через Telegram-бота.',
      err_BAD_URL: 'Ссылка должна начинаться с https://',
      err_SLOTS_FULL: 'Места закончились', err_ALREADY: 'Вы уже отправили работу по этому заданию',
      err_INACTIVE: 'Задание закрыто', err_NOT_PENDING: 'Эта работа уже проверена',
      err_AUTH: 'Ошибка входа. Закройте и откройте приложение снова', err_FORBIDDEN: 'Нет доступа',
      err_FIELDS: 'Заполните поля правильно', err_default: 'Произошла ошибка. Попробуйте ещё раз',
    },
  };

  const S = {
    lang: 'uz', points: 0, isAdmin: false, tab: 'tasks', openTask: null,
    tasks: [], subs: [], pending: [], adminTasks: [],
  };

  const t = (k) => (I18N[S.lang] && I18N[S.lang][k]) || I18N.uz[k] || k;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = (o, f) => (o && (o[f + '_' + S.lang] || o[f + '_uz'])) || '';
  const errText = (e) => (I18N[S.lang]['err_' + (e && e.code)] ? t('err_' + e.code) : t('err_default'));

  function toast(msg, isErr) {
    $toast.textContent = msg;
    $toast.className = 'show' + (isErr ? ' err' : '');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { $toast.className = ''; }, 2600);
  }

  async function api(action, payload) {
    const r = await fetch('/api/app', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ action, initData: tg.initData }, payload || {})),
    });
    let j;
    try { j = await r.json(); } catch (_) { j = { ok: false, error: 'SERVER' }; }
    if (!j.ok) { const e = new Error(j.error); e.code = j.error; throw e; }
    return j.data;
  }

  async function loadTasks() {
    const d = await api('tasks');
    S.tasks = d.tasks; S.subs = d.subs; S.points = d.points;
  }
  async function loadAdmin() {
    const res = await Promise.all([api('adminPending'), api('adminTasks')]);
    S.pending = res[0]; S.adminTasks = res[1];
  }

  const subFor = (taskId) => S.subs.find((s) => s.task_id === taskId);
  const badge = (status) => `<span class="badge ${esc(status)}">${esc(t('status_' + status))}</span>`;

  // ---------- Ko'rinishlar ----------
  function viewHeader() {
    return `
      <header class="top">
        <div class="brand">PR Birja</div>
        <div class="top-right">
          <span class="pill">${esc(S.points)} ${esc(t('points'))}</span>
          <div class="lang" role="group" aria-label="Til / Язык">
            <button data-act="lang" data-v="uz" class="${S.lang === 'uz' ? 'on' : ''}">UZ</button>
            <button data-act="lang" data-v="ru" class="${S.lang === 'ru' ? 'on' : ''}">RU</button>
          </div>
        </div>
      </header>`;
  }

  function viewTabs() {
    const tabs = [['tasks', t('tabTasks')], ['mine', t('tabMine')]];
    if (S.isAdmin) tabs.push(['admin', t('tabAdmin')]);
    return `<nav class="tabs">${tabs.map(([k, label]) =>
      `<button data-act="tab" data-v="${k}" class="${S.tab === k ? 'on' : ''}">${esc(label)}</button>`).join('')}</nav>`;
  }

  function viewTasks() {
    if (!S.tasks.length) return `<div class="empty">${esc(t('noTasks'))}</div>`;
    return `<div class="list">${S.tasks.map((task) => {
      const sub = subFor(task.id);
      return `
        <button class="card" data-act="open" data-id="${task.id}">
          <div class="row">
            ${task.platform ? `<span class="tag">${esc(task.platform)}</span>` : '<span></span>'}
            <span class="points">+${esc(task.points)} ${esc(t('points'))}</span>
          </div>
          <div class="title">${esc(L(task, 'title'))}</div>
          <div class="row">
            <span class="meta">${esc(task.taken)}/${esc(task.slots)} ${esc(t('slots'))}</span>
            ${sub ? badge(sub.status) : ''}
          </div>
        </button>`;
    }).join('')}</div>`;
  }

  function viewSubmitForm(label) {
    return `
      <div class="card">
        <div class="title">${esc(t('submitTitle'))}</div>
        <label>${esc(t('linkLabel'))}<input id="f-url" type="url" inputmode="url" placeholder="https://"></label>
        <label>${esc(t('commentLabel'))}<textarea id="f-comment" rows="2"></textarea></label>
        <button class="btn" data-act="submit">${esc(label)}</button>
      </div>`;
  }

  function viewTask(task) {
    const sub = subFor(task.id);
    const full = task.taken >= task.slots;
    let bottom;
    if (sub && sub.status !== 'rejected') {
      bottom = `
        <div class="card">
          <div class="row"><span class="title">${esc(t('yourLink'))}</span>${badge(sub.status)}</div>
          <button class="link-btn" data-act="link" data-url="${esc(sub.url)}">${esc(sub.url)}</button>
          ${sub.admin_note ? `<div class="note"><b>${esc(t('adminNote'))}:</b> ${esc(sub.admin_note)}</div>` : ''}
        </div>`;
    } else if (sub) {
      bottom = `
        <div class="card">
          <div class="row"><span class="title">${esc(t('yourLink'))}</span>${badge(sub.status)}</div>
          ${sub.admin_note ? `<div class="note"><b>${esc(t('adminNote'))}:</b> ${esc(sub.admin_note)}</div>` : ''}
        </div>${viewSubmitForm(t('resend'))}`;
    } else if (full) {
      bottom = `<div class="warn-box">${esc(t('full'))}</div>`;
    } else {
      bottom = viewSubmitForm(t('send'));
    }

    return `
      <div class="list">
        <div class="card">
          <div class="row">
            ${task.platform ? `<span class="tag">${esc(task.platform)}</span>` : '<span></span>'}
            <span class="points">+${esc(task.points)} ${esc(t('points'))}</span>
          </div>
          <h1 class="h1">${esc(L(task, 'title'))}</h1>
          <div class="meta">${esc(task.taken)}/${esc(task.slots)} ${esc(t('slots'))}</div>
          ${L(task, 'desc') ? `<div class="desc">${esc(L(task, 'desc'))}</div>` : ''}
        </div>
        ${bottom}
      </div>`;
  }

  function viewMine() {
    if (!S.subs.length) return `<div class="empty">${esc(t('noSubs'))}</div>`;
    return `<div class="list">${S.subs.map((s) => `
      <div class="card">
        <div class="row"><span class="title">${esc(L(s.tasks, 'title'))}</span>${badge(s.status)}</div>
        <button class="link-btn" data-act="link" data-url="${esc(s.url)}">${esc(s.url)}</button>
        ${s.admin_note ? `<div class="note"><b>${esc(t('adminNote'))}:</b> ${esc(s.admin_note)}</div>` : ''}
        ${s.status === 'rejected' ? `<button class="btn ghost small" data-act="open" data-id="${s.task_id}">${esc(t('resend'))}</button>` : ''}
      </div>`).join('')}</div>`;
  }

  function viewAdmin() {
    const pending = S.pending.length
      ? S.pending.map((p) => {
        const m = p.members || {};
        const who = (m.first_name || '') + (m.username ? ' (@' + m.username + ')' : '');
        return `
          <div class="card">
            <div class="row"><span class="title">${esc(L(p.tasks, 'title'))}</span><span class="points">+${esc(p.tasks && p.tasks.points)}</span></div>
            <div class="meta">${esc(who)}</div>
            <button class="link-btn" data-act="link" data-url="${esc(p.url)}">${esc(p.url)}</button>
            ${p.comment ? `<div class="note">${esc(p.comment)}</div>` : ''}
            <input id="note-${p.id}" placeholder="${esc(t('notePh'))}">
            <div class="btns">
              <button class="btn ok" data-act="review" data-id="${p.id}" data-ok="1">${esc(t('approve'))}</button>
              <button class="btn bad" data-act="review" data-id="${p.id}" data-ok="0">${esc(t('reject'))}</button>
            </div>
          </div>`;
      }).join('')
      : `<div class="empty">${esc(t('noPending'))}</div>`;

    const all = S.adminTasks.map((task) => `
      <div class="card">
        <div class="row"><span class="title">${esc(L(task, 'title'))}</span><span class="points">+${esc(task.points)}</span></div>
        <div class="row">
          <span class="meta">${esc(task.taken)}/${esc(task.slots)} ${esc(t('slots'))}${task.active ? '' : ' · ' + esc(t('hidden'))}</span>
          <button class="btn ghost small" data-act="toggle" data-id="${task.id}" data-v="${task.active ? '0' : '1'}">${esc(task.active ? t('hide') : t('show'))}</button>
        </div>
      </div>`).join('');

    return `
      <div class="h2">${esc(t('pendingTitle'))} (${S.pending.length})</div>
      <div class="list">${pending}</div>

      <div class="h2">${esc(t('newTask'))}</div>
      <div class="card">
        <label>${esc(t('titleUz'))}<input id="n-title_uz" maxlength="200"></label>
        <label>${esc(t('titleRu'))}<input id="n-title_ru" maxlength="200"></label>
        <label>${esc(t('descUz'))}<textarea id="n-desc_uz" rows="3" maxlength="3000"></textarea></label>
        <label>${esc(t('descRu'))}<textarea id="n-desc_ru" rows="3" maxlength="3000"></textarea></label>
        <label>${esc(t('platform'))}<input id="n-platform" list="platforms" maxlength="60" placeholder="Medium"></label>
        <datalist id="platforms">
          <option value="Medium"><option value="LinkedIn"><option value="Substack"><option value="Quora">
          <option value="Press-reliz"><option value="Vocal.media"><option value="YouTube"><option value="Tarjima">
        </datalist>
        <div class="grid2">
          <label>${esc(t('pointsLabel'))}<input id="n-points" type="number" min="0" inputmode="numeric" value="10"></label>
          <label>${esc(t('slotsLabel'))}<input id="n-slots" type="number" min="1" inputmode="numeric" value="5"></label>
        </div>
        <button class="btn" data-act="create">${esc(t('create'))}</button>
      </div>

      <div class="h2">${esc(t('allTasks'))}</div>
      <div class="list">${all || `<div class="empty">${esc(t('noTasks'))}</div>`}</div>`;
  }

  function render() {
    document.documentElement.lang = S.lang;
    const task = S.openTask != null ? S.tasks.find((x) => x.id === S.openTask) : null;
    if (S.openTask != null && !task) S.openTask = null;

    let body;
    if (task) body = viewTask(task);
    else if (S.tab === 'mine') body = viewMine();
    else if (S.tab === 'admin' && S.isAdmin) body = viewAdmin();
    else body = viewTasks();

    $app.innerHTML = viewHeader() + (task ? '' : viewTabs()) + body;

    if (tg.BackButton) {
      if (task) tg.BackButton.show(); else tg.BackButton.hide();
    }
  }

  // ---------- Hodisalar ----------
  const val = (id) => { const el = document.getElementById(id); return el ? el.value : ''; };

  const actions = {
    async tab(el) {
      S.tab = el.dataset.v; S.openTask = null;
      render();
      if (S.tab === 'admin') await loadAdmin(); else await loadTasks();
      render();
    },
    lang(el) {
      S.lang = el.dataset.v === 'ru' ? 'ru' : 'uz';
      render();
      api('setLang', { lang: S.lang }).catch(() => {});
    },
    open(el) {
      S.openTask = Number(el.dataset.id);
      render();
      window.scrollTo(0, 0);
    },
    link(el) {
      const url = el.dataset.url || '';
      if (!/^https?:\/\//i.test(url)) return;
      if (tg.openLink) tg.openLink(url); else window.open(url, '_blank', 'noopener');
    },
    async submit() {
      await api('submit', { taskId: S.openTask, url: val('f-url'), comment: val('f-comment') });
      toast(t('sent'));
      await loadTasks();
      render();
    },
    async review(el) {
      const ok = el.dataset.ok === '1';
      await api('review', { id: Number(el.dataset.id), approve: ok, note: val('note-' + el.dataset.id) });
      toast(ok ? t('approved') : t('rejected'));
      await loadAdmin();
      render();
    },
    async create() {
      const f = (k) => val('n-' + k);
      await api('createTask', {
        title_uz: f('title_uz'), title_ru: f('title_ru'), desc_uz: f('desc_uz'), desc_ru: f('desc_ru'),
        platform: f('platform'), points: Number(f('points')), slots: Number(f('slots')),
      });
      toast(t('created'));
      await Promise.all([loadAdmin(), loadTasks()]);
      render();
    },
    async toggle(el) {
      await api('toggleTask', { id: Number(el.dataset.id), active: el.dataset.v === '1' });
      await Promise.all([loadAdmin(), loadTasks()]);
      render();
    },
  };

  $app.addEventListener('click', async (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el || !actions[el.dataset.act]) return;
    if (el.disabled) return;
    el.disabled = true;
    try {
      await actions[el.dataset.act](el);
    } catch (e) {
      toast(errText(e), true);
    } finally {
      if (document.body.contains(el)) el.disabled = false;
    }
  });

  // ---------- Ishga tushirish ----------
  async function init() {
    if (!tg || !tg.initData) {
      const ru = (navigator.language || '').toLowerCase().startsWith('ru');
      $app.innerHTML = `<div class="empty">${esc(ru ? I18N.ru.openInTg : I18N.uz.openInTg)}</div>`;
      return;
    }
    tg.ready();
    tg.expand();
    if (tg.BackButton) tg.BackButton.onClick(() => { S.openTask = null; render(); });

    try {
      const me = await api('me');
      S.lang = me.user.lang === 'ru' ? 'ru' : 'uz';
      S.isAdmin = !!me.isAdmin;
      S.points = me.user.points;
      await loadTasks();
      render();
    } catch (e) {
      $app.innerHTML = `<div class="empty">${esc(errText(e))}</div>`;
    }
  }

  init();
})();
