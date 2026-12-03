// 合志市のごみ情報を市のサイトから取ってきて gomi-data.js を作り直す
//   使い方: node tools/update-gomi.mjs
//   毎年4月ごろ（市のカレンダーが新年度版になったら）に1回動かす
//
// 取ってくるもの
//   1. ごみカレンダー（収集地区4 = 須屋など）… 今月から12か月分のページ + gomi.ics（チェック用）
//   2. ごみの出しかた検索（品目ごとの分別）… 全ページ
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://www.city.koshi.lg.jp/dynamic';
const DISTRICT = 4; // 収集地区4（須屋・南陽・南須屋・堀川・榎ノ本・東須屋 など）
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  await sleep(800); // 市のサーバーに負担をかけんように
  return res.text();
}

// 種類の名前 → コード（カレンダーのページと ics で表記がちょっと違う）
const CAL_CODE = {
  '燃やすごみ': 'moyasu', '不燃ごみ': 'funen', '特定品目': 'tokutei', '廃蛍光管': 'keikou', '廃蛍光管※拠点収集': 'keikou',
  '資源物A（ビン・カン類）': 'A', '資源物A（ビン・缶）': 'A',
  '資源物C（新聞紙・折込チラシ）': 'C', '資源物C（新聞紙・チラシ）': 'C',
  '資源物D（雑誌・本・その他の紙）': 'D', '資源物D（雑誌・その他の紙）': 'D',
  '資源物E（布類）': 'E', '資源物F（段ボール）': 'F', '資源物G（牛乳パック類）': 'G',
  '資源物H（ペットボトル）': 'H', '資源物J（容器包装プラスチック等）': 'J',
};
const ORDER = ['moyasu', 'funen', 'tokutei', 'keikou', 'A', 'C', 'D', 'E', 'F', 'G', 'H', 'J'];
// 分別検索の「分別区分」→ コード
const ITEM_CODE = {
  '燃やすごみ': 'moyasu', '不燃ごみ': 'funen', '特定品目': 'tokutei',
  '資源物A': 'A', '資源物C': 'C', '資源物D': 'D', '資源物E': 'E', '資源物F': 'F', '資源物G': 'G', '資源物H': 'H', '資源物J': 'J',
  '粗大ごみ（不燃性）': 'sodai', '粗大ごみ（可燃性）': 'sodai', '粗大ごみ（家電リサイクル）': 'kaden',
  '適用処理困難物': 'konnan', '廃蛍光管（拠点回収)': 'keikou', '廃蛍光管（拠点回収）': 'keikou', '廃食用油（拠点回収）': 'oil',
};
const pad = n => String(n).padStart(2, '0');
const key = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const decode = s => s.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ')
  .replace(/[ \t]+/g, ' ').replace(/\n\s*/g, '\n').trim();

// ---- 1. カレンダー（ページを正とする）----
const dates = {};
const unknown = new Set();
const now = new Date();
for (let i = 0; i < 12; i++) {
  const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
  const y = d.getFullYear(), m = d.getMonth() + 1;
  const html = await get(`${BASE}/cal_recycle/pub/default.aspx?c_id=47&yy=${y}&mm=${m}&lmst=1&smst=${DISTRICT}`);
  let found = 0;
  for (const cell of html.split(/<td [^>]*class="gomiCal[^"]*"/).slice(1)) {
    const body = cell.split('</td>')[0];
    const day = body.match(/<strong>(\d+)<\/strong>/);
    const alts = [...body.matchAll(/alt="([^"]+)"/g)].map(a => a[1]);
    if (!day || !alts.length) continue;
    dates[key(y, m, +day[1])] = alts.map(a => CAL_CODE[a] || (unknown.add(a), a)).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
    found++;
  }
  console.log(`${y}/${m}: ${found} 日`);
  if (!found) break; // まだ公開されてない月
}

