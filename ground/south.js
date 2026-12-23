// Paints the lake shore south of the village: untouched wild nature in the locked fine-pixel style (every map px = 3 fine px, limited ramps, no blur).
// Only ground/build.js loads this file; visitors get the finished tiles. Rule for this area: no buildings, roads, fields, fences, cut stumps or any other trace of settlement.
// paintSouth(kit, season, spill) returns a canvas that starts PAD map px above the old south edge; those rows are see-through and hold only what leans over the edge.
window.SOUTH_PAD = 40;
window.paintSouth = (kit, season, spill) => {
  const { NY, K, HC, SOUTH, LILIES, HERONS, ICE, hh, vn, fbm, tone, ramp, riverX, forestEdge, creekY, lakeIn, revealed, treeHD, hash, cl } = kit, PAD = window.SOUTH_PAD;
  const FW = SOUTH.w * K, FH = (SOUTH.h + PAD) * K, TOP = SOUTH.y - PAD, BOT = SOUTH.y + SOUTH.h;
  const cv = document.createElement('canvas'); cv.width = FW; cv.height = FH;
  const cx = cv.getContext('2d'), img = cx.createImageData(FW, FH), D = img.data;
  const win = season === 'winter', sp = season === 'spring', su = season === 'summer', au = season === 'autumn', GR = HC.grass[season], LF = HC.leaf[season];
  const FY = y => (y - TOP) * K;
  const put = (x, y, c) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= FW || y >= FH) return; const i = (y * FW + x) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255 };
  const shade = (x, y, k) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= FW || y >= FH) return; const i = (y * FW + x) * 4; D[i] *= k; D[i + 1] *= k; D[i + 2] *= k };
  // materials
  const LAKE = ramp('#1c4a84 #22579a #2a64a4 #3373b4 #3f86c2 #52a0cc #6cb6d0 #90cccc #bce0c8'), COLD = ramp('#1c3a5c #26496e #315a82 #3e6c95'), SAND = ramp('#8d7850 #a08a5a #bea46c #d6be84 #e8d49c #f2e4b8');
  const BARK = ramp('#2a1c14 #40291b #5a3c26 #765235 #937050'), GREY = ramp('#5e574e #7d756a #9c9486 #bab2a2 #d6cfbf'), MOSS = win ? HC.snow : ramp('#24481f #356427 #4b8231 #6da040 #94bb52');
  const FLOOR = { spring: ramp('#16351f #1d4526 #29552b #3a6830 #527a34'), summer: ramp('#10291c #16351f #1d4526 #29552b #3a6830'), autumn: ramp('#3a2a18 #533a1e #704d24 #8f632a #b07c34'), winter: ramp('#a3b0be #b9c5d0 #cfd8e0 #e0e7ec #eef2f4') }[season];
  const PINE = win ? ramp('#0f2f30 #174039 #205242 #2d654c #3e7a58') : ramp('#0a2420 #103228 #174230 #205438 #2f6a40 #48824a');
  const FL = { spring: [[251, 180, 200], [255, 250, 240], [244, 214, 90], [196, 160, 230], [130, 160, 240]], summer: [[226, 64, 58], [246, 206, 62], [150, 98, 210], [90, 140, 226], [255, 250, 240]], autumn: [[232, 130, 40], [214, 170, 40], [150, 80, 170], [190, 60, 50]], winter: [] }[season];
  const ss = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) };

  // where things grow
  const memo = (f, st) => { const w = Math.ceil(SOUTH.w / st) + 1, m = new Float32Array(w * (Math.ceil((SOUTH.h + PAD) / st) + 1)).fill(NaN); return (x, y) => { const i = Math.floor((y - TOP) / st) * w + Math.floor(x / st); if (!(i >= 0 && i < m.length)) return f(x, y); if (m[i] !== m[i]) m[i] = f(x, y); return m[i] } };
  const lake = memo(lakeIn, 1), fog = memo(revealed, 1);
  const wood = memo((x, y) => { // how deep in the old forest (0-1)
    const isle = x > 300 && y > 600 ? 1 : 0, cape = Math.hypot(x - 570, (y - 500) * .6) < 48 ? .8 : 0, n = fbm(x * .013, y * .013, 201);
    const west = ss(0, 1, (forestEdge(y) + 58 + (y - 400) * .16 + (n - .5) * 190 - x) / 60), east = x > 440 ? ss(.44, .62, fbm(x * .02, y * .02, 204)) : 0;
    return Math.max(west * ss(388, 440, y + (120 - x)), isle, cape, east * .9) }, 2);
  const marsh = memo((x, y) => { let m = ss(.52, .66, fbm(x * .017, y * .017, 202)); for (const [a, b] of LILIES) m = Math.max(m, 1 - Math.hypot(x - a, y - b) / 38); return m }, 2);
  const beach = (x, y) => { const m = 1 - ss(.22, .5, marsh(x, y)), c = x < 240 ? ss(5, 20, Math.abs(y - creekY(x))) : y < 460 && Math.abs(x - riverX(y)) < 34 ? ss(408, 452, y) : 1; return .6 + m * c * (2 + vn(x * .035, y * .035, 203) * 11) };

  // 1) ground, sand and water
  for (let fy = PAD * K; fy < FH; fy++) { const wy = fy / K + TOP, gy = fy + (TOP + NY) * K; for (let fx = 0; fx < FW; fx++) { const wx = fx / K; if (fog(wx, wy) > 1.7) { fx += K - 1; continue }
    const d = lake(wx, wy) > -20 && lake(wx, wy) < 22 ? lakeIn(wx, wy) : lake(wx, wy), n = Math.abs(wx - riverX(wy)), inRiver = wy < 480 && n < 13 ? 1 - ss(424, 476, wy) : 0;
    if (d > 0) { // water
      const st = vn(fx * .25, gy * .03, 14), dash = vn(fx * .05, gy * .34, 14), swell = vn(wx * .03, wy * .09, 15);
      if (inRiver > (hh(fx, gy, 3) * .5 + .25)) { const q = n, t = win ? .5 + (vn(fx * .2, gy * .2, 15) - .5) * .6 : .25 + (1 - q / 10) * .12 + (q > 8.6 ? .4 : 0) + (st > .72 ? .35 : 0) + (vn(fx * .08, gy * .08, 13) - .5) * .2; put(fx, fy, tone(win ? HC.ice : HC.water, t, fx, gy, .45)); continue }
      if (win) { const edge = d - ICE - (vn(wx * .06, wy * .06, 205) - .5) * 26, cr = Math.abs(vn(wx * .055, wy * .055, 206) - .5), cr2 = Math.abs(vn(wx * .13, wy * .1, 207) - .5);
        if (edge > 0) { put(fx, fy, edge < 1.4 ? HC.ice[1] : tone(COLD, .35 + (dash > .74 ? .3 : 0) + (swell - .5) * .5, fx, gy, .4)); continue }
        const drift = vn(wx * .05, wy * .09, 208); let t = .42 + (vn(fx * .2, gy * .2, 15) - .5) * .4 + (drift > .6 ? .4 : 0) + (d < 2 ? .3 : 0); if (cr < .012 && drift < .62) t = 1; else if (cr2 < .014 && drift < .5) t = .85; if (edge > -2) t = .95; put(fx, fy, tone(HC.ice, t, fx, gy, .4)); continue }
      const near = Math.exp(-d / 11), t = .1 + near * .74 + (swell - .5) * .16 + (dash > .76 ? .12 : dash < .16 ? -.07 : 0) + (vn(fx * .1, gy * .1, 13) - .5) * .1;
      if (d < 1.1 && Math.min(lake(wx - 3, wy), lake(wx + 3, wy), lake(wx, wy - 3), lake(wx, wy + 3)) < 0 && vn(wx * .2, wy * .2, 209) > .35 && marsh(wx, wy) < .5) { put(fx, fy, [226, 244, 240]); continue }
      put(fx, fy, tone(LAKE, t, fx, gy, .45)); continue }
    const riverbank = wy < 470 && n < 13 && d > -3, bw = riverbank ? 3 : beach(wx, wy);
    if (d > -bw) { const u = -d / bw; put(fx, fy, riverbank ? tone(win ? HC.snow : HC.sand, .35 + (vn(fx * .3, gy * .3, 12) - .5) * .6 + (d < -2.3 ? -.4 : 0), fx, gy, .5) : bw < 1.5 ? tone(HC.soil, .15 + vn(fx * .3, gy * .3, 12) * .3, fx, gy, .4) : tone(win ? HC.snow : SAND, (d > -1.2 ? .12 : .5 + u * .3) + (vn(fx * .22, gy * .22, 12) - .5) * .5 + (vn(wx * .6, wy * 1.6, 210) > .74 ? .15 : 0), fx, gy, .5)); continue }
    if (d > -bw - .7 && bw > 1.5 && !win) { put(fx, fy, GR[0]); continue }
    const t = .5 + (vn(wx * .02, wy * .02, 3) * .5 + vn(wx * .04, wy * .04, 4) * .3 + vn(wx * .08, wy * .08, 5) * .2 - .5) * .75 + (vn(wx * .3, wy * .3, 5) - .5) * .18, w = wood(wx, wy);
    if (w > .35 + (hh(fx >> 1, gy >> 1, 211) - .5) * .4) put(fx, fy, tone(FLOOR, .5 + (vn(wx * .12, wy * .12, 212) - .5) * .9 + (hh(fx, gy, 213) - .5) * .25, fx, gy, .5));
    else put(fx, fy, tone(GR, t, fx, gy, .55)) } }
  // what hangs over the old edge from the village side
  if (spill) for (let y = 0; y < spill.height; y++) for (let x = 0; x < spill.width; x++) { const i = (y * spill.width + x) * 4; if (spill.data[i + 3]) put(x, y + PAD * K, [spill.data[i], spill.data[i + 1], spill.data[i + 2]]) }

  // 2) small things, painted straight on the ground
  const land = (x, y, m) => y > SOUTH.y - 6 && y < BOT && fog(x, y) < 1.2 && lake(x, y) < -(m || 0) && !(y < 470 && Math.abs(x - riverX(y)) < 14 + (m || 0)) && (y > SOUTH.y + 1 || fog(x, y) < .9), dry = (x, y, m) => land(x, y, beach(x, y) + (m || 1));
  const RX = (i, s) => hh(i, 1, s) * SOUTH.w, RY = (i, s) => SOUTH.y - 6 + hh(i, 2, s) * (SOUTH.h + 6);
  const STEM = [[46, 98, 43], [70, 120, 45]];
  const flower = (X, Y, c, big) => { const d = c.map(v => v * .72); put(X, Y + 2, STEM[0]); put(X, Y + 3, STEM[1]); put(X + 1, Y + 3, STEM[0]); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, a + b > 0 ? d : c); if (big) { put(X - 2, Y, c); put(X + 2, Y, d); put(X, Y - 2, c) } put(X, Y, sp ? [255, 236, 150] : [250, 200, 60]) };
  const tuft = (X, Y, n) => { for (let k = -2; k <= 2; k++) { const L = n + (2 - Math.abs(k)) * 2; for (let j = 0; j < L; j++) put(X + k * 1.2 + (j > L * .6 ? k * .5 : 0), Y - j, tone(win ? HC.snow : GR, .18 + j / L * .55, 0, 0, 0)) } };
  const fern = (X, Y, s) => { for (let k = 0; k < 7; k++) { const a = -Math.PI * (k + .5) / 7 + (hh(X, k, 1) - .5) * .3; for (let j = 0; j < 7 * s; j++) { const x = X + Math.cos(a) * j, y = Y + Math.sin(a) * j * .75 + j * j * .035 / s; put(x, y, tone(win ? HC.berry : LF, .35 + j * .05, 0, 0, 0)); if (j % 2) { put(x, y - 1, tone(win ? HC.berry : LF, .62, 0, 0, 0)); put(x, y + 1, tone(win ? HC.berry : LF, .2, 0, 0, 0)) } } } };
  const shroom = (X, Y, c, r) => { put(X, Y + 1, [236, 226, 206]); put(X, Y + 2, [214, 200, 176]); for (let a = -r; a <= r; a++) put(X + a, Y, c.map(v => v * .8)); for (let a = 1 - r; a < r; a++) put(X + a, Y - 1, c); if (c[0] > 190) { put(X - 1, Y, [255, 255, 255]); put(X + 1, Y - 1, [255, 255, 255]) } };
  // blades, forest litter
  for (let i = 0; i < 30000; i++) { const x = RX(i, 221), y = RY(i, 222); if (!dry(x, y)) continue; const X = x * K, Y = FY(y); if (wood(x, y) > .5) { if (i % 3 === 0) { const c = au ? tone(LF, hh(i, 3, 223), 0, 0, 0) : tone(FLOOR, .75 + hh(i, 3, 223) * .3, 0, 0, 0); put(X, Y, c); put(X + 1, Y, c) } continue } const L = 2 + (hh(i, 3, 223) * 3 | 0), lean = hh(i, 4, 223) < .5 ? -1 : 1, t = .55 + hh(i, 5, 223) * .4; for (let j = 0; j < L; j++) put(X + (j > L / 2 ? lean : 0), Y - j, tone(GR, t + j * .08, 0, 0, 0)) }
  // pebbles and shells on the sand, stones under the clear shallows
  for (let i = 0; i < 16000; i++) { const x = RX(i, 224), y = RY(i, 225), d = lake(x, y); if (d > 5 || d < -beach(x, y) || fog(x, y) > 1.2 || y < 402 || (win && d > 0)) continue; const X = x * K, Y = FY(y), v = hh(i, 3, 226), r = v < .12 ? 2 : 1, dk = d > 0 ? .66 : 1; if (v > .55) continue;
    for (let b = -r; b <= r; b++) for (let a = -r - 1; a <= r + 1; a++) if ((a / (r + 1.2)) ** 2 + (b / (r + .3)) ** 2 < 1) { const c = tone(HC.rock, .7 - (a + b * 1.4) / (r * 5), a, b, .2); put(X + a, Y + b, d > 0 ? [c[0] * .5, c[1] * .72, c[2] * .8] : c) } if (dk === 1 && v > .52) { put(X, Y, [250, 232, 220]); put(X + 1, Y, [240, 190, 180]) } }
  // meadow flowers, wild and uneven
  if (FL.length) for (let i = 0; i < 70000; i++) { const x = RX(i, 231), y = RY(i, 232), f = fbm(x * .03, y * .03, 41); if (!dry(x, y, 1.5) || wood(x, y) > .45 || (f < .46 && hh(i, 3, 233) > .07)) continue; const c = FL[(fbm(x * .04, y * .04, 42) * FL.length * 1.7 + hh(i, 4, 233) * 1.1 | 0) % FL.length]; flower(x * K, FY(y), c, hh(i, 5, 233) < .3) }
  // forest floor: bluebells and white stars in spring, ferns, mushrooms, moss cushions
  for (let i = 0; i < 17000; i++) { const x = RX(i, 234), y = RY(i, 235), w = wood(x, y); if (w < .3 || !dry(x, y, 1)) continue; const v = hh(i, 3, 236), X = x * K, Y = FY(y), bell = vn(x * .05, y * .05, 237);
    if (sp && bell > .52 && v < .7) { put(X, Y, [122, 120, 226]); put(X + 1, Y, [90, 88, 196]); put(X, Y - 1, [160, 156, 244]); put(X, Y + 1, STEM[1]); put(X, Y + 2, STEM[0]) } else if (v < .12) fern(X, Y, .8 + hh(i, 4, 236) * .7); else if (v < (au ? .2 : .145) && !win) { const c = hh(i, 5, 236) < .5 ? [204, 52, 40] : [186, 132, 78]; for (let k = 0; k < 3; k++)shroom(X + k * 5 - (k & 1), Y + (k & 1) * 3, c, k ? 1 : 2) }
    else if (v < .2) { for (let b = -3; b <= 3; b++) for (let a = -6; a <= 6; a++) if ((a / 6) ** 2 + (b / 3) ** 2 + (vn(a * .5, b * .5, i) - .5) * .5 < .9) put(X + a, Y + b, tone(MOSS, .6 - (a + b * 2) / 16, a, b, .4)) } }
  // tall meadow grass
  for (let i = 0; i < 5200; i++) { const x = RX(i, 238), y = RY(i, 239); if (!dry(x, y, 1) || wood(x, y) > .5 || fbm(x * .04, y * .04, 43) > .53) continue; tuft(x * K, FY(y), 4 + (hh(i, 3, 239) * 3 | 0)) }

  // 3) lily pads
  const pad = (X, Y, r, i) => { for (let b = -r; b <= r; b++) for (let a = -r * 1.5; a <= r * 1.5; a++) { const q = (a / r / 1.5) ** 2 + (b / r) ** 2; if (q < 1.02 && !(a > 0 && Math.abs(b) < a * .22)) put(X + a, Y + b, q > .72 ? [52, 108, 52] : a + b < 0 ? [112, 174, 78] : [76, 138, 60]) } for (let a = -r; a <= r; a++)shade(X + a, Y + r + 1, .8);
    if (au || i % 3) return; const c = i % 2 ? [255, 190, 214] : [255, 250, 244]; for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [-1, 0], [1, 0], [0, -1]]) put(X + a, Y + b - 1, b > 0 ? c.map(v => v * .86) : c); put(X, Y - 1, [250, 206, 80]) };
  if (!win) { const P = []; const lily = (x, y, i) => { const r = 2 + (hh(i, 7, 241) * 2.6 | 0); if (lake(x, y) < 3 || fog(x, y) > 1 || P.some(q => Math.hypot(q[0] - x, (q[1] - y) * 1.4) < (q[2] + r) * .52)) return; P.push([x, y, r]); pad(x * K | 0, FY(y) | 0, r, i) };
    LILIES.forEach(([x, y], i) => { lily(x, y, i * 3 + 1); for (let k = 0; k < 60; k++) { const a = hh(i, k, 242) * 6.28, r = 2 + hh(k, i, 243) * 15; lily(x + Math.cos(a) * r, y + Math.sin(a) * r * .75, i * 31 + k) } });
    for (let i = 0; i < 26000; i++) { const x = RX(i, 244), y = RY(i, 245), d = lake(x, y); if (d < 3 || d > 17 || marsh(x, y) < .5 || y < 470) continue; lily(x, y, i) } }

  // 4) standing things, drawn back to front
  const O = [], add = (y, f) => O.push([y, f]);
  const LOGS = [], big = [];
  const blob = (X, Y, rx, ry, moss, sd) => { for (let b = -ry; b <= ry + 3; b++) for (let a = -rx; a <= rx + 2; a++) { const e = (vn(a * .18 + sd, b * .18, 251) - .5) * .4, q = (a / rx) ** 2 + (b / ry) ** 2 + e; if (q < .92) { const t = .62 - (a / rx + b / ry * 1.3) * .28 + (vn(a * .3, b * .3, sd & 255) - .5) * .3, m = moss && vn(a * .16 + sd, b * .2, 252) - b / ry * .28 > .52; put(X + a, Y + b, q > .74 ? HC.rock[0] : tone(win && b < -ry * .2 ? HC.snow : m ? MOSS : HC.rock, t, a, b, .35)) } else if (((a - 2) / rx) ** 2 + ((b - 3) / ry) ** 2 < 1) shade(X + a, Y + b, .66) } };
  // fallen giants: broken by wind, mossy, with torn roots and shelf mushrooms
  const log = (x, y, L, ang, R, pale, sd) => { const X = x * K, Y = FY(y), ca = Math.cos(ang), sa = Math.sin(ang), RP = pale ? GREY : BARK, l = L * K;
    for (let u = 0; u < l; u += .7) for (let v = -R; v <= R; v += .7) shade(X + u * ca - v * sa + 1, Y + u * sa + v * ca + R * .8 + 1, .985);
    if (!pale) for (let k = 0; k < 9; k++) { const a = ang + Math.PI + (k - 4) * .3, n = R * (1 + hh(k, sd, 253) * 1.2); for (let j = 0; j < n; j += .5) { const px = X + Math.cos(a + j * .03 * (k % 2 ? 1 : -1)) * j, py = Y + Math.sin(a) * j; for (const [m, c] of [[-1, 0], [1, 0], [0, 3 - (j / n * 2 | 0)]]) put(px + m, py + (m ? 1 : 0), RP[c]) } }
    for (let u = 0; u < l; u += .5) { const r = R * (1 - u / l * .28) + (vn(u * .15, sd, 254) - .5) * 1.4, end = u > l - 5 && hh(u | 0, sd, 255) < .4; for (let v = -r - 1; v <= r + 1; v += .5) { if (end && Math.abs(v) > r * .5) continue; const px = X + u * ca - v * sa, py = Y + u * sa + v * ca, up = ca * v / r, e = Math.abs(v) > r; if (e) { put(px, py, RP[0]); continue } const moss = !pale && vn(u * .09, sd + 5, 256) - up * .3 > .48; put(px, py, tone(moss || (win && up < -.2) ? MOSS : RP, .58 - up * .4 + (vn(u * .12, v * .9, sd & 255) - .5) * .5, u | 0, v | 0, .25)) } }
    for (let k = 0; k < 3; k++) { const u = l * (.3 + k * .22), s = k % 2 ? 1 : -1, n = 5 + hh(k, sd, 257) * 7; for (let j = 0; j < n; j++) { const px = X + u * ca - s * (R + j) * sa + j * .6, py = Y + u * sa + s * (R * .7 + j) * ca; put(px, py, RP[2]); put(px, py + 1, RP[0]) } }
    if (!pale && !win) for (let k = 0; k < 5; k++) { const u = l * (.15 + hh(k, sd, 258) * .7), px = X + u * ca - R * .7 * sa, py = Y + u * sa + R * .7 * ca; for (let a = -2; a <= 2; a++) { put(px + a, py, [232, 170, 96]); put(px + a, py + 1, [168, 104, 54]) } } };
  // a dead tree still standing
  const snag = (x, y, h, sd) => { const X = x * K, Y = FY(y); for (let j = 0; j < h * .5; j++) for (let a = -2; a < 3; a++)shade(X + j * .9 + a, Y + j * .35, .7); for (let j = 0; j < h; j++) { const w = 3.4 * (1 - j / h * .7), o = Math.sin(j * .09 + sd) * 1.5; for (let a = -w - 1; a <= w + 1; a++) put(X + a + o, Y - j, Math.abs(a) > w ? GREY[0] : tone(GREY, .75 - a / w * .4 + (vn(a, j * .2, 9) - .5) * .4, 0, j, .2)) }
    for (let k = 0; k < 5; k++) { const j0 = h * (.35 + k * .13), s = k % 2 ? 1 : -1, n = 14 - k * 2; for (let j = 0; j < n; j++) { const px = X + s * (2 + j), py = Y - j0 - j * .7 - (j > n / 2 ? j - n / 2 : 0) * .5; put(px, py, GREY[3]); put(px, py + 1, GREY[0]); if (j === n - 5) for (let q = 0; q < 5; q++) put(px + s * q * .4, py - q, GREY[2]) } } };
  const bush = (x, y, r, fl) => { const X = x * K, Y = FY(y), R = r * K; for (let b = -R; b <= R + 3; b++) for (let a = -R - 1; a <= R + 1; a++) { const q = (a / R) ** 2 + (b / (R * .8)) ** 2 + (vn(a * .35, b * .35, x) - .5) * .35; if (q < 1) put(X + a, Y + b, tone(LF, .45 - (a + b) / (R * 2.6) + (vn((X + a) * .3, (Y + b) * .3, 7) - .5) * .5 - (q > .8 ? .25 : 0), X + a, Y + b, .4)); else if (((a - 2) / R) ** 2 + ((b - 3) / (R * .8)) ** 2 < 1) shade(X + a, Y + b, .7) }
    if (FL.length && fl < .5) { const c = FL[fl * 2 * FL.length | 0]; for (let k = 0; k < 9; k++) { const a = (hh(k, x, 5) - .5) * R * 1.5, b = (hh(k, y, 6) - .6) * R; put(X + a, Y + b, c); put(X + a + 1, Y + b, c); put(X + a, Y + b + 1, c.map(v => v * .75)) } } if (win) { for (let a = -R + 2; a < R - 2; a++) { put(X + a, Y - R * .7 + Math.abs(a) * .3, HC.snow[2]); put(X + a, Y - R * .7 + 1 + Math.abs(a) * .3, HC.snow[1]) } if (fl < .5) for (let k = 0; k < 7; k++) put(X + (hh(k, x, 5) - .5) * R * 1.4, Y + (hh(k, y, 6) - .4) * R, [200, 44, 40]) } };
  // pine seen from above: pointed tiers around a bright tip
  const pine = (x, y, r, sd) => { const X = x * K, Y = FY(y), R = r * K, n = 9 + (sd % 4); for (let b = -R; b <= R * 1.2; b++) for (let a = -R; a <= R * 1.4; a++) if (((a - R * .35) / R) ** 2 + ((b - R * .5) / (R * .8)) ** 2 < .9) shade(X + a, Y + b, .6);
    for (const [k, s] of [[0, 1], [1, .76], [2, .52], [3, .28]]) { const cyy = Y - k * R * .13, rr = R * s; for (let b = -rr; b <= rr; b++) for (let a = -rr; a <= rr; a++) { const d = Math.hypot(a, b), an = Math.atan2(b, a) * n / 6.283 + k * .5 + sd * .13, saw = Math.abs(an - Math.floor(an) - .5) * 2, e = rr * (.74 + .26 * saw); if (d > e) continue; const lit = (-a - b) / (R * 2.4), t = .34 + k * .07 + lit + saw * .22 - (d > e - 1.6 ? .34 : 0) + (vn((X + a) * .4, (cyy + b) * .4, 260) - .5) * .25; put(X + a, cyy + b, win && lit + k * .05 + (saw - .5) * .25 > .1 && d < e - 1 ? tone(HC.snow, .5 + lit, X + a, Y + b, .3) : tone(PINE, t, X + a, Y + b, .35)) } } };
  const reeds = (x, y, n, sd) => { for (let k = 0; k < n; k++) { const X = (x + (hh(k, sd, 261) - .5) * 9) * K | 0, Y = FY(y + (hh(k, sd, 262) - .5) * 4) | 0, L = 11 + (hh(k, sd, 263) * 13 | 0), ln = hh(k, sd, 264) < .5 ? -1 : 1; for (let j = 0; j < L; j++) { const xx = X + (j > L * .55 ? ln * ((j - L * .55) / 4 | 0) : 0), c = win ? tone(SAND, .2 + j / L * .5, 0, 0, 0) : j < 3 ? LF[0] : tone(LF, .25 + j / L * .55, 0, 0, 0); put(xx, Y - j, c); if (j < L * .4) put(xx + 1, Y - j, tone(LF, .15, 0, 0, 0)) }
      if (hh(k, sd, 265) < .42) { const xx = X + 2; for (let j = 0; j < L + 2; j++) put(xx, Y - j, win ? SAND[1] : STEM[1]); for (let j = 0; j < 5; j++) { put(xx, Y - L - 2 - j, [122, 70, 34]); put(xx + 1, Y - L - 2 - j, [84, 46, 24]) } put(xx, Y - L - 7, [190, 160, 100]); if (win) put(xx, Y - L - 8, [255, 255, 255]) } } };
  const iris = (X, Y, c) => { for (const k of [-2, 0, 2]) for (let j = 0; j < 8; j++) put(X + k * (.5 + j * .1), Y - j, tone(LF, .3 + j * .06, 0, 0, 0)); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [-2, 1], [2, 1], [0, 1], [0, 0], [-1, -2], [1, -2]]) put(X + a, Y - 9 + b, b > 0 ? c.map(v => v * .75) : c); put(X, Y - 9, [250, 214, 80]) };

  // hand-placed landmarks, kept clear of trees
  for (const [x, y, L, a, R, pale] of [[186, 607, 27, .95, 7, 0], [150, 470, 34, .3, 7, 0], [92, 742, 36, -.35, 8, 0], [300, 470, 24, -.2, 6, 0], [112, 846, 26, .5, 6, 0], [556, 470, 22, .8, 5, 0], [44, 560, 30, .15, 7, 0], [668, 446, 20, -.3, 5, 0]]) { LOGS.push([x + Math.cos(a) * L / 2, y + Math.sin(a) * L / 2, L * .6]); add(y + Math.max(0, Math.sin(a) * L) + 2, () => log(x, y, L, a, R, pale, x)) }
  // trees: very old and very young ones together
  for (const [a, b] of LILIES) big.push([a, b, 0, -4]);
  const kinds = [LF, LF.map(c => [c[0] * .72, c[1] * .82, c[2] * .86]), LF.map(c => [Math.min(255, c[0] * 1.2 + 8), Math.min(255, c[1] * 1.1 + 6), c[2]])];
  const T = [];
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < 5200; i++) { const x = RX(i, 271 + pass), y = RY(i, 281 + pass), w = wood(x, y), r = pass === 0 ? 11.5 + hh(i, 3, 291) * 4 : pass === 1 ? 7.5 + hh(i, 3, 292) * 3 : 4 + hh(i, 3, 293) * 2.6;
    if (y < SOUTH.y + 2 && (x > 104 || fog(x, y) > 1)) continue; if (hh(i, 4, 294 + pass) > (w > .3 ? w * w : .012 * (pass + 1)) * (pass ? 1 : .5)) continue; const isle = x > 300 && y > 600;
    if (fog(x, y) > 1.6 || lake(x, y) > -(isle ? 3 : r * .62 + 2) || (y < 480 && Math.abs(x - riverX(y)) < 15 + r) || (y > 500 && y < 700 && x < 262 && Math.abs(y - creekY(x)) < 4 + r * .8)) continue;
    if (LOGS.some(q => Math.hypot(q[0] - x, (q[1] - y) * 1.3) < q[2] + r * .75) || T.some(q => Math.hypot(q[0] - x, q[1] - y) < (q[2] + r) * (pass === 2 ? .7 : .8))) continue; T.push([x, y, r, i]) }
  for (const [x, y, r, i] of T) { const pn = vn(x * .018, y * .018, 295) + (hh(i, 6, 296) - .5) * .35, sd = (x * 7 + y) | 0;
    if (pn > .56) add(y + r * .3, () => pine(x, y, r * .95, sd)); else { const k = hh(i, 7, 296), LFk = sp && k > .86 && r < 11 ? HC.pink : win ? LF : kinds[vn(x * .03, y * .03, 297) * 3 + k * .8 | 0] || LF; add(y + r * .3, () => treeHD(put, shade, Math.round(x * K), Math.round(FY(y)), r * K, LFk, season, sd)) } }
  const free = (x, y, r) => !T.some(q => Math.hypot(q[0] - x, q[1] - y) < q[2] + r) && !LOGS.some(q => Math.hypot(q[0] - x, (q[1] - y) * 1.3) < q[2] + r);
  for (const [x, y, h] of [[232, 588, 46], [66, 690, 40], [505, 655, 36], [276, 432, 40], [160, 796, 44], [640, 462, 34]]) if (lake(x, y) < -1) add(y, () => snag(x, y, h, x));
  // boulders, alone or in families; some stand in the water
  for (let i = 0; i < 420; i++) { const x = RX(i, 301), y = RY(i, 302), r = 2.2 + hh(i, 3, 303) ** 2 * 5.5; if (fog(x, y) > 1.2 || y < 408 || lake(x, y) > 6 || !free(x, y, r + 1) || (y < 480 && Math.abs(x - riverX(y)) < 15 + r) || hh(i, 4, 303) > .42) continue; const n = 1 + (hh(i, 5, 303) * 3 | 0); for (let k = 0; k < n; k++) { const a = x + k * r * 1.25, b = y + (k & 1) * r * .7, q = r * (1 - k * .25); if (lake(a, b) < 8) add(b + q * .5, () => blob(a * K | 0, FY(b) | 0, q * K | 0, q * .72 * K | 0, 1, i * 7 + k)) } }
  for (let x = 14; x < 236; x += 7) for (const s of [-1, 1]) if (hh(x, s, 304) < .55) { const y = creekY(x) + s * 4.6, r = 1.4 + hh(x, s, 305) * 1.6; if (free(x, y, -2) && lake(x, y) < 1) add(y, () => blob(x * K, FY(y) | 0, r * K | 0, r * .75 * K | 0, 1, x)) }
  // bushes, driftwood, reeds, irises
  for (let i = 0; i < 2200; i++) { const x = RX(i, 311), y = RY(i, 312), r = 2.2 + hh(i, 3, 313) * 2.6; if (dry(x, y, r + 1) && free(x, y, r * .6) && y > 406) add(y, () => bush(x, y, r, hh(i, 4, 313))) }
  { let n = 0; for (let i = 0; i < 900 && n < 11; i++) { const x = RX(i, 314), y = RY(i, 315), d = lake(x, y); if (d > -2.5 || beach(x, y) < 7 || d < -6 || y < 480 || fog(x, y) > 1 || !free(x, y, 3)) continue; n++; add(y, () => log(x, y, 6 + hh(i, 3, 316) * 7, (hh(i, 4, 316) - .5) * 1.2, 2.2, 1, i)) } }
  for (let i = 0; i < 9000; i++) { const x = RX(i, 321), y = RY(i, 322), d = lake(x, y), m = marsh(x, y); if (d < -2.5 || d > 6.5 || m < .42 || fog(x, y) > 1.1 || y < 440 || (y < 700 && x < 226) || HERONS.some(h => Math.abs(h[0] - x) < 9 && y > h[1] - 1 && y < h[1] + 13) || hh(i, 3, 323) > .75 * m) continue; add(y, () => reeds(x, y, 4 + (hh(i, 4, 323) * 5 | 0), i)) }
  if (sp || su) for (let i = 0; i < 5000; i++) { const x = RX(i, 324), y = RY(i, 325), d = lake(x, y); if (d > -.8 || d < -7 || marsh(x, y) < .4 || y < 410 || fog(x, y) > 1.1 || !free(x, y, 0) || hh(i, 3, 326) > .3) continue; add(y, () => iris(x * K | 0, FY(y) | 0, hh(x >> 4, y >> 4, 327) < .55 ? [132, 92, 214] : [246, 208, 70])) }
  O.sort((a, b) => a[0] - b[0]); for (const o of O) o[1]();

  // 5) fog of the unexplored land, dithered at map-px size, the same as in the village painter
  for (let wy = TOP; wy < BOT; wy++) for (let wx = 0; wx < SOUTH.w; wx++) { const d = revealed(wx, wy), th = 1 + hash(wx >> 1, wy >> 1) * .25; if (d <= th) continue; const c = tone(HC.fog, d > 1.35 ? 1 : .5 + (hash(wx, wy) - .5), wx, wy, .6);
    for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) if (wy < SOUTH.y) { const q = ((FY(wy) + j) * FW + wx * K + i) * 4; D[q + 3] = 0 } else put(wx * K + i, FY(wy) + j, c) }
  cx.putImageData(img, 0, 0);
  cv.trees = T.map(q => q.slice(0, 3)); cv.bridge = [[186, 607], [202, 629]]; // the fallen tree over the creek
  return cv;
};
