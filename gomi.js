'use strict';
// ============================================================
// ごみ出し（合志市 収集地区4：須屋・南陽・南須屋・堀川・榎ノ本・東須屋 など）
//   収集日と品目の分別は gomi-data.js（tools/update-gomi.mjs で市のサイトから作る）
//   出し方の説明は、市の冊子「ごみの分け方・出し方（令和8年4月〜）」と市HPから
// ============================================================

const GOMI_CATS = {
  moyasu: { name: '燃やすごみ', color: '#e5484d', bag: '赤の指定袋',
    items: '台所ごみ・紙くず・汚れた紙・ビニールやラップ・ゴム製品・CD/DVD・タッパーやポリ容器・プラのおもちゃ・紙おむつ・革製品・中綿入りの服や下着・内側がアルミの紙パック・固めた食用油・木の枝',
    notes: ['生ごみは水をよう切る', '木や枝は直径10cm以内、長さ50cm以内に切る', '金属はできるだけ外す'] },
  J: { name: '資源物J（プラ容器包装）', short: 'プラ容器', color: '#12a594', bag: '緑の指定袋（名前を書く）',
    items: 'プラマークの容器や袋（たれ・ドレッシングの容器、洗剤・シャンプーの容器、お菓子や冷凍食品の袋）・発泡スチロール・トレイ・果物のネット・プチプチ・ペットボトルのふたとラベル',
    notes: ['袋に名前を書く', '汚れは軽く洗い流す。マヨネーズのチューブや油の容器はよう洗って乾かす', '洗っても落ちんもの、プラマークのないもの、ポリバケツみたいな硬いプラは燃やすごみ'] },
  A: { name: '資源物A（ビン・カン）', short: 'ビン・カン', color: '#3e63dd', bag: '緑の指定袋',
    items: 'ジュースや缶詰の缶・お菓子の缶・食用油の缶（4L未満）・ジュースやビール、化粧品のビン',
    notes: ['中を水洗いして乾かす', '缶はつぶさん', 'ビンの金属のふたは不燃ごみ', '4L以上の缶と、梅酒用の厚いビンは不燃ごみ', 'スプレー缶は特定品目（ここに出したら持っていってもらえん）'] },
  H: { name: '資源物H（ペットボトル）', short: 'ペットボトル', color: '#0797b9', bag: '緑の指定袋',
    items: 'ペットボトルのマークがある飲み物・醤油・みりんなどのボトル',
    notes: ['ふたとラベルは外して資源物J', '中を水洗いして乾かす', 'つぶして出してええ'] },
  C: { name: '資源物C（新聞・チラシ）', short: '新聞・チラシ', color: '#5b5bd6', bag: '緑の指定袋',
    items: '新聞紙・折込チラシ',
    notes: ['雨の日は次の回に出すか、濡れんようにする（濡れたら資源にならん）'] },
  D: { name: '資源物D（雑誌・本・紙）', short: '雑誌・本・紙', color: '#30a46c', bag: '緑の指定袋',
    items: '雑誌・本・カタログ・包装紙・お菓子の箱・はがきなど、名刺より大きい紙',
    notes: ['食べ物で汚れた紙は燃やすごみ', '雨の日は次の回に出すか、濡れんようにする'] },
  E: { name: '資源物E（布類）', short: '布類', color: '#8e4ec6', bag: '緑の指定袋',
    items: '服・毛布',
    notes: ['革・ビニール・中綿入りのもの、布団、下着は燃やすごみ', 'ファスナーやボタンは付いたままでええ', '雨の日は次の回に出すか、濡れんようにする'] },
  F: { name: '資源物F（段ボール）', short: '段ボール', color: '#e5700f', bag: '緑の指定袋',
    items: '段ボール',
    notes: ['たたんで指定袋に入れる', '袋に入らんかったら粗大ごみ', '雨の日は次の回に出すか、濡れんようにする'] },
  G: { name: '資源物G（牛乳パック）', short: '牛乳パック', color: '#0b84d6', bag: '緑の指定袋',
    items: '牛乳パック・ジュースなどの紙パック',
    notes: ['洗って、はさみで切り開いて、乾かす', '内側がアルミのものは燃やすごみ', 'できればスーパーの回収箱へ'] },
  funen: { name: '不燃ごみ', color: '#c99400', bag: '黄の指定袋（名前を書く）',
    items: 'ガラス・茶碗や皿・植木鉢・ビンの金属のふた・傘・鍋・やかん・包丁・針金ハンガー・ガスコンロ・電子レンジ・炊飯器・携帯電話・パソコン・白熱電球やLED電球',
    notes: ['袋に名前を書く', '割れ物や刃物は紙で包んで「きけん」と書く', '小さい家電の電池や燃料は抜く（電池は特定品目）', '袋に入らんものは粗大ごみ', 'パソコンのデータは自分で消しとく'] },
  tokutei: { name: '特定品目', color: '#d6409f', bag: '透明か半透明の袋（品目ごとに分ける）',
    items: '電池（乾電池・ボタン電池・充電池・モバイルバッテリー）・電池が外せん充電式の小さい家電（電子タバコ・電動歯ブラシ・ワイヤレスイヤホン・ハンディ扇風機など）・スプレー缶・カセットボンベ・ライター・チャッカマン・水銀体温計・水銀血圧計・練り朱肉',
    notes: ['品目ごとに別々の透明な袋に入れる（指定袋はない）', '不燃ごみの黄色い袋とは別にして出す（別の車で集める）', '電池は両方の端にセロハンテープを貼る', 'スプレー缶とガス缶は、火の気のない外で中身を空にする（穴あけは要らん）。キャップは資源物J', 'ライターは使い切る', '水銀体温計は新聞紙で包む。割れたら「きけん」と書く', '塗料スプレー、車のオイルスプレー、車やバイクのバッテリーは出せん'] },
  keikou: { name: '廃蛍光管', color: '#a5508e', whenNote: '（拠点）', bag: '元の箱か新聞紙で包む',
    items: '家で使った蛍光灯（まっすぐ・丸い・電球型）',
    notes: ['ふだんのごみ収集所には出せん。須屋市民センターの回収箱へ（収集日の朝7時〜夜9時）', '白熱電球・LED電球・照明器具は不燃ごみ', '電気のかさ（プラスチック）は燃やすごみ'] },
  // ここから下は分別検索の表示だけで使う
  sodai: { name: '粗大ごみ', color: '#7c6f64', list: true },
  kaden: { name: '家電リサイクル', color: '#7c6f64', list: true },
  konnan: { name: '市では出せん', color: '#8b8d98', list: true },
  oil: { name: '廃食用油（拠点）', color: '#a5508e', list: true },
};
// 曜日のきまりの並び順
const GOMI_ORDER = ['moyasu', 'J', 'A', 'H', 'C', 'D', 'E', 'F', 'G', 'funen', 'tokutei', 'keikou'];

