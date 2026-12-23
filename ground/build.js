// Repaints the ground pictures: ground/<season>.webp (the village, from buildWorldHD in index.html) and ground/<season>_s<column><row>.webp
// (the lake shore in the south, from ground/south.js). Needs Playwright and Python with Pillow.
// Run from the repository root: node ground/build.js [season ...]   (then raise GROUND_V in index.html)
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), seasons = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch();
  await Promise.all((seasons.length ? seasons : ['spring', 'summer', 'autumn', 'winter']).map(async season => {
    const page = await browser.newPage();
    page.on('pageerror', e => { console.error(season, e.message); process.exitCode = 1 });
    await page.route(/^https?:/, r => r.abort());
    await page.goto('file://' + root + '/index.html?paint');
    await page.addScriptTag({ path: path.join(__dirname, 'south.js') });
    const pics = await page.evaluate(s => {
      const kit = __debug.kit, { K, W, H, NY, SOUTH } = kit, PAD = SOUTH_PAD, { ground, spill } = __debug.paintSpill(s, 40), south = paintSouth(kit, s, spill), out = {};
      ground.getContext('2d').drawImage(south, 0, 0, W * K, PAD * K, 0, (H + NY - PAD) * K, W * K, PAD * K); // treetops that lean over the old edge
      out[s] = ground.toDataURL('image/png');
      for (let j = 0; j * SOUTH.ch < SOUTH.h; j++) for (let i = 0; i * SOUTH.cw < SOUTH.w; i++) {
        const c = document.createElement('canvas'); c.width = SOUTH.cw * K; c.height = SOUTH.ch * K;
        c.getContext('2d').drawImage(south, -i * c.width, -PAD * K - j * c.height); out[s + '_s' + i + j] = c.toDataURL('image/png') }
      return out }, season);
    for (const [name, url] of Object.entries(pics)) {
      const png = path.join(__dirname, name + '.png');
      fs.writeFileSync(png, Buffer.from(url.split(',')[1], 'base64'));
      execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],lossless=True,quality=90,method=5)', png, png.replace('.png', '.webp')]);
      fs.unlinkSync(png);
    }
  }));
  await browser.close();
})();
