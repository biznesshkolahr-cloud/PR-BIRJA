const { tgCall } = require('../lib/core');

// Bir marta oching: https://<sayt>.vercel.app/api/setup?secret=SETUP_SECRET
module.exports = async (req, res) => {
  const secret = process.env.SETUP_SECRET;
  if (!secret || req.query.secret !== secret) {
    return res.status(401).json({ ok: false, error: 'SETUP_SECRET noto‘g‘ri' });
  }
  if (!process.env.BOT_TOKEN) {
    return res.status(500).json({ ok: false, error: 'BOT_TOKEN kiritilmagan' });
  }

  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const appUrl = `https://${host}`;

  const webhook = await tgCall('setWebhook', {
    url: `${appUrl}/api/bot`,
    secret_token: secret,
    allowed_updates: ['message'],
  });
  const menu = await tgCall('setChatMenuButton', {
    menu_button: { type: 'web_app', text: 'Muller.uz', web_app: { url: appUrl } },
  });
  const commands = await tgCall('setMyCommands', {
    commands: [
      { command: 'start', description: 'Ilovani ochish / Открыть приложение' },
      { command: 'id', description: 'Mening ID / Мой ID' },
    ],
  });

  const ok = webhook.ok && menu.ok && commands.ok;
  res.status(ok ? 200 : 500).json({
    ok,
    app: appUrl,
    webhook: webhook.description || webhook.ok,
    menu: menu.description || menu.ok,
    commands: commands.description || commands.ok,
  });
};
