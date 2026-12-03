'use strict';
// ============================================================
// ごみ出し（合志市 収集地区4：須屋・南陽・南須屋・堀川・榎ノ本・東須屋 など）
//   収集日と品目の分別は gomi-data.js（tools/update-gomi.mjs で市のサイトから作る）
//   出し方の説明は、市の冊子「ごみの分け方・出し方（令和8年4月〜）」と市HPから
// ============================================================

const GOMI_CATS = {
  moyasu: { name: '燃やすごみ', color: '#e5484d', when: '毎週 月・木曜', bag: '赤の指定袋',
    items: '台所ごみ・紙くず・汚れた紙・ビニールやラップ・ゴム製品・CD/DVD・タッパーやポリ容器・プラのおもちゃ・紙おむつ・革製品・中綿入りの服や下着・内側がアルミの紙パック・固めた食用油・木の枝',
    notes: ['生ごみは水をよう切る', '木や枝は直径10cm以内、長さ50cm以内に切る', '金属はできるだけ外す'] },
  J: { name: '資源物J（プラ容器包装）', short: 'プラ容器', color: '#12a594', when: '毎週 水曜', bag: '緑の指定袋（名前を書く）',
    items: 'プラマークの容器や袋（たれ・ドレッシングの容器、洗剤・シャンプーの容器、お菓子や冷凍食品の袋）・発泡スチロール・トレイ・果物のネット・プチプチ・ペットボトルのふたとラベル',
    notes: ['袋に名前を書く', '汚れは軽く洗い流す。マヨネーズのチューブや油の容器はよう洗って乾かす', '洗っても落ちんもの、プラマークのないもの、ポリバケツみたいな硬いプラは燃やすごみ'] },
  A: { name: '資源物A（ビン・カン）', short: 'ビン・カン', color: '#3e63dd', when: '毎月 第1火曜', bag: '緑の指定袋',
    items: 'ジュースや缶詰の缶・お菓子の缶・食用油の缶（4L未満）・ジュースやビール、化粧品のビン',
    notes: ['中を水洗いして乾かす', '缶はつぶさん', 'ビンの金属のふたは不燃ごみ', '4L以上の缶と、梅酒用の厚いビンは不燃ごみ', 'スプレー缶は特定品目（ここに出したら持っていってもらえん）'] },
  H: { name: '資源物H（ペットボトル）', short: 'ペットボトル', color: '#0797b9', when: '毎月 第3火曜', bag: '緑の指定袋',
    items: 'ペットボトルのマークがある飲み物・醤油・みりんなどのボトル',
    notes: ['ふたとラベルは外して資源物J', '中を水洗いして乾かす', 'つぶして出してええ'] },
  C: { name: '資源物C（新聞・チラシ）', short: '新聞・チラシ', color: '#5b5bd6', when: '毎月 第4火曜', bag: '緑の指定袋',
    items: '新聞紙・折込チラシ',
    notes: ['雨の日は次の回に出すか、濡れんようにする（濡れたら資源にならん）'] },
  D: { name: '資源物D（雑誌・本・紙）', short: '雑誌・本・紙', color: '#30a46c', when: '毎月 第4火曜', bag: '緑の指定袋',
    items: '雑誌・本・カタログ・包装紙・お菓子の箱・はがきなど、名刺より大きい紙',
    notes: ['食べ物で汚れた紙は燃やすごみ', '雨の日は次の回に出すか、濡れんようにする'] },
  E: { name: '資源物E（布類）', short: '布類', color: '#8e4ec6', when: '毎月 第2金曜', bag: '緑の指定袋',
    items: '服・毛布',
    notes: ['革・ビニール・中綿入りのもの、布団、下着は燃やすごみ', 'ファスナーやボタンは付いたままでええ', '雨の日は次の回に出すか、濡れんようにする'] },
  F: { name: '資源物F（段ボール）', short: '段ボール', color: '#e5700f', when: '毎月 第2金曜', bag: '緑の指定袋',
    items: '段ボール',
    notes: ['たたんで指定袋に入れる', '袋に入らんかったら粗大ごみ', '雨の日は次の回に出すか、濡れんようにする'] },
  G: { name: '資源物G（牛乳パック）', short: '牛乳パック', color: '#0b84d6', when: '毎月 第2金曜', bag: '緑の指定袋',
    items: '牛乳パック・ジュースなどの紙パック',
    notes: ['洗って、はさみで切り開いて、乾かす', '内側がアルミのものは燃やすごみ', 'できればスーパーの回収箱へ'] },
  funen: { name: '不燃ごみ', color: '#c99400', when: '毎月 第2水曜', bag: '黄の指定袋（名前を書く）',
    items: 'ガラス・茶碗や皿・植木鉢・ビンの金属のふた・傘・鍋・やかん・包丁・針金ハンガー・ガスコンロ・電子レンジ・炊飯器・携帯電話・パソコン・白熱電球やLED電球',
    notes: ['袋に名前を書く', '割れ物や刃物は紙で包んで「きけん」と書く', '小さい家電の電池や燃料は抜く（電池は特定品目）', '袋に入らんものは粗大ごみ', 'パソコンのデータは自分で消しとく'] },
  tokutei: { name: '特定品目', color: '#d6409f', when: '毎月 第2水曜（不燃ごみと同じ日）', bag: '透明か半透明の袋（品目ごとに分ける）',
    items: '電池（乾電池・ボタン電池・充電池・モバイルバッテリー）・電池が外せん充電式の小さい家電（電子タバコ・電動歯ブラシ・ワイヤレスイヤホン・ハンディ扇風機など）・スプレー缶・カセットボンベ・ライター・チャッカマン・水銀体温計・水銀血圧計・練り朱肉',
    notes: ['品目ごとに別々の透明な袋に入れる（指定袋はない）', '不燃ごみの黄色い袋とは別にして出す（別の車で集める）', '電池は両方の端にセロハンテープを貼る', 'スプレー缶とガス缶は、火の気のない外で中身を空にする（穴あけは要らん）。キャップは資源物J', 'ライターは使い切る', '水銀体温計は新聞紙で包む。割れたら「きけん」と書く', '塗料スプレー、車のオイルスプレー、車やバイクのバッテリーは出せん'] },
  keikou: { name: '廃蛍光管', color: '#a5508e', when: '5・8・11・2月の第4火曜（拠点）', bag: '元の箱か新聞紙で包む',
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

const gomiOn = date => GOMI_DATES[date] || [];
const gomiLast = () => Object.keys(GOMI_DATES).sort().pop();
function gomiNext(code, from) {
  return Object.keys(GOMI_DATES).sort().find(d => d >= from && GOMI_DATES[d].includes(code));
}
const gomiName = c => (GOMI_CATS[c]?.short || GOMI_CATS[c]?.name || c);
const gomiChip = (c, big) => `<span class="gchip${big ? ' big' : ''}" style="--c:${GOMI_CATS[c]?.color || '#888'}">${esc(big ? GOMI_CATS[c]?.name || c : gomiName(c))}</span>`;
const gomiDay = date => `${md(parseYmd(date))}（${'日月火水木金土'[parseYmd(date).getDay()]}）`;
const kanaFold = s => norm(s).toLowerCase().replace(/[ァ-ヶ]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60));

function renderGomi(el) {
  const today = ymd(new Date());
  const tomorrow = ymd(addDays(new Date(), 1));
  if (!ui.gomiMonth) ui.gomiMonth = today.slice(0, 7);
  const outOfData = today > gomiLast();

  // これからの収集日（2週間）
  const upcoming = Array.from({ length: 14 }, (_, k) => ymd(addDays(new Date(), k))).filter(d => gomiOn(d).length);

  const dayCard = (label, date) => `
    <div class="gday${date === today ? ' today' : ''}">
      <div class="gday-label">${label}<small>${gomiDay(date)}</small></div>
      ${gomiOn(date).length ? gomiOn(date).map(c => gomiChip(c, true)).join('') : '<p class="gnone">なし</p>'}
    </div>`;

  el.innerHTML = `
    ${outOfData ? `<div class="callout">この先のカレンダーがまだ入っとらん（${gomiDay(gomiLast())}まで）。市のカレンダーが新しくなったら更新するで。<a href="https://www.city.koshi.lg.jp/dynamic/cal_recycle/pub/default.aspx?c_id=47&lmst=1&smst=4" target="_blank" rel="noopener">市のカレンダー</a></div>` : ''}
    <div class="gtoday">
      ${dayCard('今日', today)}
      ${dayCard('明日', tomorrow)}
    </div>
    <p class="hint gtime">⏰ 収集日の<b>朝8時30分まで</b>に、決まったごみ収集所へ。前の晩はあかん（カラスや放火）。</p>

    <section class="gsec">
      <h3 class="grp">🔍 これ何ごみ？</h3>
      <input type="search" id="gomiQuery" placeholder="品目名で検索（例：電池、フライパン、ふとん）" value="${esc(ui.gomiQuery || '')}" autocomplete="off">
      <div id="gomiResults"></div>
    </section>

    <section class="gsec">
      <h3 class="grp">📅 これからの2週間</h3>
      ${upcoming.length ? `<div class="gupcoming">${upcoming.map(d => `
        <div class="grow${d === today ? ' today' : ''}">
          <span class="gdate"><b>${'日月火水木金土'[parseYmd(d).getDay()]}</b>${md(parseYmd(d))}</span>
          <span class="gchips">${gomiOn(d).map(c => gomiChip(c)).join('')}</span>
        </div>`).join('')}</div>` : '<p class="empty">データがない</p>'}
    </section>

    <section class="gsec">
      <h3 class="grp">🗓 曜日のきまり <small>タップで出し方</small></h3>
      <div class="grules">${GOMI_ORDER.map(c => {
        const g = GOMI_CATS[c];
        const next = gomiNext(c, today);
        return `<button class="grule" style="--c:${g.color}" data-act="gomiGuide" data-c="${c}">
          <span class="grule-name">${esc(g.name)}</span>
          <span class="grule-when">${esc(g.when)}</span>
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
        <p class="hint">収集日は ${gomiDay(Object.keys(GOMI_DATES).sort()[0])}〜${gomiDay(gomiLast())} の分が入っとる（合志市のサイトから取ってきたもの）。</p>
      </div>
    </section>`;
  renderGomiSearch();
  renderGomiCal();
}

// ---- これ何ごみ？ ----
function renderGomiSearch() {
  const box = $('#gomiResults');
  if (!box) return;
  const q = kanaFold(ui.gomiQuery || '');
  if (!q) { box.innerHTML = ''; return; }
  const today = ymd(new Date());
  const hits = GOMI_ITEMS.filter(([n]) => kanaFold(n).includes(q))
    .sort((a, b) => kanaFold(a[0]).indexOf(q) - kanaFold(b[0]).indexOf(q) || a[0].length - b[0].length);
  box.innerHTML = hits.length ? `
    <p class="hint">${hits.length} 件${hits.length > 30 ? '（上から30件）' : ''}</p>
    ${hits.slice(0, 30).map(([n, c, note]) => {
      const next = GOMI_CATS[c] && !GOMI_CATS[c].list ? gomiNext(c, today) : null;
      return `<div class="gitem">
        <div class="gitem-head"><b>${esc(n)}</b>${gomiChip(c)}</div>
        ${next ? `<div class="gitem-next">次に出せるのは <b>${gomiDay(next)}</b></div>` : ''}
        ${note ? `<div class="gitem-note">${esc(note).replace(/\n/g, '<br>')}</div>` : ''}
      </div>`;
    }).join('')}` : `<p class="empty">見つからんかった。市の表は漢字が多いから、漢字やカタカナでも試してくれや（例：でんち→電池、なべ→鍋）</p>`;
}

// ---- 月のカレンダー ----
function renderGomiCal() {
  const box = $('#gomiCal');
  if (!box) return;
  const [y, m] = ui.gomiMonth.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const today = ymd(new Date());
  const keys = Object.keys(GOMI_DATES).sort();
  const minM = keys[0].slice(0, 7), maxM = keys.at(-1).slice(0, 7);
  const cells = [];
  for (let i = 0; i < first.getDay(); i++) cells.push('<div class="gc empty"></div>');
  for (let d = 1; d <= new Date(y, m, 0).getDate(); d++) {
    const date = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dow = new Date(y, m - 1, d).getDay();
    cells.push(`<button class="gc${date === today ? ' today' : ''}${date === ui.gomiSel ? ' sel' : ''}${dow === 0 ? ' sun' : dow === 6 ? ' sat' : ''}" data-act="gomiSel" data-date="${date}">
      <span>${d}</span><span class="gdots">${gomiOn(date).map(c => `<i style="--c:${GOMI_CATS[c].color}"></i>`).join('')}</span></button>`);
  }
  const sel = ui.gomiSel && ui.gomiSel.startsWith(ui.gomiMonth) ? ui.gomiSel : null;
  box.innerHTML = `
    <div class="card gcalcard">
      <div class="gcal-nav">
        <button class="icon-btn small" data-act="gomiMonth" data-d="-1"${ui.gomiMonth <= minM ? ' disabled' : ''} aria-label="前の月">‹</button>
        <b>${y}年${m}月</b>
        <button class="icon-btn small" data-act="gomiMonth" data-d="1"${ui.gomiMonth >= maxM ? ' disabled' : ''} aria-label="次の月">›</button>
      </div>
      <div class="gcal">${'日月火水木金土'.split('').map((w, i) => `<div class="gw${i === 0 ? ' sun' : i === 6 ? ' sat' : ''}">${w}</div>`).join('')}${cells.join('')}</div>
      ${sel ? `<div class="gsel"><b>${gomiDay(sel)}</b> ${gomiOn(sel).length ? gomiOn(sel).map(c => gomiChip(c)).join('') : '収集なし'}</div>`
        : '<p class="hint">日付を押したら、その日のごみが出るで</p>'}
      <div class="glegend">${GOMI_ORDER.map(c => `<span><i style="--c:${GOMI_CATS[c].color}"></i>${esc(gomiName(c))}</span>`).join('')}</div>
    </div>`;
}

// ---- 種類ごとの出し方（シート）----
function openGomiGuide(c) {
  const g = GOMI_CATS[c];
  const today = ymd(new Date());
  const next = Object.keys(GOMI_DATES).sort().filter(d => d >= today && GOMI_DATES[d].includes(c)).slice(0, 4);
  openSheet(`
    <div class="sheet-body">
      <h2 class="gguide-title" style="--c:${g.color}">${esc(g.name)}</h2>
      <p class="sub">${esc(g.when)} ・ ${esc(g.bag)}</p>
      ${next.length ? `<div class="field">次の収集日<div class="gnext">${next.map(d => `<span>${gomiDay(d)}</span>`).join('')}</div></div>` : ''}
      <div class="field">出せるもの<p class="gguide-items">${esc(g.items)}</p></div>
      <div class="field">気をつけること<ul class="glist">${g.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>
      <div class="sheet-actions"><span class="spacer"></span><button class="btn primary" data-act="close">閉じる</button></div>
    </div>`);
}

const gomiActions = {
  gomiGuide: b => openGomiGuide(b.dataset.c),
  gomiSel: b => { ui.gomiSel = b.dataset.date; renderGomiCal(); },
  gomiMonth: b => {
    const [y, m] = ui.gomiMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + Number(b.dataset.d), 1);
    ui.gomiMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    renderGomiCal();
  },
};