// ============================================================
// データ
//   アプリに入っとる分（gomi-data.js）＋ 市のサイトから取ってきた分（Apps Script 経由。端末に保存）
//   取ってきた分があればそっちを優先する
// ============================================================
const GOMI_CACHE_KEY = 'kondate.gomi';
let _gomi = null;
function gomiData() {
  if (_gomi) return _gomi;
  const cached = load(GOMI_CACHE_KEY, null);
  const dates = { ...GOMI_DATES, ...(cached?.dates || {}) };
  const keys = Object.keys(dates).sort();
  _gomi = {
    dates, keys,
    months: new Set(keys.map(k => k.slice(0, 7))), // 市のデータがある月
    items: cached?.items?.length ? cached.items : GOMI_ITEMS,
    rules: gomiInferRules(dates, keys),
    info: cached?.info || null, // 市のサイトから取った日など
  };
  return _gomi;
}
function gomiSetFetched(g) { store(GOMI_CACHE_KEY, g); _gomi = null; GOMI_INDEX = null; }
const gomiFirst = () => gomiData().keys[0];
const gomiLast = () => gomiData().keys[gomiData().keys.length - 1];
// その月の市のデータがあるか（同梱の分と取ってきた分の間が空いとっても、その間は予想にする）
const gomiInData = date => gomiData().months.has(date.slice(0, 7));

// ============================================================
// 曜日のきまり
//   ふだんは下の決まり。市のデータが10か月分以上あったら、そこから読み取る（市が曜日を変えても合うように）
//   祝日の扱いは、市の今までのカレンダーに合わせとる
//     ・毎週のもの（燃やすごみ・プラ）は祝日でも収集
//     ・月1回のもの（ビン・カンなど）は祝日やったら同じ週の金曜に振替。ゴールデンウィーク（5月）は前の金曜
//     ・廃蛍光管（拠点）は祝日でもそのまま
// ============================================================
const GOMI_DEFAULT_RULES = {
  moyasu: { weekly: [1, 4] }, J: { weekly: [3] },
  A: { nth: 1, dow: 2 }, H: { nth: 3, dow: 2 }, C: { nth: 4, dow: 2 }, D: { nth: 4, dow: 2 },
  funen: { nth: 2, dow: 3 }, tokutei: { nth: 2, dow: 3 },
  E: { nth: 2, dow: 5 }, F: { nth: 2, dow: 5 }, G: { nth: 2, dow: 5 },
  keikou: { nth: 4, dow: 2, months: [2, 5, 8, 11], noShift: true },
};
const WDAY = '日月火水木金土';
function gomiInferRules(dates, keys) {
  const months = new Set(keys.map(k => k.slice(0, 7)));
  if (months.size < 10) return GOMI_DEFAULT_RULES;
  const by = {};
  for (const k of keys) for (const c of dates[k]) (by[c] ||= []).push(k);
  const rules = {};
  for (const [c, ds] of Object.entries(by)) {
    const dowCount = {};
    ds.forEach(k => { const w = parseYmd(k).getDay(); dowCount[w] = (dowCount[w] || 0) + 1; });
    if (ds.length / months.size >= 3) { // 月3回以上 → 毎週
      rules[c] = { weekly: Object.keys(dowCount).map(Number).filter(w => dowCount[w] >= ds.length * 0.2).sort() };
      continue;
    }
    const tally = {}; // 「第n◯曜」で一番多いもの（振替の日は少数なので外れる）
    ds.forEach(k => { const d = parseYmd(k); const t = Math.ceil(d.getDate() / 7) + '-' + d.getDay(); tally[t] = (tally[t] || 0) + 1; });
    const [nth, dow] = Object.entries(tally).sort((a, b) => b[1] - a[1])[0][0].split('-').map(Number);
    const r = { nth, dow };
    const ms = new Set(ds.map(k => +k.slice(5, 7)));
    if (ms.size < months.size * 0.75) r.months = [...ms].sort((a, b) => a - b); // 決まった月だけ（廃蛍光管など）
    if (GOMI_DEFAULT_RULES[c]?.noShift) r.noShift = true;
    rules[c] = r;
  }
  return rules;
}
function gomiWhen(c) {
  const r = gomiData().rules[c];
  if (!r) return '';
  if (r.weekly) return `毎週 ${r.weekly.map(w => WDAY[w]).join('・')}曜`;
  return `${r.months ? r.months.join('・') + '月の' : '毎月 '}第${r.nth}${WDAY[r.dow]}曜${GOMI_CATS[c]?.whenNote || ''}`;
}

