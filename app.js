(function () {
  'use strict';

  const tg = window.Telegram && window.Telegram.WebApp;
  const $app = document.getElementById('app');
  const $toast = document.getElementById('toast');

  // ======================= Matnlar (UZ / RU) =======================
  const I18N = {
    uz: {
      hello: 'Salom', points: 'ball',
      nav_home: 'Asosiy', nav_mine: 'Ishlarim', nav_rating: 'Reyting', nav_profile: 'Profil', nav_admin: 'Admin',
      balance: 'Balansingiz', paidTotal: 'To‘langan', approvedCnt: 'Tasdiqlangan', pendingCnt: 'Tekshiruvda',
      all: 'Hammasi', newTasks: 'Yangi topshiriqlar', noTasks: 'Hozircha topshiriq yo‘q', noTasksFilter: 'Bu bo‘limda topshiriq yo‘q',
      slots: 'joy', back: 'Orqaga',
      linkLabel: 'Chop etilgan maqola havolasi', commentLabel: 'Izoh (ixtiyoriy)',
      submitTitle: 'Natijani yuborish', send: 'Yuborish', resend: 'Qayta yuborish',
      sent: 'Yuborildi! Admin tekshiradi.', full: 'Bu topshiriqda joy qolmagan', requirements: 'Talablar',
      status_pending: 'Tekshiruvda', status_approved: 'Tasdiqlandi', status_rejected: 'Rad etildi', status_accepted: 'Qabul qilindi',
      yourLink: 'Sizning havolangiz', adminNote: 'Admin izohi', earned: 'Olingan ball',
      noSubs: 'Siz hali hech narsa yubormagansiz', goTasks: 'Topshiriqlarni ko‘rish',
      bonusInfo: (p) => `Darajangiz bo‘yicha har bir topshiriqqa +${p}% bonus`,
      // Reyting
      ratingTitle: 'Reyting', ratingSub: (m) => `${m} oyi bo‘yicha`, yourPlace: 'Sizning o‘rningiz',
      noPlace: 'Bu oy hali tasdiqlangan ishingiz yo‘q', noRating: 'Bu oy hali reyting bo‘sh', works: 'ish', you: 'Siz',
      ratingHint: 'Reyting har oy boshida yangilanadi. Faqat tasdiqlangan ishlar hisoblanadi.',
      // Profil, daraja
      profileTitle: 'Profil', lvl_bronze: 'Bronza', lvl_silver: 'Kumush', lvl_gold: 'Oltin',
      toNext: (lvl, n) => `${lvl} darajasigacha yana ${n} ta ish`, maxLevel: 'Eng yuqori daraja!',
      bonusLine: (p) => (p ? `Har bir ishga +${p}% bonus` : 'Kumush darajada +5% bonus ochiladi'),
      m_ref: 'Do‘stlarni taklif qilish', m_ref_sub: 'Do‘stingiz ballaridan 5% oling',
      m_sugg: 'Mening takliflarim', m_sugg_sub: 'G‘oya yoki mavzu taklif qiling',
      m_help: 'Qoidalar va yordam', m_help_sub: 'Qanday ishlaydi, savollar',
      m_lang: 'Til', payoutsTitle: 'To‘lovlar tarixi', noPayouts: 'Hali to‘lov bo‘lmagan',
      // Referal
      refTitle: 'Do‘stlarni taklif qilish', refLead: 'Havolangizni ulashing. Do‘stingiz shu havola orqali qo‘shilsa, uning har bir tasdiqlangan ishidan 5% ball sizga yoziladi.',
      yourLinkRef: 'Sizning havolangiz', copy: 'Nusxalash', copied: 'Nusxalandi', share: 'Ulashish',
      friendsCnt: 'Do‘stlar', refEarned: 'Do‘stlardan ball', myFriends: 'Mening do‘stlarim', noFriends: 'Hali hech kim qo‘shilmagan',
      shareText: 'Muller.uz: maqola yozib, ball to‘plang! Mening havolam orqali qo‘shiling:', joined: 'qo‘shilgan',
      // Takliflar
      suggTitle: 'Mening takliflarim', suggLead: 'Maqola mavzusi, yangi platforma yoki ilovani yaxshilash bo‘yicha g‘oyangizni yuboring.',
      suggName: 'Taklif mavzusi', suggDetails: 'Batafsil (ixtiyoriy)', suggSend: 'Taklif yuborish', suggSent: 'Taklif yuborildi',
      noSugg: 'Hali taklif yubormagansiz', mySugg: 'Yuborilgan takliflar',
      // Yordam
      helpTitle: 'Qoidalar va yordam', howTitle: 'Qanday ishlaydi',
      how1: ['Topshiriqni tanlang', 'Talablarni diqqat bilan o‘qing'],
      how2: ['Maqolani yozing va chop eting', 'O‘z akkauntingizda, talab qilingan platformada'],
      how3: ['Havolani yuboring', 'Admin 24 soat ichida tekshiradi'],
      how4: ['Ball oling', 'Tasdiqlangach ball balansingizga tushadi'],
      levelsTitle: 'Darajalar', lvlRule_bronze: '0–4 ta ish · bonus yo‘q', lvlRule_silver: '5–19 ta ish · +5% bonus', lvlRule_gold: '20+ ish · +10% bonus',
      rulesTitle: 'Qoidalar',
      rules: [
        'Matnni o‘zingiz yozing. Ko‘chirilgan yoki to‘liq AI bilan yozilgan matn qabul qilinmaydi.',
        'Maqola kamida 14 kun saytda turishi kerak. O‘chirilsa, ball qaytarib olinishi mumkin.',
        'Bitta topshiriqqa bitta havola yuboriladi.',
        'Soxta sharh, spam yoki boshqa odamning akkauntidan foydalanish taqiqlanadi.',
      ],
      faqTitle: 'Ko‘p beriladigan savollar',
      faq: [
        ['Ball qanday pulga aylanadi?', 'To‘plangan ball uchun to‘lovni admin amalga oshiradi. To‘lov bo‘lgach, bot orqali xabar olasiz.'],
        ['Ishim rad etildi, nima qilay?', 'Admin izohini o‘qing, xatoni tuzating va o‘sha topshiriqqa qayta yuboring.'],
        ['Qancha kutish kerak?', 'Odatda 24 soat ichida tekshiriladi.'],
      ],
      contactAdmin: 'Admin bilan bog‘lanish',
      // Admin
      adminTitle: 'Admin panel', a_review: 'Tekshiruv', a_tasks: 'Topshiriqlar', a_members: 'Frilanserlar', a_stats: 'Statistika', a_broadcast: 'E’lon',
      pendingTitle: 'Yuborilgan havolalar', noPending: 'Tekshiriladigan ish yo‘q', pendingSugg: 'Takliflar', noPendingSugg: 'Yangi taklif yo‘q',
      approve: 'Tasdiqlash', reject: 'Rad etish', accept: 'Qabul qilish', notePh: 'Izoh (frilanserga boradi)',
      approved: 'Tasdiqlandi', rejected: 'Rad etildi', accepted: 'Qabul qilindi',
      newTask: 'Yangi topshiriq', editTask: 'Topshiriqni tahrirlash', titleUz: 'Nomi (o‘zbekcha)', titleRu: 'Nomi (ruscha)',
      descUz: 'Talablar (o‘zbekcha)', descRu: 'Talablar (ruscha)', platform: 'Platforma',
      pointsLabel: 'Ball', slotsLabel: 'Joylar soni', create: 'Topshiriq qo‘shish', save: 'Saqlash', cancel: 'Bekor qilish',
      created: 'Topshiriq qo‘shildi', pCreated: 'Mahsulot qo‘shildi', saved: 'Saqlandi', deleted: 'O‘chirildi',
      allTasks: 'Barcha topshiriqlar', hide: 'Yashirish', show: 'Faollashtirish', hidden: 'Yashirilgan', edit: 'Tahrirlash', del: 'O‘chirish',
      confirmDelete: 'Topshiriqni o‘chirasizmi?',
      membersTitle: 'Frilanserlar', searchPh: 'Ism yoki @username', friends: 'do‘st', invitedBy: 'Taklif qilgan',
      payBtn: (n) => `${n} ball to‘landi`, confirmPay: (n, name) => `${name}: ${n} ball to‘langan deb belgilansinmi? Ball 0 ga tushadi.`,
      paidOk: 'To‘lov belgilandi', noMembers: 'Hali frilanser yo‘q', unpaid: 'To‘lanmagan',
      st_members: 'Frilanserlar', st_members_7d: 'Oxirgi 7 kunda', st_active: 'Faol (ish yuborgan)', st_tasks: 'Faol topshiriqlar',
      st_pending: 'Tekshiruvda', st_approved: 'Tasdiqlangan', st_rejected: 'Rad etilgan', st_awarded: 'Berilgan ball',
      st_unpaid: 'To‘lanmagan ball', st_paid: 'To‘langan ball', st_refs: 'Referal orqali kelgan', st_sugg: 'Yangi takliflar',
      refTreeTitle: 'Referallar: kim kimni taklif qilgan', noRefs: 'Hali referal orqali hech kim kelmagan',
      bcTitle: 'Barcha frilanserlarga e’lon', bcLead: 'Xabar bot orqali har bir foydalanuvchiga yuboriladi.', bcPh: 'Xabar matni…',
      bcSend: 'Yuborish', bcConfirm: 'E’lon barcha foydalanuvchilarga yuborilsinmi?', bcDone: (s, t) => `${s} / ${t} ta odamga yuborildi`,
      // Do'kon, Pro, Kutubxona
      nav_market: 'Do‘kon', marketTitle: 'Do‘kon', mk_pro: 'Muller Pro', mk_library: 'Kutubxona', mk_shop: 'Mahsulotlar',
      som: 'so‘m', perMonth: '/ oy', perYear: '/ yil', free: 'Bepul', proFree: 'Pro uchun bepul',
      proActive: (d) => `Pro faol: ${d} gacha`, proNot: 'Siz hali Pro emassiz', proLead: 'HR mutaxassislar va frilanserlar uchun yopiq imkoniyatlar',
      proBenefits: [
        ['Hujjat shablonlari kutubxonasi', 'Buyruqlar, shartnomalar, lokal hujjatlar — doimiy yangilanadi'],
        ['Qonunchilik yangiliklari', 'Haftalik qisqa sharh va izohlar'],
        ['HR audit chek-listlari', 'Tekshiruvga tayyorlanish uchun'],
        ['Yopiq hamjamiyat', 'Oyiga bitta jonli savol-javob'],
        ['Kurslarga chegirma', 'Do‘kondagi kurslarga maxsus narx'],
        ['Frilanserlar uchun +5% ball', 'Har bir tasdiqlangan ishga qo‘shimcha'],
      ],
      planMonth: '1 oy', planYear: '1 yil', saveYear: (p) => `${p}% tejaysiz`, getPro: 'Pro’ga yozilish', extendPro: 'Pro’ni uzaytirish',
      bannerTitle: 'Muller Pro', bannerText: 'Shablonlar, chek-listlar va +5% ball', bannerBtn: 'Batafsil',
      open: 'Ochish', get: 'Olish', orderSent: 'Ariza yuborilgan', noFile: 'Fayl hali qo‘shilmagan',
      noLibrary: 'Kutubxona hozircha bo‘sh', noShop: 'Mahsulotlar hozircha yo‘q',
      orderTitle: 'Ariza qoldirish', orderLead: 'Hozircha to‘lov ilova orqali emas. Ariza qoldiring, admin siz bilan bog‘lanib, to‘lov va olish tartibini aytadi.',
      phone: 'Telefon raqamingiz', phonePh: '+998 90 123 45 67', orderNote: 'Izoh (ixtiyoriy)', sendOrder: 'Ariza yuborish',
      orderOk: 'Ariza qabul qilindi! Admin tez orada bog‘lanadi.', total: 'Summa',
      m_rating: 'Reyting', m_rating_sub: 'Oyning eng faol frilanserlari',
      // Admin: arizalar, mahsulotlar
      a_orders: 'Arizalar', a_products: 'Mahsulotlar', ordersNew: 'Yangi arizalar', ordersOld: 'Ko‘rib chiqilgan', noOrders: 'Yangi ariza yo‘q',
      orderDone: 'Bajarildi', orderCancel: 'Bekor qilish', confirmDone: 'Ariza bajarildi deb belgilansinmi? Pro yoki mahsulot foydalanuvchiga ochiladi.',
      doneOk: 'Bajarildi, foydalanuvchiga xabar yuborildi', canceledOk: 'Bekor qilindi', st_done: 'Bajarilgan', st_canceled: 'Bekor qilingan', st_new: 'Yangi',
      newProduct: 'Yangi mahsulot', editProduct: 'Mahsulotni tahrirlash', pKind: 'Bo‘lim', pCategory: 'Kategoriya',
      pPrice: 'Narx (so‘m, 0 = bepul)', pProFree: 'Pro a’zolarga bepul', pFile: 'Fayl yoki kurs havolasi (Google Drive va h.k.)',
      pFileHint: 'Havola faqat bepul bo‘lsa, Pro a’zoga yoki ariza bajarilgandan keyin ko‘rinadi.',
      allProducts: 'Barcha mahsulotlar', confirmDeleteP: 'Mahsulotni o‘chirasizmi?',
      proPrices: 'Pro narxlari', priceMonth: 'Oylik narx (so‘m)', priceYear: 'Yillik narx (so‘m)',
      st_pro: 'Faol Pro a’zolar', st_orders_new: 'Yangi arizalar', st_orders_done: 'Bajarilgan arizalar', st_orders_sum: 'Bajarilgan summa (so‘m)', st_products: 'Faol mahsulotlar',
      a_sales: 'Savdo',
      err_PHONE: 'Telefon raqamini to‘g‘ri kiriting', err_ORDER_EXISTS: 'Bu bo‘yicha arizangiz allaqachon bor',
      err_FREE: 'Bu mahsulot bepul — shunchaki oching', err_OWNED: 'Bu mahsulot sizda allaqachon bor',
      err_HAS_ORDERS: 'Bu mahsulotga arizalar bor. O‘chirib bo‘lmaydi, yashiring.', err_NOT_FOUND: 'Topilmadi',
      music: 'Fon musiqasi', musicOn: 'Musiqa yoqildi', musicOff: 'Musiqa o‘chirildi',
      n_music: ['Fon musiqasini yoqing', 'Yengil musiqa — tepadagi tugma orqali'], n_musicBtn: 'Yoqish',
      n_rejected: (n) => [`${n} ta ishingiz rad etildi`, 'Admin izohini o‘qing va qayta yuboring'],
      n_pending: (n) => [`${n} ta ish tekshiruvda`, 'Natija bot orqali keladi'],
      n_new: (n) => [`${n} ta yangi topshiriq!`, 'Joylar tugamasidan oling'],
      n_proEnd: (d) => [`Pro ${d} kundan keyin tugaydi`, 'Imtiyozlarni yo‘qotmaslik uchun uzaytiring'],
      n_noUser: ['Telegram username o‘rnating', 'Admin siz bilan bog‘lana olishi uchun kerak'],
      n_admin: (a, b) => [`Admin: ${a} ta ish va ${b} ta ariza kutmoqda`, 'Ko‘rib chiqish uchun bosing'],
      n_noTasks: ['Hozircha yangi topshiriq yo‘q', 'Yangi topshiriq chiqsa, bot xabar beradi'],
      go: 'O‘tish', newBadge: 'YANGI',
      hintUrl: 'Havola https:// bilan boshlanishi kerak', hintPhone: 'Raqamni to‘liq kiriting, masalan +998 90 123 45 67',
      confirmReject: 'Ishni rad etasizmi? Frilanserga izohingiz yuboriladi.', confirmCancel: 'Arizani bekor qilasizmi?',
      confirmSubmit: 'Havolani yuborasizmi? Tekshiruvga ketadi.',
      notifyAll: 'Barcha frilanserlarga bot orqali xabar yuborish', notified: (n) => `Topshiriq qo‘shildi, ${n} ta odamga xabar ketdi`,
      offline: 'Internet aloqasi yo‘q', online: 'Aloqa tiklandi',
      openInTg: 'Bu ilovani Telegram bot orqali oching.',
      err_BAD_URL: 'Havola https:// bilan boshlanishi kerak', err_SLOTS_FULL: 'Joylar tugagan',
      err_ALREADY: 'Siz bu topshiriqqa allaqachon yuborgansiz', err_INACTIVE: 'Topshiriq yopilgan',
      err_NOT_PENDING: 'Bu allaqachon ko‘rib chiqilgan', err_AUTH: 'Kirishda xato. Ilovani yopib, qayta oching',
      err_FORBIDDEN: 'Ruxsat yo‘q', err_FIELDS: 'Maydonlarni to‘g‘ri to‘ldiring', err_TOO_MANY: 'Avvalgi takliflaringiz ko‘rib chiqilishini kuting',
      err_HAS_SUBS: 'Bu topshiriqqa ishlar yuborilgan. O‘chirib bo‘lmaydi, yashiring.', err_NOTHING: 'To‘lanadigan ball yo‘q',
      err_default: 'Xatolik yuz berdi. Qayta urinib ko‘ring',
      months: ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'],
    },
    ru: {
      hello: 'Привет', points: 'баллов',
      nav_home: 'Главная', nav_mine: 'Мои работы', nav_rating: 'Рейтинг', nav_profile: 'Профиль', nav_admin: 'Админ',
      balance: 'Ваш баланс', paidTotal: 'Выплачено', approvedCnt: 'Принято', pendingCnt: 'На проверке',
      all: 'Все', newTasks: 'Новые задания', noTasks: 'Пока заданий нет', noTasksFilter: 'В этом разделе заданий нет',
      slots: 'мест', back: 'Назад',
      linkLabel: 'Ссылка на опубликованную статью', commentLabel: 'Комментарий (необязательно)',
      submitTitle: 'Отправить результат', send: 'Отправить', resend: 'Отправить снова',
      sent: 'Отправлено! Админ проверит.', full: 'Мест в этом задании не осталось', requirements: 'Требования',
      status_pending: 'На проверке', status_approved: 'Принято', status_rejected: 'Отклонено', status_accepted: 'Принято',
      yourLink: 'Ваша ссылка', adminNote: 'Комментарий админа', earned: 'Начислено',
      noSubs: 'Вы ещё ничего не отправляли', goTasks: 'Смотреть задания',
      bonusInfo: (p) => `По вашему уровню +${p}% бонус к каждому заданию`,
      ratingTitle: 'Рейтинг', ratingSub: (m) => `за ${m}`, yourPlace: 'Ваше место',
      noPlace: 'В этом месяце у вас пока нет принятых работ', noRating: 'В этом месяце рейтинг пока пуст', works: 'работ', you: 'Вы',
      ratingHint: 'Рейтинг обновляется в начале каждого месяца. Учитываются только принятые работы.',
      profileTitle: 'Профиль', lvl_bronze: 'Бронза', lvl_silver: 'Серебро', lvl_gold: 'Золото',
      toNext: (lvl, n) => `До уровня «${lvl}» ещё ${n} работ`, maxLevel: 'Максимальный уровень!',
      bonusLine: (p) => (p ? `+${p}% бонус к каждой работе` : 'На уровне «Серебро» откроется бонус +5%'),
      m_ref: 'Пригласить друзей', m_ref_sub: 'Получайте 5% от баллов друга',
      m_sugg: 'Мои предложения', m_sugg_sub: 'Предложите идею или тему',
      m_help: 'Правила и помощь', m_help_sub: 'Как это работает, вопросы',
      m_lang: 'Язык', payoutsTitle: 'История выплат', noPayouts: 'Выплат пока не было',
      refTitle: 'Пригласить друзей', refLead: 'Поделитесь ссылкой. Если друг присоединится по ней, вы будете получать 5% баллов за каждую его принятую работу.',
      yourLinkRef: 'Ваша ссылка', copy: 'Копировать', copied: 'Скопировано', share: 'Поделиться',
      friendsCnt: 'Друзья', refEarned: 'Баллы от друзей', myFriends: 'Мои друзья', noFriends: 'Пока никто не присоединился',
      shareText: 'Muller.uz: пишите статьи и получайте баллы! Присоединяйтесь по моей ссылке:', joined: 'присоединился',
      suggTitle: 'Мои предложения', suggLead: 'Отправьте идею: тему статьи, новую площадку или улучшение приложения.',
      suggName: 'Тема предложения', suggDetails: 'Подробнее (необязательно)', suggSend: 'Отправить предложение', suggSent: 'Предложение отправлено',
      noSugg: 'Вы ещё не отправляли предложений', mySugg: 'Отправленные предложения',
      helpTitle: 'Правила и помощь', howTitle: 'Как это работает',
      how1: ['Выберите задание', 'Внимательно прочитайте требования'],
      how2: ['Напишите и опубликуйте статью', 'В своём аккаунте, на нужной площадке'],
      how3: ['Отправьте ссылку', 'Админ проверит в течение 24 часов'],
      how4: ['Получите баллы', 'После проверки баллы зачислятся на баланс'],
      levelsTitle: 'Уровни', lvlRule_bronze: '0–4 работы · без бонуса', lvlRule_silver: '5–19 работ · бонус +5%', lvlRule_gold: '20+ работ · бонус +10%',
      rulesTitle: 'Правила',
      rules: [
        'Пишите текст сами. Скопированный или полностью сгенерированный ИИ текст не принимается.',
        'Статья должна оставаться на сайте минимум 14 дней. При удалении баллы могут быть списаны.',
        'По одному заданию — одна ссылка.',
        'Запрещены фейковые отзывы, спам и использование чужих аккаунтов.',
      ],
      faqTitle: 'Частые вопросы',
      faq: [
        ['Как баллы превращаются в деньги?', 'Выплату за баллы производит админ. После выплаты вы получите сообщение от бота.'],
        ['Работу отклонили, что делать?', 'Прочитайте комментарий админа, исправьте и отправьте снова по тому же заданию.'],
        ['Сколько ждать проверки?', 'Обычно в течение 24 часов.'],
      ],
      contactAdmin: 'Написать админу',
      adminTitle: 'Админ-панель', a_review: 'Проверка', a_tasks: 'Задания', a_members: 'Фрилансеры', a_stats: 'Статистика', a_broadcast: 'Рассылка',
      pendingTitle: 'Присланные ссылки', noPending: 'Нет работ на проверку', pendingSugg: 'Предложения', noPendingSugg: 'Новых предложений нет',
      approve: 'Принять', reject: 'Отклонить', accept: 'Принять', notePh: 'Комментарий (увидит фрилансер)',
      approved: 'Принято', rejected: 'Отклонено', accepted: 'Принято',
      newTask: 'Новое задание', editTask: 'Редактировать задание', titleUz: 'Название (узб.)', titleRu: 'Название (рус.)',
      descUz: 'Требования (узб.)', descRu: 'Требования (рус.)', platform: 'Платформа',
      pointsLabel: 'Баллы', slotsLabel: 'Кол-во мест', create: 'Добавить задание', save: 'Сохранить', cancel: 'Отмена',
      created: 'Задание добавлено', pCreated: 'Товар добавлен', saved: 'Сохранено', deleted: 'Удалено',
      allTasks: 'Все задания', hide: 'Скрыть', show: 'Включить', hidden: 'Скрыто', edit: 'Изменить', del: 'Удалить',
      confirmDelete: 'Удалить задание?',
      membersTitle: 'Фрилансеры', searchPh: 'Имя или @username', friends: 'друзей', invitedBy: 'Пригласил(а)',
      payBtn: (n) => `Выплачено ${n} баллов`, confirmPay: (n, name) => `${name}: отметить ${n} баллов как выплаченные? Баланс станет 0.`,
      paidOk: 'Выплата отмечена', noMembers: 'Фрилансеров пока нет', unpaid: 'Не выплачено',
      st_members: 'Фрилансеры', st_members_7d: 'За 7 дней', st_active: 'Активные (отправляли)', st_tasks: 'Активные задания',
      st_pending: 'На проверке', st_approved: 'Принято', st_rejected: 'Отклонено', st_awarded: 'Начислено баллов',
      st_unpaid: 'Не выплачено баллов', st_paid: 'Выплачено баллов', st_refs: 'Пришли по рефералке', st_sugg: 'Новые предложения',
      refTreeTitle: 'Рефералы: кто кого пригласил', noRefs: 'По реферальным ссылкам пока никто не пришёл',
      bcTitle: 'Рассылка всем фрилансерам', bcLead: 'Сообщение будет отправлено каждому пользователю через бота.', bcPh: 'Текст сообщения…',
      bcSend: 'Отправить', bcConfirm: 'Отправить рассылку всем пользователям?', bcDone: (s, t) => `Отправлено ${s} из ${t}`,
      nav_market: 'Магазин', marketTitle: 'Магазин', mk_pro: 'Muller Pro', mk_library: 'Библиотека', mk_shop: 'Товары',
      som: 'сум', perMonth: '/ мес', perYear: '/ год', free: 'Бесплатно', proFree: 'Бесплатно для Pro',
      proActive: (d) => `Pro активен до ${d}`, proNot: 'У вас пока нет Pro', proLead: 'Закрытые возможности для HR-специалистов и фрилансеров',
      proBenefits: [
        ['Библиотека шаблонов документов', 'Приказы, договоры, локальные акты — постоянно обновляется'],
        ['Новости законодательства', 'Еженедельный краткий обзор с комментариями'],
        ['Чек-листы HR-аудита', 'Для подготовки к проверкам'],
        ['Закрытое сообщество', 'Раз в месяц живой Q&A'],
        ['Скидка на курсы', 'Специальная цена на курсы в магазине'],
        ['+5% баллов для фрилансеров', 'К каждой принятой работе'],
      ],
      planMonth: '1 месяц', planYear: '1 год', saveYear: (p) => `экономия ${p}%`, getPro: 'Оформить Pro', extendPro: 'Продлить Pro',
      bannerTitle: 'Muller Pro', bannerText: 'Шаблоны, чек-листы и +5% баллов', bannerBtn: 'Подробнее',
      open: 'Открыть', get: 'Получить', orderSent: 'Заявка отправлена', noFile: 'Файл ещё не добавлен',
      noLibrary: 'Библиотека пока пуста', noShop: 'Товаров пока нет',
      orderTitle: 'Оставить заявку', orderLead: 'Оплата через приложение пока недоступна. Оставьте заявку — админ свяжется с вами и расскажет, как оплатить и получить.',
      phone: 'Ваш номер телефона', phonePh: '+998 90 123 45 67', orderNote: 'Комментарий (необязательно)', sendOrder: 'Отправить заявку',
      orderOk: 'Заявка принята! Админ скоро свяжется.', total: 'Сумма',
      m_rating: 'Рейтинг', m_rating_sub: 'Самые активные фрилансеры месяца',
      a_orders: 'Заявки', a_products: 'Товары', ordersNew: 'Новые заявки', ordersOld: 'Обработанные', noOrders: 'Новых заявок нет',
      orderDone: 'Выполнено', orderCancel: 'Отменить', confirmDone: 'Отметить заявку как выполненную? Pro или товар откроется пользователю.',
      doneOk: 'Выполнено, пользователь уведомлён', canceledOk: 'Отменено', st_done: 'Выполнено', st_canceled: 'Отменено', st_new: 'Новая',
      newProduct: 'Новый товар', editProduct: 'Редактировать товар', pKind: 'Раздел', pCategory: 'Категория',
      pPrice: 'Цена (сум, 0 = бесплатно)', pProFree: 'Бесплатно для Pro', pFile: 'Ссылка на файл или курс (Google Drive и т.п.)',
      pFileHint: 'Ссылка видна только если товар бесплатный, у Pro-участника или после выполнения заявки.',
      allProducts: 'Все товары', confirmDeleteP: 'Удалить товар?',
      proPrices: 'Цены Pro', priceMonth: 'Цена за месяц (сум)', priceYear: 'Цена за год (сум)',
      st_pro: 'Активные Pro', st_orders_new: 'Новые заявки', st_orders_done: 'Выполненные заявки', st_orders_sum: 'Сумма выполненных (сум)', st_products: 'Активные товары',
      a_sales: 'Продажи',
      err_PHONE: 'Введите корректный номер телефона', err_ORDER_EXISTS: 'У вас уже есть заявка на это',
      err_FREE: 'Этот товар бесплатный — просто откройте', err_OWNED: 'Этот товар у вас уже есть',
      err_HAS_ORDERS: 'По товару есть заявки. Удалить нельзя — скройте его.', err_NOT_FOUND: 'Не найдено',
      music: 'Фоновая музыка', musicOn: 'Музыка включена', musicOff: 'Музыка выключена',
      n_music: ['Включите фоновую музыку', 'Лёгкая музыка — кнопка вверху'], n_musicBtn: 'Включить',
      n_rejected: (n) => [`Отклонено работ: ${n}`, 'Прочитайте комментарий и отправьте снова'],
      n_pending: (n) => [`На проверке: ${n}`, 'Результат придёт через бота'],
      n_new: (n) => [`Новых заданий: ${n}!`, 'Успейте, пока есть места'],
      n_proEnd: (d) => [`Pro закончится через ${d} дн.`, 'Продлите, чтобы не потерять привилегии'],
      n_noUser: ['Установите username в Telegram', 'Чтобы админ мог с вами связаться'],
      n_admin: (a, b) => [`Админ: ждут ${a} работ и ${b} заявок`, 'Нажмите, чтобы проверить'],
      n_noTasks: ['Новых заданий пока нет', 'Бот сообщит, когда появятся'],
      go: 'Перейти', newBadge: 'НОВОЕ',
      hintUrl: 'Ссылка должна начинаться с https://', hintPhone: 'Введите номер полностью, например +998 90 123 45 67',
      confirmReject: 'Отклонить работу? Фрилансер получит ваш комментарий.', confirmCancel: 'Отменить заявку?',
      confirmSubmit: 'Отправить ссылку на проверку?',
      notifyAll: 'Отправить уведомление всем фрилансерам через бота', notified: (n) => `Задание добавлено, уведомлено: ${n}`,
      offline: 'Нет подключения к интернету', online: 'Подключение восстановлено',
      openInTg: 'Откройте это приложение через Telegram-бота.',
      err_BAD_URL: 'Ссылка должна начинаться с https://', err_SLOTS_FULL: 'Места закончились',
      err_ALREADY: 'Вы уже отправили работу по этому заданию', err_INACTIVE: 'Задание закрыто',
      err_NOT_PENDING: 'Это уже рассмотрено', err_AUTH: 'Ошибка входа. Закройте и откройте приложение снова',
      err_FORBIDDEN: 'Нет доступа', err_FIELDS: 'Заполните поля правильно', err_TOO_MANY: 'Дождитесь рассмотрения прошлых предложений',
      err_HAS_SUBS: 'По заданию уже есть работы. Удалить нельзя — скройте его.', err_NOTHING: 'Нет баллов к выплате',
      err_default: 'Произошла ошибка. Попробуйте ещё раз',
      months: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
    },
  };

  // ======================= Ikonkalar =======================
  const P = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    check: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v9h14v-9M12 8S10.5 3 8 4s0 4 4 4zm0 0s1.5-5 4-4 0 4-4 4z"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01"/>',
    chev: '<path d="M9 18l6-6-6-6"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    share: '<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v14"/>',
    send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/>',
    star: '<path d="M12 2l3 7h7l-5.5 4.5 2 7.5-6.5-4.5L5.5 21l2-7.5L2 9h7z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2 .7 3.5 2.4 3.5 5.2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    bag: '<path d="M5 8h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
    crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    alert: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  };
  // Muller.uz logotipi (A variant, yangi binafsha ranglarda)
  const logoMark = (cls) => `<span class="logo-mark ${cls || ''}" role="img" aria-label="Muller.uz"><svg viewBox="0 0 512 512" aria-hidden="true">
    <defs><linearGradient id="lg-m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8B5CF6"/><stop offset="1" stop-color="#4C1D95"/></linearGradient></defs>
    <rect width="512" height="512" fill="url(#lg-m)"/>
    <polyline points="116,350 116,166 224,290 332,166 332,350" fill="none" stroke="#FFFFFF" stroke-width="62" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="398" cy="350" r="31" fill="#DDD6FE"/></svg></span>`;
  const icon = (name, size) => `<svg width="${size || 20}" height="${size || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;

  // ======================= Holat =======================
  const S = {
    lang: 'uz', me: null, isAdmin: false, botUsername: '', adminUsername: '',
    tab: 'home', page: null, openTask: null, filter: 'all', mineFilter: 'all',
    tasks: [], subs: [], rating: null, profile: null, suggestions: [],
    adminSec: 'review', admin: { pending: null, tasks: [], members: [], stats: null, orders: null, products: [], settings: null },
    editTaskId: null, editProductId: null, memberQuery: '',
    marketSec: 'pro', market: null, orderDraft: null,
    dismissed: {}, lastRoute: '', seenTaskId: 0, newTaskIds: new Set(),
  };
  const isProMe = () => !!(S.me && S.me.pro_until && new Date(S.me.pro_until) > new Date());
  const money = (n) => `${fmt(n)} ${t('som')}`;

  const t = (k) => {
    const v = I18N[S.lang][k];
    return v === undefined ? I18N.uz[k] : v;
  };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = (o, f) => (o && (o[f + '_' + S.lang] || o[f + '_uz'])) || '';
  const errText = (e) => (I18N[S.lang]['err_' + (e && e.code)] ? t('err_' + e.code) : t('err_default'));
  const fmt = (n) => Number(n || 0).toLocaleString('ru-RU');
  const fmtDate = (iso) => {
    const d = new Date(iso);
    if (isNaN(d)) return '';
    return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
  };
  const initials = (name) => (String(name || '?').trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2) || '?').toUpperCase();

  function levelOf(cnt) {
    const c = Number(cnt || 0);
    if (c >= 20) return { key: 'gold', pct: 10, next: null, progress: 1 };
    if (c >= 5) return { key: 'silver', pct: 5, next: 'gold', need: 20 - c, progress: (c - 5) / 15 };
    return { key: 'bronze', pct: 0, next: 'silver', need: 5 - c, progress: c / 5 };
  }
  const lvlBadge = (cnt) => {
    const l = levelOf(cnt);
    return `<span class="lvl ${l.key}">${icon('star', 13)}${esc(t('lvl_' + l.key))}</span>`;
  };

  const store = {
    get(k) { try { return window.localStorage.getItem('muller_' + k); } catch (_) { return null; } },
    set(k, v) { try { window.localStorage.setItem('muller_' + k, v); } catch (_) { /* yo'q */ } },
  };

  // ======================= Fon musiqasi =======================
  const Music = {
    audio: null, on: false, wanted: false, fadeT: null,
    ensure() {
      if (this.audio) return this.audio;
      const a = new Audio('/music/muller-music.m4a');
      a.loop = true; a.preload = 'none'; a.volume = 0;
      this.audio = a;
      return a;
    },
    fadeTo(target, ms, done) {
      const a = this.audio; if (!a) return;
      clearInterval(this.fadeT);
      const start = a.volume; const steps = Math.max(1, Math.round(ms / 50)); let i = 0;
      this.fadeT = setInterval(() => {
        i += 1; a.volume = Math.max(0, Math.min(1, start + (target - start) * (i / steps)));
        if (i >= steps) { clearInterval(this.fadeT); if (done) done(); }
      }, 50);
    },
    async play() {
      const a = this.ensure();
      try { await a.play(); this.on = true; this.fadeTo(0.32, 1500); } catch (_) { this.on = false; }
      updateMusicBtn();
    },
    pause(keepWanted) {
      if (!this.audio) return;
      this.on = false; updateMusicBtn();
      this.fadeTo(0, 500, () => this.audio && this.audio.pause());
      if (!keepWanted) { this.wanted = false; store.set('music', 'off'); }
    },
    toggle() {
      if (this.on) { this.pause(); toast(t('musicOff'), 'info'); } else {
        this.wanted = true; store.set('music', 'on'); this.play(); toast(t('musicOn'), 'ok');
      }
    },
  };
  function updateMusicBtn() {
    document.querySelectorAll('.music-btn').forEach((b) => {
      b.classList.toggle('on', Music.on);
      b.setAttribute('aria-pressed', Music.on ? 'true' : 'false');
    });
  }

  function toast(msg, kind) {
    const k = kind === true ? 'err' : (kind || 'ok');
    const ic = k === 'err' ? 'alert' : k === 'info' ? 'bell' : 'check';
    $toast.innerHTML = icon(ic, 18) + '<span></span>';
    $toast.lastChild.textContent = msg;
    $toast.className = 'show ' + k;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { $toast.className = ''; }, 2600);
  }
  function confirmDlg(msg) {
    return new Promise((resolve) => {
      if (tg.showConfirm) {
        try { tg.showConfirm(msg, (ok) => resolve(!!ok)); return; } catch (_) { /* eski versiya */ }
      }
      resolve(window.confirm(msg));
    });
  }
  function haptic(kind) {
    try { if (tg.HapticFeedback) tg.HapticFeedback.notificationOccurred(kind); } catch (_) { /* yo'q */ }
  }

  // ======================= Server =======================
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
    S.tasks = d.tasks; S.subs = d.subs;
    if (!S.seenTaskId) {
      const seen = Number(store.get('seenTask') || 0);
      S.newTaskIds = new Set(seen ? d.tasks.filter((x) => x.id > seen).map((x) => x.id) : []);
      S.seenTaskId = seen || -1;
      const maxId = d.tasks.reduce((m, x) => Math.max(m, x.id), seen);
      if (maxId) store.set('seenTask', String(maxId));
    }
    if (d.me) S.me = d.me;
  }
  const loaders = {
    home: loadTasks,
    mine: loadTasks,
    rating: async () => { S.rating = await api('rating'); },
    profile: async () => { const r = await Promise.all([loadTasks(), api('profile')]); S.profile = r[1]; },
    market: loadMarket,
    admin: () => loadAdminSec(),
  };
  async function loadMarket() {
    S.market = await api('market');
    if (S.me) S.me.pro_until = S.market.pro_until;
  }
  async function loadAdminSec() {
    const sec = S.adminSec;
    if (sec === 'review') S.admin.pending = await api('adminPending');
    else if (sec === 'orders') S.admin.orders = await api('adminOrders');
    else if (sec === 'products') {
      const r = await Promise.all([api('adminProducts'), api('adminSettings')]);
      S.admin.products = r[0]; S.admin.settings = r[1];
    } else if (sec === 'tasks') S.admin.tasks = await api('adminTasks');
    else if (sec === 'members') S.admin.members = await api('adminMembers');
    else if (sec === 'stats') {
      const r = await Promise.all([api('adminStats'), api('adminMembers')]);
      S.admin.stats = r[0]; S.admin.members = r[1];
    }
  }

  const subFor = (taskId) => S.subs.find((s) => s.task_id === taskId);
  const statusBadge = (status) => `<span class="badge ${esc(status)}">${esc(t('status_' + status))}</span>`;
  const empty = (iconName, text, extra) => `<div class="empty">${icon(iconName, 44)}<div>${esc(text)}</div>${extra || ''}</div>`;

  // ======================= Ko'rinishlar =======================
  function viewLang() {
    return `<div class="top-controls"><button class="music-btn ${Music.on ? 'on' : ''}" data-act="music" aria-label="${esc(t('music'))}" aria-pressed="${Music.on}">
      <span class="bar"></span><span class="bar"></span><span class="bar"></span></button>${viewLangOnly()}</div>`;
  }
  function viewLangOnly() {
    return `<div class="lang" role="group" aria-label="Til / Язык">
      <button data-act="lang" data-v="uz" class="${S.lang === 'uz' ? 'on' : ''}">UZ</button>
      <button data-act="lang" data-v="ru" class="${S.lang === 'ru' ? 'on' : ''}">RU</button></div>`;
  }
  function viewTop(title, sub) {
    return `<header class="top"><div class="top-left">
      ${sub ? `<span class="hello">${esc(sub)}</span>` : ''}<h1 class="page-title">${esc(title)}</h1></div>${viewLang()}</header>`;
  }

  // ---------- Bosh sahifa ----------
  function viewHome() {
    const me = S.me || {};
    const pending = S.subs.filter((s) => s.status === 'pending').length;
    const lvl = levelOf(me.approved_count);
    const platforms = [...new Set(S.tasks.map((x) => x.platform).filter(Boolean))];
    if (S.filter !== 'all' && !platforms.includes(S.filter)) S.filter = 'all';
    const list = S.filter === 'all' ? S.tasks : S.tasks.filter((x) => x.platform === S.filter);

    const head = `<header class="top"><div class="brand">${logoMark()}
        <div class="top-left"><span class="brand-name">Muller<span>.uz</span></span>
        <span class="brand-sub">${esc(t('hello'))}, ${esc(me.first_name || '')}</span></div></div>
        ${viewLang()}</header>`;

    const hero = `<div class="hero">
        <span class="hero-label">${esc(t('balance'))}</span>
        <div class="hero-value">${fmt(me.points)}<small>${esc(t('points'))}</small></div>
        <div class="hero-grid">
          <div class="hero-tile"><b>${fmt(me.approved_count)}</b><span>${esc(t('approvedCnt'))}</span></div>
          <div class="hero-tile"><b>${fmt(pending)}</b><span>${esc(t('pendingCnt'))}</span></div>
          <div class="hero-tile"><b>${fmt(me.paid_total)}</b><span>${esc(t('paidTotal'))}</span></div>
        </div></div>`;

    const chips = platforms.length ? `<div class="chips">
        <button class="chip ${S.filter === 'all' ? 'on' : ''}" data-act="filter" data-v="all">${esc(t('all'))}</button>
        ${platforms.map((p) => `<button class="chip ${S.filter === p ? 'on' : ''}" data-act="filter" data-v="${esc(p)}">${esc(p)}</button>`).join('')}
      </div>` : '';

    const cards = list.length ? `<div class="stack">${list.map((task) => {
      const sub = subFor(task.id);
      const bonus = lvl.pct ? Math.floor(task.points * lvl.pct / 100) : 0;
      return `<button class="card" data-act="open" data-id="${task.id}">
          <div class="row">${task.platform ? `<span class="tag">${esc(task.platform)}</span>` : '<span></span>'}
            <span class="points">+${fmt(task.points + bonus)} ${esc(t('points'))}</span></div>
          <div class="title">${esc(L(task, 'title'))}</div>
          <div class="row"><span class="meta"><span>${icon('users', 14)}${fmt(task.taken)}/${fmt(task.slots)} ${esc(t('slots'))}</span></span>
            ${sub ? statusBadge(sub.status) : (S.newTaskIds.has(task.id) ? `<span class="new-dot">${esc(t('newBadge'))}</span>` : '')}</div></button>`;
    }).join('')}</div>` : empty('inbox', S.tasks.length ? t('noTasksFilter') : t('noTasks'));

    const notices = viewNotices(me);
    const banner = isProMe() ? '' : `<button class="card promo" data-act="goPro">
        <span class="menu-icon promo-icon">${icon('crown')}</span>
        <span class="menu-text"><b>${esc(t('bannerTitle'))}</b><span>${esc(t('bannerText'))}</span></span>
        <span class="chev">${icon('chev', 18)}</span></button>`;

    return head + hero + notices + (banner ? `<div style="margin-top:12px">${banner}</div>` : '') + chips
      + `<div class="section">${esc(t('newTasks'))}<small>${list.length}</small></div>` + cards;
  }

  // ---------- Ogohlantirishlar ----------
  function notice(id, kind, ic, pair, act, actV) {
    if (S.dismissed[id]) return '';
    return `<div class="notice ${kind}" role="${kind === 'bad' || kind === 'warn' ? 'alert' : 'status'}">
      <span class="n-ic">${icon(ic, 18)}</span>
      <span class="n-text"><b>${esc(pair[0])}</b>${esc(pair[1])}</span>
      ${act ? `<button class="n-go" data-act="${act}" data-v="${esc(actV || '')}">${esc(id === 'music' ? t('n_musicBtn') : t('go'))}</button>` : ''}
      <button class="n-x" data-act="dismiss" data-v="${id}" aria-label="Yopish">${icon('x', 16)}</button></div>`;
  }
  function viewNotices(me) {
    const out = [];
    const rejected = S.subs.filter((x) => x.status === 'rejected').length;
    const pending = S.subs.filter((x) => x.status === 'pending').length;
    if (S.isAdmin && S.admin.pending && Array.isArray(S.admin.orders) && Array.isArray(S.admin.pending.subs)) {
      const a = S.admin.pending.subs.length + S.admin.pending.suggestions.length;
      const b = S.admin.orders.filter((o) => o.status === 'new').length;
      if (a + b > 0) out.push(notice('admin', 'warn', 'shield', t('n_admin')(a, b), 'tab', 'admin'));
    }
    if (rejected) out.push(notice('rejected', 'bad', 'alert', t('n_rejected')(rejected), 'mineRejected'));
    if (S.newTaskIds.size) out.push(notice('new', 'ok', 'sparkle', t('n_new')(S.newTaskIds.size)));
    if (me.pro_until) {
      const days = Math.ceil((new Date(me.pro_until) - new Date()) / 86400000);
      if (days > 0 && days <= 5) out.push(notice('proEnd', 'warn', 'crown', t('n_proEnd')(days), 'goPro'));
    }
    if (pending) out.push(notice('pending', 'info', 'clock', t('n_pending')(pending), 'mineFilterGo', 'pending'));
    if (!me.username) out.push(notice('noUser', 'warn', 'user', t('n_noUser')));
    if (!S.tasks.length) out.push(notice('noTasks', 'info', 'bell', t('n_noTasks')));
    if (!Music.on && store.get('musicHint') !== 'done') out.push(notice('music', 'info', 'music', t('n_music'), 'music'));
    const shown = out.filter(Boolean).slice(0, 3);
    return shown.length ? `<div class="notices">${shown.join('')}</div>` : '';
  }

  // ---------- Topshiriq sahifasi ----------
  function viewSubmitForm(label) {
    return `<div class="card"><div class="title">${esc(t('submitTitle'))}</div>
        <label>${esc(t('linkLabel'))}<input id="f-url" type="url" inputmode="url" placeholder="https://"><span class="field-hint" id="h-url">${esc(t('hintUrl'))}</span></label>
        <label>${esc(t('commentLabel'))}<textarea id="f-comment" rows="2"></textarea></label>
        <button class="btn block" data-act="submit">${icon('send', 18)}${esc(label)}</button></div>`;
  }
  function viewTask(task) {
    const sub = subFor(task.id);
    const lvl = levelOf(S.me && S.me.approved_count);
    const full = task.taken >= task.slots;
    const noteHtml = (s) => (s.admin_note ? `<div class="note"><b>${esc(t('adminNote'))}:</b> ${esc(s.admin_note)}</div>` : '');
    let bottom;
    if (sub && sub.status !== 'rejected') {
      bottom = `<div class="card"><div class="row"><span class="title">${esc(t('yourLink'))}</span>${statusBadge(sub.status)}</div>
          <button class="link-btn" data-act="link" data-url="${esc(sub.url)}">${esc(sub.url)}</button>
          ${sub.status === 'approved' ? `<div class="meta">${esc(t('earned'))}: <b class="points">+${fmt(sub.awarded)}</b></div>` : ''}${noteHtml(sub)}</div>`;
    } else if (sub) {
      bottom = `<div class="card"><div class="row"><span class="title">${esc(t('yourLink'))}</span>${statusBadge(sub.status)}</div>${noteHtml(sub)}</div>${viewSubmitForm(t('resend'))}`;
    } else if (full) {
      bottom = `<div class="warn-box">${esc(t('full'))}</div>`;
    } else {
      bottom = viewSubmitForm(t('send'));
    }
    return `<div class="stack">
      <div class="card">
        <div class="row">${task.platform ? `<span class="tag">${esc(task.platform)}</span>` : '<span></span>'}
          <span class="points">+${fmt(task.points)} ${esc(t('points'))}</span></div>
        <h1 class="h1">${esc(L(task, 'title'))}</h1>
        <div class="meta"><span>${icon('users', 14)}${fmt(task.taken)}/${fmt(task.slots)} ${esc(t('slots'))}</span></div>
        ${lvl.pct ? `<div class="info-box">${icon('star', 16)}<span>${esc(t('bonusInfo')(lvl.pct))}</span></div>` : ''}
      </div>
      ${L(task, 'desc') ? `<div class="card"><div class="title">${esc(t('requirements'))}</div><div class="desc">${esc(L(task, 'desc'))}</div></div>` : ''}
      ${bottom}</div>`;
  }

  // ---------- Ishlarim ----------
  function viewMine() {
    const filters = ['all', 'pending', 'approved', 'rejected'];
    const list = S.mineFilter === 'all' ? S.subs : S.subs.filter((s) => s.status === S.mineFilter);
    const seg = `<div class="seg">${filters.map((f) => {
      const n = f === 'all' ? S.subs.length : S.subs.filter((s) => s.status === f).length;
      return `<button data-act="mineFilter" data-v="${f}" class="${S.mineFilter === f ? 'on' : ''}">${esc(f === 'all' ? t('all') : t('status_' + f))} · ${n}</button>`;
    }).join('')}</div>`;
    const body = list.length ? `<div class="stack" style="margin-top:12px">${list.map((s) => `
      <div class="card">
        <div class="row"><span class="title">${esc(L(s.tasks, 'title'))}</span>${statusBadge(s.status)}</div>
        <div class="meta"><span>${icon('clock', 14)}${esc(fmtDate(s.created_at))}</span>
          ${s.tasks && s.tasks.platform ? `<span class="tag">${esc(s.tasks.platform)}</span>` : ''}
          ${s.status === 'approved' ? `<b class="points">+${fmt(s.awarded)}</b>` : ''}</div>
        <button class="link-btn" data-act="link" data-url="${esc(s.url)}">${esc(s.url)}</button>
        ${s.admin_note ? `<div class="note"><b>${esc(t('adminNote'))}:</b> ${esc(s.admin_note)}</div>` : ''}
        ${s.status === 'rejected' ? `<button class="btn ghost small" data-act="open" data-id="${s.task_id}">${esc(t('resend'))}</button>` : ''}
      </div>`).join('')}</div>`
      : empty('inbox', t('noSubs'), S.subs.length ? '' : `<button class="btn ghost small" data-act="tab" data-v="home">${esc(t('goTasks'))}</button>`);
    return viewTop(t('nav_mine')) + seg + body;
  }

  // ---------- Reyting ----------
  function viewRating() {
    const month = t('months')[new Date().getMonth()];
    const head = viewTop(t('ratingTitle'), t('ratingSub')(month));
    if (!S.rating) return head + '<div class="splash"><div class="spinner"></div></div>';
    const me = S.rating.me;
    const myCard = `<div class="hero" style="gap:10px">
        <span class="hero-label">${esc(t('yourPlace'))}</span>
        ${me ? `<div class="row" style="position:relative;z-index:1"><div class="hero-value">#${fmt(me.rnk)}</div>
            <div style="text-align:right"><b style="font-size:18px">${fmt(me.pts)} ${esc(t('points'))}</b><div class="hero-label">${fmt(me.cnt)} ${esc(t('works'))}</div></div></div>`
        : `<div style="position:relative;z-index:1;font-weight:600">${esc(t('noPlace'))}</div>`}</div>`;
    const top = S.rating.top || [];
    const list = top.length ? `<div class="card" style="gap:0">${top.map((r) => {
      const isMe = S.me && r.user_id === S.me.id;
      return `<div class="list-row ${isMe ? 'me' : ''}">
          <span class="rank ${r.rnk <= 3 ? 'r' + r.rnk : ''}">${fmt(r.rnk)}</span>
          <span class="avatar sm">${esc(initials(r.first_name))}</span>
          <div class="grow"><div class="ellipsis" style="font-weight:600">${esc(isMe ? t('you') : r.first_name)}</div>
            <div class="muted">${fmt(r.cnt)} ${esc(t('works'))}</div></div>
          <b class="points">${fmt(r.pts)}</b></div>`;
    }).join('')}</div>` : empty('trophy', t('noRating'));
    return head + myCard + `<div class="section">${esc(t('nav_rating'))}<small>TOP ${top.length}</small></div>` + list
      + `<p class="muted" style="margin-top:12px">${esc(t('ratingHint'))}</p>`;
  }

  // ---------- Profil ----------
  function viewProfile() {
    const me = S.me || {};
    const l = levelOf(me.approved_count);
    const p = S.profile || { friends: [], payouts: [] };
    const card = `<div class="card">
        <div class="row-start"><span class="avatar">${esc(initials(me.first_name))}</span>
          <div class="grow"><div class="title ellipsis">${esc(me.first_name || '')}</div>
            <div class="muted">${me.username ? '@' + esc(me.username) : ''}</div></div>${lvlBadge(me.approved_count)}</div>
        <div class="divider"></div>
        <div class="row muted"><span>${esc(l.next ? t('toNext')(t('lvl_' + l.next), l.need) : t('maxLevel'))}</span></div>
        <div class="progress"><div style="width:${Math.round(l.progress * 100)}%"></div></div>
        <div class="muted">${esc(t('bonusLine')(l.pct))}</div>
        ${isProMe()
          ? `<div class="info-box">${icon('crown', 16)}<span>${esc(t('proActive')(fmtDate(S.me.pro_until)))}</span></div>`
          : `<button class="btn ghost small" data-act="goPro">${icon('crown', 16)}${esc(t('getPro'))}</button>`}</div>`;
    const tiles = `<div class="grid3" style="margin-top:12px">
        <div class="tile"><b>${fmt(me.points)}</b><span>${esc(t('points'))}</span></div>
        <div class="tile"><b>${fmt(me.approved_count)}</b><span>${esc(t('approvedCnt'))}</span></div>
        <div class="tile"><b>${fmt(me.paid_total)}</b><span>${esc(t('paidTotal'))}</span></div></div>`;
    const item = (page, ic, title, sub) => `<button class="menu-item" data-act="page" data-v="${page}">
        <span class="menu-icon">${icon(ic)}</span><span class="menu-text"><b>${esc(title)}</b><span>${esc(sub)}</span></span>
        <span class="chev">${icon('chev', 18)}</span></button>`;
    const menu = `<div class="menu" style="margin-top:12px">
        ${item('rating', 'trophy', t('m_rating'), t('m_rating_sub'))}
        ${item('referral', 'gift', t('m_ref'), `${t('m_ref_sub')} · ${p.friends.length} ${t('friends')}`)}
        ${item('suggest', 'bulb', t('m_sugg'), t('m_sugg_sub'))}
        ${item('help', 'help', t('m_help'), t('m_help_sub'))}</div>`;
    const payouts = p.payouts.length ? `<div class="card" style="gap:0">${p.payouts.map((x) => `
        <div class="list-row"><span class="menu-icon">${icon('check', 18)}</span>
          <div class="grow"><div style="font-weight:600">${fmt(x.amount)} ${esc(t('points'))}</div>
          <div class="muted">${esc(fmtDate(x.created_at))}${x.note ? ' · ' + esc(x.note) : ''}</div></div></div>`).join('')}</div>`
      : `<div class="card muted">${esc(t('noPayouts'))}</div>`;
    return viewTop(t('profileTitle')) + card + tiles + menu + `<div class="section">${esc(t('payoutsTitle'))}</div>` + payouts;
  }

  // ---------- Referal ----------
  function refLink() {
    return S.botUsername && S.me ? `https://t.me/${S.botUsername}?start=ref_${S.me.id}` : '';
  }
  function viewReferral() {
    const p = S.profile || { friends: [] };
    const link = refLink();
    return `<div class="stack">
      <div class="card"><span class="menu-icon">${icon('gift')}</span>
        <h1 class="h1">${esc(t('refTitle'))}</h1><div class="muted">${esc(t('refLead'))}</div>
        <div class="ref-box" id="ref-link">${esc(link)}</div>
        <div class="btns"><button class="btn ghost" data-act="copyRef">${icon('copy', 18)}${esc(t('copy'))}</button>
          <button class="btn" data-act="shareRef">${icon('share', 18)}${esc(t('share'))}</button></div></div>
      <div class="grid2"><div class="tile"><b>${fmt(p.friends.length)}</b><span>${esc(t('friendsCnt'))}</span></div>
        <div class="tile"><b>${fmt(S.me && S.me.ref_earned)}</b><span>${esc(t('refEarned'))}</span></div></div>
      <div class="section" style="margin:10px 0 0">${esc(t('myFriends'))}</div>
      ${p.friends.length ? `<div class="card" style="gap:0">${p.friends.map((f) => `
        <div class="list-row"><span class="avatar sm">${esc(initials(f.first_name))}</span>
          <div class="grow"><div class="ellipsis" style="font-weight:600">${esc(f.first_name)}</div>
          <div class="muted">${esc(fmtDate(f.created_at))} ${esc(t('joined'))}</div></div>${lvlBadge(f.approved_count)}</div>`).join('')}</div>`
        : empty('users', t('noFriends'))}</div>`;
  }

  // ---------- Takliflar ----------
  function viewSuggest() {
    const list = S.suggestions || [];
    return `<div class="stack">
      <div class="card"><span class="menu-icon">${icon('bulb')}</span>
        <h1 class="h1">${esc(t('suggTitle'))}</h1><div class="muted">${esc(t('suggLead'))}</div>
        <label>${esc(t('suggName'))}<input id="s-title" maxlength="200"></label>
        <label>${esc(t('suggDetails'))}<textarea id="s-details" rows="3" maxlength="2000"></textarea></label>
        <button class="btn block" data-act="suggest">${icon('send', 18)}${esc(t('suggSend'))}</button></div>
      <div class="section" style="margin:10px 0 0">${esc(t('mySugg'))}</div>
      ${list.length ? list.map((s) => `<div class="card">
          <div class="row"><span class="title">${esc(s.title)}</span>${statusBadge(s.status)}</div>
          ${s.details ? `<div class="desc muted">${esc(s.details)}</div>` : ''}
          <div class="muted">${esc(fmtDate(s.created_at))}</div>
          ${s.admin_note ? `<div class="note"><b>${esc(t('adminNote'))}:</b> ${esc(s.admin_note)}</div>` : ''}</div>`).join('')
        : empty('bulb', t('noSugg'))}</div>`;
  }

  // ---------- Yordam ----------
  function viewHelp() {
    const steps = ['how1', 'how2', 'how3', 'how4'].map((k, i) => `<div class="step"><span class="step-n">${i + 1}</span>
        <div><b>${esc(t(k)[0])}</b><span>${esc(t(k)[1])}</span></div></div>`).join('');
    const levels = ['bronze', 'silver', 'gold'].map((k) => `<div class="row"><span class="lvl ${k}">${icon('star', 13)}${esc(t('lvl_' + k))}</span>
        <span class="muted">${esc(t('lvlRule_' + k))}</span></div>`).join('');
    const rules = t('rules').map((r) => `<div class="step"><span class="menu-icon" style="width:28px;height:28px">${icon('check', 16)}</span><span style="font-size:14px">${esc(r)}</span></div>`).join('');
    const faq = t('faq').map((f) => `<details><summary>${esc(f[0])}<span class="chev">${icon('chev', 16)}</span></summary><p>${esc(f[1])}</p></details>`).join('');
    return `<div class="stack">
      <h1 class="h1">${esc(t('helpTitle'))}</h1>
      <div class="card"><div class="title">${esc(t('howTitle'))}</div>${steps}</div>
      <div class="card"><div class="title">${esc(t('levelsTitle'))}</div>${levels}</div>
      <div class="card"><div class="title">${esc(t('rulesTitle'))}</div>${rules}</div>
      <div class="card"><div class="title">${esc(t('faqTitle'))}</div>${faq}</div>
      ${S.adminUsername ? `<button class="btn block" data-act="contact">${icon('send', 18)}${esc(t('contactAdmin'))}</button>` : ''}</div>`;
  }

  // ---------- Do'kon: Pro, Kutubxona, Mahsulotlar ----------
  function viewMarket() {
    const secs = [['pro', 'crown'], ['library', 'book'], ['shop', 'bag']];
    const seg = `<div class="seg">${secs.map(([k, ic]) => `<button data-act="marketSec" data-v="${k}" class="${S.marketSec === k ? 'on' : ''}">
      <span class="row-start" style="gap:6px;justify-content:center">${icon(ic, 16)}${esc(t('mk_' + k))}</span></button>`).join('')}</div>`;
    const head = viewTop(t('marketTitle'));
    if (!S.market) return head + seg + '<div class="splash"><div class="spinner"></div></div>';
    let body;
    if (S.marketSec === 'pro') body = viewPro();
    else body = viewProducts(S.marketSec);
    return head + seg + `<div style="margin-top:14px">${body}</div>`;
  }

  function viewPro() {
    const m = S.market;
    const pro = m.pro;
    const pending = m.orders.find((o) => o.kind === 'pro');
    const s = m.settings || {};
    const save = s.pro_month > 0 && s.pro_year > 0 ? Math.round((1 - s.pro_year / (s.pro_month * 12)) * 100) : 0;
    const plan = (key, price, per, extra) => `<button class="card plan" data-act="order" data-kind="pro" data-plan="${key}" ${pending ? 'disabled' : ''}>
        <div class="row"><b style="font-size:16px">${esc(t(key === 'year' ? 'planYear' : 'planMonth'))}</b>${extra ? `<span class="badge approved">${esc(extra)}</span>` : ''}</div>
        <div class="price">${fmt(price)}</div><div class="muted">${esc(t('som'))} ${esc(per)}</div></button>`;
    return `<div class="stack">
      <div class="hero pro-hero">
        <span class="row-start" style="position:relative;z-index:1;gap:8px">${icon('crown', 22)}<b style="font-size:20px">Muller Pro</b></span>
        <span class="hero-label" style="position:relative;z-index:1">${esc(pro ? t('proActive')(fmtDate(m.pro_until)) : t('proLead'))}</span>
      </div>
      <div class="card">${t('proBenefits').map((b) => `<div class="step"><span class="menu-icon" style="width:32px;height:32px">${icon('check', 16)}</span>
        <div><b>${esc(b[0])}</b><span>${esc(b[1])}</span></div></div>`).join('')}</div>
      <div class="section" style="margin:8px 0 0">${esc(pro ? t('extendPro') : t('getPro'))}</div>
      ${pending ? `<div class="warn-box">${esc(t('orderSent'))}: ${esc(pending.title)}</div>` : ''}
      <div class="grid2">${plan('month', s.pro_month, t('perMonth'))}${plan('year', s.pro_year, t('perYear'), save > 0 ? t('saveYear')(save) : '')}</div>
    </div>`;
  }

  function viewProducts(kind) {
    const list = S.market.products.filter((p) => p.kind === kind);
    if (!list.length) return empty(kind === 'library' ? 'book' : 'bag', t(kind === 'library' ? 'noLibrary' : 'noShop'));
    const pendingIds = new Set(S.market.orders.filter((o) => o.kind === 'product').map((o) => o.product_id));
    return `<div class="stack">${list.map((p) => {
      let priceTag;
      if (p.price === 0) priceTag = `<span class="badge approved">${esc(t('free'))}</span>`;
      else if (p.pro_free) priceTag = `<span class="points" style="color:var(--text)">${esc(money(p.price))}</span>`;
      else priceTag = `<span class="points" style="color:var(--text)">${esc(money(p.price))}</span>`;
      let action;
      if (p.open) {
        action = p.file_url
          ? `<button class="btn small" data-act="link" data-url="${esc(p.file_url)}">${icon('ext', 16)}${esc(t('open'))}</button>`
          : `<span class="muted">${esc(t('noFile'))}</span>`;
      } else if (pendingIds.has(p.id)) {
        action = `<span class="badge pending">${esc(t('orderSent'))}</span>`;
      } else {
        action = `<button class="btn small" data-act="order" data-kind="product" data-id="${p.id}">${icon('lock', 16)}${esc(t('get'))}</button>`;
      }
      return `<div class="card">
        <div class="row">${p.category ? `<span class="tag">${esc(p.category)}</span>` : '<span></span>'}${priceTag}</div>
        <div class="title">${esc(L(p, 'title'))}</div>
        ${L(p, 'desc') ? `<div class="desc muted">${esc(L(p, 'desc'))}</div>` : ''}
        ${p.pro_free && p.price > 0 ? `<div class="meta"><span>${icon('crown', 14)}${esc(t('proFree'))}</span></div>` : ''}
        <div class="row"><span></span>${action}</div></div>`;
    }).join('')}</div>`;
  }

  function viewOrder() {
    const d = S.orderDraft;
    if (!d) return '';
    return `<div class="stack">
      <div class="card"><span class="menu-icon">${icon(d.kind === 'pro' ? 'crown' : 'bag')}</span>
        <h1 class="h1">${esc(t('orderTitle'))}</h1>
        <div class="row"><b>${esc(d.title)}</b><span class="price">${esc(money(d.amount))}</span></div>
        <div class="info-box">${icon('info', 16)}<span>${esc(t('orderLead'))}</span></div>
        <label>${esc(t('phone'))}<input id="o-phone" type="tel" inputmode="tel" placeholder="${esc(t('phonePh'))}"><span class="field-hint" id="h-phone">${esc(t('hintPhone'))}</span></label>
        <label>${esc(t('orderNote'))}<textarea id="o-note" rows="2" maxlength="500"></textarea></label>
        <button class="btn block" data-act="sendOrder">${icon('send', 18)}${esc(t('sendOrder'))}</button></div></div>`;
  }

  // ---------- Admin ----------
  function viewAdmin() {
    const pend = S.admin.pending;
    const pendCount = pend ? pend.subs.length + pend.suggestions.length : 0;
    const ordersNew = Array.isArray(S.admin.orders) ? S.admin.orders.filter((o) => o.status === 'new').length : 0;
    const secs = ['review', 'orders', 'tasks', 'products', 'members', 'stats', 'broadcast'];
    const badgeFor = (s) => (s === 'review' && pendCount ? pendCount : s === 'orders' && ordersNew ? ordersNew : 0);
    const seg = `<div class="seg">${secs.map((s) => `<button data-act="adminSec" data-v="${s}" class="${S.adminSec === s ? 'on' : ''}">${esc(t('a_' + s))}${badgeFor(s) ? `<span class="count">${badgeFor(s)}</span>` : ''}</button>`).join('')}</div>`;
    let body = '';
    if (S.adminSec === 'review') body = viewAdminReview();
    else if (S.adminSec === 'orders') body = viewAdminOrders();
    else if (S.adminSec === 'products') body = viewAdminProducts();
    else if (S.adminSec === 'tasks') body = viewAdminTasks();
    else if (S.adminSec === 'members') body = viewAdminMembers();
    else if (S.adminSec === 'stats') body = viewAdminStats();
    else body = viewAdminBroadcast();
    return viewTop(t('adminTitle')) + seg + body;
  }
  const who = (m) => (m ? (m.first_name || '') + (m.username ? ' (@' + m.username + ')' : '') : '');

  function viewAdminReview() {
    const pend = S.admin.pending;
    if (!pend) return '<div class="splash"><div class="spinner"></div></div>';
    const subs = pend.subs.length ? pend.subs.map((p) => `<div class="card">
        <div class="row"><span class="title">${esc(L(p.tasks, 'title'))}</span><span class="points">+${fmt(p.tasks && p.tasks.points)}</span></div>
        <div class="meta"><span>${icon('user', 14)}${esc(who(p.members))}</span><span>${icon('clock', 14)}${esc(fmtDate(p.created_at))}</span></div>
        <button class="link-btn" data-act="link" data-url="${esc(p.url)}">${esc(p.url)}</button>
        ${p.comment ? `<div class="note">${esc(p.comment)}</div>` : ''}
        <input id="note-${p.id}" placeholder="${esc(t('notePh'))}">
        <div class="btns"><button class="btn ok" data-act="review" data-id="${p.id}" data-ok="1">${esc(t('approve'))}</button>
          <button class="btn bad" data-act="review" data-id="${p.id}" data-ok="0">${esc(t('reject'))}</button></div></div>`).join('')
      : empty('check', t('noPending'));
    const sugg = pend.suggestions.length ? pend.suggestions.map((s) => `<div class="card">
        <div class="row-start"><span class="menu-icon">${icon('bulb', 18)}</span><span class="title">${esc(s.title)}</span></div>
        ${s.details ? `<div class="desc">${esc(s.details)}</div>` : ''}
        <div class="meta"><span>${icon('user', 14)}${esc(who(s.members))}</span><span>${icon('clock', 14)}${esc(fmtDate(s.created_at))}</span></div>
        <input id="snote-${s.id}" placeholder="${esc(t('notePh'))}">
        <div class="btns"><button class="btn ok" data-act="reviewSugg" data-id="${s.id}" data-ok="1">${esc(t('accept'))}</button>
          <button class="btn bad" data-act="reviewSugg" data-id="${s.id}" data-ok="0">${esc(t('reject'))}</button></div></div>`).join('')
      : `<div class="card muted">${esc(t('noPendingSugg'))}</div>`;
    return `<div class="section">${esc(t('pendingTitle'))}<small>${pend.subs.length}</small></div><div class="stack">${subs}</div>
      <div class="section">${esc(t('pendingSugg'))}<small>${pend.suggestions.length}</small></div><div class="stack">${sugg}</div>`;
  }

  function viewAdminOrders() {
    const all = S.admin.orders;
    if (!all) return '<div class="splash"><div class="spinner"></div></div>';
    const fresh = all.filter((o) => o.status === 'new');
    const old = all.filter((o) => o.status !== 'new').slice(0, 30);
    const card = (o) => `<div class="card">
        <div class="row"><span class="title">${esc(o.title)}</span><span class="price">${esc(money(o.amount))}</span></div>
        <div class="meta"><span>${icon('user', 14)}${esc(who(o.members))}</span><span>${icon('clock', 14)}${esc(fmtDate(o.created_at))}</span></div>
        <div class="row-start" style="gap:8px"><b>${esc(o.phone)}</b>
          ${o.members && o.members.username ? `<button class="link-btn" data-act="tgUser" data-u="${esc(o.members.username)}">@${esc(o.members.username)}</button>` : ''}</div>
        ${o.note ? `<div class="note">${esc(o.note)}</div>` : ''}
        ${o.status === 'new'
          ? `<input id="onote-${o.id}" placeholder="${esc(t('notePh'))}">
             <div class="btns"><button class="btn ok" data-act="orderDone" data-id="${o.id}">${esc(t('orderDone'))}</button>
             <button class="btn bad" data-act="orderCancel" data-id="${o.id}">${esc(t('orderCancel'))}</button></div>`
          : `<div class="row"><span class="badge ${o.status === 'done' ? 'approved' : 'rejected'}">${esc(t(o.status === 'done' ? 'st_done' : 'st_canceled'))}</span>
             <span class="muted">${esc(fmtDate(o.handled_at))}</span></div>`}</div>`;
    return `<div class="section">${esc(t('ordersNew'))}<small>${fresh.length}</small></div>
      <div class="stack">${fresh.length ? fresh.map(card).join('') : empty('bag', t('noOrders'))}</div>
      ${old.length ? `<div class="section">${esc(t('ordersOld'))}<small>${old.length}</small></div><div class="stack">${old.map(card).join('')}</div>` : ''}`;
  }

  function viewAdminProducts() {
    const editing = S.editProductId != null ? S.admin.products.find((x) => x.id === S.editProductId) : null;
    if (S.editProductId != null && !editing) S.editProductId = null;
    const v = editing || { kind: 'library', title_uz: '', title_ru: '', desc_uz: '', desc_ru: '', category: '', price: 0, pro_free: false, file_url: '' };
    const s = S.admin.settings || { pro_month: 0, pro_year: 0 };
    const settings = `<div class="card"><div class="title">${esc(t('proPrices'))}</div>
        <div class="grid2"><label>${esc(t('priceMonth'))}<input id="set-month" type="number" min="0" inputmode="numeric" value="${esc(s.pro_month)}"></label>
          <label>${esc(t('priceYear'))}<input id="set-year" type="number" min="0" inputmode="numeric" value="${esc(s.pro_year)}"></label></div>
        <button class="btn ghost" data-act="saveSettings">${esc(t('save'))}</button></div>`;
    const kindBtn = (k) => `<button class="chip ${v.kind === k ? 'on' : ''}" data-act="pKind" data-v="${k}" type="button">${esc(t(k === 'library' ? 'mk_library' : 'mk_shop'))}</button>`;
    const form = `<div class="card" id="product-form">
        <div class="title">${esc(editing ? t('editProduct') : t('newProduct'))}</div>
        <label>${esc(t('pKind'))}</label><div class="row-start" style="gap:8px;margin-top:-4px" id="p-kind" data-v="${esc(v.kind)}">${kindBtn('library')}${kindBtn('shop')}</div>
        <label>${esc(t('titleUz'))}<input id="p-title_uz" maxlength="200" value="${esc(v.title_uz)}"></label>
        <label>${esc(t('titleRu'))}<input id="p-title_ru" maxlength="200" value="${esc(v.title_ru)}"></label>
        <label>${esc(t('descUz'))}<textarea id="p-desc_uz" rows="3" maxlength="3000">${esc(v.desc_uz)}</textarea></label>
        <label>${esc(t('descRu'))}<textarea id="p-desc_ru" rows="3" maxlength="3000">${esc(v.desc_ru)}</textarea></label>
        <div class="grid2"><label>${esc(t('pCategory'))}<input id="p-category" maxlength="60" placeholder="Shablon" value="${esc(v.category)}"></label>
          <label>${esc(t('pPrice'))}<input id="p-price" type="number" min="0" inputmode="numeric" value="${esc(v.price)}"></label></div>
        <label style="flex-direction:row;align-items:center;gap:10px;color:var(--text)"><input id="p-pro_free" type="checkbox" style="width:20px;height:20px" ${v.pro_free ? 'checked' : ''}>${esc(t('pProFree'))}</label>
        <label>${esc(t('pFile'))}<input id="p-file_url" type="url" placeholder="https://" value="${esc(v.file_url)}"></label>
        <div class="muted">${esc(t('pFileHint'))}</div>
        ${editing
          ? `<div class="btns"><button class="btn" data-act="saveProduct">${esc(t('save'))}</button><button class="btn ghost" data-act="cancelProduct">${esc(t('cancel'))}</button></div>`
          : `<button class="btn block" data-act="createProduct">${esc(t('create'))}</button>`}</div>`;
    const list = S.admin.products.length ? S.admin.products.map((p) => `<div class="card">
        <div class="row"><span class="title">${esc(L(p, 'title'))}</span><span class="price">${p.price ? esc(money(p.price)) : esc(t('free'))}</span></div>
        <div class="meta"><span class="tag">${esc(t(p.kind === 'library' ? 'mk_library' : 'mk_shop'))}</span>
          ${p.category ? `<span>${esc(p.category)}</span>` : ''}${p.pro_free ? `<span>${icon('crown', 14)}Pro</span>` : ''}
          ${p.active ? '' : `<span class="badge rejected">${esc(t('hidden'))}</span>`}</div>
        <div class="btns"><button class="btn ghost small" data-act="editProduct" data-id="${p.id}">${esc(t('edit'))}</button>
          <button class="btn ghost small" data-act="toggleProduct" data-id="${p.id}" data-v="${p.active ? '0' : '1'}">${esc(p.active ? t('hide') : t('show'))}</button>
          <button class="btn bad small" data-act="deleteProduct" data-id="${p.id}">${esc(t('del'))}</button></div></div>`).join('')
      : empty('bag', t('noShop'));
    return `<div class="stack" style="margin-top:12px">${settings}${form}</div>
      <div class="section">${esc(t('allProducts'))}<small>${S.admin.products.length}</small></div><div class="stack">${list}</div>`;
  }

  function viewAdminTasks() {
    const editing = S.editTaskId != null ? S.admin.tasks.find((x) => x.id === S.editTaskId) : null;
    if (S.editTaskId != null && !editing) S.editTaskId = null;
    const v = editing || { title_uz: '', title_ru: '', desc_uz: '', desc_ru: '', platform: '', points: 10, slots: 5 };
    const form = `<div class="card" id="task-form">
        <div class="title">${esc(editing ? t('editTask') : t('newTask'))}</div>
        <label>${esc(t('titleUz'))}<input id="n-title_uz" maxlength="200" value="${esc(v.title_uz)}"></label>
        <label>${esc(t('titleRu'))}<input id="n-title_ru" maxlength="200" value="${esc(v.title_ru)}"></label>
        <label>${esc(t('descUz'))}<textarea id="n-desc_uz" rows="3" maxlength="3000">${esc(v.desc_uz)}</textarea></label>
        <label>${esc(t('descRu'))}<textarea id="n-desc_ru" rows="3" maxlength="3000">${esc(v.desc_ru)}</textarea></label>
        <label>${esc(t('platform'))}<input id="n-platform" list="platforms" maxlength="60" placeholder="Medium" value="${esc(v.platform)}"></label>
        <datalist id="platforms">${['Medium', 'LinkedIn', 'Substack', 'Quora', 'Press-reliz', 'Vocal.media', 'YouTube', 'Tarjima'].map((x) => `<option value="${x}">`).join('')}</datalist>
        <div class="grid2"><label>${esc(t('pointsLabel'))}<input id="n-points" type="number" min="0" inputmode="numeric" value="${esc(v.points)}"></label>
          <label>${esc(t('slotsLabel'))}<input id="n-slots" type="number" min="1" inputmode="numeric" value="${esc(v.slots)}"></label></div>
        ${editing
          ? `<div class="btns"><button class="btn" data-act="saveTask">${esc(t('save'))}</button><button class="btn ghost" data-act="cancelEdit">${esc(t('cancel'))}</button></div>`
          : `<label style="flex-direction:row;align-items:center;gap:10px;color:var(--text);text-transform:none;letter-spacing:0"><input id="n-notify" type="checkbox" style="width:20px;height:20px" checked>${esc(t('notifyAll'))}</label>
             <button class="btn block" data-act="create">${esc(t('create'))}</button>`}</div>`;
    const list = S.admin.tasks.length ? S.admin.tasks.map((task) => `<div class="card">
        <div class="row"><span class="title">${esc(L(task, 'title'))}</span><span class="points">+${fmt(task.points)}</span></div>
        <div class="meta">${task.platform ? `<span class="tag">${esc(task.platform)}</span>` : ''}
          <span>${icon('users', 14)}${fmt(task.taken)}/${fmt(task.slots)}</span>${task.active ? '' : `<span class="badge rejected">${esc(t('hidden'))}</span>`}</div>
        <div class="btns"><button class="btn ghost small" data-act="editTask" data-id="${task.id}">${esc(t('edit'))}</button>
          <button class="btn ghost small" data-act="toggle" data-id="${task.id}" data-v="${task.active ? '0' : '1'}">${esc(task.active ? t('hide') : t('show'))}</button>
          <button class="btn bad small" data-act="deleteTask" data-id="${task.id}">${esc(t('del'))}</button></div></div>`).join('')
      : empty('inbox', t('noTasks'));
    return `<div style="margin-top:12px">${form}</div><div class="section">${esc(t('allTasks'))}<small>${S.admin.tasks.length}</small></div><div class="stack">${list}</div>`;
  }

  function viewAdminMembers() {
    const q = S.memberQuery.trim().toLowerCase().replace(/^@/, '');
    const list = S.admin.members.filter((m) => !q || (m.first_name || '').toLowerCase().includes(q) || (m.username || '').toLowerCase().includes(q));
    const cards = list.length ? list.map((m) => `<div class="card">
        <div class="row-start"><span class="avatar sm">${esc(initials(m.first_name))}</span>
          <div class="grow"><div class="ellipsis" style="font-weight:700">${esc(m.first_name)}</div>
            <div class="muted">${m.username ? '@' + esc(m.username) : 'ID ' + esc(m.id)}</div></div>${lvlBadge(m.approved_count)}</div>
        <div class="grid3"><div class="tile" style="box-shadow:none;background:var(--card-2)"><b>${fmt(m.points)}</b><span>${esc(t('unpaid'))}</span></div>
          <div class="tile" style="box-shadow:none;background:var(--card-2)"><b>${fmt(m.approved_count)}</b><span>${esc(t('approvedCnt'))}</span></div>
          <div class="tile" style="box-shadow:none;background:var(--card-2)"><b>${fmt(m.paid_total)}</b><span>${esc(t('paidTotal'))}</span></div></div>
        <div class="meta"><span>${icon('users', 14)}${fmt(m.friends)} ${esc(t('friends'))}</span>
          ${m.invited_by ? `<span>${icon('gift', 14)}${esc(t('invitedBy'))}: ${esc(m.invited_by)}</span>` : ''}</div>
        ${m.points > 0 ? `<button class="btn lime small" data-act="pay" data-id="${m.id}" data-n="${m.points}" data-name="${esc(m.first_name)}">${esc(t('payBtn')(fmt(m.points)))}</button>` : ''}</div>`).join('')
      : empty('users', t('noMembers'));
    return `<div style="margin-top:12px"><input id="m-search" placeholder="${esc(t('searchPh'))}" value="${esc(S.memberQuery)}"></div>
      <div class="section">${esc(t('membersTitle'))}<small>${list.length}</small></div><div class="stack">${cards}</div>`;
  }

  function viewAdminStats() {
    const s = S.admin.stats;
    if (!s) return '<div class="splash"><div class="spinner"></div></div>';
    const tile = (k, v) => `<div class="tile"><b>${fmt(v)}</b><span>${esc(t(k))}</span></div>`;
    const refs = S.admin.members.filter((m) => m.invited_by);
    return `<div class="section">${esc(t('st_members'))}</div>
      <div class="grid2">${tile('st_members', s.members)}${tile('st_members_7d', s.members_7d)}${tile('st_active', s.active_members)}${tile('st_refs', s.referrals)}</div>
      <div class="section">${esc(t('a_tasks'))}</div>
      <div class="grid2">${tile('st_tasks', s.tasks_active)}${tile('st_pending', s.subs_pending)}${tile('st_approved', s.subs_approved)}${tile('st_rejected', s.subs_rejected)}</div>
      <div class="section">${esc(t('points'))}</div>
      <div class="grid3">${tile('st_awarded', s.points_awarded)}${tile('st_unpaid', s.points_unpaid)}${tile('st_paid', s.points_paid)}</div>
      <div class="section">${esc(t('a_sales'))}</div>
      <div class="grid2">${tile('st_pro', s.pro_active)}${tile('st_orders_new', s.orders_new)}${tile('st_orders_done', s.orders_done)}${tile('st_products', s.products_active)}</div>
      <div class="tile" style="margin-top:8px"><b>${fmt(s.orders_done_sum)}</b><span>${esc(t('st_orders_sum'))}</span></div>
      <div class="section">${esc(t('refTreeTitle'))}<small>${refs.length}</small></div>
      ${refs.length ? `<div class="card" style="gap:0">${refs.map((m) => `<div class="list-row">
          <span class="avatar sm">${esc(initials(m.invited_by))}</span>
          <div class="grow"><div class="ellipsis"><b>${esc(m.invited_by)}</b> → ${esc(m.first_name)}</div>
          <div class="muted">${esc(fmtDate(m.created_at))}</div></div>${lvlBadge(m.approved_count)}</div>`).join('')}</div>`
        : `<div class="card muted">${esc(t('noRefs'))}</div>`}`;
  }

  function viewAdminBroadcast() {
    return `<div class="card" style="margin-top:12px"><div class="title">${esc(t('bcTitle'))}</div>
        <div class="muted">${esc(t('bcLead'))}</div>
        <textarea id="bc-text" rows="6" maxlength="3500" placeholder="${esc(t('bcPh'))}"></textarea>
        <button class="btn block" data-act="broadcast">${icon('send', 18)}${esc(t('bcSend'))}</button></div>`;
  }

  // ---------- Pastki menyu ----------
  function viewNav() {
    const items = [['home', 'grid'], ['mine', 'check'], ['market', 'bag'], ['profile', 'user']];
    if (S.isAdmin) items.push(['admin', 'shield']);
    const pendingDot = S.isAdmin && (
      (S.admin.pending && (S.admin.pending.subs.length + S.admin.pending.suggestions.length) > 0)
      || (Array.isArray(S.admin.orders) && S.admin.orders.some((o) => o.status === 'new')));
    return `<nav class="nav"><div class="nav-inner">${items.map(([k, ic]) => `<button data-act="tab" data-v="${k}" class="${S.tab === k ? 'on' : ''}" aria-label="${esc(t('nav_' + k))}">
      ${icon(ic, 22)}<span>${esc(t('nav_' + k))}</span>${k === 'admin' && pendingDot ? '<i class="dot"></i>' : ''}</button>`).join('')}</div></nav>`;
  }

  // ======================= Chizish =======================
  function render() {
    document.documentElement.lang = S.lang;
    let task = null;
    if (S.page === 'task') {
      task = S.tasks.find((x) => x.id === S.openTask) || null;
      if (!task) S.page = null;
    }
    let body;
    if (S.page === 'task') body = viewTask(task);
    else if (S.page === 'referral') body = viewReferral();
    else if (S.page === 'suggest') body = viewSuggest();
    else if (S.page === 'help') body = viewHelp();
    else if (S.page === 'rating') body = viewRating();
    else if (S.page === 'order') body = viewOrder();
    else if (S.tab === 'mine') body = viewMine();
    else if (S.tab === 'market') body = viewMarket();
    else if (S.tab === 'profile') body = viewProfile();
    else if (S.tab === 'admin' && S.isAdmin) body = viewAdmin();
    else body = viewHome();

    const route = [S.page || S.tab, S.page ? '' : (S.tab === 'admin' ? S.adminSec : S.tab === 'market' ? S.marketSec : '')].join(':');
    const animate = route !== S.lastRoute;
    S.lastRoute = route;
    $app.className = S.page ? 'no-nav' : '';
    $app.innerHTML = `<div class="view${animate ? ' anim' : ''}">${body}</div>` + (S.page ? '' : viewNav());
    if (animate) window.scrollTo({ top: 0, behavior: 'smooth' });
    if (tg.BackButton) { if (S.page) tg.BackButton.show(); else tg.BackButton.hide(); }
  }

  // ======================= Amallar =======================
  const val = (id) => { const el = document.getElementById(id); return el ? el.value : ''; };
  const taskForm = () => {
    const f = (k) => val('n-' + k);
    return {
      title_uz: f('title_uz'), title_ru: f('title_ru'), desc_uz: f('desc_uz'), desc_ru: f('desc_ru'),
      platform: f('platform'), points: Number(f('points')), slots: Number(f('slots')),
    };
  };

  const productForm = () => {
    const f = (k) => val('p-' + k);
    const box = document.getElementById('p-kind');
    const cb = document.getElementById('p-pro_free');
    return {
      kind: box ? box.dataset.v : 'library',
      title_uz: f('title_uz'), title_ru: f('title_ru'), desc_uz: f('desc_uz'), desc_ru: f('desc_ru'),
      category: f('category'), price: Number(f('price') || 0), pro_free: !!(cb && cb.checked), file_url: f('file_url'),
    };
  };

  // Bo'lim almashganda: ma'lumot tez kelsa, bitta silliq animatsiya bilan chizamiz
  async function go(loader) {
    const p = Promise.resolve().then(loader);
    const quick = await Promise.race([p.then(() => true, () => true), new Promise((r) => setTimeout(() => r(false), 260))]);
    render();
    if (!quick) { await p; render(); } else { await p; }
  }

  const actions = {
    music() { store.set('musicHint', 'done'); S.dismissed.music = true; Music.toggle(); render(); },
    dismiss(el) {
      S.dismissed[el.dataset.v] = true;
      if (el.dataset.v === 'music') store.set('musicHint', 'done');
      render();
    },
    async mineRejected() { S.mineFilter = 'rejected'; await actions.tab({ dataset: { v: 'mine' } }); },
    async mineFilterGo(el) { S.mineFilter = el.dataset.v || 'all'; await actions.tab({ dataset: { v: 'mine' } }); },
    async tab(el) {
      S.tab = el.dataset.v; S.page = null; S.editTaskId = null;
      await go(loaders[S.tab] || loadTasks);
    },
    lang(el) {
      S.lang = el.dataset.v === 'ru' ? 'ru' : 'uz';
      render();
      api('setLang', { lang: S.lang }).catch(() => {});
    },
    filter(el) { S.filter = el.dataset.v; render(); },
    mineFilter(el) { S.mineFilter = el.dataset.v; render(); },
    open(el) { S.openTask = Number(el.dataset.id); S.page = 'task'; render(); window.scrollTo(0, 0); },
    async page(el) {
      S.page = el.dataset.v;
      await go(async () => {
        if (S.page === 'suggest') S.suggestions = await api('suggestions');
        if (S.page === 'referral' && !S.profile) S.profile = await api('profile');
        if (S.page === 'rating') S.rating = await api('rating');
      });
    },
    async goPro() {
      S.tab = 'market'; S.marketSec = 'pro'; S.page = null;
      await go(loadMarket);
    },
    async marketSec(el) {
      S.marketSec = el.dataset.v; render();
      if (!S.market) { await loadMarket(); render(); }
    },
    order(el) {
      if (el.dataset.kind === 'pro') {
        const year = el.dataset.plan === 'year';
        const s = (S.market && S.market.settings) || {};
        S.orderDraft = { kind: 'pro', plan: year ? 'year' : 'month', title: `Muller Pro — ${t(year ? 'planYear' : 'planMonth')}`, amount: year ? s.pro_year : s.pro_month };
      } else {
        const p = S.market.products.find((x) => x.id === Number(el.dataset.id));
        if (!p) return;
        S.orderDraft = { kind: 'product', productId: p.id, title: L(p, 'title'), amount: p.price };
      }
      S.page = 'order'; render(); window.scrollTo(0, 0);
    },
    async sendOrder() {
      const d = S.orderDraft;
      if (val('o-phone').replace(/\D/g, '').length < 7) { const h = document.getElementById('h-phone'); if (h) h.classList.add('show'); toast(t('hintPhone'), 'err'); return; }
      await api('order', { kind: d.kind, plan: d.plan, productId: d.productId, phone: val('o-phone'), note: val('o-note') });
      haptic('success'); toast(t('orderOk'));
      S.orderDraft = null; S.page = null;
      await loadMarket(); render(); window.scrollTo(0, 0);
    },
    tgUser(el) {
      const u = el.dataset.u;
      if (u && tg.openTelegramLink) tg.openTelegramLink('https://t.me/' + encodeURIComponent(u));
    },
    // --- admin: arizalar va mahsulotlar ---
    async orderDone(el) {
      if (!(await confirmDlg(t('confirmDone')))) return;
      await api('orderDone', { id: Number(el.dataset.id) });
      haptic('success'); toast(t('doneOk'));
      await loadAdminSec(); render();
    },
    async orderCancel(el) {
      if (!(await confirmDlg(t('confirmCancel')))) return;
      await api('orderCancel', { id: Number(el.dataset.id), note: val('onote-' + el.dataset.id) });
      toast(t('canceledOk'));
      await loadAdminSec(); render();
    },
    pKind(el) {
      const box = document.getElementById('p-kind');
      if (!box) return;
      box.dataset.v = el.dataset.v;
      box.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c.dataset.v === el.dataset.v));
    },
    async createProduct() {
      await api('createProduct', productForm());
      haptic('success'); toast(t('pCreated'));
      await loadAdminSec(); S.market = null; render();
    },
    editProduct(el) {
      S.editProductId = Number(el.dataset.id); render();
      const f = document.getElementById('product-form'); if (f && f.scrollIntoView) f.scrollIntoView({ behavior: 'smooth' });
    },
    cancelProduct() { S.editProductId = null; render(); },
    async saveProduct() {
      await api('updateProduct', Object.assign({ id: S.editProductId }, productForm()));
      toast(t('saved')); S.editProductId = null;
      await loadAdminSec(); S.market = null; render();
    },
    async toggleProduct(el) {
      await api('toggleProduct', { id: Number(el.dataset.id), active: el.dataset.v === '1' });
      await loadAdminSec(); S.market = null; render();
    },
    async deleteProduct(el) {
      if (!(await confirmDlg(t('confirmDeleteP')))) return;
      await api('deleteProduct', { id: Number(el.dataset.id) });
      toast(t('deleted'));
      await loadAdminSec(); S.market = null; render();
    },
    async saveSettings() {
      S.admin.settings = await api('saveSettings', { pro_month: Number(val('set-month')), pro_year: Number(val('set-year')) });
      toast(t('saved')); S.market = null;
    },
    link(el) {
      const url = el.dataset.url || '';
      if (!/^https?:\/\//i.test(url)) return;
      if (tg.openLink) tg.openLink(url); else window.open(url, '_blank', 'noopener');
    },
    contact() { if (S.adminUsername && tg.openTelegramLink) tg.openTelegramLink('https://t.me/' + encodeURIComponent(S.adminUsername)); },
    async copyRef() {
      const link = refLink();
      try { await navigator.clipboard.writeText(link); toast(t('copied')); } catch (_) {
        const box = document.getElementById('ref-link');
        if (box) { const r = document.createRange(); r.selectNodeContents(box); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
      }
    },
    shareRef() {
      const link = refLink();
      const url = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(t('shareText'))}`;
      if (tg.openTelegramLink) tg.openTelegramLink(url); else window.open(url, '_blank', 'noopener');
    },
    async submit() {
      const u = val('f-url').trim();
      if (!/^https?:\/\/\S+\.\S+/i.test(u)) { const h = document.getElementById('h-url'); if (h) h.classList.add('show'); toast(t('hintUrl'), 'err'); return; }
      if (!(await confirmDlg(t('confirmSubmit')))) return;
      await api('submit', { taskId: S.openTask, url: val('f-url'), comment: val('f-comment') });
      haptic('success'); toast(t('sent'));
      await loadTasks(); render();
    },
    async suggest() {
      await api('suggest', { title: val('s-title'), details: val('s-details') });
      haptic('success'); toast(t('suggSent'));
      S.suggestions = await api('suggestions'); render();
    },
    // --- admin ---
    async adminSec(el) {
      S.adminSec = el.dataset.v; S.editTaskId = null; S.editProductId = null;
      await go(loadAdminSec);
    },
    async review(el) {
      const ok = el.dataset.ok === '1';
      if (!ok && !(await confirmDlg(t('confirmReject')))) return;
      await api('review', { id: Number(el.dataset.id), approve: ok, note: val('note-' + el.dataset.id) });
      haptic('success'); toast(ok ? t('approved') : t('rejected'));
      await loadAdminSec(); render();
    },
    async reviewSugg(el) {
      const ok = el.dataset.ok === '1';
      await api('reviewSuggestion', { id: Number(el.dataset.id), accept: ok, note: val('snote-' + el.dataset.id) });
      toast(ok ? t('accepted') : t('rejected'));
      await loadAdminSec(); render();
    },
    async create() {
      const cb = document.getElementById('n-notify');
      const r = await api('createTask', Object.assign(taskForm(), { notify: !!(cb && cb.checked) }));
      haptic('success'); toast(r && r.notified != null ? t('notified')(r.notified) : t('created'));
      await Promise.all([loadAdminSec(), loadTasks()]); render();
    },
    editTask(el) {
      S.editTaskId = Number(el.dataset.id); render();
      const f = document.getElementById('task-form'); if (f && f.scrollIntoView) f.scrollIntoView({ behavior: 'smooth' });
    },
    cancelEdit() { S.editTaskId = null; render(); },
    async saveTask() {
      await api('updateTask', Object.assign({ id: S.editTaskId }, taskForm()));
      toast(t('saved')); S.editTaskId = null;
      await Promise.all([loadAdminSec(), loadTasks()]); render();
    },
    async deleteTask(el) {
      if (!(await confirmDlg(t('confirmDelete')))) return;
      await api('deleteTask', { id: Number(el.dataset.id) });
      toast(t('deleted'));
      await Promise.all([loadAdminSec(), loadTasks()]); render();
    },
    async toggle(el) {
      await api('toggleTask', { id: Number(el.dataset.id), active: el.dataset.v === '1' });
      await Promise.all([loadAdminSec(), loadTasks()]); render();
    },
    async pay(el) {
      if (!(await confirmDlg(t('confirmPay')(el.dataset.n, el.dataset.name)))) return;
      await api('payMember', { id: Number(el.dataset.id) });
      haptic('success'); toast(t('paidOk'));
      await loadAdminSec(); render();
    },
    async broadcast() {
      const text = val('bc-text').trim();
      if (!text) { toast(t('err_FIELDS'), true); return; }
      if (!(await confirmDlg(t('bcConfirm')))) return;
      const r = await api('broadcast', { text });
      toast(t('bcDone')(r.sent, r.total));
      const box = document.getElementById('bc-text'); if (box) box.value = '';
    },
  };

  $app.addEventListener('click', async (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el || !actions[el.dataset.act] || el.disabled) return;
    el.disabled = true;
    try {
      await actions[el.dataset.act](el);
    } catch (e) {
      haptic('error');
      toast(errText(e), true);
    } finally {
      if (document.body.contains(el)) el.disabled = false;
    }
  });

  // Frilanserlar qidiruvi: faqat ro'yxatni qayta chizamiz, kursor joyida qoladi
  $app.addEventListener('input', (ev) => {
    if (ev.target.id === 'f-url') {
      const h = document.getElementById('h-url');
      if (h) h.classList.toggle('show', ev.target.value.length > 4 && !/^https?:\/\//i.test(ev.target.value.trim()));
      return;
    }
    if (ev.target.id === 'o-phone') {
      const h = document.getElementById('h-phone');
      if (h) h.classList.toggle('show', ev.target.value.length > 3 && ev.target.value.replace(/\D/g, '').length < 7);
      return;
    }
    if (ev.target.id !== 'm-search') return;
    S.memberQuery = ev.target.value;
    const pos = ev.target.selectionStart;
    render();
    const inp = document.getElementById('m-search');
    if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (_) { /* yo'q */ } }
  });

  // ======================= Ishga tushirish =======================
  function applyTheme() {
    document.documentElement.dataset.theme = 'dark';
    try {
      if (tg.setHeaderColor) tg.setHeaderColor('#07060D');
      if (tg.setBackgroundColor) tg.setBackgroundColor('#07060D');
      if (tg.setBottomBarColor) tg.setBottomBarColor('#07060D');
    } catch (_) { /* eski versiya */ }
  }

  // ======================= Logo intro =======================
  const Intro = {
    el: document.getElementById('intro'),
    start: Date.now(),
    done: false,
    hide() {
      if (this.done || !this.el) return;
      this.done = true;
      this.el.classList.add('out');
      setTimeout(() => { if (this.el && this.el.parentNode) this.el.parentNode.removeChild(this.el); }, 700);
    },
    async finish(minMs) {
      const wait = Math.max(0, minMs - (Date.now() - this.start));
      await new Promise((r) => setTimeout(r, wait));
      this.hide();
    },
  };
  if (Intro.el) Intro.el.addEventListener('click', () => Intro.hide());
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  async function init() {
    if (!tg || !tg.initData) {
      const ru = (navigator.language || '').toLowerCase().startsWith('ru');
      $app.innerHTML = `<div class="splash">${logoMark()}<div class="brand-name">Muller<span>.uz</span></div><div class="muted">${esc(ru ? I18N.ru.openInTg : I18N.uz.openInTg)}</div></div>`;
      Intro.finish(2400);
      return;
    }
    tg.ready();
    tg.expand();
    applyTheme();
    Music.wanted = store.get('music') !== 'off';
    const resume = () => { if (Music.wanted && !Music.on) Music.play(); };
    resume(); // ruxsat bo'lsa darhol, bo'lmasa birinchi teginishda boshlanadi
    document.addEventListener('pointerdown', resume, { once: true, capture: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { if (Music.on) Music.pause(true); } else resume();
    });
    window.addEventListener('offline', () => toast(t('offline'), 'err'));
    window.addEventListener('online', () => toast(t('online'), 'ok'));
    if (tg.BackButton) {
      tg.BackButton.onClick(() => { S.page = null; render(); window.scrollTo(0, 0); });
    }

    try {
      const me = await api('me');
      S.me = me.user;
      S.lang = me.user.lang === 'ru' ? 'ru' : 'uz';
      S.isAdmin = !!me.isAdmin;
      S.botUsername = me.botUsername || '';
      S.adminUsername = me.adminUsername || '';
      await loadTasks();
      render();
      Intro.finish(reduceMotion ? 300 : 2600);
      if (S.isAdmin) {
        const r = await Promise.all([api('adminPending').catch(() => null), api('adminOrders').catch(() => null)]);
        S.admin.pending = r[0]; S.admin.orders = r[1];
        render();
      }
    } catch (e) {
      $app.innerHTML = `<div class="empty">${esc(errText(e))}</div>`;
      Intro.finish(1200);
    }
  }

  init();
})();
