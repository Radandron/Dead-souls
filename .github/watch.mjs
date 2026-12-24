// ДОЗОР «МЁРТВЫХ ДУШ». Раз в день ищет в новостях свежие цифры по мультивакам
// и, если нашёл, открывает Issue. data.js он НЕ трогает: вписываешь ты.
// Проверить на своём компьютере, ничего не отправляя: node .github/watch.mjs

import { readFileSync, appendFileSync } from "node:fs";
import vm from "node:vm";

// ---------- Настройки ----------
const LABEL = "цифры";      // метка на Issue, по ней скрипт помнит, о чём уже говорил
const DAYS = 3;             // за сколько дней смотреть новости
const FIRST_DAYS = 45;      // то же, пока не было ни одной находки
const MIN_CHANGE = 0.03;    // отличие от data.js меньше 3% не считается новостью
const SANE = [0.4, 4];      // во сколько раз цифра может отличаться, дальше это ошибка
const SOURCES = ["Sensor Tower", "QuestMobile"]; // чьи новые отчёты ловить

// Другие имена мультиваков. Кого тут нет, того ищем просто по имени из data.js.
const ALIASES = {
  Doubao: ["Doubao", "豆包"],
  Yuanbao: ["Yuanbao", "元宝"],
  Qianwen: ["Qianwen", "Qwen", "千问"],
};
// Однофамильцы: в таких фразах речь не о самом мультиваке.
const NOT_IT = /GitHub Copilot|(?:Microsoft|M|Office) ?365|Copilot\+|Claude Code|Gemini (?:exchange|crypto)|千问办公/i;
// «А, Б и В: 1, 2 и 3 соответственно». Кому какая цифра, скрипт не разберёт, пропускаем.
const MIXED = /分别|对应|respectively/i;

// ---------- Что сейчас в data.js ----------
const box = { window: {} };
vm.runInNewContext(readFileSync(new URL("../data.js", import.meta.url), "utf8"), box);
const DATA = box.window.DATA;
const known = Object.fromEntries(DATA.bots.map((b) => [b.name, b]));
const NAMES = [...DATA.bots, ...DATA.missing].map((b) => b.name);

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const word = (s) => (/^[\w .+-]+$/.test(s) ? `(?<![\\w-])${esc(s)}(?!\\w)` : esc(s));
const BOT_RE = NAMES.map((n) => [n, new RegExp((ALIASES[n] || [n]).map(word).join("|"), "gi")]);

// ---------- Разбор фразы ----------
const UNIT = { billion: 1000, bn: 1000, b: 1000, million: 1, mn: 1, mln: 1, m: 1, "亿": 100 };
const NUM = /([$€£¥]\s?)?(\d{1,4}(?:[.,]\d+)*)[ -]?(?:(billion|million|bn|mln|mn|b|m)(?![a-z])|(亿))\+?/gi;
const TIME = /(\d{1,4}(?:\.\d+)?)[ -]?(minutes?|mins?|hours?|hrs?)(?![a-z])/gi;
const REGION = /\b(?:India|Indian|U\.?S\.?A?|United States|American?s?|Europe(?:an)?|EU|UK|Britain|Japan|Korean?|Brazil|Germany|France|Indonesia|teens?|students?|enterprise|business)\b/;

const number = (s) => parseFloat(/^\d{1,3}(,\d{3})+$/.test(s) ? s.replace(/,/g, "") : s.replace(",", "."));
function period(s) {
  if (/month|\bMAUs?\b|月/i.test(s)) return "month";
  if (/week|\bWAUs?\b|周/i.test(s)) return "week";
  if (/dai?ly|\bday\b|\bDAUs?\b|日活/i.test(s)) return "day";
  return "?";
}

