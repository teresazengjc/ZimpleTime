/* ================================================================
   ZimpleTime — Chrome Extension
   Timezone utils: native Intl API, zero deps, DST auto-handled
   i18n: English (default) + 简体中文, custom pack import
   Auto-detects user timezone on first run
   ================================================================ */

// ── City catalog ────────────────────────────────────────────────
const CATALOG = [
  { id:'beijing',    label:'Beijing',     country:'China',          tz:'Asia/Shanghai'        },
  { id:'shanghai',   label:'Shanghai',    country:'China',          tz:'Asia/Shanghai'        },
  { id:'tokyo',      label:'Tokyo',       country:'Japan',          tz:'Asia/Tokyo'           },
  { id:'seoul',      label:'Seoul',       country:'South Korea',    tz:'Asia/Seoul'           },
  { id:'singapore',  label:'Singapore',   country:'Singapore',      tz:'Asia/Singapore'       },
  { id:'dubai',      label:'Dubai',       country:'UAE',            tz:'Asia/Dubai'           },
  { id:'berlin',     label:'Berlin',      country:'Germany',        tz:'Europe/Berlin'        },
  { id:'paris',      label:'Paris',       country:'France',         tz:'Europe/Paris'         },
  { id:'london',     label:'London',      country:'United Kingdom', tz:'Europe/London'        },
  { id:'moscow',     label:'Moscow',      country:'Russia',         tz:'Europe/Moscow'        },
  { id:'newyork',    label:'New York',    country:'United States',  tz:'America/New_York'     },
  { id:'losangeles', label:'Los Angeles', country:'United States',  tz:'America/Los_Angeles'  },
  { id:'chicago',    label:'Chicago',     country:'United States',  tz:'America/Chicago'      },
  { id:'saopaulo',   label:'São Paulo',   country:'Brazil',         tz:'America/Sao_Paulo'    },
  { id:'sydney',     label:'Sydney',      country:'Australia',      tz:'Australia/Sydney'     },
  { id:'auckland',   label:'Auckland',    country:'New Zealand',    tz:'Pacific/Auckland'     },
  { id:'mumbai',     label:'Mumbai',      country:'India',          tz:'Asia/Kolkata'         },
  { id:'capetown',   label:'Cape Town',   country:'South Africa',   tz:'Africa/Johannesburg'  },
];

const DEFAULT_CATS = {
  sleep: [{ s:23, e:7  }],
  work:  [{ s:9,  e:18 }],
  rest:  [{ s:7,  e:9  }, { s:18, e:23 }],
};

const CAT_BAR  = { sleep:'#DCE9F5', work:'#F3E9D8', rest:'#DEEAE0', none:'#F4F3F0' };
const CAT_ROW  = { sleep:'#EDF3F9', work:'#FAF4E8', rest:'#EDF4ED', none:'transparent' };
const CAT_KEYS = ['sleep','work','rest'];

// ── Feedback ────────────────────────────────────────────────────
// Feedback is sent from inside the popup with one POST to the developer's
// Formspree form (https://formspree.io). Nothing is sent until the user presses
// "Send feedback". manifest.json allows connections to formspree.io only.
//
// TO FILL IN after creating the Formspree form (see docs/feedback-and-privacy-setup.md):
//   FEEDBACK_FORMSPREE_URL – the form endpoint, e.g. https://formspree.io/f/abcdwxyz
const FEEDBACK_FORMSPREE_URL = 'https://formspree.io/f/xyejdrkl';
const FB_TIMEOUT_MS = 15000;
const FB_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FB_SECTIONS = ['fbSecClock','fbSecCities','fbSecTable','fbSecTimeline',
                     'fbSecRecommend','fbSecSettings','fbSecLang','fbSecOther'];
const FB_TYPES    = ['fbTypeBug','fbTypeIdea','fbTypeOther'];

