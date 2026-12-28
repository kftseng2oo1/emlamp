// 臥床避難示範：一個時間軸，可以播放、暫停、拖拉
import * as T from 'three';
import { makeLamp, group, HOOD, DRAWER, TORCH, canvasTexture, FONT, mat, box, cyl, ball, mesh, ease, smoke, torchBeam } from './lamp.js';
import { beep } from './sound.js';
export const END = 32;
export const CHAPTERS = [
  [0, '火警響起，檯燈自動亮，狀態燈閃紅燈'], [1.2, '從床上坐起來'], [3.8, '站到床頭櫃前'], [6, '① 提起外層面罩（示範）'], [8.3, '從頭頂套下，頸帶自動貼合'],
  [11.6, '② 拉出抽屜，戴上手套'], [16.4, '③ 抽出手電筒，自動亮'], [18.6, '照著前方，走向緊急出口'], [28.6, '開門離開']];
const FLOOR = -900, V = (x, y, z) => new T.Vector3(x, y, z);
const key = (K, t) => { if (t <= K[0][0]) return K[0]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const a = K[i - 1], b = K[i], u = ease((t - a[0]) / (b[0] - a[0])); return b.map((v, k) => typeof v === 'number' ? a[k] + (v - a[k]) * u : v); } return K[K.length - 1]; };
const ROOT = [[0, -1050, -800, -265, -90], [1.2, -1050, -800, -265, -90], [2.0, -1010, -720, -260, -50], [2.9, -850, -480, -262, 0], [3.8, -850, -480, -262, 0], [4.7, -700, -330, -60, 10], [5.8, -410, -60, -40, 0], [18.6, -410, -60, -40, 0], [19.8, -400, -120, -40, -80], [22.4, -300, -800, -40, -40], [23.4, 0, -930, -40, -5], [25.4, 900, -930, -40, 5], [27.4, 1750, -720, -40, 70], [28.4, 1900, -480, -40, 90], [29.9, 1900, -480, -40, 90], [32, 1900, 330, -40, 90]];
const TORSO = [[0, -90], [1.2, -90], [2.6, 4], [3.8, 4], [4.4, 28], [5.6, 2], [6.2, 8], [7.2, 2], [11.8, 2], [12.3, 18], [15.6, 16], [16.2, 6], [18, 2], [32, 2]];
const NOD = [[0, 0], [2.6, 0], [6, 14], [7.6, 14], [8.4, 0], [11.8, 0], [12.4, 20], [16, 20], [16.8, 4], [18, 0], [32, 0]];
// 手的目標：w 是世界座標，b 是跟著身體的座標（前、左、上，從骨盆算）
const HR = [[0, -1240, -760, -330, 'w'], [1.2, -1240, -760, -330, 'w'], [2.6, 190, -170, 60, 'b'], [4, 190, -170, 60, 'b'], [5.4, 90, -270, -30, 'b'], [6.2, 0, 0, 402, 'w'], [7, 0, 0, 640, 'w'], [8.2, 300, 0, 850, 'b'], [8.9, 235, -150, 700, 'b'], [9.7, 45, -160, 740, 'b'], [10.6, 45, -150, 480, 'b'], [11.1, 45, -150, 480, 'b'], [12.1, -99, -99, 40, 'w'], [13, -192, -186, 40, 'w'], [13.6, 330, -120, 240, 'b'], [14.6, 330, -60, 260, 'b'], [15.1, -110, -110, 60, 'w'], [15.8, 330, -110, 260, 'b'], [16.6, 0, 0, 305, 'w'], [17.6, 0, 0, 590, 'w'], [18.5, 330, -190, 190, 'b'], [32, 330, -190, 190, 'b']];
const HL = [[0, -860, -760, -330, 'w'], [1.2, -860, -760, -330, 'w'], [2.6, 190, 170, 60, 'b'], [4, 190, 170, 60, 'b'], [5.4, 90, 270, -30, 'b'], [8.2, 90, 270, -30, 'b'], [8.9, 235, 150, 700, 'b'], [9.7, 45, 160, 740, 'b'], [10.6, 45, 150, 480, 'b'], [11.1, 45, 150, 480, 'b'], [12, 130, 250, 40, 'b'], [13, 130, 250, 40, 'b'], [13.6, -80, -60, 62, 'w'], [14.6, 330, 60, 250, 'b'], [16, 330, 60, 250, 'b'], [17, 90, 270, -20, 'b'], [28.4, 90, 270, -20, 'b'], [28.8, 1640, 90, -20, 'w'], [29.5, 1420, 380, -20, 'w'], [30.6, 90, 270, -20, 'b'], [32, 90, 270, -20, 'b']];
const FT = [[0, 0], [1.2, 0], [2.9, 1], [4, 1], [5, 2], [32, 2]];
export function demoScene($, wake) {
  const scene = new T.Scene(); scene.background = new T.Color('#8f9a93');
  const sun = new T.DirectionalLight('#fff3e2', 1.7); sun.position.set(-1200, -3000, 2600); sun.target.position.set(400, -300, -500); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -2600, right: 2600, top: 2000, bottom: -2000, near: 100, far: 7000 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = 6;
  const hemi = new T.HemisphereLight('#f4f6ff', '#a89a86', 2.3); hemi.position.set(0, -.5, 1); scene.add(hemi, sun, sun.target);
  const wall = mat('#d6ddd5'), wood = mat('#a77a50'), W = 180, DX = 1900;
  scene.add(box(9000, 7000, 20, mat('#a98a68'), 0, -1200, FLOOR - 10), box(4500, 60, 2700, wall, DX - 430 - 2250, W + 30, FLOOR + 1350), box(2200, 60, 2700, wall, DX + 430 + 1100, W + 30, FLOOR + 1350), box(860, 60, 640, wall, DX, W + 30, FLOOR + 2380));
  const frameM = mat('#e9e4d8'); scene.add(box(50, 90, 2080, frameM, DX - 425, W + 10, FLOOR + 1040), box(50, 90, 2080, frameM, DX + 425, W + 10, FLOOR + 1040), box(900, 90, 50, frameM, DX, W + 10, FLOOR + 2070));
  const glow = new T.Mesh(new T.PlaneGeometry(3000, 2700), new T.MeshBasicMaterial({ color: '#e2f7e8' })); glow.rotation.x = Math.PI / 2; glow.position.set(DX, 1500, FLOOR + 1350); scene.add(glow);
  const door = new T.Group(); door.position.set(DX - 400, W, FLOOR); door.add(box(800, 40, 2040, mat('#8c6a48'), 400, 0, 1020), box(120, 60, 18, mat('#d5d8da'), 700, -40, 1000)); scene.add(door);
  // 床、床頭櫃
  scene.add(box(1150, 1950, 260, wood, -1375, -820, -700), box(1130, 1930, 190, mat('#f0ede4'), -1375, -820, -475), box(1150, 60, 900, wood, -1375, 145, -450), box(1140, 620, 60, mat('#6f8ca6'), -1375, -1470, -360));
  const pil = mesh(new T.SphereGeometry(.5, 24, 16), mat('#ffffff'), -1080, -80, -350); pil.scale.set(560, 340, 150); scene.add(pil);
  scene.add(box(480, 420, 40, mat('#b98a5c'), 0, -40, -20), box(460, 400, 440, wood, 0, -40, -260), box(400, 8, 170, mat('#b98a5c'), 0, -243, -160), box(400, 8, 170, mat('#b98a5c'), 0, -243, -350)); for (const x of [-200, 200]) for (const y of [-210, 130]) scene.add(box(36, 36, 420, wood, x, y, -690));
  const plate = (w, h, text, bg, x, y, z) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: canvasTexture(1024, Math.round(1024 * h / w), (c, a, b) => { c.fillStyle = bg; c.fillRect(0, 0, a, b); c.fillStyle = '#fff'; c.font = `700 ${b * .6}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, a / 2, b * .53); }) })); o.rotation.x = Math.PI / 2; o.position.set(x, y, z); scene.add(o); };
  plate(700, 190, '緊急出口', '#12804a', DX, W - 40, FLOOR + 2260);
  const lamp = makeLamp(); lamp.root.position.z = 8; lamp.root.rotation.z = -Math.PI / 4; scene.add(lamp.root);
  const hood = group(lamp, HOOD, 114), drawer = group(lamp, DRAWER, 0), torch = group(lamp, TORCH, 122); scene.updateMatrixWorld(true);
  for (const g of [hood, torch]) scene.attach(g);
  const hoodHome = hood.position.clone(), torchHome = torch.position.clone();
  const beam = torchBeam(lamp, 1500); torch.add(beam);
  const snug = mesh(new T.CylinderGeometry(90, 62, 62, 36, 1, true).rotateX(Math.PI / 2), mat('#6d7f76', { side: T.DoubleSide }), 0, 8, -16); hood.add(snug);
  const lampLight = new T.PointLight('#ffd58a', 1300, 2600, 1.2); lampLight.position.set(0, 0, 260); scene.add(lampLight);
  const spot = new T.Mesh(new T.CircleGeometry(230, 40), new T.MeshBasicMaterial({ color: '#fff0b8', transparent: true, opacity: .4, depthWrite: false })); spot.rotation.x = Math.PI / 2; scene.add(spot);
  const fog = smoke(26, 5200, 900, 1000); fog.position.set(400, -500, 1250); scene.add(fog);
  // 假人
  const skin = mat('#d9d4ca'), suit = mat('#7f95a8'), gm = mat('#d7a55a');
  const limb = (r1, r2, m) => { const g = new T.CylinderGeometry(r2, r1, 1, 18); g.rotateX(Math.PI / 2); g.translate(0, 0, .5); const o = new T.Group(), s = mesh(g, m); o.add(s, ball(r1 * 2, r1 * 2, r1 * 2, m, 0, 0, 0)); o.s = s; scene.add(o); return o; };
  const aim = (o, a, b) => { o.position.copy(a); const d = b.clone().sub(a), l = d.length(); o.quaternion.setFromUnitVectors(V(0, 0, 1), d.divideScalar(l)); o.s.scale.z = l; };
  const P = { chest: limb(125, 150, suit), neck: limb(48, 46, skin), head: ball(196, 152, 226, skin, 0, 0, 0), nose: ball(30, 22, 40, skin, 0, 0, 0), hip: ball(230, 300, 210, suit, 0, 0, 0), sh: ball(200, 380, 150, suit, 0, 0, 0) }; scene.add(P.head, P.nose, P.hip, P.sh); P.chest.s.scale.set(.75, 1, 1);
  for (const k of ['l', 'r']) { P['ua' + k] = limb(52, 44, suit); P['fa' + k] = limb(42, 34, skin); P['h' + k] = ball(92, 62, 100, skin, 0, 0, 0); P['g' + k] = ball(112, 84, 150, gm, 0, 0, 0); P['th' + k] = limb(82, 62, suit); P['sk' + k] = limb(58, 44, suit); P['f' + k] = ball(250, 96, 80, skin, 0, 0, 0); scene.add(P['h' + k], P['g' + k], P['f' + k]); }
  const ik = (a, b, l1, l2, pole) => { const d = b.clone().sub(a); let l = d.length(); const m = l1 + l2 - 2; if (l > m) { d.multiplyScalar(m / l); b = a.clone().add(d); l = m; } d.divideScalar(l); const p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(), c = Math.min(l1, Math.max(-l1, (l1 * l1 - l2 * l2 + l * l) / (2 * l))); return [a.clone().addScaledVector(d, c).addScaledVector(p, Math.sqrt(Math.max(0, l1 * l1 - c * c))), b]; };
  const ROOTS = []; { let s = 0, a = null; for (let i = 0; i <= END * 30; i++) { const k = key(ROOT, i / 30); if (a && i / 30 > 4.2) s += Math.hypot(k[1] - a[1], k[2] - a[2]); ROOTS.push(s); a = k; } }
  let t = 0, playing = false, sound = true, lastBeep = -1, chap = -1;
  const deg = Math.PI / 180, qz = new T.Quaternion(), Z = V(0, 0, 1);
  function pose(t) {
    const r = key(ROOT, t), root = V(r[1], r[2], r[3]), yaw = r[4] * deg, F = V(Math.cos(yaw), Math.sin(yaw), 0), L = V(-Math.sin(yaw), Math.cos(yaw), 0);
    const B = (f, l, u) => root.clone().addScaledVector(F, f).addScaledVector(L, l).add(V(0, 0, u));
    const i = Math.min(END * 30, t * 30), s = ROOTS[Math.floor(i)], sp = Math.min(1, Math.abs((ROOTS[Math.min(END * 30, Math.floor(i) + 8)] - ROOTS[Math.max(0, Math.floor(i) - 8)])) / 180);
    const tp = key(TORSO, t)[1] * deg, up = F.clone().multiplyScalar(Math.sin(tp)).addScaledVector(Z, Math.cos(tp)), fw = F.clone().multiplyScalar(Math.cos(tp)).addScaledVector(Z, -Math.sin(tp));
    root.z -= sp * 14; const neck = root.clone().addScaledVector(up, 455), chestTop = root.clone().addScaledVector(up, 400);
    aim(P.chest, root.clone().addScaledVector(up, 30), chestTop); P.chest.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(fw, L, up)); const bq = P.chest.quaternion.clone();
    P.hip.position.copy(root); P.hip.quaternion.copy(bq); P.sh.position.copy(chestTop); P.sh.quaternion.copy(bq);
    const nod = Math.max(tp + key(NOD, t)[1] * deg, -Math.PI / 2) - (tp > 0 ? tp * .7 : 0), hu = F.clone().multiplyScalar(Math.sin(nod)).addScaledVector(Z, Math.cos(nod)), hf = F.clone().multiplyScalar(Math.cos(nod)).addScaledVector(Z, -Math.sin(nod));
    const hq = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(hf, L, hu)), head = neck.clone().addScaledVector(up, 10).addScaledVector(hu, 125).addScaledVector(hf, 12);
    aim(P.neck, neck.clone().addScaledVector(up, -40), head); P.head.position.copy(head); P.head.quaternion.copy(hq); P.nose.position.copy(head).addScaledVector(hf, 98).addScaledVector(hu, -12); P.nose.quaternion.copy(hq);
    // 腳：躺、坐、走三種目標混合；著地的腳不滑動
    const ft = key(FT, t)[1], stride = 900;
    for (const [k, sd] of [['l', 1], ['r', -1]]) {
      const hip = root.clone().addScaledVector(L, sd * 88), lie = V(-1050 - sd * 95, -1590, -340), sit = B(330, sd * 100, 0); sit.z = FLOOR + 62;
      const u = (s / stride + (sd > 0 ? 0 : .5)) % 1, off = u < .5 ? stride * (.25 - u) : stride * (-.25 + (u - .5)), stand = B(off * sp + 10, sd * 92, 0); stand.z = FLOOR + 62 + (u < .5 ? 0 : Math.sin((u - .5) * 2 * Math.PI) * 90 * sp);
      let foot = ft < 1 ? lie.lerp(sit, ft) : sit.lerp(stand, ft - 1); if (ft > 0 && ft < 1) foot.z += Math.sin(ft * Math.PI) * 170;
      const [kn, an] = ik(hip, foot, 410, 410, F.clone().addScaledVector(Z, ft < 1 ? 1.2 : .05)); aim(P['th' + k], hip, kn); aim(P['sk' + k], kn, an);
      const fo = P['f' + k]; fo.position.copy(an).addScaledVector(F, 55).add(V(0, 0, -18)); fo.quaternion.setFromAxisAngle(Z, yaw); if (ft < .5) { fo.position.copy(an).add(V(0, -20, 45)); fo.quaternion.setFromAxisAngle(V(1, 0, 0), 0).multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2)); }
      const H = sd > 0 ? HL : HR; let n = 1; while (n < H.length - 1 && t > H[n][0]) n++; const a = H[n - 1], b = H[n], w = q => q[4] === 'w' ? V(q[1], q[2], q[3]) : B(q[1], q[2], q[3]);
      let hand = w(a).lerp(w(b), ease((t - a[0]) / (b[0] - a[0]))); if (t > 20 && sd > 0 && t < 28.4) hand.addScaledVector(F, Math.sin(s / stride * 2 * Math.PI) * -110 * sp);
      const sh = chestTop.clone().addScaledVector(L, sd * 185), [el, wr] = ik(sh, hand, 290, 300, V(0, 0, -1).addScaledVector(L, sd * .7).addScaledVector(F, -.4)); aim(P['ua' + k], sh, el); aim(P['fa' + k], el, wr);
      const hq2 = new T.Quaternion().setFromUnitVectors(Z, wr.clone().sub(el).normalize()), worn = sd > 0 ? t > 13.8 : t > 15.2; for (const g of ['h', 'g']) { P[g + k].position.copy(wr); P[g + k].quaternion.copy(hq2); } P['g' + k].visible = worn; P['h' + k].visible = !worn; P['w' + k] = wr;
    }
    // 面罩：在燈上 → 手提著 → 戴在頭上
    const face = yaw + Math.PI / 2, wear = head.clone().addScaledVector(hu, -128), up1 = hoodHome.clone().add(V(0, 0, 238));
    const HK = [[6.2, hoodHome, -45], [7, up1, -45], [8.2, B(300, 0, 566), 90], [8.9, B(235, 0, 640), 90], [9.7, B(20, 0, 735), 90], [10.6, wear, 90]];
    if (t >= 10.6) { hood.position.copy(wear); hood.quaternion.copy(hq).multiply(qz.setFromAxisAngle(Z, Math.PI / 2)); } else { let n = 1; while (n < 5 && t > HK[n][0]) n++; const a = HK[n - 1], b = HK[n], u = ease((t - a[0]) / (b[0] - a[0])); hood.position.lerpVectors(a[1], b[1], u); hood.quaternion.setFromAxisAngle(Z, (a[2] + (b[2] - a[2]) * u) * deg + (n > 2 ? yaw : 0)); }
    snug.visible = t > 10.3;
    drawer.position.y = -128 * ease((t - 12.1) / .9); lamp.parts.glove_right.visible = t < 13.8; lamp.parts.gloves.visible = t < 15.2;
    // 手電筒：握住頭端抽出，再放平照向前方
    const tq = new T.Quaternion().setFromAxisAngle(Z, -Math.PI / 4), ahead = new T.Quaternion().setFromUnitVectors(Z, F.clone().addScaledVector(Z, -.03).normalize());
    const g = P.wr; if (t < 16.6) { torch.position.copy(torchHome); torch.quaternion.copy(tq); } else if (t < 17.6) { torch.quaternion.copy(tq); torch.position.set(0, 0, torchHome.z + Math.max(0, g.z - 305)); } else { const u = ease((t - 17.6) / .9); torch.quaternion.slerpQuaternions(tq, ahead, u); torch.position.copy(g).add(V(0, 0, -(175 - 105 * u)).applyQuaternion(torch.quaternion)); }
    if (t >= 16.6) { const g2 = P.gr; g2.position.copy(torch.position).add(V(0, 0, t < 17.6 ? 175 : 175 - 105 * ease((t - 17.6) / .9)).applyQuaternion(torch.quaternion)); }
    const on = t > 17; beam.visible = on; beam.scale.z = 1; spot.visible = t > 27.4 && t < 28.9; if (spot.visible) spot.position.set(root.x - 40, W - 24, 120);
    door.rotation.z = 1.45 * ease((t - 28.8) / .9);
    return { root, head };
  }
  const lit = (o, c, i) => { for (const m of [].concat(o.material)) { m.emissive.set(c); m.emissiveIntensity = i; } };
  lit(lamp.parts.lamp_strip, '#ffe9b0', 1.6); lit(lamp.parts.shade_frame, '#efe7d6', .12);
  for (const m of lamp.parts.torch.material) if (m.color.getHexString() === 'fff3cf') m.userData.glow = 1;
  const focus = [[0, -800, -650, -330, 2300], [3.6, -650, -450, -250, 2300], [5.6, -260, -60, 200, 1500], [10.8, -260, -60, 280, 1500], [11.8, -220, -80, 130, 1450], [18.4, -200, -120, 170, 1600], [21, -100, -600, 0, 2300], [25, 800, -800, 0, 2300], [28, 1850, -300, 170, 2900], [32, 1900, 0, 170, 2900]];
  const view = { target: [-800, -650, -330], dir: [-.32, -1, .3], w: 2300, h: 2100, follow: true };
  const range = $('d-range'); range.max = END;
  function ui() { $('d-play').textContent = playing ? '暫停' : t >= END ? '重新播放' : t > 0 ? '繼續' : '播放示範'; $('d-sound').textContent = sound ? '警報聲：開' : '警報聲：關'; $('d-sound').setAttribute('aria-pressed', sound); }
  function show() { range.value = t; range.setAttribute('aria-valuetext', `${Math.round(t)} 秒，共 ${END} 秒`); $('d-time').textContent = `${Math.floor(t)} / ${END} 秒`; let n = 0; CHAPTERS.forEach((x, i) => { if (t >= x[0]) n = i; }); if (n !== chap) { chap = n; $('d-say').textContent = CHAPTERS[n][1]; document.querySelectorAll('#d-list button').forEach((b, i) => b.toggleAttribute('aria-current', i === n)); } }
  const seek = x => { t = x; lastBeep = Math.floor(t / 2); view.follow = true; show(); ui(); wake(); };
  CHAPTERS.forEach(([at, text]) => { const li = document.createElement('li'), b = document.createElement('button'); b.textContent = text; b.onclick = () => { seek(at + .01); playing = true; ui(); }; li.append(b); $('d-list').append(li); });
  $('d-play').onclick = () => { if (!playing && t >= END) t = 0; playing = !playing; if (playing) view.follow = true; ui(); wake(); };
  $('d-sound').onclick = () => { sound = !sound; ui(); }; range.oninput = () => { playing = false; seek(+range.value); };
  let clock = 0;
  function frame(now, dt) {
    clock = now; if (playing) { t = Math.min(END, t + dt); if (t >= END) playing = false; show(); if (!playing) ui(); const b = Math.floor(t / 2); if (sound && b !== lastBeep && t < 28) { lastBeep = b; beep(); } }
    pose(t); const blink = Math.floor(t * 2) % 2 === 0; for (const m of lamp.parts.link_light.material) if (m.color.getHexString() !== '4a4a48') { m.color.set('#e8402a'); m.emissive.set(blink ? '#ff3b20' : '#000'); }
    for (const m of lamp.parts.torch.material) if (m.userData.glow) { m.emissive.set(t > 17 ? '#fff1c8' : '#000'); m.emissiveIntensity = 1.3; }
    fog.set(t, .42 * ease(t / 3)); const f = key(focus, t); view.target = [f[1], f[2], f[3]]; view.w = f[4]; view.h = f[4] * .95; return playing;
  }
  show(); ui();
  return { scene, frame, view, stop() { playing = false; ui(); }, seek };
}
