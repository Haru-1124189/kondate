/** @OnlyCurrentDoc */  // このスプレッドシートだけに権限を絞る
/**
 * こんだて — 同期用 Google Apps Script
 *
 * 使い方（くわしくは README）:
 *   1. 新しい Google スプレッドシートを作る
 *   2. 拡張機能 → Apps Script を開き、このファイルの中身をまるごと貼り付ける
 *   3. 下の PASSWORD の行だけ、好きな合言葉に変えて保存
 *   4. デプロイ → 新しいデプロイ → 種類「ウェブアプリ」
 *        次のユーザーとして実行: 自分
 *        アクセスできるユーザー: 全員
 *   5. 出てきた URL（…/exec）と合言葉をアプリの設定画面に入れる
 */

const PASSWORD = 'ここを合言葉に変える';
const SHEET_NAME = 'data';

function doGet() {
  return out_({ ok: true, app: 'kondate' });
}

function doPost(e) {
  // 途中でエラーになっても Google のエラー画面やなく JSON で返す（アプリ側で「Failed to fetch」にならんように）
  try {
    return handle_(e);
  } catch (err) {
    return out_({ ok: false, error: 'スクリプトでエラー：' + (err && err.message || err) });
  }
}

function handle_(e) {
  let req;
  try {
    req = JSON.parse(e.postData.contents);
  } catch (err) {
    return out_({ ok: false, error: 'bad request' });
  }
  // 合言葉が初期のままなら止める（「ここを合言葉に変える」を一括置換しても巻き込まれんよう、頭の数文字だけで見る）
  if (/^ここを合言/.test(PASSWORD)) return out_({ ok: false, error: 'Code.gs の PASSWORD 変えてくれや' });
  if (req.key !== PASSWORD) return out_({ ok: false, error: 'auth' });

  // ごみ出し情報：市のサイトから取ってくる／保存してある分を渡す
  if (req.action === 'gomiUpdate') return out_(gomiUpdate_());
  if (req.action === 'gomiGet') return out_({ ok: true, gomi: gomiLoad_() });

  // 2人が同時に書くとシートが壊れるので順番待ち。空かんかったら「混んどる」で返す（アプリがあとで送り直す）
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return out_({ ok: false, error: '混んどる' });
  try {
    const sh = sheet_();
    const items = req.action === 'put' ? write_(sh, req.ops || []) : read_(sh);
    return out_({ ok: true, items: items });
  } finally {
    lock.releaseLock();
  }
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.getRange(1, 1, 1, 4).setValues([['key', 'value', '更新日時', '内容（見る用）']]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange('A:B').setNumberFormat('@'); // 数字や日付に勝手に変換されないように
    sh.setColumnWidth(2, 120);
    sh.setColumnWidth(4, 400);
  }
  return sh;
}

function read_(sh) {
  const items = {};
  const n = sh.getLastRow() - 1;
  if (n < 1) return items;
  sh.getRange(2, 1, n, 2).getValues().forEach(function (r) {
    if (!r[0]) return;
    try { items[r[0]] = JSON.parse(r[1]); } catch (err) { /* 壊れた行は無視 */ }
  });
  return items;
}

// 全部の行をいっぺんに読んで、手元で書き換えて、いっぺんに書き戻す
// （1行ずつ書くと何百件のときにえらい時間がかかって、相手の送信が順番待ちで失敗する）
function write_(sh, ops) {
  // 同じキーへの操作は最後のものだけ使う
  const latest = {};
  ops.forEach(function (op) { if (op && op.k) latest[op.k] = op.v; });

  const n = sh.getLastRow() - 1;
  const rows = n > 0 ? sh.getRange(2, 1, n, 4).getValues() : [];
  const index = {};
  rows.forEach(function (r, i) { if (r[0]) index[r[0]] = i; });

  const now = new Date();
  Object.keys(latest).forEach(function (k) {
    const v = latest[k];
    if (v === null || v === undefined) {
      if (k in index) rows[index[k]] = null;
      return;
    }
    const row = [k, JSON.stringify(v), now, describe_(k, v)];
    if (k in index) rows[index[k]] = row;
    else { index[k] = rows.length; rows.push(row); }
  });

  const out = rows.filter(function (r) { return r && r[0]; });
  if (n > 0) sh.getRange(2, 1, n, 4).clearContent();
  if (out.length) sh.getRange(2, 1, out.length, 4).setValues(out);

  // 書いた内容からそのまま返す（読み直さんで済む）
  const items = {};
  out.forEach(function (r) {
    try { items[r[0]] = JSON.parse(r[1]); } catch (err) { /* 壊れた行は無視 */ }
  });
  return items;
}