// ── Language packs ──────────────────────────────────────────────
const LANGS = {
  en: {
    meta: { code:'en', name:'English' },
    dateLocale: 'en-US',
    cities: {},    // English is the base — no overrides needed
    countries: {},
    ui: {
      settingsBtn:      'Settings',
      addCity:          '+ Add',
      tableView:        'Table',
      timelineView:     'Timeline',
      primaryBadge:     'primary',
      prevDay:          '−1d',
      nextDay:          '+1d',
      recommendTitle:   'Recommended ({city} work hours)',
      sleepingLabel:    'partial',
      allAwake:         '✓ All cities are awake — good time to connect',
      isSleeping:       '· {city} ({time}) is off hours',
      clearSel:         'Clear selection',
      exactTime:        'Time',
      exactTimeHint:    'Enter a time in {city} to see it in every city',
      noWorkHours:      'No work hours defined',
      noOverlap:        'No overlap during work hours',
      legendSleep:      'Sleep',
      legendWork:       'Work',
      legendRest:       'Rest',
      dst:              'DST',
      settingsTitle:    'Custom time slots',
      catSleep:         'Sleep',
      catWork:          'Work',
      catRest:          'Rest',
      addRange:         '+ Add slot',
      deleteRange:      'Delete',
      rangeTo:          'to',
      nextDayNote:      'next day',
      done:             'Done',
      close:            'Close',
      langTitle:        'Language',
      importPack:       'Import language pack (.json)',
      downloadTpl:      'Download template',
      importError:      'Invalid language pack (must have meta.code and ui fields)',
      searchPlaceholder:'Search city or country',
      noResult:         'No cities found',
      feedbackBtn:      'Help & feedback',
      fbTitle:          'Send feedback',
      fbSection:        'Which part is it about?',
      fbType:           'Type',
      fbTypeBug:        'Problem',
      fbTypeIdea:       'Suggestion',
      fbTypeOther:      'Other',
      fbSecClock:       'Current times',
      fbSecCities:      'Adding / removing cities',
      fbSecTable:       'Table view',
      fbSecTimeline:    'Timeline view',
      fbSecRecommend:   'Recommended times',
      fbSecSettings:    'Custom time slots',
      fbSecLang:        'Language',
      fbSecOther:       'Other',
      fbDesc:           'Describe it',
      fbPlaceholder:    'What happened, or what would you like to see?',
      fbNeedSection:    'Pick a section first',
      fbNeedText:       'Write at least one word',
      fbEmail:          'Email (optional)',
      fbEmailPlaceholder:'Only if you\'d like a reply',
      fbBadEmail:       'That email doesn\'t look right',
      fbSubmit:         'Send feedback',
      fbSending:        'Sending…',
      fbCopy:           'Copy text',
      fbCopied:         'Copied',
      fbPrivacy:        'Sends your choices, your text, your email if you add one, the extension version and language to the developer through Formspree. Nothing else is sent.',
      fbThanks:         'Thanks! Your feedback was sent.',
      fbFailed:         'Couldn\'t send your feedback. Check your connection and try again, or copy your text.',
      fbNotReady:       'Feedback isn\'t set up in this build yet. Please copy your text instead.',
      fbRetry:          'Try again',
    }
  },
  'zh-CN': {
    meta: { code:'zh-CN', name:'简体中文' },
    dateLocale: 'zh-CN',
    cities: {
      beijing:'北京', shanghai:'上海', tokyo:'东京', seoul:'首尔',
      singapore:'新加坡', dubai:'迪拜', berlin:'柏林', paris:'巴黎',
      london:'伦敦', moscow:'莫斯科', newyork:'纽约', losangeles:'洛杉矶',
      chicago:'芝加哥', saopaulo:'圣保罗', sydney:'悉尼', auckland:'奥克兰',
      mumbai:'孟买', capetown:'开普敦',
    },
    countries: {
      'China':'中国', 'Japan':'日本', 'South Korea':'韩国', 'Singapore':'新加坡',
      'UAE':'阿联酋', 'Germany':'德国', 'France':'法国', 'United Kingdom':'英国',
      'Russia':'俄罗斯', 'United States':'美国', 'Brazil':'巴西',
      'Australia':'澳大利亚', 'New Zealand':'新西兰', 'India':'印度',
      'South Africa':'南非',
    },
    ui: {
      settingsBtn:      '设置',
      addCity:          '+ 添加',
      tableView:        '表格',
      timelineView:     '时间轴',
      primaryBadge:     '基准',
      prevDay:          '−1天',
      nextDay:          '+1天',
      recommendTitle:   '推荐沟通时段（{city}工作时间）',
      sleepingLabel:    '部分',
      allAwake:         '✓ 所有城市均非睡眠时段，适合沟通',
      isSleeping:       '· {city}（{time}）正在睡觉',
      clearSel:         '清除选择',
      exactTime:        '指定时间',
      exactTimeHint:    '输入{city}的时间，换算到所有城市',
      noWorkHours:      '未设置工作时间段',
      noOverlap:        '工作时间内无可用重叠时段',
      legendSleep:      '睡觉',
      legendWork:       '工作',
      legendRest:       '休息',
      dst:              '夏令时',
      settingsTitle:    '自定义时间段',
      catSleep:         '睡觉',
      catWork:          '工作',
      catRest:          '休息',
      addRange:         '+ 添加时间段',
      deleteRange:      '删除',
      rangeTo:          '至',
      nextDayNote:      '次日',
      done:             '完成',
      close:            '关闭',
      langTitle:        '语言',
      importPack:       '导入语言包 (.json)',
      downloadTpl:      '下载模板',
      importError:      '语言包格式错误（需包含 meta.code 和 ui 字段）',
      searchPlaceholder:'搜索城市或国家',
      noResult:         '未找到匹配城市',
      feedbackBtn:      '帮助与反馈',
      fbTitle:          '反馈',
      fbSection:        '关于哪个部分？',
      fbType:           '类型',
      fbTypeBug:        '问题',
      fbTypeIdea:       '建议',
      fbTypeOther:      '其他',
      fbSecClock:       '当前时间',
      fbSecCities:      '添加 / 删除城市',
      fbSecTable:       '表格视图',
      fbSecTimeline:    '时间轴视图',
      fbSecRecommend:   '推荐沟通时段',
      fbSecSettings:    '自定义时间段',
      fbSecLang:        '语言',
      fbSecOther:       '其他',
      fbDesc:           '具体描述',
      fbPlaceholder:    '遇到了什么问题，或者希望增加什么？',
      fbNeedSection:    '请先选择一个部分',
      fbNeedText:       '请至少写一个词',
      fbEmail:          '邮箱（选填）',
      fbEmailPlaceholder:'需要回复时再填',
      fbBadEmail:       '邮箱格式好像不对',
      fbSubmit:         '发送反馈',
      fbSending:        '正在发送…',
      fbCopy:           '复制内容',
      fbCopied:         '已复制',
      fbPrivacy:        '将通过 Formspree 把你选择的板块和类型、描述、你填写的邮箱（如有）、扩展版本和语言发送给开发者，不会发送其他任何内容。',
      fbThanks:         '谢谢！反馈已发送。',
      fbFailed:         '发送失败。请检查网络后重试，或复制内容。',
      fbNotReady:       '当前版本尚未配置反馈功能，请先复制内容。',
      fbRetry:          '重试',
    }
  }
};

// ── i18n helpers ────────────────────────────────────────────────
function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }

function save() {
  localStorage.setItem('cities',      JSON.stringify(S.cities));
  localStorage.setItem('cats',        JSON.stringify(S.cats));
  localStorage.setItem('lang',        JSON.stringify(S.lang));
  localStorage.setItem('customPacks', JSON.stringify(S.customPacks));
}

