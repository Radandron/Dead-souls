// ЦИФРЫ «МЁРТВЫХ ДУШ». Код страницы лежит в index.html, сюда вносятся только данные.

// 1. ТВОИ КОЭФФИЦИЕНТЫ БИЛИБЕРДЫ: 0 = всё по делу, 1 = чистый шум.
//    Пока везде 0.5, то есть «не решено». Выставь ползунки на странице, нажми
//    «Скопировать мои коэффициенты» и вставь скопированное вместо этих строк.
window.NOISE = {
  texts: 0.5,
  facts: 0.5,
  shop: 0.5,
  study: 0.5,
  howto: 0.5,
  health: 0.5,
  ideas: 0.5,
  code: 0.5,
  media: 0.5,
  chat: 0.5,
};

window.DATA = {
  updated: "2026-12-24",
  daysInMonth: 30.4,
  lifeYears: 73.3, // средняя продолжительность жизни в мире, ООН, 2024

  // 2. СФЕРЫ. share = доля сообщений ChatGPT, %
  //    Исследование OpenAI «How People Use ChatGPT», май 2024 – июнь 2025.
  spheres: [
    { id: "texts",  name: "Тексты и переводы",            share: 28.1 },
    { id: "facts",  name: "Поиск фактов",                 share: 18.3 },
    { id: "study",  name: "Учёба и объяснения",           share: 10.2 },
    { id: "howto",  name: "Советы «как сделать»",         share: 8.5 },
    { id: "code",   name: "Код и расчёты",                share: 7.6 },
    { id: "media",  name: "Картинки и медиа",             share: 6.0 },
    { id: "health", name: "Здоровье, спорт, красота",     share: 5.7 },
    { id: "chat",   name: "Болтовня, отношения, игры",    share: 4.3 },
    { id: "ideas",  name: "Идеи и творчество",            share: 3.9 },
    { id: "shop",   name: "Покупки и рецепты",            share: 3.0 },
    { id: "other",  name: "Не определено", share: 4.6, noNoise: true },
  ],

  // 3. МУЛЬТИВАКИ. users = млн человек в месяц, minutes = минут на человека в месяц.
  //    own = своя доля сферы, %; остальные сферы ужимаются пропорционально.
  bots: [
    { name: "ChatGPT", users: 1100, minutes: 215, when: "май 2026",
      src: "Sensor Tower", url: "https://sensortower.com/blog/state-of-ai-2026" },
    { name: "Gemini", users: 662, minutes: 100, when: "май 2026",
      src: "Sensor Tower", url: "https://sensortower.com/blog/state-of-ai-2026" },
    { name: "Doubao", users: 419, minutes: 132.5, when: "сентябрь 2026, Китай",
      src: "QuestMobile", url: "https://axis-intelligence.com/deepseek-statistics/" },
    { name: "Claude", users: 245, minutes: 120, when: "май 2026", own: { code: 35 },
      src: "Sensor Tower", url: "https://sensortower.com/blog/state-of-ai-2026" },
    { name: "DeepSeek", users: 123, minutes: 136.7, when: "сентябрь 2026, только Китай",
      src: "QuestMobile", url: "https://axis-intelligence.com/deepseek-statistics/" },
  ],

  // 4. ЗА БОРТОМ: не хватает людей или минут. Появятся цифры, перенеси в bots.
  missing: [
    { name: "Meta AI", why: "1,2 млрд в месяц, но это вместе с кнопкой в WhatsApp и Instagram; минут нет" },
    { name: "Copilot", why: "оценки от 150 до 420 млн в месяц; минут в месяц нет" },
    { name: "Grok", why: "около 117 млн в месяц; минуты есть только на активный день" },
    { name: "Perplexity", why: "оценки от 22 до 100 млн в месяц; минут в месяц нет" },
  ],
};