// 日本の祝日（振替休日・国民の休日も）
const _holidays = {};
function holidaysOf(y) {
  if (_holidays[y]) return _holidays[y];
  const s = new Set();
  const p = (m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const nthMonday = (m, n) => 1 + ((8 - new Date(y, m - 1, 1).getDay()) % 7) + (n - 1) * 7;
  [[1, 1], [2, 11], [2, 23], [4, 29], [5, 3], [5, 4], [5, 5], [8, 11], [11, 3], [11, 23]].forEach(([m, d]) => s.add(p(m, d)));
  s.add(p(1, nthMonday(1, 2))); s.add(p(7, nthMonday(7, 3))); s.add(p(9, nthMonday(9, 3))); s.add(p(10, nthMonday(10, 2)));
  const k = y - 1980;
  s.add(p(3, Math.floor(20.8431 + 0.242194 * k - Math.floor(k / 4)))); // 春分の日
  s.add(p(9, Math.floor(23.2488 + 0.242194 * k - Math.floor(k / 4)))); // 秋分の日
  for (const h of [...s]) { // 祝日にはさまれた平日は国民の休日
    const mid = addDays(parseYmd(h), 1);
    if (s.has(ymd(addDays(parseYmd(h), 2))) && !s.has(ymd(mid)) && mid.getDay() !== 0) s.add(ymd(mid));
  }
  for (const h of [...s].sort()) { // 日曜の祝日は次の平日が振替休日
    if (parseYmd(h).getDay() !== 0) continue;
    let d = addDays(parseYmd(h), 1);
    while (s.has(ymd(d))) d = addDays(d, 1);
    s.add(ymd(d));
  }
  return (_holidays[y] = s);
}
const isHoliday = date => holidaysOf(+date.slice(0, 4)).has(date);

function gomiRule(date) {
  const d = parseYmd(date), dow = d.getDay(), m = d.getMonth() + 1;
  const holiday = isHoliday(date);
  const codes = [], notes = [], offToday = [], moved = {};
  for (const [c, r] of Object.entries(gomiData().rules)) {
    if (r.weekly) { if (r.weekly.includes(dow)) codes.push(c); continue; }
    const isDay = x => x.getDay() === r.dow && Math.ceil(x.getDate() / 7) === r.nth && (!r.months || r.months.includes(x.getMonth() + 1));
    const shifts = !r.noShift && r.dow !== 5; // 金曜のものは振替先がない
    if (isDay(d)) {
      if (shifts && holiday) offToday.push(c); else codes.push(c);
    }
    if (shifts && dow === 5) {
      // 祝日やったその日の分を、この金曜に（ふだんは同じ週の前、GW は次の週）
      for (const src of [addDays(d, r.dow - 5), addDays(d, r.dow + 2)]) {
        if ((src > d) !== (src.getMonth() === 4)) continue;
        if (isDay(src) && isHoliday(ymd(src))) { codes.push(c); (moved[ymd(src)] ||= []).push(c); }
      }
    }
  }
  if (offToday.length) notes.push(`祝日やから${offToday.map(gomiName).join('・')}は${m === 5 ? '前の' : 'その週の'}金曜に振替になりそう`);
  for (const [src, cs] of Object.entries(moved)) notes.push(`${cs.map(gomiName).join('・')}は${md(parseYmd(src))}（${WDAY[parseYmd(src).getDay()]}）が祝日の振替（予想）`);
  if (holiday && codes.some(c => !gomiData().rules[c].weekly && !gomiData().rules[c].noShift)) notes.push('祝日やから変わるかも');
  const md2 = date.slice(5);
  if (md2 >= '12-29' || md2 <= '01-03') notes.push('年末年始は変わるかも');
  const ord = c => (GOMI_ORDER.indexOf(c) + 1 || 99);
  codes.sort((a, b) => ord(a) - ord(b));
  return { codes, notes };
}
// その日のごみ：{ codes, pred（予想か）, notes }
function gomiInfo(date) {
  if (gomiInData(date)) return { codes: gomiData().dates[date] || [], pred: false, notes: [] };
  return { ...gomiRule(date), pred: true };
}
const gomiOn = date => gomiInfo(date).codes;
function gomiNext(code, from, count = 1) {
  const out = [];
  for (let k = 0; k < 800 && out.length < count; k++) {
    const d = ymd(addDays(parseYmd(from), k));
    if (gomiOn(d).includes(code)) out.push(d);
  }
  return count === 1 ? out[0] : out;
}
const gomiName = c => (GOMI_CATS[c]?.short || GOMI_CATS[c]?.name || c);

// ============================================================
// これ何ごみ？ 検索
//   品目名・読みがな・言い換え（キャップ→ふた など）で探す。ぴったりがなかったら似とるものも出す
// ============================================================
const GOMI_SYNONYMS = [
  ['ふた', 'キャップ', '蓋', 'フタ'], ['びん', '瓶'], ['かん', '缶'],
  ['段ボール', 'ダンボール', 'だんぼーる'], ['プラスチック', 'プラ', 'ぷらすちっく'], ['トレイ', 'トレー', 'とれい'],
  ['買い物袋', 'レジ袋', 'ビニール袋', 'ポリ袋'], ['電池', 'バッテリー'], ['スプレー', 'エアゾール', 'スプレー缶'],
  ['ガスボンベ', 'ボンベ', 'ガス缶', 'カセットボンベ'], ['布団', 'ふとん', 'フトン'], ['包丁', 'ナイフ', '刃物'],
  ['靴', 'シューズ', 'スニーカー'], ['衣類', '服', '洋服', 'シャツ', 'ズボン'], ['携帯電話', 'スマホ', 'スマートフォン', 'ケータイ'],
  ['パソコン', 'pc', 'ノートパソコン'], ['椅子', 'いす', 'イス', 'チェア'], ['タンス', 'たんす', '箪笥'],
  ['保冷剤', 'アイスノン', '保冷'], ['使い捨てカイロ', 'カイロ'], ['ライター', 'チャッカマン'], ['電球', 'led', '蛍光灯', 'ライト'],
  ['草', 'くさ', '落ち葉', 'おちば', '葉っぱ', 'はっぱ', '雑草', 'ざっそう'], ['枝', 'えだ', '木の枝', '剪定', 'せんてい'],
  ['食用油', 'てんぷら油', '天ぷら油', 'サラダ油', '油', 'あぶら'],
  ['紙パック', '牛乳パック', 'ジュースパック'], ['新聞', '新聞紙'], ['雑誌', '本', 'マンガ', '漫画'],
  ['生ごみ', '残飯', '食べ残し', '野菜くず'], ['おむつ', 'オムツ'], ['ハンガー', 'はんがー'],
  ['テレビ', 'tv'], ['冷蔵庫', '冷凍庫'], ['エアコン', 'クーラー'], ['ストーブ', 'ヒーター'], ['自転車', 'チャリ'],
  ['フライパン', 'ふらいぱん'], ['鍋', 'なべ', 'ナベ'], ['皿', 'さら', 'お皿'], ['茶わん', '茶碗', 'ちゃわん'],
  ['発泡スチロール', 'スチロール', '発泡'], ['乾燥剤', 'シリカゲル'], ['化粧品', 'コスメ', '化粧'],
  ['歯ブラシ', 'はぶらし'], ['傘', 'かさ', 'カサ'], ['ガラス', 'がらす'], ['マットレス', 'ベッド'],
];
// 比べるための形：NFKC・小文字・カタカナ→ひらがな・記号やかっこを取る
const gomiFold = s => kanaFold(s || '').replace(/[\s・、。,，.．()（）\[\]［］「」『』〔〕/／\-－―‐~～]/g, '');
// 品目名の読み：漢字のかたまりを gomi-yomi.js の読みに置き換える（市のサイトから取ってきた品目にも使える）
let GOMI_YOMI;
function gomiYomi(name) {
  GOMI_YOMI ||= Object.fromEntries(GOMI_YOMI_TEXT.split(/\s+/).filter(Boolean).map(p => p.split(':')));
  const s = String(name).normalize('NFKC');
  return /[一-鿿々]/.test(s) ? s.replace(/[一-鿿々]+/g, k => GOMI_YOMI[k] || k) : '';
}
let GOMI_INDEX;
function gomiIndex() {
  if (!GOMI_INDEX) {
    GOMI_INDEX = gomiData().items.map(([n, c, note, y]) => ({ n, c, note, f: gomiFold(n), y: gomiFold(y || gomiYomi(n)), nf: gomiFold(note) }));
  }
  return GOMI_INDEX;
}
let SYN_FOLDED; // 使うときに作る（読み込みの時点では norm がまだない）
function gomiVariants(q) {
  SYN_FOLDED ||= GOMI_SYNONYMS.map(g => g.map(gomiFold));
  const out = new Set([q]);
  for (const g of SYN_FOLDED) {
    for (const w of g) {
      if (w && q.includes(w)) for (const o of g) if (o !== w) out.add(q.replace(w, o));
    }
  }
  return [...out];
}
const bigrams = s => { const b = new Set(); for (let i = 0; i < s.length - 1; i++) b.add(s.slice(i, i + 2)); return b; };
function gomiScoreWord(it, word) {
  let best = 0;
  for (const v of gomiVariants(word)) {
    if (!v) continue;
    let s = 0;
    if (it.f === v || it.y === v) s = 100;
    else if (it.f.startsWith(v) || it.y.startsWith(v)) s = 90;
    // 2文字以下が言葉の途中に当たるのは、たまたまのことが多い（くさ→リュック「サッ」ク）
    else if (it.f.includes(v) || it.y.includes(v)) {
      // 「蛍光灯のかさ」みたいに「の」の後ろなら言葉の頭やから当たりにする
      const atWord = [it.f, it.y].some(t => t.includes('の' + v));
      s = v.length <= 2 && !atWord ? 60 : 80;
    }
    else if (v.length >= 2 && it.nf.includes(v)) s = 30; // 出し方のポイントの中に出てくる
    else if (v.length >= 3) { // 似とる言葉（2文字ずつの重なり）
      const qb = bigrams(v);
      const hit = Math.max(...[it.f, it.y].map(t => { const tb = bigrams(t); let n = 0; qb.forEach(x => tb.has(x) && n++); return n / qb.size; }));
      if (hit >= 0.6) s = Math.round(40 * hit);
    }
    best = Math.max(best, s);
  }
  return best;
}
function gomiSearch(query) {
  const words = norm(query).split(/\s+/).map(gomiFold).filter(Boolean);
  if (!words.length) return [];
  const run = ws => gomiIndex()
    .map(it => ({ it, score: Math.min(...ws.map(w => gomiScoreWord(it, w))) }))
    .filter(r => r.score > 0);
  let hits = run(words);
  // 「ペットボトルのキャップ」みたいに「の」でつながっとって当たらんときは、分けて探す。
  // 捨てたいのは後ろ（キャップ）やから後ろを重く、前（ペットボトル）は関係ありそうなものとして軽く
  if (!hits.some(h => h.score >= 80)) {
    const parts = words.flatMap(w => w.split('の')).filter(p => p.length >= 2);
    if (parts.length > 1) {
      const seen = new Map(hits.map(h => [h.it, h.score]));
      parts.forEach((p, i) => {
        const weight = i === parts.length - 1 ? 0.95 : 0.7;
        for (const h of run([p])) seen.set(h.it, Math.max(seen.get(h.it) || 0, Math.round(h.score * weight)));
      });
      hits = [...seen].map(([it, score]) => ({ it, score }));
    }
  }
  return hits.sort((a, b) => b.score - a.score || a.it.f.length - b.it.f.length);
}
// よう迷うもの（押したら検索）
const GOMI_QUICK = ['電池', 'スプレー缶', 'キャップ', '布団', '傘', '電球', 'フライパン', '食用油', '発泡スチロール', 'ハンガー', '保冷剤', 'カイロ', '充電器', '植木鉢'];
const gomiChip = (c, big) => `<span class="gchip${big ? ' big' : ''}" style="--c:${GOMI_CATS[c]?.color || '#888'}">${esc(big ? GOMI_CATS[c]?.name || c : gomiName(c))}</span>`;
const gomiDay = date => `${md(parseYmd(date))}（${'日月火水木金土'[parseYmd(date).getDay()]}）`;
const kanaFold = s => norm(s).toLowerCase().replace(/[ァ-ヶ]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60));