function getLang() {
  if (LANGS[S.lang]) return LANGS[S.lang];
  return S.customPacks.find(p => p.meta?.code === S.lang) ?? LANGS.en;
}

/** Raw (unescaped) UI string. Only use for non-HTML sinks (textContent, alert). */
function tRaw(key, vars = {}) {
  let str = getLang().ui?.[key] ?? LANGS.en.ui[key] ?? key;
  Object.entries(vars).forEach(([k, v]) => { str = str.split(`{${k}}`).join(String(v)); });
  return str;
}

/** HTML-escaped UI string — safe to put in innerHTML text or attribute values.
 *  Language packs can be imported from arbitrary JSON, so never trust them as HTML. */
function t(key, vars = {}) {
  return esc(tRaw(key, vars));
}

/** Localized city display name */
function cityLabel(city) {
  return getLang().cities?.[city.id] ?? city.label;
}

/** Localized country display name */
function countryLabel(country) {
  return getLang().countries?.[country] ?? country;
}

function fmtDate(tz) {
  const opts = { timeZone:tz, year:'numeric', month:'long', day:'numeric', weekday:'short' };
  try {
    return new Date().toLocaleDateString(getLang().dateLocale ?? 'en-US', opts);
  } catch {
    // Imported packs may carry an invalid locale tag (RangeError) — fall back.
    return new Date().toLocaleDateString('en-US', opts);
  }
}

function validatePack(pack) {
  if (!pack || typeof pack !== 'object') return false;
  if (typeof pack.meta?.code !== 'string' || !pack.meta.code.trim()) return false;
  if (typeof pack.meta?.name !== 'string' || !pack.meta.name.trim()) return false;
  if (typeof pack.ui !== 'object' || Array.isArray(pack.ui)) return false;
  // All ui values must be plain strings — no functions, no nested objects
  if (!Object.values(pack.ui).every(v => typeof v === 'string')) return false;
  // cities and countries maps, if present, must also be string→string only
  if (pack.cities && !Object.values(pack.cities).every(v => typeof v === 'string')) return false;
  if (pack.countries && !Object.values(pack.countries).every(v => typeof v === 'string')) return false;
  // Must provide at least a few core ui keys so a broken pack doesn't silently blank the UI
  const required = ['tableView','timelineView','done','close'];
  if (!required.every(k => typeof pack.ui[k] === 'string')) return false;
  return true;
}


function downloadLangTemplate() {
  const tpl = {
    meta: { code:'my-lang', name:'My Language', version:'1.0',
            description:'ZimpleTime custom language pack — translate ui values; keep all keys as-is.' },
    dateLocale: 'en-US',
    cities: { ...LANGS['zh-CN'].cities },   // example — replace with your translations
    countries: { ...LANGS['zh-CN'].countries },
    ui: { ...LANGS.en.ui }
  };
  const blob = new Blob([JSON.stringify(tpl, null, 2)], { type:'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = 'zimpletime-lang-template.json'; a.click();
  URL.revokeObjectURL(url);
}

// ── Auto-detect user timezone on first run ───────────────────────
function detectInitialCities() {
  const stored = load('cities');
  if (stored && stored.length > 0) return stored;

  // Chrome still reports some legacy IANA names (Asia/Calcutta for India).
  const TZ_ALIAS = { 'Asia/Calcutta':'Asia/Kolkata' };
  const sysTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const tz = TZ_ALIAS[sysTz] ?? sysTz;

  // Try exact catalog match
  const match = CATALOG.find(c => c.tz === tz);
  if (match) return [{ ...match, primary:true }];

  // Build generic entry from IANA zone string (e.g. "America/Denver" → "Denver")
  const parts  = tz.split('/');
  const city   = parts[parts.length - 1].replace(/_/g, ' ');
  const region = parts.length > 1 ? parts[0].replace(/_/g, ' ') : '';
  return [{
    id: 'auto_' + tz.replace(/[^a-zA-Z0-9]/g, '_'),
    label: city, country: region, tz, primary: true
  }];
}

// ── State ───────────────────────────────────────────────────────
const S = {
  cities:      detectInitialCities(),
  cats:        load('cats')        ?? structuredClone(DEFAULT_CATS),
  lang:        load('lang')        ?? 'en',
  customPacks: load('customPacks') ?? [],
  view:    'table',
  selH:    null,   // selected hour of the primary city's day (0–23) …
  selM:    0,      // … plus minutes, when a specific time was typed in
  showAdd: false,
  q:       '',
  showSet: false,
  showFb:  false,
  fb:      loadFbDraft(),
};

function loadFbDraft() {
  const d = load('fbDraft') ?? {};
  return {
    sec:  FB_SECTIONS.includes(d.sec) ? d.sec : null,
    type: FB_TYPES.includes(d.type) ? d.type : 'fbTypeBug',
    text: typeof d.text === 'string' ? d.text : '',
    email: typeof d.email === 'string' ? d.email : '',
    status: 'idle',   // idle | sending | sent | error
    errKey: '',
  };
}

// ── Timezone utils ──────────────────────────────────────────────
// Minutes the zone is ahead of UTC at instant `ms`.
function tzOffsetMin(tz, ms) {
  const p = localAt(ms, tz);
  const floored = ms - (((ms % 60_000) + 60_000) % 60_000);
  return (Date.UTC(p.y, p.mo-1, p.d, p.h, +p.m) - floored) / 60_000;
}

// UTC ms of 00:00 today in `tz`. Works for every offset (−12 … +14, incl.
// Auckland in NZ summer, Tonga, Kiribati, Chatham): guess with the offset at
// local midnight, then correct once in case a DST change sits in between.
function midnightMs(tz) {
  const p = localAt(Date.now(), tz);
  return wallToUtc(tz, p.y, p.mo, p.d, 0);
}

// UTC ms at which the clock in `tz` reads h:00 on the given local date.
// On a DST change day an hour can be missing (spring forward) or occur twice
// (fall back): a missing hour maps to the first instant after the gap.
function wallToUtc(tz, y, mo, d, h) {
  const wall = Date.UTC(y, mo-1, d, h);
  const a = wall - tzOffsetMin(tz, wall) * 60_000;
  const b = wall - tzOffsetMin(tz, a) * 60_000;
  for (const ms of [b, a]) {
    const q = localAt(ms, tz);
    if (q.h === h && q.d === d) return ms;
  }
  return Math.max(a, b);
}

function localAt(utcMs, tz) {
  const d = new Date(utcMs);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone:tz, year:'numeric', month:'2-digit', day:'2-digit',
    hour:'2-digit', minute:'2-digit', hour12:false,
  }).formatToParts(d);
  const g = type => parts.find(p => p.type === type).value;
  const h = parseInt(g('hour')) % 24;
  return { h, m:g('minute'), d:+g('day'), mo:+g('month'), y:+g('year'),
           hhmm:`${String(h).padStart(2,'0')}:${g('minute')}` };
}

