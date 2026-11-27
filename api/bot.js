const { tgCall } = require('../lib/core');

// Telegram webhook: /start va /id buyruqlari
module.exports = async (req, res) => {
  const secret = process.env.SETUP_SECRET;
  if (!secret || req.headers['x-telegram-bot-api-secret-token'] !== secret) {
    return res.status(401).end();
  }

  const msg = req.body && req.body.message;
  if (msg && typeof msg.text === 'string' && msg.from) {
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
        await tgCall('sendMessage', {
          chat_id: msg.chat.id,
          text: ru
            ? 'Добро пожаловать в PR Birja! Выполняйте задания, отправляйте ссылки и получайте баллы.'
            : "PR Birja'ga xush kelibsiz! Topshiriqlarni bajaring, havolani yuboring va ball to'plang.",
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