function renderGomi(el) {
  const today = ymd(new Date());
  const tomorrow = ymd(addDays(new Date(), 1));
  if (!ui.gomiMonth) ui.gomiMonth = today.slice(0, 7);

  // これからの収集日（2週間）。祝日の注意だけの日も出す
  const upcoming = Array.from({ length: 14 }, (_, k) => ymd(addDays(new Date(), k)))
    .filter(d => { const g = gomiInfo(d); return g.codes.length || g.notes.length; });
  const predTag = g => (g.pred ? '<span class="gpred" title="曜日のきまりから出した予想">予想</span>' : '');
  const noteLine = g => (g.notes.length ? `<div class="gnote">⚠ ${esc(g.notes.join('。'))}</div>` : '');

  const dayCard = (label, date) => {
    const g = gomiInfo(date);
    return `
    <div class="gday${date === today ? ' today' : ''}">
      <div class="gday-label">${label}<small>${gomiDay(date)}</small>${predTag(g)}</div>
      ${g.codes.length ? g.codes.map(c => gomiChip(c, true)).join('') : '<p class="gnone">なし</p>'}
      ${noteLine(g)}
    </div>`;
  };

  el.innerHTML = `
    ${today > gomiLast() ? `<div class="callout">今は曜日のきまりから出した<b>予想</b>で表示しとる（市のカレンダーは${gomiDay(gomiLast())}まで）。市が新しいカレンダーを出しとったら、一番下の「市のサイトから最新を取ってくる」を押してくれや。</div>` : ''}
    <div class="gtoday">
      ${dayCard('今日', today)}
      ${dayCard('明日', tomorrow)}
    </div>
    <p class="hint gtime">⏰ 収集日の<b>朝8時30分まで</b>に、決まったごみ収集所へ。前の晩はあかん（カラスや放火）。</p>

    <section class="gsec">
      <h3 class="grp">🔍 これ何ごみ？</h3>
      <input type="search" id="gomiQuery" placeholder="品目名で検索（ひらがなでも。例：でんち、ふとん）" value="${esc(ui.gomiQuery || '')}" autocomplete="off">
      <div class="tag-bar gquick">${GOMI_QUICK.map(w => `<button type="button" class="chip" data-act="gomiQuick" data-q="${esc(w)}">${esc(w)}</button>`).join('')}</div>
      <div id="gomiResults"></div>
    </section>

    <section class="gsec">
      <h3 class="grp">📅 これからの2週間</h3>
      ${upcoming.length ? `<div class="gupcoming">${upcoming.map(d => { const g = gomiInfo(d); return `
        <div class="grow${d === today ? ' today' : ''}">
          <span class="gdate"><b>${'日月火水木金土'[parseYmd(d).getDay()]}</b>${md(parseYmd(d))}</span>
          <span class="gchips">${g.codes.map(c => gomiChip(c)).join('')}${predTag(g)}${noteLine(g)}</span>
        </div>`; }).join('')}</div>` : '<p class="empty">収集日がない</p>'}
    </section>

    <section class="gsec">
      <h3 class="grp">🗓 曜日のきまり <small>タップで出し方</small></h3>
      <div class="grules">${GOMI_ORDER.map(c => {
        const g = GOMI_CATS[c];
        const next = gomiNext(c, today);
        return `<button class="grule" style="--c:${g.color}" data-act="gomiGuide" data-c="${c}">
          <span class="grule-name">${esc(g.name)}</span>
          <span class="grule-when">${esc(gomiWhen(c))}</span>
          <span class="grule-next">${next ? '次は ' + gomiDay(next) : ''}</span>
        </button>`;
      }).join('')}</div>
    </section>

    <section class="gsec">
      <h3 class="grp">カレンダー</h3>
      <div id="gomiCal"></div>
    </section>

    <section class="gsec">
      <h3 class="grp">📌 出すときのきまり</h3>
      <div class="card gcard">
        <ul class="glist">
          <li>収集日の<b>朝8時30分まで</b>に出す</li>
          <li>自治会で決まっとる<b>ごみ収集所</b>に出す（よその地区の収集所はあかん）</li>
          <li>指定袋：<span class="gbag" style="--c:#e5484d">燃やす＝赤</span> <span class="gbag" style="--c:#c99400">不燃＝黄</span> <span class="gbag" style="--c:#30a46c">資源物＝緑</span>（資源物は全部同じ緑の袋。種類ごとに袋を分ける）</li>
          <li>特定品目は<b>透明か半透明の袋</b>（指定袋なし）</li>
          <li><b>不燃ごみ</b>と<b>資源物J（プラ）</b>は袋に名前を書く</li>
          <li>1袋10kgまで、1回5袋まで</li>
          <li>生ごみは水をよう切る</li>
        </ul>
        <p class="hint">指定袋（1枚）：大45L 20円・小30L 15円・極小20L 15円。<b>令和9年10月から</b>大35円・小20円になる。スーパーやコンビニで売っとる。</p>
      </div>
    </section>

    <section class="gsec">
      <h3 class="grp">🛋 粗大ごみ・家電</h3>
      <details class="card gcard">
        <summary><b>粗大ごみ</b>（指定袋に入らん・口が結べんもの）</summary>
        <ul class="glist">
          <li>須屋は <b>セイブクリーン</b> に申し込む：<a href="tel:0120812583">0120-812-583</a>（<a href="http://savegr.co.jp/entry/bulky/" target="_blank" rel="noopener">ネット受付</a>）</li>
          <li>月末までに申し込んだら、<b>翌月の第2月・火曜</b>に家まで取りに来る</li>
          <li>粗大ごみステッカー（市収入証紙・1枚500円）をコンビニやドラッグストアで買って貼る
            <br>30kg未満のもの：500円（1枚）／ソファー・ベッド・タンス・食卓・電子レンジ・30kg以上のもの：1,000円（2枚）</li>
          <li>当日の朝8時30分までに、庭先など道をふさがん所に出す</li>
          <li>自分で持ち込むなら：燃えるものは<b>クリーンの森合志</b>（<a href="tel:0962480330">096-248-0330</a>）、燃えんもの・資源物は<b>環境美化センター</b>（<a href="tel:0962931222">096-293-1222</a>）。平日8:30〜12:00、13:00〜17:00、10kgごとに100円</li>
        </ul>
      </details>
      <details class="card gcard">
        <summary><b>エアコン・テレビ・冷蔵庫・洗濯機</b>（家電リサイクル）</summary>
        <ul class="glist">
          <li>買い替えなら、買う店に引き取ってもらうのが一番楽</li>
          <li>市の業者（須屋はセイブクリーン）に頼むなら：郵便局で<b>家電リサイクル券</b>を買う ＋ 粗大ごみステッカーを貼る
            <br>エアコン本体1,000円・室外機1,500円／テレビ15型以下1,500円・16型以上2,500円／冷蔵庫170L以下1,500円・171L以上3,000円／洗濯機・乾燥機1,500円</li>
          <li>リサイクル券の金額は <a href="tel:0120319640">家電リサイクル券センター 0120-319640</a></li>
        </ul>
      </details>
      <details class="card gcard">
        <summary><b>引っ越しや大掃除でいっぱい出るとき</b></summary>
        <ul class="glist">
          <li>収集所に出せるのは1回5袋まで。それ以上は自分で持ち込むか、市の許可業者に頼む</li>
        </ul>
      </details>
    </section>

    <section class="gsec">
      <h3 class="grp">📍 拠点収集（須屋市民センター）</h3>
      <div class="card gcard">
        <ul class="glist">
          <li><b>廃蛍光管</b>：5・8・11・2月の第4火曜（その日の朝7時〜夜9時）。元の箱か新聞紙で包んで回収箱へ</li>
          <li><b>てんぷら油</b>（サラダ油・ごま油・オリーブオイルなど、常温で液体のもの）：<b>いつでも</b>。ペットボトルとかに入れて回収箱へ。固めた油は燃やすごみ</li>
        </ul>
      </div>
    </section>

    <section class="gsec">
      <h3 class="grp">☎ わからんとき</h3>
      <div class="card gcard">
        <ul class="glist">
          <li>合志市 環境衛生課：<a href="tel:0962481202">096-248-1202</a>（平日 8:30〜17:15）</li>
          <li><a href="https://www.city.koshi.lg.jp/kiji00320583/index.html" target="_blank" rel="noopener">冊子「ごみの分け方・出し方」</a>・<a href="https://www.city.koshi.lg.jp/dynamic/cal_recycle/pub/default.aspx?c_id=47&lmst=1&smst=4" target="_blank" rel="noopener">市のごみカレンダー（地区4）</a></li>
        </ul>
      </div>
    </section>

    <section class="gsec">
      <h3 class="grp">🔄 ごみ出し情報の更新</h3>
      <div class="card gcard">
        <p>今入っとるのは <b>${gomiDay(gomiFirst())}〜${gomiDay(gomiLast())}</b> の市のカレンダーと、分別表 ${gomiData().items.length} 品目。
          ${gomiData().info ? `<br><small>${esc(new Date(gomiData().info.at).toLocaleDateString('ja-JP'))} に市のサイトから取ってきた</small>` : ''}</p>
        <p class="hint">それより先は曜日のきまりと祝日から出した「予想」。市が新しい年度のカレンダーを出したら（だいたい3〜4月）、年に1回これを押してくれや。2人とも新しいのに変わるで。</p>
        <button class="btn primary" data-act="gomiUpdate"${conf.url ? '' : ' disabled'}>市のサイトから最新を取ってくる</button>
        ${conf.url ? '<p class="hint">1分くらいかかる。</p>' : '<p class="hint">※設定で「共有（スプレッドシート）」につないだら使える。</p>'}
      </div>
    </section>`;
  renderGomiSearch();
  renderGomiCal();
}