function buildRows(cities, primary) {
  const mn  = midnightMs(primary.tz);
  // Day offsets are relative to the primary city's calendar date, so a city
  // west of the primary shows −1d only for hours that fall on its previous day.
  const p0  = localAt(mn, primary.tz);
  const refDay = Date.UTC(p0.y, p0.mo-1, p0.d);
  const nowH = localAt(Date.now(), primary.tz).h;
  // Each row is the instant the primary city's clock reads h:00 (not midnight
  // + h hours), so labels stay right on days with a DST change.
  const rows = Array.from({ length:24 }, (_, h) =>
    cityTimes(h === 0 ? mn : wallToUtc(primary.tz, p0.y, p0.mo, p0.d, h), h, cities, refDay));
  return { rows, nowH, refDay };
}

// Local time and day offset (vs. the primary's date `refDay`) of every city at `ms`.
function cityTimes(ms, h, cities, refDay) {
  const ct = {}, dayOff = {};
  cities.forEach(c => {
    const info   = localAt(ms, c.tz);
    ct[c.id]     = info;
    dayOff[c.id] = Math.round((Date.UTC(info.y, info.mo-1, info.d) - refDay) / 86_400_000);
  });
  return { h, ms, ct, dayOff };
}

// "HH:MM" from <input type="time"> → { h, m }, or null when empty / invalid.
function parseTime(v) {
  const m = /^(\d{1,2}):(\d{2})/.exec(v || '');
  if (!m || +m[1] > 23 || +m[2] > 59) return null;
  return { h:+m[1], m:+m[2] };
}

