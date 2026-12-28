// 防火小遊戲：不計時，答錯可以再試
import { STORY, HAZARDS, SAFE, ORDER, QUIZ, LINKS } from './game-data.js';
import { ART, house } from './game-art.js';
const KEY = 'emlamp-game', GAMES = [['story', '火場逃生', '飯店半夜失火，7 個關鍵選擇'], ['find', '找出家裡的危險', '圖中藏著 8 個危險，點點看'], ['order', '正確順序', '油鍋起火、滅火器、瓦斯外洩'], ['quiz', '對還是錯', '每次 8 題，破解錯誤觀念']];
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let best = {}; try { best = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { best = {}; }
const star = n => '★'.repeat(n) + '☆'.repeat(3 - n);
export function gamePage(root) {
  const btn = (t, f, c = 'k') => { const b = el('button', c, t); b.type = 'button'; b.onclick = f; return b; };
  const show = (...n) => { root.replaceChildren(...n); scrollTo(0, 0); const h = root.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
  const pic = (html) => { const d = el('div', 'pic'); d.innerHTML = html; return d; };
  const head = (title, at) => { const d = el('div', 'gh'); d.append(btn('回遊戲選單', menu, 'back')); if (at) d.append(el('span', 'at', at)); const w = el('div'); w.append(d, el('h2', '', title)); return w; };
  function menu() {
    const h = el('h2', '', '防火小遊戲'), p = el('p', '', '不計時，答錯會告訴您原因，可以再試一次。'), list = el('div');
    for (const [id, t, s] of GAMES) { const b = btn('', { story, find, order, quiz }[id], 'go gbtn'), n = best[id] || 0; b.append(el('b', '', t), el('span', '', s)); const st = el('span', 'stars', n ? star(n) : '還沒玩過'); if (n) st.setAttribute('aria-label', `最佳成績 ${n} 顆星，滿分 3 顆`); b.append(st); list.append(b); }
    const d = el('details'), sm = el('summary', '', '題目依據'), dp = el('p', '', '依內政部消防署與地方政府的防火宣導整理，2026 年 12 月查詢。實際情況請聽從現場消防人員指示。'); d.append(sm, dp);
    for (const [t, u] of LINKS) { const a = el('a', 'src', t); a.href = u; a.target = '_blank'; a.rel = 'noopener'; d.append(a); }
    const w = el('p', 'warn'); w.append(el('strong', '', '記住三件事：'), '沒有煙，往下往外走；有濃煙，關門；打 119 說清楚位置。'); show(h, p, list, w, d);
  }
  function done(id, n, text, again) {
    const old = best[id] || 0; best[id] = Math.max(old, n); try { localStorage.setItem(KEY, JSON.stringify(best)); } catch (e) { /* 不記也沒關係 */ }
    const s = el('p', 'big', star(n)); s.setAttribute('aria-label', `${n} 顆星，滿分 3 顆`); const i = GAMES.findIndex(g => g[0] === id), nx = GAMES[(i + 1) % GAMES.length];
    show(head('完成了'), pic(ART.win()), s, el('p', 'say2', text), btn(`下一個：${nx[1]}`, { story, find, order, quiz }[nx[0]], 'k main'), btn('再玩一次', again, 'k wide'));
  }
  const reply = () => { const r = el('div', 'reply'); r.setAttribute('role', 'status'); return r; };
  const tell = (r, ok, t) => { r.className = 'reply ' + (ok ? 'yes' : 'no'); r.replaceChildren(el('b', '', ok ? '答對了' : '再想想'), el('span', '', t)); };
  const toView = e => e.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  function story() {
    let i = 0, miss = 0;
    const step = () => {
      const s = STORY[i], r = reply(), box = el('div', 'ans'); let first = true;
      for (const [t, ok, why] of mix(s.a)) { const b = btn(t, () => {
        if (!ok) { if (first) { miss++; first = false; } b.disabled = true; b.classList.add('bad'); tell(r, false, why); toView(r); return; }
        [...box.children].forEach(x => { x.disabled = true; }); b.classList.add('good'); tell(r, true, why); const n = btn(i < STORY.length - 1 ? '繼續' : '看結果', () => { i++; i < STORY.length ? step() : done('story', miss === 0 ? 3 : miss < 3 ? 2 : 1, miss ? `平安離開了。有 ${miss} 個地方一開始選錯，再玩一次會記得更牢。` : '每一步都選對，平安離開。', story); }, 'k main'); r.append(n); toView(r); n.focus({ preventScroll: true });
      }, 'k an'); box.append(b); }
      show(head('火場逃生', `${i + 1} / ${STORY.length}`), pic(ART[s.art]()), el('p', 'say2', s.q), box, r);
    }; step();
  }
  function find() {
    const got = new Set(), n = Object.keys(HAZARDS).length; let wrong = 0, over = false; const h = head('找出家裡的危險', `0 / ${n}`), at = h.querySelector('.at'), r = reply(), p = pic(house()); p.classList.add('house');
    r.className = 'reply'; r.append(el('span', '', '點圖中您覺得危險的地方。'));
    const hint = btn('給我提示', () => { const id = Object.keys(HAZARDS).find(k => !got.has(k)); if (!id) return; const g = p.querySelector(`[data-id=${id}]`); g.classList.remove('hint'); void g.getBoundingClientRect(); g.classList.add('hint'); wrong++; toView(p); }, 'k wide');
    const hit = g => { const id = g.dataset.id; if (over) return; if (HAZARDS[id]) { if (!got.has(id)) { got.add(id); g.classList.add('got'); g.classList.remove('hint'); g.setAttribute('aria-pressed', 'true'); at.textContent = `${got.size} / ${n}`; } r.className = 'reply yes'; r.replaceChildren(el('b', '', '找到了'), el('span', '', HAZARDS[id])); if (got.size === n) { over = true; hint.remove(); r.append(btn('看結果', () => done('find', wrong === 0 ? 3 : wrong < 4 ? 2 : 1, '8 個危險都找到了。今天也在自己家裡找找看。', find), 'k main')); } } else { wrong++; r.className = 'reply'; r.replaceChildren(el('b', '', '這裡是安全的'), el('span', '', SAFE[id])); } toView(r); };
    p.querySelectorAll('.hz').forEach(g => { g.onclick = () => hit(g); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(g); } }; });
    show(h, p, r, hint);
  }
  function order() {
    let k = 0, miss = 0;
    const step = () => {
      const o = ORDER[k], r = reply(), list = el('div', 'ans'); let at = 0; const cards = mix(o.s); if (cards.every((c, i) => c === o.s[i])) cards.reverse();
      const strip = t => t.replace(/^[拉瞄壓掃]：/, '');
      for (const t of cards) { const b = btn('', () => {
        if (o.s.indexOf(t) !== at) { miss++; tell(r, false, at === 0 ? '還有一個動作要更早做。' : `「${strip(o.s[at - 1])}」之後，還有別的動作要先做。`); toView(r); return; }
        at++; b.disabled = true; b.classList.add('good'); b.querySelector('.num').textContent = at; if (at < o.s.length) { r.className = 'reply'; r.replaceChildren(el('span', '', `對，接著選第 ${at + 1} 個。`)); return; }
        r.className = 'reply yes'; const last = k === ORDER.length - 1, n = btn(last ? '看結果' : '下一題', () => { k++; last ? done('order', miss === 0 ? 3 : miss < 4 ? 2 : 1, '三種狀況的順序都排對了。', order) : step(); }, 'k main'); r.replaceChildren(el('b', '', '順序正確'), el('span', '', o.end), n); toView(r); n.focus({ preventScroll: true });
      }, 'k an ord'); b.append(el('span', 'num', '　'), el('span', '', strip(t))); list.append(b); }
      r.append(el('span', '', '先點第 1 個要做的動作。')); show(head(o.t, `${k + 1} / ${ORDER.length}`), el('p', 'say2', '照先後順序，一個一個點。'), list, r);
    }; step();
  }
  function quiz() {
    const qs = mix(QUIZ).slice(0, 8); let i = 0, right = 0;
    const step = () => { const [t, a, why] = qs[i], r = reply(), row = el('div', 'row tf');
      const pick = v => { const ok = v === a; if (ok) right++; [...row.children].forEach((b, j) => { b.disabled = true; if ((j === 0 ? 1 : 0) === a) b.classList.add('good'); else if (!ok) b.classList.add('bad'); }); r.className = 'reply ' + (ok ? 'yes' : 'no'); const last = i === qs.length - 1, n = btn(last ? '看結果' : '下一題', () => { i++; last ? done('quiz', right === 8 ? 3 : right > 5 ? 2 : 1, `8 題答對 ${right} 題。`, quiz) : step(); }, 'k main'); r.replaceChildren(el('b', '', ok ? '答對了' : `這句話是${a ? '對' : '錯'}的`), el('span', '', why), n); toView(r); n.focus({ preventScroll: true }); };
      row.append(btn('對', () => pick(1)), btn('錯', () => pick(0))); show(head('對還是錯', `${i + 1} / ${qs.length}`), el('p', 'qz', t), row, r); }; step();
  }
  menu(); return { menu };
}