// ---- これ何ごみ？ ----
function renderGomiSearch() {
  const box = $('#gomiResults');
  if (!box) return;
  if (!norm(ui.gomiQuery)) { box.innerHTML = ''; return; }
  const today = ymd(new Date());
  const hits = gomiSearch(ui.gomiQuery);
  const exact = hits.filter(h => h.score >= 80);
  const near = hits.filter(h => h.score < 80);
  // 名前に当たったのが少ないときは、関係ありそうなもの・似とるものも出す
  const shown = [...exact.slice(0, 30), ...(exact.length < 8 ? near.slice(0, 12 - Math.min(exact.length, 8)) : [])];
  const card = ({ it }) => {
    const next = GOMI_CATS[it.c] && !GOMI_CATS[it.c].list ? gomiNext(it.c, today) : null;
    return `<div class="gitem">
      <div class="gitem-head"><b>${esc(it.n)}</b>${gomiChip(it.c)}</div>
      ${next ? `<div class="gitem-next">次に出せるのは <b>${gomiDay(next)}</b></div>` : ''}
      ${it.note ? `<div class="gitem-note">${esc(it.note).replace(/\n/g, '<br>')}</div>` : ''}
    </div>`;
  };
  const exactShown = shown.filter(h => h.score >= 80);
  const nearShown = shown.filter(h => h.score < 80);
  box.innerHTML = shown.length ? `
    ${exactShown.length ? `<p class="hint">${exact.length} 件${exact.length > 30 ? '（上から30件）' : ''}</p>${exactShown.map(card).join('')}` : ''}
    ${nearShown.length ? `<p class="hint gnear">${exactShown.length ? 'ほかに関係ありそうなもの' : 'ぴったりのはなかった。近いのはこれ'}</p>${nearShown.map(card).join('')}` : ''}`
    : `<p class="empty">見つからんかった。別の言い方で試すか、下の「曜日のきまり」から種類を選ぶと、その分け方の品目が全部見られるで。</p>`;
}