// ics を展開して突き合わせる（ずれとったら表示して止める）
const ics = (await get(`${BASE}/cal_recycle/pub/gomi.ics?smst=${DISTRICT}`)).replace(/\r/g, '');
const toDate = s => new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8));
const ymd = d => key(d.getFullYear(), d.getMonth() + 1, d.getDate());
const DOWS = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };
const fromIcs = {};
const moves = [];
for (const b of ics.split('BEGIN:VEVENT').slice(1)) {
  const get1 = k => [...b.matchAll(new RegExp('^' + k + '[^:]*:(.*)$', 'gm'))].map(x => x[1].trim());
  const code = CAL_CODE[get1('SUMMARY')[0]];
  if (!code) { unknown.add(get1('SUMMARY')[0]); continue; }
  const rid = get1('RECURRENCE-ID')[0];
  if (rid) { moves.push([ymd(toDate(rid)), ymd(toDate(get1('DTSTART')[0])), code]); continue; } // 振替日
  const r = Object.fromEntries(get1('RRULE')[0].split(';').map(p => p.split('=')));
  const ex = new Set(get1('EXDATE').filter(Boolean).map(x => ymd(toDate(x))));
  for (let d = toDate(get1('DTSTART')[0]); d <= toDate(r.UNTIL); d.setDate(d.getDate() + 1)) {
    const hit = r.FREQ === 'WEEKLY'
      ? r.BYDAY.split(',').some(x => DOWS[x] === d.getDay())
      : (([, n, dw]) => DOWS[dw] === d.getDay() && Math.ceil(d.getDate() / 7) === +n)(r.BYDAY.match(/^(\d)(\w\w)$/));
    if (hit && !ex.has(ymd(d))) (fromIcs[ymd(d)] ||= []).push(code);
  }
}
for (const [from, to, code] of moves) {
  fromIcs[from] = (fromIcs[from] || []).filter(c => c !== code);
  (fromIcs[to] ||= []).push(code);
}
const months = new Set(Object.keys(dates).map(k => k.slice(0, 7)));
const diffs = [...new Set([...Object.keys(dates), ...Object.keys(fromIcs).filter(k => months.has(k.slice(0, 7)))])].sort()
  .filter(k => (dates[k] || []).join() !== (fromIcs[k] || []).slice().sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).join())
  .map(k => `${k} ページ:[${dates[k] || ''}] ics:[${fromIcs[k] || ''}]`);

// ---- 2. 分別検索 ----
const items = [];
for (let pg = 1; ; pg++) {
  const html = await get(`${BASE}/word_l/pub/default.aspx?c_id=45&pg=${pg}`);
  const re = /<td class="name_wordL">([\s\S]*?)<\/td>\s*<td class="bunrui_wordL">([\s\S]*?)<\/td>\s*<td class="setsumei_wordL">([\s\S]*?)<\/td>/g;
  const before = items.length;
  for (let m; (m = re.exec(html));) {
    const cat = decode(m[2]);
    items.push([decode(m[1]), ITEM_CODE[cat] || (unknown.add(cat), cat), decode(m[3])]);
  }
  const total = +(html.match(/全(\d+)件/) || [])[1];
  if (items.length === before || items.length >= total) break;
}

// 品目名の読み（漢字のかたまりを tools/gomi-yomi.txt の読みに置き換える）→ ひらがなで検索できるように
const yomiDict = Object.fromEntries(fs.readFileSync(path.join(ROOT, 'tools', 'gomi-yomi.txt'), 'utf8')
  .split('\n').filter(l => !l.startsWith('#')).join(' ').split(/\s+/).filter(Boolean).map(p => p.split(':')));
const noYomi = new Set();
for (const it of items) {
  const name = it[0].normalize('NFKC');
  if (!/[一-鿿々]/.test(name)) { it.push(''); continue; }
  it.push(name.replace(/[一-鿿々]+/g, k => yomiDict[k] || (noYomi.add(k), k)));
}
if (noYomi.size) console.log('読みがない漢字（tools/gomi-yomi.txt に足してくれ）:', [...noYomi].join(' '));

if (unknown.size) console.log('知らん種類:', [...unknown]);
if (diffs.length) { console.log('ページと ics がずれとる日:'); diffs.forEach(d => console.log('  ' + d)); process.exit(1); }

const keys = Object.keys(dates).sort();
const out = `// 自動生成：node tools/update-gomi.mjs（${new Date().toLocaleDateString('ja-JP')} に合志市のサイトから取得）
// GOMI_DATES：収集地区${DISTRICT}のごみ収集日（${keys[0]}〜${keys.at(-1)}）
// GOMI_ITEMS：ごみの出しかた検索 [品目, 分別コード, 出し方のポイント, 読み（漢字があるときだけ）]（${items.length}件）
const GOMI_DATES = ${JSON.stringify(Object.fromEntries(keys.map(k => [k, dates[k]])))};
const GOMI_ITEMS = ${JSON.stringify(items)};
`;
fs.writeFileSync(path.join(ROOT, 'gomi-data.js'), out);
console.log(`gomi-data.js を書いた：収集日 ${keys.length} 日（${keys[0]}〜${keys.at(-1)}）、品目 ${items.length} 件`);
