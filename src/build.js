// 製作方式：每一步把零件從安裝方向移進來
import * as T from 'three';
import { makeLamp, HOOD, ease } from './lamp.js';
export function buildScene($, wake, B) {
  const scene = new T.Scene(); scene.background = new T.Color('#e7e5dc');
  const sun = new T.DirectionalLight('#ffffff', 2); const hemi = new T.HemisphereLight('#ffffff', '#cfcabf', 2.2); hemi.position.set(0, 0, 1); scene.add(hemi, sun, sun.target);
  const lamp = makeLamp(); scene.add(lamp.root); const names = Object.keys(lamp.parts);
  const bodies = n => names.filter(x => x === n || x.startsWith(n + '['));
  const DIR = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, vec = s => new T.Vector3(...DIR[s[1]]).multiplyScalar(s[0] === '-' ? -1 : 1);
  // 預先算出每一步畫面上該有哪些零件（已組在一起的零件一起出現）
  const comp = {}, find = x => comp[x] === undefined || comp[x] === x ? x : find(comp[x]), joined = {};
  const steps = B.steps.map(s => {
    const adds = [];
    for (const m of s.moves || []) { const on = m.on; const before = names.filter(n => { const k = n.replace(/\[.*/, ''); return find(k) === find(m.add instanceof Array ? m.add[0] : m.add) && (joined[k] || (Array.isArray(m.add) ? m.add.includes(k) : k === m.add)); });
      adds.push({ parts: before, from: vec(m.from), on });
      for (const a of [].concat(m.add)) { comp[find(a)] = find(on); joined[a] = joined[on] = 1; } }
    let keep = new Set(); const moving = new Set(adds.flatMap(a => a.parts)), whole = w => names.forEach(n => { const k = n.replace(/\[.*/, ''); if ((k === w || (joined[k] && joined[w] && find(k) === find(w))) && !moving.has(n)) keep.add(n); });
    const show = s.show || (typeof s.do === 'object' && s.do.on ? [s.do.on.split('.')[0]] : null);
    if (adds.length) adds.forEach(a => whole(a.on));
    else if (show && show.includes('hood_cover')) names.forEach(n => { if (n === 'hood_cover' || (HOOD.includes(n) && joined[n])) keep.add(n); });
    else if (show) show.forEach(whole);
    else keep = null;
    return { adds, keep };
  });
  for (let i = 0; i < steps.length; i++) if (!steps[i].keep) steps[i].keep = i === 0 ? new Set(['board']) : new Set([...steps[i - 1].keep, ...steps[i - 1].adds.flatMap(a => a.parts)]);
  const view = { target: [0, 0, 180], dir: [-.5, -1, .5], w: 400, h: 460, follow: true };
  let n = 0, t = 0;
  const home = {}; for (const k of names) home[k] = lamp.parts[k].position.clone();
  function open(i, quiet) {
    n = Math.max(0, Math.min(B.steps.length - 1, i)); const s = B.steps[n], g = steps[n], bb = new T.Box3(), moving = new Set(g.adds.flatMap(a => a.parts)); t = 0;
    for (const k of names) { const o = lamp.parts[k]; o.position.copy(home[k]); o.visible = g.keep.has(k) || moving.has(k); for (const m of o.material) { m.emissive.set(moving.has(k) ? m.color : '#000'); m.emissiveIntensity = moving.has(k) ? .18 : 0; } if (o.visible) { o.updateMatrixWorld(); bb.expandByObject(o); } }
    const c = bb.getCenter(new T.Vector3()), sz = bb.getSize(new T.Vector3()), f = g.adds[g.adds.length - 1]?.from, under = f ? f.z < 0 : /接上所有電線|通電測試/.test(s.title), r = Math.max(70, sz.length()), d = Math.min(240, Math.max(60, r * .45));
    g.adds.forEach(a => a.d = d); Object.assign(view, { target: c.toArray(), dir: under ? [-.45, -.75, -1] : f && f.y > 0 ? [.7, 1, .45] : /磁鐵/.test(s.title) ? [.5, -1, -.5] : [-.55, -1, .55], w: r * .86 + (f && !f.z ? d : 0), h: r * .86 + (f && f.z ? d * .9 : 0), follow: true });
    sun.position.copy(c).add(new T.Vector3(...view.dir).multiplyScalar(600)).add(new T.Vector3(-250, 0, under ? -100 : 300)); sun.target.position.copy(c);
    $('m-count').textContent = `第 ${n + 1} 步，共 ${B.steps.length} 步`; $('m-title').textContent = s.title; const ul = $('m-note'); ul.textContent = ''; for (const line of s.note.split('\n')) { const li = document.createElement('li'); li.textContent = line; ul.append(li); }
    const list = [...new Set(g.adds.flatMap(a => a.parts).map(k => lamp.parts[k].userData.title))]; $('m-parts').textContent = list.length ? '這一步裝上：' + list.join('、') : ''; $('m-parts').hidden = !list.length;
    $('m-prev').disabled = n === 0; $('m-next').disabled = n === B.steps.length - 1; $('m-replay').hidden = !g.adds.length; $('m-pick').value = n;
    if (!quiet) try { localStorage.setItem('emlamp-step', n); } catch (e) { /* 不記也沒關係 */ } wake();
  }
  function frame(now, dt) { const g = steps[n]; if (!g.adds.length) return false; t += dt; let busy = false; g.adds.forEach((a, i) => { const u = ease((t - .35 - i * 1.0) / 1.0); if (u < 1) busy = true; for (const k of a.parts) { const o = lamp.parts[k]; o.position.copy(home[k]).addScaledVector(a.from, a.d * (1 - u)); o.visible = i === 0 || t > .35 + i * 1.0; } }); return busy; }
  B.steps.forEach((s, i) => { const o = document.createElement('option'); o.value = i; o.textContent = `${i + 1}. ${s.title}`; $('m-pick').append(o); });
  $('m-prev').onclick = () => open(n - 1); $('m-next').onclick = () => open(n + 1); $('m-replay').onclick = () => { t = 0; view.follow = true; wake(); }; $('m-pick').onchange = e => open(+e.target.value);
  let saved = 0; try { saved = +localStorage.getItem('emlamp-step') || 0; } catch (e) { /* 從第 1 步開始 */ } open(saved, true);
  return { scene, frame, view, open, steps };
}
export function checklist(el, items, id) {
  let done = {}; try { done = JSON.parse(localStorage.getItem(id) || '{}'); } catch (e) { done = {}; }
  items.forEach(it => { const l = document.createElement('label'), c = document.createElement('input'), s = document.createElement('span'), b = document.createElement('b'); c.type = 'checkbox'; c.checked = !!done[it.name]; b.textContent = it.name; s.append(b); if (it.note) { const p = document.createElement('span'); p.className = 'n'; p.textContent = it.note; s.append(p); } c.onchange = () => { done[it.name] = c.checked; try { localStorage.setItem(id, JSON.stringify(done)); } catch (e) { /* 不記也沒關係 */ } }; l.append(c, s); el.append(l); });
}