// ---- 月のカレンダー ----
function renderGomiCal() {
  const box = $('#gomiCal');
  if (!box) return;
  const [y, m] = ui.gomiMonth.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const today = ymd(new Date());
  const minM = today.slice(0, 7) < gomiFirst().slice(0, 7) ? today.slice(0, 7) : gomiFirst().slice(0, 7);
  const cells = [];
  let anyPred = false;
  for (let i = 0; i < first.getDay(); i++) cells.push('<div class="gc empty"></div>');
  for (let d = 1; d <= new Date(y, m, 0).getDate(); d++) {
    const date = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dow = new Date(y, m - 1, d).getDay();
    const g = gomiInfo(date);
    if (g.pred) anyPred = true;
    cells.push(`<button class="gc${date === today ? ' today' : ''}${date === ui.gomiSel ? ' sel' : ''}${dow === 0 || isHoliday(date) ? ' sun' : dow === 6 ? ' sat' : ''}${g.pred ? ' pred' : ''}" data-act="gomiSel" data-date="${date}">
      <span>${d}${g.notes.length ? '<sup>⚠</sup>' : ''}</span><span class="gdots">${g.codes.map(c => `<i style="--c:${GOMI_CATS[c].color}"></i>`).join('')}</span></button>`);
  }
  const sel = ui.gomiSel && ui.gomiSel.startsWith(ui.gomiMonth) ? ui.gomiSel : null;
  const sg = sel && gomiInfo(sel);
  box.innerHTML = `
    <div class="card gcalcard">
      <div class="gcal-nav">
        <button class="icon-btn small" data-act="gomiMonth" data-d="-1"${ui.gomiMonth <= minM ? ' disabled' : ''} aria-label="前の月">‹</button>
        <b>${y}年${m}月</b>
        <button class="icon-btn small" data-act="gomiMonth" data-d="1" aria-label="次の月">›</button>
      </div>
      ${anyPred ? '<p class="hint gpred-note">この月は曜日のきまりから出した<b>予想</b>（市のカレンダーが出たら入れ替えるで）</p>' : ''}
      <div class="gcal">${'日月火水木金土'.split('').map((w, i) => `<div class="gw${i === 0 ? ' sun' : i === 6 ? ' sat' : ''}">${w}</div>`).join('')}${cells.join('')}</div>
      ${sel ? `<div class="gsel"><b>${gomiDay(sel)}</b> ${sg.codes.length ? sg.codes.map(c => gomiChip(c)).join('') : '収集なし'}${sg.pred ? '<span class="gpred">予想</span>' : ''}${sg.notes.length ? `<div class="gnote">⚠ ${esc(sg.notes.join('。'))}</div>` : ''}</div>`
        : '<p class="hint">日付を押したら、その日のごみが出るで</p>'}
      <div class="glegend">${GOMI_ORDER.map(c => `<span><i style="--c:${GOMI_CATS[c].color}"></i>${esc(gomiName(c))}</span>`).join('')}</div>
    </div>`;
}

