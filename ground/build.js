// Repaints ground/<season>.webp from buildWorldHD in index.html. Needs Playwright and Python with Pillow.
// Run from the repository root: node ground/build.js   (then raise GROUND_V in index.html)
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
(async () => {
  const browser = await chromium.launch();
  await Promise.all(['spring', 'summer', 'autumn', 'winter'].map(async season => {
    const page = await browser.newPage();
    await page.route(/^https?:/, r => r.abort());
    await page.goto('file://' + root + '/index.html?paint');
    const url = await page.evaluate(s => __debug.paintGround(s).toDataURL('image/png'), season);
    const png = path.join(__dirname, season + '.png');
    fs.writeFileSync(png, Buffer.from(url.split(',')[1], 'base64'));
    execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],lossless=True,quality=90,method=5)', png, png.replace('.png', '.webp')]);
    fs.unlinkSync(png);
  }));
  await browser.close();
})();