// Возвращает [{bot, kind: "users"|"minutes", period, value, region}]
export function extract(text) {
  const out = [];
  for (const s of text.split(/(?<=[.!?。；;])\s+|(?<=[。；])|\n/)) {
    if (NOT_IT.test(s) || MIXED.test(s)) continue;
    const marks = [];
    for (const [bot, re] of BOT_RE) for (const m of s.matchAll(re)) marks.push({ bot, at: m.index });
    if (!marks.length) continue;
    marks.sort((a, b) => a.at - b.at);
    const only = new Set(marks.map((m) => m.bot)).size === 1;
    // Цифра относится к последнему мультиваку перед ней.
    const owner = (at) => marks.filter((m) => m.at < at).at(-1)?.bot || (only ? marks[0].bot : null);
    const region = REGION.test(s);

    const nums = [...s.matchAll(NUM)];
    nums.forEach((m, i) => {
      if (m[1]) return; // деньги
      const end = m.index + m[0].length;
      const before = s.slice(Math.max(0, m.index - 30), m.index);
      const after = s.slice(end, Math.min(nums[i + 1]?.index ?? s.length, end + 45));
      // «с 750 млн», «добавил 100 млн» и прошлогодние сравнения не нужны
      if (/(?:\bfrom|\badd(?:s|ed|ing)?|\bgain(?:s|ed)?|\bnew|\banother|\bextra|\bthan the|\btarget(?:s|ing)?(?: of)?|\bgoal of|\baims? (?:for|at))(?: (?:over|about|around|nearly|more than|roughly|some))? *$/i.test(before)) return;
      if (/^\s*(?:new|paid|paying|more)\b/i.test(after)) return;
      const cut = after.split(/,|;| and | while | from /i)[0];
      const usersAfter = /^[^.]{0,30}?\b(?:users|MAUs?|WAUs?|DAUs?|people)\b/i.test(cut);
      const usersBefore = /(?:users?|MAUs?|WAUs?|audience|user base|月活\S{0,8})\W*(?:\w+\W+){0,3}$|月活[^,，。]{0,12}$/i.test(before);
      const listed = i > 0 && /^\s*(?:$|[.,;)]| and )/i.test(after) && /\bwith|\bat\b/i.test(before); // «Gemini with 662 million and…»
      if (!usersAfter && !usersBefore && !listed) return;
      const bot = owner(m.index);
      if (!bot) return;
      let p = period(cut);
      if (p === "?") p = period(before);
      if (p === "?" && listed) p = period(s.slice(0, m.index));
      const value = number(m[2]) * UNIT[(m[3] || m[4]).toLowerCase()];
      out.push({ bot, kind: "users", period: p, value: +value.toFixed(1), region });
    });

    for (const m of s.matchAll(TIME)) {
      const near = s.slice(m.index, m.index + m[0].length + 40);
      if (!/month/i.test(near) && !/month/i.test(s.slice(Math.max(0, m.index - 40), m.index))) continue;
      const bot = owner(m.index);
      if (!bot) continue;
      const value = parseFloat(m[1]) * (/^h/i.test(m[2]) ? 60 : 1);
      if (value > 3000) continue;
      out.push({ bot, kind: "minutes", period: "month", value: +value.toFixed(1), region });
    }
  }
  return out;
}

// Годится ли цифра, чтобы думать о замене в data.js
export function useful(f) {
  if (f.region || f.period === "week" || f.period === "day") return false;
  const now = known[f.bot]?.[f.kind];
  if (!now) return f.kind === "minutes" || f.value >= 10;
  const r = f.value / now;
  return r >= SANE[0] && r <= SANE[1] && Math.abs(r - 1) >= MIN_CHANGE;
}