// ---- 種類ごとの出し方（シート）----
function openGomiGuide(c) {
  const g = GOMI_CATS[c];
  const today = ymd(new Date());
  const next = gomiNext(c, today, 4);
  const list = gomiData().items.filter(it => it[1] === c).map(it => it[0]);
  openSheet(`
    <div class="sheet-body">
      <h2 class="gguide-title" style="--c:${g.color}">${esc(g.name)}</h2>
      <p class="sub">${esc(gomiWhen(c))} ・ ${esc(g.bag)}</p>
      ${next.length ? `<div class="field">次の収集日<div class="gnext">${next.map(d => `<span${gomiInData(d) ? '' : ' class="pred"'}>${gomiDay(d)}${gomiInData(d) ? '' : '<small>予想</small>'}</span>`).join('')}</div></div>` : ''}
      <div class="field">出せるもの<p class="gguide-items">${esc(g.items)}</p></div>
      <div class="field">気をつけること<ul class="glist">${g.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>
      ${list.length ? `<details class="field glist-all"><summary>この分け方の品目（市の表で ${list.length} 件）</summary><p>${list.map(esc).join('・')}</p></details>` : ''}
      <div class="sheet-actions"><span class="spacer"></span><button class="btn primary" data-act="close">閉じる</button></div>
    </div>`);
}