// スプレッドシートを直接見たときに分かりやすいように
function describe_(k, v) {
  try {
    if (k.indexOf('rcp:') === 0) {
      return '【' + (v.cat || '') + '】' + v.name + '：' + (v.ings || []).map(function (i) { return i.n + (i.a ? ' ' + i.a : ''); }).join('、');
    }
    if (k.indexOf('meal:') === 0) {
      return k.slice(5) + ' 夕食：' + (v.dishes || []).map(function (d) { return d.t; }).join('・') + (v.note ? '（' + v.note + '）' : '');
    }
    if (k.indexOf('ext:') === 0) return '買い物に追加：' + v.n;
    if (k.indexOf('chk:') === 0) return v === 'h' ? '家にある' : v === 0 ? '買う' : '買った';
    if (k.indexOf('stp:') === 0) return 'いつも家にある：' + v.n;
    if (k === 'cfg:gomi') return 'ごみ出し情報を市のサイトから取得：' + v.from + '〜' + v.to + '（' + v.count + '品目）';
  } catch (err) { /* 説明が作れなくても保存はする */ }
  return '';
}

// ============================================================
// ごみ出し情報（合志市 収集地区4：須屋など）
//   アプリから直接は市のサイトを読めん（ブラウザの決まり）ので、ここで代わりに取ってくる。
//   取ってきた分は「gomi」シートに保存して、アプリの「cfg:gomi」に取った日を書く（相手の端末もそれを見て読み直す）
// ============================================================
const CITY = 'https://www.city.koshi.lg.jp/dynamic';
const GOMI_DISTRICT = 4;
const GOMI_CAL_CODE = {
  '燃やすごみ': 'moyasu', '不燃ごみ': 'funen', '特定品目': 'tokutei', '廃蛍光管': 'keikou', '廃蛍光管※拠点収集': 'keikou',
  '資源物A（ビン・カン類）': 'A', '資源物A（ビン・缶）': 'A',
  '資源物C（新聞紙・折込チラシ）': 'C', '資源物C（新聞紙・チラシ）': 'C',
  '資源物D（雑誌・本・その他の紙）': 'D', '資源物D（雑誌・その他の紙）': 'D',
  '資源物E（布類）': 'E', '資源物F（段ボール）': 'F', '資源物G（牛乳パック類）': 'G',
  '資源物H（ペットボトル）': 'H', '資源物J（容器包装プラスチック等）': 'J',
};
const GOMI_ITEM_CODE = {
  '燃やすごみ': 'moyasu', '不燃ごみ': 'funen', '特定品目': 'tokutei',
  '資源物A': 'A', '資源物C': 'C', '資源物D': 'D', '資源物E': 'E', '資源物F': 'F', '資源物G': 'G', '資源物H': 'H', '資源物J': 'J',
  '粗大ごみ（不燃性）': 'sodai', '粗大ごみ（可燃性）': 'sodai', '粗大ごみ（家電リサイクル）': 'kaden',
  '適用処理困難物': 'konnan', '廃蛍光管（拠点回収)': 'keikou', '廃蛍光管（拠点回収）': 'keikou', '廃食用油（拠点回収）': 'oil',
};

