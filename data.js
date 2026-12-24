// ЦИФРЫ «МЁРТВЫХ ДУШ». Код страницы лежит в index.html, сюда вносятся только данные.
// en, whenEn, whyEn: то же самое на английском.

// 1. ТВОИ КОЭФФИЦИЕНТЫ БИЛИБЕРДЫ: 0 = всё по делу, 1 = чистый шум.
//    Пока везде 0.5, то есть «не решено». Выставь ползунки на странице, нажми
//    «Скопировать мои коэффициенты» и вставь скопированное вместо этих строк.
window.NOISE = {
  texts: 0.3,
  facts: 0.45,
  study: 0.15,
  howto: 0.2,
  code: 0.1,
  media: 0.65,
  health: 0.4,
  chat: 0.65,
  ideas: 0.35,
  shop: 0.3,
};

window.DATA = {
  updated: "2026-12-24",
  daysInMonth: 30.4,
  lifeYears: 73.3, // средняя продолжительность жизни в мире, ООН, 2024

  // 2. СФЕРЫ. share = доля сообщений ChatGPT, %
  //    Исследование OpenAI «How People Use ChatGPT», май 2024 – июнь 2025.
  spheres: [
    { id: "texts",  name: "Тексты и переводы", en: "Writing and translation",            share: 28.1 },
    { id: "facts",  name: "Поиск фактов", en: "Looking up facts",                 share: 18.3 },
    { id: "study",  name: "Учёба и объяснения", en: "Learning and explanations",           share: 10.2 },
    { id: "howto",  name: "Советы «как сделать»", en: "How-to advice",         share: 8.5 },
    { id: "code",   name: "Код и расчёты", en: "Code and calculations",                share: 7.6 },
    { id: "media",  name: "Картинки и медиа", en: "Images and media",             share: 6.0 },
    { id: "health", name: "Здоровье, спорт, красота", en: "Health, fitness, beauty",     share: 5.7 },
    { id: "chat",   name: "Болтовня, отношения, игры", en: "Small talk, relationships, games",    share: 4.3 },
    { id: "ideas",  name: "Идеи и творчество", en: "Ideas and creative work",            share: 3.9 },
    { id: "shop",   name: "Покупки и рецепты", en: "Shopping and recipes",            share: 3.0 },
    { id: "other",  name: "Не определено", en: "Unclassified", share: 4.6, noNoise: true },
  ],

  // 3. МУЛЬТИВАКИ. users = млн человек в месяц, minutes = минут на человека в месяц.
  //    own = своя доля сферы, %; остальные сферы ужимаются пропорционально.
  bots: [
    { name: "ChatGPT", users: 1100, minutes: 215, when: "май 2026", whenEn: "May 2026",
      src: "Sensor Tower", url: "https://sensortower.com/blog/state-of-ai-2026" },
    { name: "Gemini", users: 662, minutes: 100, when: "май 2026", whenEn: "May 2026",
      src: "Sensor Tower", url: "https://sensortower.com/blog/state-of-ai-2026" },
    { name: "Doubao", users: 419, minutes: 132.5, when: "сентябрь 2026, Китай", whenEn: "September 2026, China",
      src: "QuestMobile", url: "https://axis-intelligence.com/deepseek-statistics/" },
    { name: "Claude", users: 245, minutes: 120, when: "май 2026", whenEn: "May 2026", own: { code: 35 },
      src: "Sensor Tower", url: "https://sensortower.com/blog/state-of-ai-2026" },
    { name: "DeepSeek", users: 123, minutes: 136.7, when: "сентябрь 2026, только Китай", whenEn: "September 2026, China only",
      src: "QuestMobile", url: "https://axis-intelligence.com/deepseek-statistics/" },
    { name: "Yuanbao", users: 37.3, minutes: 78.6, when: "сентябрь 2026, только Китай", whenEn: "September 2026, China only",
      src: "QuestMobile", url: "https://finance.sina.com.cn/tech/it/2026-11-04/doc-inixqnss6091431.shtml" },
  ],

  // 4. ЗА БОРТОМ: не хватает людей или минут. Появятся цифры, перенеси в bots.
  missing: [
    { name: "Qianwen", why: "158 млн в месяц в Китае, сентябрь 2026; минут нет",
      whyEn: "158 million a month in China, September 2026; no figure for minutes" },
    { name: "Meta AI", why: "1,2 млрд в месяц, но это вместе с кнопкой в WhatsApp и Instagram; минут нет",
      whyEn: "1.2 billion a month, but that includes the button inside WhatsApp and Instagram; no figure for minutes" },
    { name: "Copilot", why: "оценки от 150 до 420 млн в месяц; минут в месяц нет",
      whyEn: "estimates range from 150 to 420 million a month; no monthly minutes" },
    { name: "Grok", why: "около 117 млн в месяц; минуты есть только на активный день",
      whyEn: "about 117 million a month; minutes exist only per active day" },
    { name: "Perplexity", why: "оценки от 22 до 100 млн в месяц; минут в месяц нет",
      whyEn: "estimates range from 22 to 100 million a month; no monthly minutes" },
  ],
};