// ---------- Новости ----------
const decode = (s) => s.replace(/^<!\[CDATA\[|\]\]>$/g, "")
  .replace(/&#(x?)([\da-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10)))
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
const strip = (s) => decode(s).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const tag = (x, t) => x.match(new RegExp(`<${t}(?:\\s[^>]*)?>([\\s\\S]*?)</${t}>`, "i"))?.[1] ?? "";

export function parseRss(xml) {
  return [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(([, x]) => {
    const from = strip(tag(x, "source") || tag(x, "News:Source"));
    let title = strip(tag(x, "title"));
    if (from && title.endsWith(` - ${from}`)) title = title.slice(0, -from.length - 3);
    const about = strip(tag(x, "description"));
    return { title, from, link: decode(tag(x, "link").trim()), date: new Date(strip(tag(x, "pubDate"))),
      text: about.startsWith(title) ? title : `${title}\n${about}` };
  });
}

async function feed(url) {
  const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (dead-souls watcher)" }, signal: AbortSignal.timeout(20000) });
  const xml = await r.text();
  if (!r.ok || !/<rss\b/i.test(xml)) throw new Error(`HTTP ${r.status}`);
  return parseRss(xml);
}

async function news(days) {
  const q = NAMES.map((n) => [`"${n}" AI users (million OR billion)`, `${n} AI million users`, "en"]);
  q.push(['"Sensor Tower" AI app report time spent', "Sensor Tower AI app report", "en"]);
  q.push(["QuestMobile 豆包 月活 亿", "QuestMobile 豆包 月活", "zh"]);
  const items = new Map();
  let ok = 0;
  for (const [google, bing, lang] of q) {
    const loc = lang === "zh" ? "hl=zh-CN&gl=CN&ceid=CN:zh-Hans" : "hl=en-US&gl=US&ceid=US:en";
    for (const url of [
      `https://news.google.com/rss/search?q=${encodeURIComponent(`${google} when:${days}d`)}&${loc}`,
      `https://www.bing.com/news/search?q=${encodeURIComponent(bing)}&format=rss`,
    ]) {
      try {
        for (const it of await feed(url)) if (it.title) items.set(it.title.toLowerCase(), items.get(it.title.toLowerCase()) || it);
        ok++;
      } catch (e) { console.log(`не ответил: ${new URL(url).host} (${e.message})`); }
    }
  }
  // Все ленты молчат: падаем, и GitHub пришлёт письмо, что проверка сломалась.
  if (!ok) throw new Error("Ни одна новостная лента не ответила, проверить цифры не удалось");
  const since = Date.now() - days * 864e5;
  return [...items.values()].filter((i) => i.date >= since && i.link.startsWith("http"));
}

// ---------- GitHub ----------
const REPO = process.env.GITHUB_REPOSITORY, TOKEN = process.env.GITHUB_TOKEN;
async function gh(path, body) {
  const r = await fetch(`${process.env.GITHUB_API_URL || "https://api.github.com"}/repos/${REPO}${path}`, {
    method: body ? "POST" : "GET", body: body && JSON.stringify(body),
    headers: { authorization: `Bearer ${TOKEN}`, accept: "application/vnd.github+json" },
  });
  if (!r.ok) throw Object.assign(new Error(`GitHub: ${r.status} ${await r.text()}`), { status: r.status });
  return r.json();
}
async function seenKeys() {
  const seen = new Set();
  for (let page = 1; ; page++) {
    const list = await gh(`/issues?state=all&per_page=100&page=${page}&labels=${encodeURIComponent(LABEL)}`);
    for (const i of list) for (const m of (i.body || "").matchAll(/<!-- key:(.+?) -->/g)) seen.add(m[1]);
    if (list.length < 100) return seen;
  }
}

// ---------- Текст Issue ----------
// Заголовки пишут чужие люди: убираем из них разметку и @упоминания.
const safe = (s) => s.replace(/[<>`*_[\]\\|#]/g, " ").replace(/@/g, "@\u200b").replace(/\s+/g, " ").trim().slice(0, 200);
const link = (i) => `[${safe(i.title)}](${i.link.replace(/[()\s<>]/g, (c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))})${i.from ? `, ${safe(i.from)}` : ""}, ${i.date.toISOString().slice(0, 10)}`;
const ru = (n) => String(n).replace(".", ",");

function describe(name, list) {
  const bot = known[name];
  const lines = [`### ${name}`, bot
    ? `Сейчас в data.js: ${ru(bot.users)} млн человек и ${ru(bot.minutes)} минут в месяц (${bot.src}, ${bot.when}).`
    : "Сейчас он за бортом: не хватает людей или минут."];
  for (const f of list) {
    const now = bot?.[f.kind], d = now && Math.round((f.value / now - 1) * 100);
    lines.push("", `**${ru(f.value)} ${f.kind === "users" ? "млн человек" : "минут на человека"}${f.period === "month" ? " в месяц" : ""}**`
      + (now ? ` (${d > 0 ? "+" : ""}${d}%), вписать: \`${f.kind}: ${f.value}\`` : ""));
    if (f.period === "?") lines.push("⚠️ За какой срок, не сказано. Нам нужны люди в месяц.");
    if (bot) lines.push(f.items.some((i) => i.text.includes(bot.src)) ? `Источник тот же, что у тебя: ${bot.src}.`
      : `⚠️ Похоже, это не ${bot.src}. Считают все по-разному, проверь перед заменой.`);
    lines.push("", ...f.items.slice(0, 3).map((i) => `- ${link(i)}`), `<!-- key:${f.key} -->`);
  }
  return lines.join("\n");
}

// ---------- Главное ----------
export async function main() {
  const live = Boolean(TOKEN && REPO);
  const seen = live ? await seenKeys() : new Set();
  const days = seen.size ? DAYS : FIRST_DAYS;
  const items = await news(days);

  const found = new Map(), reports = new Map();
  for (const it of items) {
    for (const f of extract(it.text)) {
      if (!useful(f)) continue;
      const key = `${f.bot}|${f.kind}|${f.value}`;
      if (seen.has(key)) continue;
      const e = found.get(key) || { ...f, key, items: [] };
      if (f.period === "month") e.period = "month";
      if (!e.items.includes(it)) e.items.push(it);
      found.set(key, e);
    }
    for (const src of SOURCES) {
      if (!it.title.includes(src) || !/\bAI\b|chatbot|ChatGPT|豆包/i.test(it.title)) continue;
      const key = `report|${src}|${it.date.toISOString().slice(0, 7)}`; // не чаще раза в месяц
      if (!seen.has(key)) reports.set(key, [...(reports.get(key) || []), it]);
    }
  }

  const say = `Новостей за ${days} дн.: ${items.length}. Новых цифр: ${found.size}. Отчётов: ${reports.size}.`;
  console.log(say);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, say + "\n");
  if (!found.size && !reports.size) return;

  // Сначала цифры «в месяц», потом те, о которых пишут чаще.
  const list = [...found.values()].sort((a, b) => (a.period === "?") - (b.period === "?") || b.items.length - a.items.length);
  const who = NAMES.filter((n) => list.some((f) => f.bot === n));
  const parts = who.map((n) => describe(n, list.filter((f) => f.bot === n)));
  for (const [key, its] of reports) parts.push(
    `### Пишут об отчёте: ${key.split("|")[1]}\nВнутри могут быть свежие минуты и люди.\n\n${its.slice(0, 3).map((i) => `- ${link(i)}`).join("\n")}\n<!-- key:${key} -->`);
  parts.push(`---\nПоменять цифры: [открыть data.js](https://github.com/${REPO}/edit/main/data.js). Вместе с цифрой меняй \`when\`, \`whenEn\` и дату в \`updated\`. Когда разберёшься, закрой этот Issue: про эти цифры я больше не напишу.`);

  const title = who.length ? `Новые цифры: ${who.join(", ")}` : "Вышел новый отчёт";
  const body = parts.join("\n\n").slice(0, 60000);
  if (!live) return console.log(`\n=== ${title} ===\n${body}`);

  await gh("/labels", { name: LABEL, color: "b3261e" }).catch((e) => { if (e.status !== 422) throw e; });
  const issue = await gh("/issues", { title, body, labels: [LABEL], assignees: [REPO.split("/")[0]] });
  console.log(`Открыл Issue: ${issue.html_url}`);
}

if (!process.env.WATCH_TEST) await main();
