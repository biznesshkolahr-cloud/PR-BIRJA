const { tgCall, sb, tgSend } = require('../lib/core');

// Do'st taklif havolasi: t.me/<bot>?start=ref_<id> — yangi foydalanuvchini taklif qilgan odamga bog'laydi
async function registerReferral(from, payload) {
  const m = /^ref_(\d{1,20})$/.exec(payload || '');
  if (!m) return;
  const refId = Number(m[1]);
  if (!Number.isSafeInteger(refId) || refId === from.id) return;

  const existing = await sb(`members?id=eq.${from.id}&select=id`);
  if (existing.length) return; // faqat yangi foydalanuvchilar uchun

  const ref = await sb(`members?id=eq.${refId}&select=id,lang`);
  if (!ref.length) return;

  const lang = String(from.language_code || '').startsWith('ru') ? 'ru' : 'uz';
  await sb('members', {
    method: 'POST',
    body: {
      id: from.id,
      first_name: String(from.first_name || '').slice(0, 100),
      username: String(from.username || '').slice(0, 100),
      lang,
      ref_by: refId,
    },
    prefer: 'resolution=ignore-duplicates',
  });

  const name = String(from.first_name || '').slice(0, 100);
  await tgSend(refId, ref[0].lang === 'ru'
    ? `👋 По вашей ссылке присоединился(ась) ${name}. Вы будете получать 5% от его/её баллов.`
    : `👋 Sizning havolangiz orqali ${name} qo'shildi. Uning har bir ballidan 5% sizga yoziladi.`);
}

module.exports = async (req, res) => {
  const secret = process.env.SETUP_SECRET;
  if (!secret || req.headers['x-telegram-bot-api-secret-token'] !== secret) {
    return res.status(401).end();
  }

  const msg = req.body && req.body.message;
  if (msg && typeof msg.text === 'string' && msg.from && Number.isInteger(msg.from.id)) {
    const ru = String(msg.from.language_code || '').startsWith('ru');
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    const appUrl = `https://${host}`;

    try {
      if (msg.text.startsWith('/id')) {
        await tgCall('sendMessage', {
          chat_id: msg.chat.id,
          text: ru ? `Ваш Telegram ID: ${msg.from.id}` : `Sizning Telegram ID: ${msg.from.id}`,
        });
      } else if (msg.text.startsWith('/start')) {
        const payload = msg.text.split(/\s+/)[1];
        try {
          await registerReferral(msg.from, payload);
        } catch (e) {
          console.error('referral error', e);
        }
        await tgCall('sendMessage', {
          chat_id: msg.chat.id,
          text: ru
            ? 'Добро пожаловать в Muller.uz! Выполняйте задания, отправляйте ссылки и получайте баллы.'
            : "Muller.uz'ga xush kelibsiz! Topshiriqlarni bajaring, havolani yuboring va ball to'plang.",
          reply_markup: {
            inline_keyboard: [[{ text: ru ? 'Открыть приложение' : 'Ilovani ochish', web_app: { url: appUrl } }]],
          },
        });
      }
    } catch (e) {
      console.error('bot error', e);
    }
  }

  res.status(200).json({ ok: true });
};
