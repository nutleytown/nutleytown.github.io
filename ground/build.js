// Repaints the ground pictures: ground/<season>.webp (the village, from buildWorldHD in index.html) and ground/<season>_s<column><row>.webp
// (the lake shore in the south, from ground/south.js). Needs Playwright and Python with Pillow.
// Also writes FTREES in index.html: the trees that stand on future fields (left out of the pictures).
// Also writes WALK in index.html: where Nutley can walk when he idles around.
// Run from the repository root: node ground/build.js [season ...]   (then raise GROUND_V in index.html)
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), seasons = process.argv.slice(2), walks = {};
let farm = '[]'; // trees on future fields, drawn by the page until their plot is cleared
(async () => {
  const browser = await chromium.launch();
  await Promise.all((seasons.length ? seasons : ['spring', 'summer', 'autumn', 'winter']).map(async season => {
    const page = await browser.newPage();
    page.on('pageerror', e => { console.error(season, e.message); process.exitCode = 1 });
    await page.route(/^https?:/, r => r.abort());
    await page.goto('file://' + root + '/index.html?paint');
    await page.addScriptTag({ path: path.join(__dirname, 'south.js') });
    const pics = await page.evaluate(s => {
      const kit = __debug.kit, { K, W, H, NY, SOUTH } = kit, PAD = SOUTH_PAD, { ground, spill, trees, farm } = __debug.paintSpill(s, 40), south = paintSouth(kit, s, spill), out = {};
      ground.getContext('2d').drawImage(south, 0, 0, W * K, PAD * K, 0, (H + NY - PAD) * K, W * K, PAD * K); // treetops that lean over the old edge
      out[s] = ground.toDataURL('image/png');
      for (let j = 0; j * SOUTH.ch < SOUTH.h; j++) for (let i = 0; i * SOUTH.cw < SOUTH.w; i++) {
        const c = document.createElement('canvas'); c.width = SOUTH.cw * K; c.height = SOUTH.ch * K;
        c.getContext('2d').drawImage(south, -i * c.width, -PAD * K - j * c.height); out[s + '_s' + i + j] = c.toDataURL('image/png') }
      out.walk = walkable(kit, trees.concat(south.trees), south.bridge);
      out.farm = farm;
      return out;
      function walkable(k, trees, bridge) {
        const { WW, WH, WCELL: C, solid, lakeIn, revealed, forestEdge, riverX } = k, ok = new Uint8Array(WW * WH), seg = (x, y) => { const [[a, b], [c, d]] = bridge, u = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - u * (c - a), y - b - u * (d - b)) };
        for (let i = 0; i < ok.length; i++) { const x = (i % WW) * C + 3, y = Math.floor(i / WW) * C - NY + 3;
          if (seg(x, y) < 5) { ok[i] = 1; continue }
          if (revealed(x, y) > .92 || y > 860 || (y < 430 ? solid(x, y) && !(y > 400 && x > riverX(y) + 20) : lakeIn(x, y) > -4) || (y < H && lakeIn(x, y) > -4 && y > 380)) continue;
          ok[i] = trees.some(q => Math.hypot(q[0] - x, q[1] - y) < q[2] + 2) ? 0 : 1 }
        const seen = new Uint8Array(ok.length), q = [Math.floor((k.home[1] + 6 + NY) / C) * WW + Math.floor(k.home[0] / C)]; seen[q[0]] = 1; // only what can be reached from home
        for (const i of q) for (const j of [i - 1, i + 1, i - WW, i + WW]) if (ok[j] && !seen[j] && Math.abs(j % WW - i % WW) < 2) { seen[j] = 1; q.push(j) }
        let s = ''; for (let i = 0; i < ok.length; i += 8) { let b = 0; for (let n = 0; n < 8; n++) b |= seen[i + n] << n; s += String.fromCharCode(b) } return btoa(s) } }, season);
    walks[season] = pics.walk; delete pics.walk; farm = JSON.stringify(pics.farm); delete pics.farm;
    for (const [name, url] of Object.entries(pics)) {
      const png = path.join(__dirname, name + '.png');
      fs.writeFileSync(png, Buffer.from(url.split(',')[1], 'base64'));
      execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],lossless=True,quality=90,method=5)', png, png.replace('.png', '.webp')]);
      fs.unlinkSync(png);
    }
  }));
  const page = path.join(root, 'index.html'), old = fs.readFileSync(page, 'utf8'), walk = Object.values(walks)[0];
  fs.writeFileSync(page, old.replace(/\/\*walk\*\/'[^']*'\/\*end\*\//, () => "/*walk*/'" + walk + "'/*end*/").replace(/\/\*farmtrees\*\/.*?\/\*end\*\//, () => '/*farmtrees*/' + farm + '/*end*/'));
  console.log('walk map the same in every season:', new Set(Object.values(walks)).size === 1);
  await browser.close();
})();