const gomiActions = {
  gomiGuide: b => openGomiGuide(b.dataset.c),
  gomiSel: b => { ui.gomiSel = b.dataset.date; renderGomiCal(); },
  gomiQuick: b => {
    ui.gomiQuery = b.dataset.q;
    const inp = $('#gomiQuery');
    if (inp) inp.value = ui.gomiQuery;
    renderGomiSearch();
  },
  gomiMonth: b => {
    const [y, m] = ui.gomiMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + Number(b.dataset.d), 1);
    ui.gomiMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    renderGomiCal();
  },
  // 市のサイトから最新を取ってくる（Apps Script に取りに行ってもらう）
  gomiUpdate: async b => {
    if (!conf.url) return;
    b.disabled = true;
    b.textContent = '取ってきよる…（1分くらい）';
    try {
      const j = await api({ action: 'gomiUpdate' });
      if (!j.gomi) throw new Error('Apps Script が古いみたいや。最新の Code.gs に貼り替えて、デプロイし直してくれや');
      gomiSetFetched(j.gomi);
      toast(`${gomiDay(j.info.from)}〜${gomiDay(j.info.to)} のカレンダーと ${j.info.count} 品目を取ってきた`);
      flush(); // 相手の端末にも「新しいのがあるで」が伝わる（cfg:gomi）
    } catch (e) {
      alert('取ってこれんかった：' + e.message);
    }
    render(true);
  },
};

// 相手が更新しとったら（cfg:gomi の日付が変わっとったら）、保存してある分を読み直す
let gomiFetching = false;
async function gomiMaybeFetch() {
  const info = data['cfg:gomi'];
  if (!info || !conf.url || gomiFetching || gomiData().info?.at === info.at) return;
  gomiFetching = true;
  try {
    const j = await api({ action: 'gomiGet' });
    if (j.gomi?.dates) {
      gomiSetFetched(j.gomi);
      if (ui.view === 'gomi') render();
    }
  } catch { /* 次の同期でまた試す */ } finally {
    gomiFetching = false;
  }
}
