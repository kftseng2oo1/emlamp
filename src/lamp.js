// 讀取 assets/lamp.json 與 lamp.bin，建立每個零件的 3D 物件
import * as T from 'three';
let data;
export async function loadLamp() {
  const get = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r; };
  const [j, b] = await Promise.all([get('assets/lamp.json').then(r => r.json()), get('assets/lamp.bin').then(r => r.arrayBuffer())]);
  data = { bodies: j.bodies, colors: j.geos.map(g => g.g.map(x => x[2])), geos: j.geos.map(g => {
    const q = new T.BufferGeometry(), p16 = new Int16Array(b, g.p[0], g.p[1]), p = new Float32Array(p16.length);
    for (let i = 0; i < p.length; i++) p[i] = p16[i] / 100;
    q.setAttribute('position', new T.BufferAttribute(p, 3));
    q.setAttribute('normal', new T.BufferAttribute(new Int8Array(b, g.n[0], g.n[1]), 3, true));
    q.setIndex(new T.BufferAttribute(g.big ? new Uint32Array(b, g.i[0], g.i[1]) : new Uint16Array(b, g.i[0], g.i[1]), 1));
    g.g.forEach(([o, n], i) => q.addGroup(o, n, i));
    q.computeBoundingBox();
    return q;
  }) };
}
export const HOOD = ['hood_cover', 'visor', 'lift_strap', 'filter_pocket', 'filter_pad', 'warn_front', 'warn_inside', 'step_hood'];
export const DRAWER = ['drawer', 'drawer_pull', 'gloves', 'glove_right', 'warn_drawer', 'step_drawer', 'catch_screws[0]', 'catch_screws[1]'];
export const TORCH = ['torch', 'step_torch'];
const SOFT = new Set(['hood_cover', 'filter_pocket', 'filter_pad', 'gloves', 'glove_right', 'lift_strap']);
export function makeLamp() {
  const root = new T.Group(), parts = {};
  for (const b of data.bodies) {
    const mats = data.colors[b.s].map(c => new T.MeshStandardMaterial({ color: c, roughness: SOFT.has(b.n) ? .95 : .62, metalness: /screw|bolt|charge_lead|magnet/.test(b.n) ? .35 : 0, side: b.n === 'hood_cover' ? T.DoubleSide : T.FrontSide }));
    if (b.n === 'visor') for (const m of mats) { m.transparent = true; m.opacity = .5; m.roughness = .15; m.depthWrite = false; }
    if (/^(warn|step)_/.test(b.n)) for (const m of mats) { m.polygonOffset = true; m.polygonOffsetFactor = -1; }
    const o = new T.Mesh(data.geos[b.s], mats);
    o.matrix.fromArray(b.m); o.matrix.decompose(o.position, o.quaternion, o.scale);
    o.castShadow = o.receiveShadow = b.n !== 'visor';
    o.name = b.n; o.userData.title = b.t; o.userData.home = o.position.clone();
    parts[b.n] = o; root.add(o);
  }
  return { root, parts };
}
// 把會一起動的零件放進同一個群組；群組原點是 z 高度
export function group(lamp, names, z = 0) {
  const g = new T.Group(); g.position.z = z;
  for (const n of names) { const o = lamp.parts[n]; o.position.z -= z; g.add(o); }
  g.userData.home = g.position.clone(); lamp.root.add(g); return g;
}
export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.redraw = d => { d(x, w, h); t.needsUpdate = true; }; return t;
}
export const FONT = '-apple-system,"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';
export const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .85, ...o });
export function mesh(geo, m, x = 0, y = 0, z = 0) { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; }
export const box = (w, d, h, m, x, y, z) => mesh(new T.BoxGeometry(w, d, h), m, x, y, z);
export const cyl = (r1, r2, h, m, x, y, z, n = 32) => { const g = new T.CylinderGeometry(r1, r2, h, n); g.rotateX(Math.PI / 2); return mesh(g, m, x, y, z); };
export const ball = (w, d, h, m, x, y, z) => { const o = mesh(new T.SphereGeometry(.5, 28, 20), m, x, y, z); o.scale.set(w, d, h); return o; };
export const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
export function smoke(n, w, d, size) {
  const g = new T.Group(), tex = canvasTexture(128, 128, (x) => { const r = x.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(96,92,88,.75)'); r.addColorStop(1, 'rgba(96,92,88,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128); });
  for (let i = 0; i < n; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { u: (i * .618) % 1, y: ((i * .37) % 1 - .5) * d, z: ((i * .73) % 1 - .5) * size * .35, k: .8 + (i % 4) * .16 }; g.add(s); }
  g.set = (time, level) => { g.visible = level > .01; for (const s of g.children) { const a = s.userData, u = (a.u + time * .02) % 1; s.position.set((u - .5) * w, a.y, a.z); s.scale.setScalar(size * a.k); s.material.opacity = level * Math.sin(u * Math.PI); } };
  return g;
}
export function torchBeam(lamp, len) {
  const g = new T.Group(), m = [];
  for (const [l, r, o] of [[len * .45, len * .075, .12], [len, len * .15, .1]]) { const mm = new T.MeshBasicMaterial({ color: '#fff1c0', transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }); const c = cyl(r, 16, l, mm, 0, 0, 182 + l / 2, 28); c.geometry = new T.CylinderGeometry(r, 16, l, 28, 1, true); c.geometry.rotateX(Math.PI / 2); c.castShadow = c.receiveShadow = false; g.add(c); }
  const lens = cyl(19, 19, 5, new T.MeshBasicMaterial({ color: '#fffbe6' }), 0, 0, 184); lens.castShadow = false; g.add(lens);
  g.visible = false; return g;
}
