import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { loadLamp } from './lamp.js';
import { tryScene } from './try.js';
import { demoScene } from './demo.js';
import { buildScene, checklist } from './build.js';
import { unlock } from './sound.js';
import { lookScene } from './look.js';
import { gamePage } from './game.js';
import DATA from './build-data.json';
const $ = id => document.getElementById(id), TABS = ['home', 'try', 'demo', 'make', 'game'];
let renderer, cam, ctl, tab = '', cur = null, dirty = true, last = 0, raf = 0, ready, seen = false; const made = {}; const wake = () => { dirty = true; };
checklist($('buy'), DATA.buy, 'emlamp-buy'); checklist($('tools'), DATA.tools.map(name => ({ name })), 'emlamp-tools');
function setup() {
  renderer = new T.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.toneMapping = T.NeutralToneMapping;
  cam = new T.PerspectiveCamera(32, 1, 20, 30000); cam.up.set(0, 0, 1); ctl = new OrbitControls(cam, renderer.domElement); ctl.enableDamping = false; ctl.enablePan = false; ctl.minPolarAngle = .05; ctl.maxPolarAngle = Math.PI - .05;
  ctl.addEventListener('start', () => { if (cur) { cur.view.follow = false; cur.view.start?.(); } }); ctl.addEventListener('change', wake);
  new ResizeObserver(size).observe($('stage'));
  let d = null; const c = renderer.domElement;
  c.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY]; }); c.addEventListener('pointerup', e => { if (!d || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 8 || !cur?.tap) return; const r = c.getBoundingClientRect(); cur.tap(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); });
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); fail(); });
}
function size() { const s = $('view'); if (!s.clientWidth || !renderer) return; renderer.setSize(s.clientWidth, s.clientHeight, false); cam.aspect = s.clientWidth / s.clientHeight; cam.updateProjectionMatrix(); wake(); }
function place() { const v = cur.view, h = Math.max(v.h, v.w / cam.aspect), d = h / 2 / Math.tan(cam.fov * Math.PI / 360) * 1.08; ctl.target.set(...v.target); cam.position.set(...v.dir).normalize().multiplyScalar(d).add(ctl.target); ctl.minDistance = d * .25; ctl.maxDistance = d * 2.5; ctl.update(); }
function loop(now) {
  raf = requestAnimationFrame(loop); if (!cur || (tab === 'home' && !seen)) { last = now; return; } const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  if (!dirty && !cur.busy) return; dirty = false; cur.busy = cur.frame(now / 1000, dt); if (cur.view.follow) { place(); if (!cur.busy) dirty = false; } renderer.render(cur.scene, cam);
}
function fail(e) { if (e) console.error(e); $('wait').hidden = false; $('wait').textContent = '3D 畫面無法載入。請重新整理，或改用新版 Safari、Chrome 開啟。文字內容仍可閱讀。'; }
async function open(name) {
  if (!TABS.includes(name)) name = 'home'; if (name === tab) return; tab = name; made.demo?.stop(); document.body.dataset.tab = name; scrollTo(0, 0);
  for (const t of TABS) { $('p-' + t).hidden = t !== name; const a = $('t-' + t); if (t === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
  const flat = name === 'home' || name === 'game'; const st = $('stage'); st.hidden = name === 'game'; st.classList.toggle('in', name === 'home'); document.body.classList.toggle('flat', flat); cur = null;
  if (name === 'home') $('slot').append(st); else document.body.insertBefore(st, document.querySelector('main'));
  if (name === 'game') { if (made.game) made.game.menu(); else made.game = gamePage($('p-game')); } else if (name !== 'home' || seen) enter(name);
}
async function enter(name) {
  try {
    if (!ready) { ready = (async () => { setup(); await loadLamp(); })(); } await ready; if (tab !== name) return;
    made[name] ||= name === 'home' ? lookScene($, wake) : name === 'try' ? tryScene($, wake) : name === 'demo' ? demoScene($, wake) : buildScene($, wake, DATA);
    renderer.domElement.style.touchAction = name === 'home' ? 'pan-y' : 'none'; // 首頁上下滑仍可捲動頁面
    cur = made[name]; cur.view.follow = true; size(); $('wait').hidden = true; if (!raf) raf = requestAnimationFrame(loop); wake();
  } catch (e) { fail(e); }
}
$('b-view').onclick = () => { if (cur) { cur.view.reset?.(); cur.view.follow = true; wake(); } };
addEventListener('hashchange', () => open(location.hash.slice(1))); addEventListener('pointerup', unlock); addEventListener('keydown', unlock);
document.addEventListener('visibilitychange', () => { if (document.hidden) made.demo?.stop(); });
window.emlamp = { made, shot() { cur.frame(performance.now() / 1000, .016); if (cur.view.follow) place(); renderer.render(cur.scene, cam); return renderer.domElement.toDataURL('image/jpeg', .8); }, step(n, dt = .05) { for (let i = 0; i < n; i++) cur.frame(performance.now() / 1000 + i * dt, dt); }, halt() { cancelAnimationFrame(raf); } };
new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen && tab === 'home' && !cur) enter('home'); wake(); }, { rootMargin: '200px' }).observe($('slot'));
open(location.hash.slice(1));
