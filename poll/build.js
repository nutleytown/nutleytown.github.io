// Paints the animal pictures of the poll: poll/<animal>.webp, in the same fine-pixel style as the front views in index.html.
// Needs Playwright and Python with Pillow. Run from the repository root: node poll/build.js [animal ...]
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');

/* Runs inside index.html, next to its painter. (0,0) = between the feet, all numbers are fine pixels, everybody looks left. */
function pollPainters() {
  const W = 270, H = 201, FUR = { hedgehog: ['#8a6242', '#b88a60', '#d0a678'], beaver: ['#57301a', '#7a4828', '#935c36'], owl: ['#6a4524', '#94683a', '#b08450'] };
  const eye = (q, x, y, rx, ry, px) => { q.ell(x, y, rx + 1.6, ry + 1.6, '#1b0c09'); q.ell(x, y, rx, ry, '#fff8e8'); q.ell(x + px, y + 1, rx * .48, ry * .55, '#1b0c09'); q.rect(x + px - 2, y - 2, 2, 2, '#ffffff') };
  const arm = (q, x0, y0, x1, y1, x2, y2, t, c, hand) => { for (const [k, d] of [['#2a160c', 2.4], [c, 0]]) { q.line(x0, y0, x1, y1, t + d, k); q.line(x1, y1, x2, y2, t + d, k); q.ell(x2, y2, t * .62 + d / 2, t * .62 + d / 2, d ? k : hand) } };
  const ANIMALS = {
    hedgehog(q) {
      const F = FUR.hedgehog, S = ['#3a2618', '#5e402a', '#80593a', '#d8b98a'], L = '#f6e8cc';
      q.shadow(8, 0, 54, 7);
      for (let ring = 0; ring < 6; ring++) for (let k = 0; k <= 26; k++) {                                                    // quills, from the outside in
        const a = -2.35 + k / 26 * 3.75 + (ring & 1) * .07, r = 1 - ring * .15, x = 16 + Math.cos(a) * 46 * r, y = -62 + Math.sin(a) * 56 * r, dx = Math.cos(a) * 15 + 4, dy = Math.sin(a) * 15 + 3;
        if (y > -9) continue; q.poly([[x - dy * .34, y + dx * .34], [x + dx, y + dy], [x + dy * .34, y - dx * .34]], S[(k + ring) % 3]); q.line(x + dx * .72, y + dy * .72, x + dx, y + dy, 1, S[3]) }
      q.ell(20, -56, 24, 44, S[0]);
      q.ell(14, -6, 20, 6.5, F[0]); q.ell(-16, -5, 20, 6.5, F[1]);
      q.ell(-6, -40, 31, 36, furM(-6, -40, 31, 36, F)); q.ell(-13, -37, 21, 29, L); q.ell(-10, -17, 15, 7, '#dcc49c');
      q.ell(10, -103, 9, 10, F[0]); q.ell(9, -102, 5, 6, '#e0a08c');
      q.ell(-10, -86, 28, 24, furM(-10, -86, 28, 24, F)); q.ell(-14, -82, 23, 18, L);
      q.poly([[-28, -92], [-55, -80], [-54, -74], [-26, -68]], (x, y) => y > -74 ? '#dcc49c' : L); q.ell(-55, -78, 5.6, 5, '#1b0c09'); q.rect(-58, -81, 3, 2, '#8a7a78');
      q.line(-46, -72, -30, -68, 1, '#6a3a24'); q.line(-30, -68, -24, -71, 1, '#6a3a24'); q.ell(-10, -73, 5, 3, '#eeb09a');
      for (let k = 0; k < 6; k++) { const x = -30 + k * 8; q.poly([[x - 5, -101 - Math.min(k, 3) * 2], [x + 5 + k, -122 - Math.min(k, 3) * 2], [x + 6, -100]], S[k % 3]); q.line(x + 3 + k * .7, -117 - Math.min(k, 3) * 2, x + 5 + k, -121 - Math.min(k, 3) * 2, 1, S[3]) }
      eye(q, -29, -90, 5.6, 7, -2); eye(q, -11, -90, 7, 8, -2.4);
      q.line(-22, -62, 22, -26, 3, '#7a3a26');                                                                               // healer's bag
      q.rect(8, -36, 32, 25, (x, y) => y < -25 ? '#c0583a' : '#98402a'); q.rect(8, -26, 32, 1, '#5e2418'); q.ell(24, -18, 6.5, 4, '#cfe8a0'); q.line(16, -14, 29, -20, 1, '#458a3c');
      arm(q, 4, -60, -10, -42, -36, -44, 8, F[1], F[2]);
      q.line(-38, -34, -47, -66, 2, '#458a3c');                                                                              // a sprig of herbs
      for (const [x, y] of [[-50, -50], [-37, -52], [-53, -60], [-41, -63]]) { q.ell(x, y, 5.6, 3.4, '#1f4a24'); q.ell(x, y, 4.4, 2.4, '#7fc05e') }
      for (const [x, y] of [[-48, -71], [-52, -67], [-44, -68]]) q.ell(x, y, 2.6, 2.6, '#b48ae0'); q.ell(-37, -43, 5.4, 4.8, F[2]);
    },
    beaver(q) {
      const F = FUR.beaver, L = '#b98455';
      q.shadow(12, 0, 62, 7);
      q.poly([[26, -26], [58, -42], [78, -34], [82, -18], [70, -6], [30, -6]], (x, y) => ((x + y) % 9 === 0 || (x - y + 400) % 9 === 0) ? '#2f2a2c' : y < -28 ? '#6e6468' : '#575054');   // flat tail
      q.ell(22, -6, 24, 7, F[0]); q.ell(-16, -5, 24, 7, F[0]); q.ell(-22, -6, 14, 4, F[1]);
      q.ell(4, -52, 44, 48, furM(4, -52, 44, 48, F)); q.ell(-12, -42, 25, 32, L); q.ell(-9, -21, 18, 9, '#9a6a42');
      q.ell(12, -124, 6.5, 6.5, F[0]); q.ell(12, -124, 3, 3, '#d89a7a');
      q.ell(-10, -108, 29, 25, furM(-10, -108, 29, 25, F)); q.ell(-29, -99, 17, 12, L); q.ell(-24, -91, 13, 6, '#9a6a42');
      q.rect(-38, -89, 6, 12, '#fff4d0'); q.rect(-32, -89, 1, 12, '#a88a50'); q.rect(-31, -89, 6, 12, '#fff4d0');
      q.ell(-43, -105, 6, 4.6, '#1b0c09'); q.rect(-45, -108, 3, 1, '#6a5a58'); q.line(-42, -100, -34, -91, 1, '#3a1d0e'); q.line(-34, -91, -20, -92, 1, '#3a1d0e');
      for (const [y, d] of [[-101, -3], [-97, 1], [-93, 5]]) q.line(-20, y, -1, y + d, 1, '#3a1d0e');
      eye(q, -27, -115, 6, 6.6, -2); eye(q, -8, -115, 7, 7.4, -2.5);
      q.line(-35, -124, -23, -127, 4, F[0]); q.line(-14, -127, 0, -124, 4, F[0]);
      q.ell(-10, -127, 27, 21, (x, y) => y > -128 ? null : x < -18 ? '#ffe08a' : x > 6 ? '#d9a63a' : '#f2c14e'); q.rect(-13, -149, 7, 21, (x, y) => x < -11 ? '#fff0b4' : '#e0ae40'); q.rect(-42, -130, 62, 5, (x, y) => y > -128 ? '#b9822a' : '#f2c14e');   // hard hat
      arm(q, 14, -76, 2, -50, -24, -48, 10, F[1], F[0]);
      q.line(-14, -38, -62, -74, 4, MT.wood[4]); q.line(-13, -36, -61, -72, 1, MT.wood[2]);                                 // hammer
      q.poly([[-76, -70], [-58, -94], [-47, -86], [-65, -62]], (x, y) => x + y * .75 < -128 ? MT.stone[5] : x + y * .75 > -117 ? MT.stone[1] : MT.stone[3]); q.ell(-25, -48, 6.4, 5.6, F[0]);
    },
    owl(q) {
      const F = FUR.owl, L = '#ecd6a8', D = '#4a2e16';
      q.shadow(0, 0, 48, 6);
      q.poly([[14, -34], [38, -30], [44, -4], [30, -8], [24, -2]], (x, y) => (y + 200) % 9 < 2 ? D : F[0]);                                      // tail
      for (const x of [-20, 8]) for (const k of [-7, 0, 7]) q.line(x + 2, -9, x + k, -2, 5, '#e39a34');
      q.ell(2, -58, 43, 52, furM(2, -58, 43, 52, F)); q.ell(-8, -46, 29, 38, L);
      for (let r = 0; r < 6; r++) for (let k = -3; k <= 3; k++) { const x = -8 + k * 9 + (r & 1) * 4, y = -76 + r * 11; if (((x + 8) / 25) ** 2 + ((y + 46) / 34) ** 2 < 1) { q.line(x - 3, y, x, y + 3, 1, '#a87a44'); q.line(x, y + 3, x + 3, y, 1, '#a87a44') } }
      q.poly([[-42, -122], [-46, -152], [-20, -134]], F[1]); q.poly([[12, -136], [38, -154], [34, -120]], F[0]); q.poly([[-40, -128], [-42, -144], [-28, -134]], F[2]);
      q.ell(-4, -108, 41, 31, furM(-4, -108, 41, 31, F));
      for (const x of [-22, 12]) q.ell(x, -106, 19, 19, (a, b) => Math.hypot(a - x, b + 106) > 16.5 ? '#c8a468' : L);
      for (const x of [-22, 12]) { q.ell(x, -107, 13, 13, D); q.ell(x, -107, 11, 11, '#f2b83a'); q.ell(x - 2, -106, 6, 6.6, '#1b0c09'); q.rect(x - 5, -111, 3, 3, '#ffffff') }
      q.line(-37, -128, -13, -121, 4, D); q.line(3, -121, 28, -129, 4, D);
      q.poly([[-12, -100], [2, -100], [-6, -84]], (x) => x < -5 ? '#f0ab42' : '#c67c22'); q.line(-10, -100, 0, -100, 1, '#7a4a16');
      for (let i = 0; i < 4; i++) q.ell(36 + i, -66 + i * 10, 13 - i * 2, 20 - i * 2, (x, y) => (y + i * 5 + 300) % 10 < 2 ? D : x < 34 ? F[1] : F[0]);                    // folded wing
      arm(q, -34, -76, -44, -58, -32, -46, 10, F[1], F[0]);
      q.rect(-46, -62, 45, 32, '#1d4a5a'); q.rect(-44, -60, 41, 28, (x, y) => y > -36 ? '#e8dcc0' : x < -40 ? '#22586a' : '#2f7a8a'); q.rect(-36, -55, 25, 3, '#f2c14e'); q.rect(-32, -49, 17, 2, '#f2c14e');   // the book
      q.ell(-44, -44, 6, 6, F[0]); q.ell(-3, -44, 5, 6, F[1]);
    }
  };
  return who => {
    const pick = { hedgehog: 150, beaver: 20, owl: 300 }[who], bg = painter(0, 0, 200, 112); cardBack(bg, 'forest', 'spring', false);
    const back = finish(bg, true), q = painter(0, 0, W / K, H / K);
    const dx = who === 'beaver' ? 124 : 138, dy = 184;
    // every painter call is moved to the middle of the card
    const put = q.put; q.put = (x, y, c, a) => { x = Math.round(x); y = Math.round(y); if (typeof c === 'function') c = c(x, y); if (c) put(x + dx, y + dy, c, a) };
    ANIMALS[who](q); for (const s of q.SH) { s[0] += dx; s[1] += dy }
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    g.drawImage(back, -pick, -112); g.drawImage(finish(q), 0, 0); return c.toDataURL('image/png');
  };
}

(async () => {
  const browser = await chromium.launch(), page = await browser.newPage();
  page.on('pageerror', e => { console.error(e.message); process.exitCode = 1 });
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace('window.__debug={', () => 'window.__poll=(' + pollPainters + ')();window.__debug={');
  await page.route(/^https?:/, r => r.request().url() === 'http://poll.test/' ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
  await page.goto('http://poll.test/');
  for (const who of process.argv.length > 2 ? process.argv.slice(2) : ['beaver', 'owl', 'hedgehog']) {
    const png = path.join(__dirname, who + '.tmp.png');
    fs.writeFileSync(png, Buffer.from((await page.evaluate(w => __poll(w), who)).split(',')[1], 'base64'));
    execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],lossless=True,quality=90,method=5)', png, path.join(__dirname, who + '.webp')]);
    fs.unlinkSync(png);
  }
  await browser.close();
})();