function gomiFetch_(url) {
  const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error('市のサイトから取れんかった（' + res.getResponseCode() + '）');
  Utilities.sleep(300); // 市のサーバーに負担をかけんように
  return res.getContentText('UTF-8');
}
function gomiDecode_(s) {
  return s.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/[ \t]+/g, ' ').replace(/\n\s*/g, '\n').trim();
}

function gomiScrape_() {
  const pad = function (n) { return ('0' + n).slice(-2); };
  // カレンダー：今月から、まだ出とらん月が来るまで（最大14か月）
  const dates = {};
  const now = new Date();
  for (let i = 0; i < 14; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const y = d.getFullYear(), m = d.getMonth() + 1;
    const html = gomiFetch_(CITY + '/cal_recycle/pub/default.aspx?c_id=47&yy=' + y + '&mm=' + m + '&lmst=1&smst=' + GOMI_DISTRICT);
    let found = 0;
    html.split(/<td [^>]*class="gomiCal[^"]*"/).slice(1).forEach(function (cell) {
      const body = cell.split('</td>')[0];
      const day = body.match(/<strong>(\d+)<\/strong>/);
      const alts = [];
      body.replace(/alt="([^"]+)"/g, function (_, a) { alts.push(a); return _; });
      if (!day || !alts.length) return;
      dates[y + '-' + pad(m) + '-' + pad(+day[1])] = alts.map(function (a) { return GOMI_CAL_CODE[a] || a; });
      found++;
    });
    if (!found) break;
  }
  // 分別表：全ページ
  const items = [];
  for (let pg = 1; pg <= 80; pg++) {
    const html = gomiFetch_(CITY + '/word_l/pub/default.aspx?c_id=45&pg=' + pg);
    const re = /<td class="name_wordL">([\s\S]*?)<\/td>\s*<td class="bunrui_wordL">([\s\S]*?)<\/td>\s*<td class="setsumei_wordL">([\s\S]*?)<\/td>/g;
    const before = items.length;
    let m;
    while ((m = re.exec(html))) {
      const cat = gomiDecode_(m[2]);
      items.push([gomiDecode_(m[1]), GOMI_ITEM_CODE[cat] || cat, gomiDecode_(m[3])]);
    }
    const total = +((html.match(/全(\d+)件/) || [])[1] || 0);
    if (items.length === before || (total && items.length >= total)) break;
  }
  return { dates: dates, items: items };
}

function gomiUpdate_() {
  const g = gomiScrape_(); // 時間がかかる（1分くらい）ので、ロックの外でやる
  const keys = Object.keys(g.dates).sort();
  if (!keys.length) return { ok: false, error: '市のカレンダーが読めんかった（サイトの作りが変わったかも）' };
  if (g.items.length < 100) return { ok: false, error: '市の分別表が読めんかった（サイトの作りが変わったかも）' };
  const info = { at: new Date().toISOString(), from: keys[0], to: keys[keys.length - 1], days: keys.length, count: g.items.length };
  g.info = info;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return { ok: false, error: '混んどる。もう一回押してくれや' };
  try {
    gomiSave_(g);
    write_(sheet_(), [{ k: 'cfg:gomi', v: info }]);
  } finally {
    lock.releaseLock();
  }
  return { ok: true, info: info, gomi: g };
}

// 1つのセルには5万文字までしか入らんので、分けて入れる
function gomiSave_(g) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName('gomi') || ss.insertSheet('gomi');
  const json = JSON.stringify(g);
  const rows = [];
  for (let i = 0; i < json.length; i += 40000) rows.push([json.slice(i, i + 40000)]);
  sh.clear();
  sh.getRange(1, 1, rows.length, 1).setNumberFormat('@').setValues(rows);
}
function gomiLoad_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('gomi');
  if (!sh || sh.getLastRow() < 1) return null;
  const json = sh.getRange(1, 1, sh.getLastRow(), 1).getValues().map(function (r) { return r[0]; }).join('');
  try { return JSON.parse(json); } catch (err) { return null; }
}
