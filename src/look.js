// 首頁外觀：360 度旋轉
import * as T from 'three';
import { makeLamp } from './lamp.js';
export function lookScene($, wake) {
  const scene = new T.Scene(); scene.background = new T.Color('#e4e8e0');
  const hemi = new T.HemisphereLight('#ffffff', '#c9c4b8', 2.1), rig = new T.Group(), key = new T.DirectionalLight('#fff8ec', 2.2), rim = new T.DirectionalLight('#ffffff', .8);
  hemi.position.set(0, 0, 1); key.position.set(-500, -800, 900); rim.position.set(700, 500, -300);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -260, right: 260, top: 300, bottom: -300, near: 300, far: 2400 }); key.shadow.bias = -.0006; key.shadow.normalBias = 1.5;
  scene.add(hemi, key, rim, rig); const lamp = makeLamp(); rig.add(lamp.root);
  const DIR = { front: [0, -1, .12], back: [0, 1, .12], top: [0, -.35, 1], bottom: [0, -.6, -1] }, start = [-.42, -1, .32];
  const view = { target: [0, 0, 190], dir: start, w: 350, h: 530, follow: true, start: () => spin(false), reset: () => { rig.rotation.z = 0; view.dir = start; } };
  let on = false; const spin = v => { on = v; $('l-spin').textContent = v ? '停止旋轉' : '開始旋轉'; $('l-spin').setAttribute('aria-pressed', v); wake(); };
  $('l-spin').onclick = () => spin(!on);
  for (const k in DIR) $('l-' + k).onclick = () => { spin(false); rig.rotation.z = 0; view.dir = DIR[k]; view.follow = true; wake(); };
  spin(!matchMedia('(prefers-reduced-motion:reduce)').matches);
  return { scene, view, frame(t, dt) { if (on) rig.rotation.z += dt * .55; return on; } };
}
