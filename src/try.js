// 試用：床頭場景，用按鈕或直接點 3D 零件操作
import * as T from 'three';
import { makeLamp, group, HOOD, DRAWER, TORCH, canvasTexture, FONT, mat, box, cyl, ball, mesh, ease, smoke, torchBeam } from './lamp.js';
import { beep } from './sound.js';
export function tryScene($, wake) {
  const scene = new T.Scene(); scene.background = new T.Color('#aab5ad');
  const hemi = new T.HemisphereLight('#ffffff', '#a89a86', 2.6), sun = new T.DirectionalLight('#fff6e6', 2.1);
  sun.position.set(-500, -900, 1300); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -800, right: 800, top: 800, bottom: -800, near: 100, far: 3000 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = 2;
  hemi.position.set(0, -.5, 1); scene.add(hemi, sun);
  const wood = mat('#b98a5c');
  scene.add(box(1500, 700, 30, wood, 0, -90, -23), box(1500, 20, 260, mat('#a77a50'), 0, -430, -168), box(6000, 20, 4000, mat('#d3dbd2'), 0, 330, 0));
  const lamp = makeLamp(); scene.add(lamp.root);
  const hood = group(lamp, HOOD, 114), drawer = group(lamp, DRAWER, 0), torch = group(lamp, TORCH, 122);
  const beam = torchBeam(lamp, 620); torch.add(beam);
  const lampLight = new T.PointLight('#ffd58a', 0, 1400, 1.2); lampLight.position.set(0, 0, 230); scene.add(lampLight);
  // 假人頭
  const skin = mat('#d9cfc2'), bx = 330, by = -20;
  scene.add(cyl(90, 90, 14, mat('#8a7f70'), bx, by, -1), cyl(35, 35, 120, skin, bx, by + 8, 62), ball(152, 196, 226, skin, bx, by, 219), ball(22, 30, 40, skin, bx, by - 84, 204));
  const snug = mesh(new T.CylinderGeometry(88, 56, 60, 36, 1, true).rotateX(Math.PI / 2), mat('#6d7f76', { side: T.DoubleSide }), 0, 4, -14); snug.visible = false; hood.add(snug);
  // 連線螢幕
  const paint = (a, b, c) => (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 74px ${FONT}`; x.fillText(a, w / 2, b ? h * .33 : h / 2); if (b) { x.font = `600 58px ${FONT}`; x.fillText(b, w / 2, h * .7); } };
  const tex = canvasTexture(560, 270, paint('火警連線', '正常', '#1d3a4a'));
  const scr = new T.Group(); scr.add(box(190, 92, 9, mat('#2b2f31'), 0, 0, -5)); const face = new T.Mesh(new T.PlaneGeometry(180, 84), new T.MeshBasicMaterial({ map: tex })); face.position.z = .6; scr.add(face); scr.position.set(-300, -60, 40); scr.rotation.set(1.15, 0, -.2, 'ZXY'); scene.add(scr, box(80, 60, 14, mat('#b9bdc0'), -300, -40, 0));
  const fog = smoke(16, 2200, 120, 520); fog.position.set(0, 60, 740); scene.add(fog);
  const s = { lamp: false, fire: false, lost: false, step: 0, sound: true };
  const pos = { hood: 0, drawer: 0, torch: 0, fog: 0, press: 0 }; let shown = '', nextBeep = 0, t0 = 0;
  const say = m => { $('try-say').textContent = m; };
  const guide = ['下一步：① 拿起面罩（示範）', '下一步：② 拉出抽屜，拿手套', '下一步：③ 抽出手電筒', '全部放回去'];
  function ui() {
    $('b-lamp').textContent = s.lamp ? '關電燈' : '開電燈'; $('b-lamp').setAttribute('aria-pressed', s.lamp);
    $('b-fire').textContent = s.fire ? '解除火警' : '飯店發火警'; $('b-fire').setAttribute('aria-pressed', s.fire);
    $('b-lost').textContent = s.lost ? '恢復連線' : '模擬斷線'; $('b-lost').setAttribute('aria-pressed', s.lost); $('b-lost').disabled = s.fire;
    $('b-next').textContent = guide[s.step]; $('b-sound').textContent = s.sound ? '警報聲：開' : '警報聲：關'; $('b-sound').setAttribute('aria-pressed', s.sound);
    const k = s.fire ? 'f' : s.lost ? 'l' : 'n'; if (k !== shown) { shown = k; tex.redraw(k === 'f' ? paint('飯店火警', '立即離開', '#b3261e') : k === 'l' ? paint('連線中斷', '仍會偵煙', '#8a5a00') : paint('火警連線', '正常', '#1d3a4a')); }
    wake();
  }
  const act = {
    lamp() { s.lamp = !s.lamp; pos.press = 1; say(s.fire && !s.lamp ? '火警中，燈會一直亮著，不能關掉。' : s.lamp ? '電燈開了。' : '電燈關了。'); ui(); },
    fire() { s.fire = !s.fire; if (s.fire) { s.lost = false; nextBeep = 0; } say(s.fire ? '收到飯店火警：燈自動亮，狀態燈閃紅燈，發出警報聲。' : '火警解除。'); ui(); },
    lost() { if (s.fire) return; s.lost = !s.lost; say(s.lost ? '連線中斷：狀態燈閃黃燈。' : '連線恢復：狀態燈亮綠燈。'); ui(); },
    next() { s.step = (s.step + 1) % 4; say(['已經全部放回去。', '① 抓橘色提帶往上提，面罩套到假人頭上，頸帶自動貼合。', '② 抽屜裡是一副手套。', '③ 手電筒一抽起來就自動亮。'][s.step]); ui(); },
    sound() { s.sound = !s.sound; ui(); }
  };
  for (const k in act) $('b-' + k).onclick = act[k];
  const lit = (o, i) => { for (const m of [].concat(o.material)) { m.emissive.set(i ? m.color : '#000'); m.emissiveIntensity = i; } };
  let last = [];
  function frame(t, dt) {
    let busy = false; const go = (k, to, v) => { const d = to - pos[k]; if (Math.abs(d) < 1e-4) { pos[k] = to; return; } pos[k] += Math.sign(d) * Math.min(Math.abs(d), v * dt); busy = true; };
    go('hood', s.step > 0 ? 1 : 0, .36); go('drawer', s.step > 1 ? 1 : 0, .8); go('torch', s.step > 2 ? 1 : 0, .42); go('fog', s.fire ? 1 : 0, .7); go('press', 0, 4);
    const h = pos.hood, up = ease(h / .38), over = ease((h - .34) / .32), dn = ease((h - .66) / .34);
    hood.position.set(bx * over, by * over, 114 + up * 310 - dn * 337); snug.visible = h > .97;
    drawer.position.y = -178 * ease(pos.drawer);
    const q = pos.torch, tu = ease(q / .5), tv = ease((q - .5) / .5); torch.position.set(-150 * tv, -210 * tv, 122 + 275 * tu + 40 * tv); torch.rotation.y = -1.75 * tv; const on = q > .3; beam.visible = on;
    lamp.parts.power_button.position.z = 49.3 - 1.2 * Math.sin(Math.PI * pos.press);
    const light = s.lamp || s.fire, blink = Math.floor(t * 2) % 2 === 0, now = [light, on, s.fire ? 'r' + blink : s.lost ? 'y' + blink : 'g'];
    if (now.join() !== last) { last = now.join();
      lit(lamp.parts.lamp_strip, light ? 1.6 : 0); lampLight.intensity = light ? 900 : 0; for (const m of lamp.parts.hood_cover.material) { m.emissive.set('#ffbf5e'); m.emissiveIntensity = light && h < .2 && m.color.getHexString() === 'f7f3ea' ? .42 : 0; } lit(lamp.parts.shade_frame, light ? .12 : 0);
      const led = lamp.parts.link_light, c = s.fire ? '#ff3b20' : s.lost ? '#ffb020' : '#38c46a', b = s.fire || s.lost ? blink : true; for (const m of led.material) { if (m.color.getHexString() === '4a4a48') continue; m.color.set(b ? c : '#554a44'); m.emissive.set(b ? c : '#000'); m.emissiveIntensity = 1.4; }
      const tm = lamp.parts.torch.material; for (const m of tm) if (m.color.getHexString() === 'fff3cf') { m.emissive.set(on ? '#fff1c8' : '#000'); m.emissiveIntensity = 1.3; } }
    if (light && h > .1 && h < .3) last = '';
    fog.set(t, pos.fog * .85);
    if (s.fire && s.sound && t >= nextBeep) { beep(); nextBeep = t + 2; }
    return busy || s.fire || s.lost || pos.fog > 0;
  }
  const ray = new T.Raycaster();
  function tap(p, cam) {
    ray.setFromCamera(p, cam); const hit = ray.intersectObject(lamp.root, true).find(x => x.object.visible && !beam.children.includes(x.object)); if (!hit) return; let n = hit.object.name, o = hit.object.parent;
    if (n === 'power_button') return act.lamp();
    const want = o === hood ? 0 : o === drawer ? 1 : o === torch ? 2 : -1; if (want < 0) return;
    if (want === s.step) act.next(); else if (want > s.step) say(['請先拿起 ① 面罩。', '請先拉出抽屜拿 ② 手套。'][s.step]);
  }
  ui();
  return { scene, frame, tap, view: { target: [10, -30, 270], dir: [-.2, -1, .22], w: 900, h: 780 } };
}