function hhmm(h, m) { return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`; }

function getCat(hour, cats) {
  for (const k of CAT_KEYS) {
    if ((cats[k] || []).some(r => {
      if (r.e === r.s) return false;
      if (r.e > r.s)   return hour >= r.s && hour < r.e;
      return hour >= r.s || hour < r.e;  // cross-midnight
    })) return k;
  }
  return 'none';
}

function offsetStr(tz) {
  const p = new Intl.DateTimeFormat('en', { timeZone:tz, timeZoneName:'shortOffset' })
    .formatToParts(new Date()).find(p => p.type === 'timeZoneName');
  return (p?.value ?? 'UTC').replace('GMT','UTC');
}

function isDST(tz) {
  const yr  = new Date().getFullYear();
  const jan = tzOffsetMin(tz, Date.UTC(yr, 0, 15, 12));
  const jul = tzOffsetMin(tz, Date.UTC(yr, 6, 15, 12));
  if (jan === jul) return false;
  return tzOffsetMin(tz, Date.now()) !== Math.min(jan, jul);
}

function goodHours(rows, cities, cats) {
  const others = cities.filter(c => !c.primary);
  return rows.filter(r =>
    getCat(r.h, cats) === 'work' &&
    others.every(c => getCat(r.ct[c.id].h, cats) !== 'sleep')
  ).map(r => r.h);
}

// ── Feedback helpers ────────────────────────────────────────────
function saveFbDraft() {
  const { sec, type, text, email } = S.fb;
  localStorage.setItem('fbDraft', JSON.stringify({ sec, type, text, email }));
}

// "At least one word": any letter or digit in any script (CJK included)
function fbHasWord(text) { return /[\p{L}\p{N}]/u.test(text); }

function fbError() {
  // Raw strings: used both via textContent and (escaped) in the template
  if (!S.fb.sec) return tRaw('fbNeedSection');
  if (!fbHasWord(S.fb.text)) return tRaw('fbNeedText');
  const email = S.fb.email.trim();
  if (email && !FB_EMAIL_RE.test(email)) return tRaw('fbBadEmail');
  return '';
}

// The only data that leaves the popup: choice labels (always English, so the
// submissions read the same whatever the UI language), the description, the
// optional email, extension version and UI language.
function fbFields(fb = S.fb) {
  const enUi = LANGS.en.ui;
  const f = {
    feature:     enUi[fb.sec] ?? '',
    type:        enUi[fb.type] ?? '',
    description: fb.text.trim(),
    version:     (typeof chrome !== 'undefined' && chrome.runtime?.getManifest?.().version) || '',
    lang:        S.lang,
  };
  const email = fb.email.trim();
  if (email) f.email = email;   // Formspree uses "email" as the reply-to address
  return f;
}

function fbBody(f = fbFields()) {
  return [`Feature: ${f.feature}`, `Type: ${f.type}`, '', f.description, '',
          `ZimpleTime ${f.version || '?'} · ${f.lang}`].join('\n');
}

function fbConfigured() {
  return /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(FEEDBACK_FORMSPREE_URL);
}

async function postFeedback(fields) {
  const body = new FormData();
  Object.entries(fields).forEach(([k, v]) => body.append(k, v));
  body.append('_subject', `ZimpleTime feedback: ${fields.feature} / ${fields.type}`);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FB_TIMEOUT_MS);
  try {
    const res = await fetch(FEEDBACK_FORMSPREE_URL, {
      method: 'POST', body, signal: ctrl.signal,
      headers: { Accept: 'application/json' },
      credentials: 'omit', referrerPolicy: 'no-referrer',
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function submitFeedback() {
  if (fbError() || S.fb.status === 'sending') return;
  const fields = fbFields();
  if (!fbConfigured()) {
    S.fb.status = 'error'; S.fb.errKey = 'fbNotReady'; render();
    return;
  }
  S.fb.status = 'sending'; S.fb.errKey = ''; render();
  const ok = await postFeedback(fields);
  if (ok) {
    // Keep the text in memory only, so "copy" still works on the thanks screen
    S.fb = { sec:null, type:'fbTypeBug', text:'', email:'', status:'sent', errKey:'',
             lastBody:fbBody(fields) };
    localStorage.removeItem('fbDraft');
  } else {
    S.fb.status = 'error'; S.fb.errKey = 'fbFailed';
  }
  if (S.showFb) render();
}

function updateFbSubmit() {
  const err = fbError();
  const btn = document.querySelector('.fb-send');
  const hint = document.querySelector('.fb-hint');
  if (btn) btn.disabled = !!err || S.fb.status === 'sending';
  if (hint) hint.textContent = err;
}

// ── Add-city suggestions ──
// Rendered on their own so typing only refreshes the list, never the input
// itself (re-creating the input broke Chinese/Japanese IME composition).
function suggHtml() {
  const q    = S.q.toLowerCase().trim();
  const sugg = q
    ? CATALOG.filter(c => {
        const lbl  = cityLabel(c).toLowerCase();
        const cty  = countryLabel(c.country).toLowerCase();
        return (c.label.toLowerCase().includes(q) || c.country.toLowerCase().includes(q) ||
                lbl.includes(q) || cty.includes(q)) &&
               !S.cities.find(e => e.id === c.id);
      }).slice(0,5)
    : [];
  return sugg.map(c =>
    `<button class="si" data-a="add-city"
         data-id="${esc(c.id)}" data-label="${esc(c.label)}"
         data-country="${esc(c.country)}" data-tz="${esc(c.tz)}">
      <span>${esc(cityLabel(c))}</span><span class="sc">${esc(countryLabel(c.country))}</span>
    </button>`
  ).join('') || (q ? `<div class="se">${t('noResult')}</div>` : '');
}

// ── Render ──────────────────────────────────────────────────────
function render() {
  const primary = S.cities.find(c => c.primary) ?? S.cities[0];
  const { rows, nowH, refDay } = buildRows(S.cities, primary);
  // The selected moment: the hour row plus any minutes typed into the time box
  const selRow  = S.selH === null ? null
    : S.selM ? cityTimes(rows[S.selH].ms + S.selM * 60_000, S.selH, S.cities, refDay)
    : rows[S.selH];
  const selVal  = S.selH === null ? '' : hhmm(S.selH, S.selM);
  const others  = S.cities.filter(c => !c.primary);
  const cats    = S.cats;
  const now     = new Date();
  const good    = goodHours(rows, S.cities, cats);
  const goodSet = new Set(good);

  // ── City strip ──
  const stripH = S.cities.map(c => {
    const tm = localAt(now.getTime(), c.tz);
    return `<div class="cs-item${c.primary?' primary':''}">
      <div class="cs-name">${esc(cityLabel(c))}</div>
      <div class="cs-time">${tm.hhmm}</div>
      <div class="cs-country">${esc(countryLabel(c.country))}</div>
    </div>`;
  }).join('');

  // ── Pills ──
  const pillsH = S.cities.map(c =>
    `<button class="pill${c.primary?' primary':''}" data-a="set-primary" data-id="${esc(c.id)}">
      ${esc(cityLabel(c))}${!c.primary ? `<span class="px" data-a="remove" data-id="${esc(c.id)}">×</span>` : ''}
    </button>`
  ).join('') + `<button class="pill add" data-a="toggle-add">${t('addCity')}</button>`;

  // ── Add-city panel ──
  const addH = S.showAdd ? `
    <div class="add-panel">
      <input class="sq" type="text" placeholder="${t('searchPlaceholder')}" value="${esc(S.q)}" data-a="city-q" />
      <div class="sr">${suggHtml()}</div>
    </div>` : '';

  // ── Table view ──
  const SEL_BG  = '#292524';
  const SEL_CLR = 'color:#fff;';
  const tableH = `
    <div class="tbl-wrap">
      <table>
        <thead><tr>
          <th>${esc(cityLabel(primary))}</th>
          ${others.map(c=>`<th>${esc(cityLabel(c))}</th>`).join('')}
        </tr></thead>
        <tbody>
          ${rows.map(hourRow => {
            const isNw    = hourRow.h === nowH;
            const isSl    = hourRow.h === S.selH;
            const row     = isSl ? selRow : hourRow;   // selected row shows the exact time
            const primCat = getCat(row.h, cats);
            return `<tr class="tr${isSl?' sel':''}" data-a="sel-h" data-h="${row.h}">
              <td class="td-p" style="background:${isSl?SEL_BG:CAT_ROW[primCat]};${isSl?SEL_CLR:''}">
                ${isNw ? '<span class="dot"></span>' : ''}${isSl ? selVal : hhmm(row.h, 0)}${goodSet.has(row.h) ? '<span class="star">★</span>' : ''}
              </td>
              ${others.map(c => {
                const tm  = row.ct[c.id];
                const od  = row.dayOff[c.id];
                const cat = getCat(tm.h, cats);
                return `<td style="background:${isSl?SEL_BG:CAT_ROW[cat]};${isSl?SEL_CLR:''}">${tm.hhmm}${od?`<span class="dayoff">${od<0?t('prevDay'):t('nextDay')}</span>`:''}</td>`;
              }).join('')}
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;

  // ── Timeline view ──
  const tlH = `
    <div class="tl-wrap">
      ${S.cities.map(c => {
        const ct = localAt(now.getTime(), c.tz);
        return `<div class="tl-row">
          <div class="tl-meta">
            <span class="tl-city">${esc(cityLabel(c))}${c.primary?`<span class="tl-base">${t('primaryBadge')}</span>`:''}</span>
            <span class="tl-ct">${ct.hhmm}</span>
          </div>
          <div class="tl-bar">
            ${rows.map(row => {
              const lh   = row.ct[c.id].h;
              const cat  = getCat(lh, cats);
              const isNw = row.h === nowH;
              const isSl = row.h === S.selH;
              return `<div class="tl-s${isSl?' sel':''}" style="background:${CAT_BAR[cat]}"
                           data-a="sel-h" data-h="${row.h}" title="${row.ct[c.id].hhmm}">
                ${isNw ? '<div class="tl-now"></div>' : ''}
              </div>`;
            }).join('')}
          </div>
        </div>`;
      }).join('')}
      <div class="tl-axis">
        ${[0,3,6,9,12,15,18,21].map(h =>
          `<span style="width:${(3/24*100).toFixed(2)}%">${String(h).padStart(2,'0')}</span>`
        ).join('')}
      </div>
    </div>`;

  // ── Meeting suggestion ──
  let meetH;
  if (S.selH !== null) {
    const row    = selRow;
    const asleep = others.filter(c => getCat(row.ct[c.id].h, cats) === 'sleep');
    meetH = `<div class="meet">
      <div class="meet-t">
        ${esc(cityLabel(primary))} ${selVal} →
        ${others.map(c => {
          const od = row.dayOff[c.id];
          return `${esc(cityLabel(c))} ${row.ct[c.id].hhmm}${od?`<span class="dayoff">${od<0?t('prevDay'):t('nextDay')}</span>`:''}`;
        }).join(' · ')}
      </div>
      ${asleep.length === 0
        ? `<div class="meet-ok">${t('allAwake')}</div>`
        : asleep.map(c =>
            `<div class="meet-warn">${t('isSleeping',{city:cityLabel(c),time:row.ct[c.id].hhmm})}</div>`
          ).join('')
      }
      <button class="clr" data-a="clr-h">${t('clearSel')}</button>
    </div>`;
  } else {
    const workHours = rows.filter(r => getCat(r.h, cats) === 'work').map(r => r.h);
    meetH = `<div class="meet">
      <div class="meet-t">${t('recommendTitle',{city:cityLabel(primary)})}</div>
      <div class="meet-hours">
        ${!workHours.length
          ? `<span class="meet-na">${t('noWorkHours')}</span>`
          : !good.length
            ? `<span class="meet-na">${t('noOverlap')}</span>`
            : workHours.map(h => {
                if (goodSet.has(h)) {
                  return `<button class="gh-btn" data-a="sel-h" data-h="${h}">${String(h).padStart(2,'0')}:00</button>`;
                } else {
                  const sleepers = others.filter(c => getCat(rows[h].ct[c.id].h, cats) === 'sleep');
                  return `<button class="gh-btn gh-sleep" data-a="sel-h" data-h="${h}"
                    title="${esc(sleepers.map(c=>cityLabel(c)).join(', '))} off hours">
                    ${String(h).padStart(2,'0')}:00 · ${t('sleepingLabel')}</button>`;
                }
              }).join('')
        }
      </div>
    </div>`;
  }

  // ── Legend ──
  const legH = `
    <div class="leg">
      ${[['#DCE9F5',t('legendSleep')],['#F3E9D8',t('legendWork')],['#DEEAE0',t('legendRest')]].map(([c,l])=>
        `<span class="li"><span class="ld" style="background:${c}"></span>${l}</span>`
      ).join('')}
    </div>
    <div class="dst">
      ${S.cities.map(c=>`${esc(cityLabel(c))}: ${offsetStr(c.tz)}${isDST(c.tz)?' '+t('dst'):''}`).join(' · ')}
    </div>`;

  // ── Settings panel ──
  const catLabels = { sleep:t('catSleep'), work:t('catWork'), rest:t('catRest') };
  const allLangs  = [...Object.values(LANGS), ...S.customPacks.filter(p=>p.meta?.code&&p.ui)];

  const setH = S.showSet ? `
    <div class="s-overlay">
      <div class="s-panel">
        <div class="s-head">
          <span>${t('settingsTitle')}</span>
          <button data-a="close-set">${t('close')}</button>
        </div>
        ${CAT_KEYS.map(key => `
          <div class="s-cat">
            <div class="s-cat-n">${catLabels[key]}</div>
            ${(cats[key]||[]).map((r,i) =>
              `<div class="s-range">
                <input class="ri" type="number" min="0" max="23" value="${r.s}"
                       data-a="range" data-cat="${key}" data-i="${i}" data-f="s">
                <span>${t('rangeTo')}</span>
                <input class="ri" type="number" min="0" max="23" value="${r.e}"
                       data-a="range" data-cat="${key}" data-i="${i}" data-f="e">
                ${r.e < r.s ? `<span class="mn">${t('nextDayNote')}</span>` : ''}
                <button class="rdel" data-a="del-range" data-cat="${key}" data-i="${i}">${t('deleteRange')}</button>
              </div>`
            ).join('')}
            <button class="radd" data-a="add-range" data-cat="${key}">${t('addRange')}</button>
          </div>`
        ).join('')}

        <div class="s-divider"></div>

        <div class="s-cat">
          <div class="s-cat-n">${t('langTitle')}</div>
          <div class="lang-options">
            ${allLangs.map(lp =>
              `<button class="lang-btn${S.lang===lp.meta.code?' on':''}"
                  data-a="set-lang" data-lang="${esc(lp.meta.code)}">${esc(lp.meta.name)}</button>`
            ).join('')}
          </div>
          <div class="lang-row">
            <label class="lang-import-btn">
              ↑ ${t('importPack')}
              <input type="file" accept=".json" style="display:none" data-a="import-lang">
            </label>
            <button class="lang-tpl-btn" data-a="dl-tpl">${t('downloadTpl')}</button>
          </div>
        </div>

        <button class="s-done" data-a="close-set">${t('done')}</button>
      </div>
    </div>` : '';

  // ── Feedback panel ──
  const fbErr = fbError();
  const fbH = S.showFb ? `
    <div class="s-overlay">
      <div class="s-panel fb-panel">
        <div class="s-head">
          <span>${t('fbTitle')}</span>
          <button data-a="close-fb">${t('close')}</button>
        </div>
        ${S.fb.status === 'sent' ? `
          <div class="fb-thanks" role="status">${t('fbThanks')}</div>
          <button class="s-done" data-a="close-fb">${t('done')}</button>
          <button class="fb-copy" data-a="fb-copy">${t('fbCopy')}</button>
        ` : `
          <div class="s-cat">
            <div class="s-cat-n">${t('fbSection')}</div>
            <div class="lang-options">
              ${FB_SECTIONS.map(k =>
                `<button class="lang-btn${S.fb.sec===k?' on':''}" data-a="fb-sec" data-k="${k}">${t(k)}</button>`
              ).join('')}
            </div>
          </div>
          <div class="s-cat">
            <div class="s-cat-n">${t('fbType')}</div>
            <div class="lang-options">
              ${FB_TYPES.map(k =>
                `<button class="lang-btn${S.fb.type===k?' on':''}" data-a="fb-type" data-k="${k}">${t(k)}</button>`
              ).join('')}
            </div>
          </div>
          <div class="s-cat">
            <div class="s-cat-n">${t('fbDesc')}</div>
            <textarea class="fb-text" rows="3" maxlength="2000" data-a="fb-text"
                      placeholder="${t('fbPlaceholder')}">${esc(S.fb.text)}</textarea>
          </div>
          <div class="s-cat">
            <div class="s-cat-n">${t('fbEmail')}</div>
            <input class="fb-email" type="email" maxlength="254" autocomplete="email" data-a="fb-email"
                   placeholder="${t('fbEmailPlaceholder')}" value="${esc(S.fb.email)}">
            <div class="fb-hint">${esc(fbErr)}</div>
          </div>
          ${S.fb.status === 'error' ? `<div class="fb-error" role="alert">${t(S.fb.errKey || 'fbFailed')}</div>` : ''}
          <div class="fb-privacy">${t('fbPrivacy')}</div>
          <button class="s-done fb-send" data-a="fb-send" title="Ctrl/⌘ + Enter"${fbErr || S.fb.status==='sending' ? ' disabled' : ''}>${
            S.fb.status === 'sending' ? t('fbSending') : S.fb.status === 'error' ? t('fbRetry') : t('fbSubmit')}</button>
          <button class="fb-copy" data-a="fb-copy">${t('fbCopy')}</button>
        `}
      </div>
    </div>` : '';

  // ── Assemble ──
  const html = `
    ${setH}
    ${fbH}
    <div class="hdr">
      <div>
        <div class="ttl">ZimpleTime</div>
        <div class="datelbl">${esc(fmtDate(primary.tz))}</div>
      </div>
      <div class="hdr-btns">
        <button class="s-btn q-btn" data-a="open-fb" title="${t('feedbackBtn')}" aria-label="${t('feedbackBtn')}">?</button>
        <button class="s-btn" data-a="open-set" title="${t('settingsBtn')}" aria-label="${t('settingsBtn')}">⚙</button>
      </div>
    </div>
    <div class="city-strip">${stripH}</div>
    <div class="pills">${pillsH}</div>
    ${addH}
    <div class="vtog">
      <button class="vt${S.view==='table'?' on':''}" data-a="set-view" data-v="table">${t('tableView')}</button>
      <button class="vt${S.view==='timeline'?' on':''}" data-a="set-view" data-v="timeline">${t('timelineView')}</button>
      <label class="tin" title="${t('exactTimeHint',{city:cityLabel(primary)})}">
        <span class="tin-l">${t('exactTime')}</span>
        <input class="tin-i" type="time" value="${selVal}" data-a="sel-time"
               aria-label="${t('exactTimeHint',{city:cityLabel(primary)})}">
      </label>
    </div>
    <div class="main">${S.view==='table' ? tableH : tlH}</div>
    ${meetH}
    ${legH}`;
  const root = document.getElementById('root');
  const timeBox = document.activeElement;
  if (timeBox?.dataset?.a === 'sel-time' && root.contains(timeBox) && root.querySelector('.meet')) {
    // The user is typing a time: refresh the results only. Re-creating the
    // <input type="time"> would drop focus and reset the hour/minute field.
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    ['.main', '.meet'].forEach(sel => root.querySelector(sel).replaceWith(tmp.querySelector(sel)));
  } else {
    root.innerHTML = html;
  }

  // Scroll: center selected / center now
  if (S.view === 'table') {
    const wrap  = document.querySelector('.tbl-wrap');
    const allTr = wrap?.querySelectorAll('.tr');
    if (wrap && allTr) {
      const targetH = S.selH !== null ? S.selH : nowH;
      if (targetH < allTr.length) {
        const row = allTr[targetH];
        wrap.scrollTop = Math.max(0, row.offsetTop - wrap.clientHeight / 2 + row.offsetHeight / 2);
      }
    }
  }
}

// ── Helpers ─────────────────────────────────────────────────────
function esc(s) {
  return String(s ?? '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/'/g,'&#39;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ── Events ──────────────────────────────────────────────────────
document.addEventListener('click', e => {
  if (e.target.classList.contains('s-overlay')) { S.showSet=false; S.showFb=false; save(); render(); return; }
  const el = e.target.closest('[data-a]');
  if (!el) return;
  const a = el.dataset.a;

  if (a==='set-primary') {
    S.cities.forEach(c => c.primary = c.id===el.dataset.id);
    S.selH=null; S.selM=0; save(); render();
  } else if (a==='remove') {
    e.stopPropagation();
    S.cities = S.cities.filter(c => c.id!==el.dataset.id);
    if (!S.cities.some(c=>c.primary) && S.cities.length) S.cities[0].primary=true;
    save(); render();
  } else if (a==='toggle-add') {
    S.showAdd=!S.showAdd; S.q=''; render();
    if (S.showAdd) setTimeout(()=>document.querySelector('.sq')?.focus(), 0);
  } else if (a==='add-city') {
    const {id,label,country}=el.dataset;
    if (!S.cities.find(c=>c.id===id))
      S.cities.push({id,label,country,tz:el.dataset.tz,primary:false});
    S.showAdd=false; S.q=''; save(); render();
  } else if (a==='sel-h') {
    const h=+el.dataset.h; S.selH=(S.selH===h&&!S.selM)?null:h; S.selM=0; render();
  } else if (a==='clr-h') {
    S.selH=null; S.selM=0; render();
  } else if (a==='set-view') {
    S.view=el.dataset.v; render();
  } else if (a==='open-set') {
    S.showSet=true; render();
  } else if (a==='close-set') {
    S.showSet=false; save(); render();
  } else if (a==='add-range') {
    S.cats[el.dataset.cat].push({s:9,e:10}); save(); render();
  } else if (a==='del-range') {
    const {cat,i}=el.dataset;
    S.cats[cat]=S.cats[cat].filter((_,idx)=>idx!==+i); save(); render();
  } else if (a==='set-lang') {
    S.lang=el.dataset.lang; save(); render();
  } else if (a==='dl-tpl') {
    downloadLangTemplate();
  } else if (a==='open-fb') {
    S.showFb=true; S.showSet=false;
    if (S.fb.status!=='sending') { S.fb.status='idle'; S.fb.errKey=''; }
    render();
    setTimeout(()=>document.querySelector('.fb-text')?.focus(), 0);
  } else if (a==='close-fb') {
    S.showFb=false;
    if (S.fb.status!=='sending') { S.fb.status='idle'; S.fb.errKey=''; }
    render();
  } else if (a==='fb-sec' || a==='fb-type') {
    S.fb[a==='fb-sec'?'sec':'type']=el.dataset.k; saveFbDraft(); render();
  } else if (a==='fb-send') {
    submitFeedback();
  } else if (a==='fb-copy') {
    const text = S.fb.status==='sent' ? S.fb.lastBody : fbBody();
    navigator.clipboard?.writeText(text).then(()=>{ el.textContent=tRaw('fbCopied'); });
  }
});

document.addEventListener('input', e => {
  const el=e.target, a=el.dataset.a;
  if (a==='city-q') {
    S.q=el.value;
    const sr=document.querySelector('.sr');
    if (sr) sr.innerHTML=suggHtml();
    return;
  }
  if (a==='sel-time') {
    const tm=parseTime(el.value);
    S.selH=tm?tm.h:null; S.selM=tm?tm.m:0; render();
    return;
  }
  if (a==='fb-text' || a==='fb-email') {
    S.fb[a==='fb-text'?'text':'email']=el.value; saveFbDraft(); updateFbSubmit();
    return;
  }
  if (a==='range') {
    const {cat,i,f}=el.dataset;
    S.cats[cat][+i][f]=Math.max(0,Math.min(23,+el.value||0));
    save();
  }
  if (a==='import-lang') {
    const file=el.files?.[0]; if(!file) return;
    const reader=new FileReader();
    reader.onload=ev=>{
      try {
        const pack=JSON.parse(ev.target.result);
        if(!validatePack(pack)) throw new Error('invalid');
        S.customPacks=S.customPacks.filter(p=>p.meta.code!==pack.meta.code);
        S.customPacks.push(pack); S.lang=pack.meta.code;
        save(); render();
      } catch(err) {
        const msg = err.message === 'invalid'
          ? (LANGS[S.lang]?.ui?.importError ?? LANGS.en.ui.importError)
          : (S.lang === 'zh-CN' ? '语言包 JSON 格式有误，请检查文件' : 'Language pack JSON is malformed — check the file');
        alert(msg);
      }
    };
    reader.readAsText(file);
  }
});

// Keyboard: Ctrl/Cmd+Enter in the description sends feedback
// (Esc already closes the whole popup in Chrome; the draft is autosaved)
document.addEventListener('keydown', e => {
  if (e.key==='Enter' && (e.ctrlKey || e.metaKey) && ['fb-text','fb-email'].includes(e.target.dataset?.a)) {
    e.preventDefault();
    submitFeedback();
  }
});

// ── Init ────────────────────────────────────────────────────────
render();
// Periodic refresh: keep the table where the user scrolled it.
setInterval(()=>{
  if (S.showSet||S.showAdd||S.showFb) return;
  const top = document.querySelector('.tbl-wrap')?.scrollTop;
  render();
  const wrap = document.querySelector('.tbl-wrap');
  if (wrap && top != null) wrap.scrollTop = top;
}, 30_000);
