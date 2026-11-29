// Renders the brand SVGs to PNG with headless Chrome (Playwright), at their own size, keeping
// transparency. Usage: node render-brand.cjs <brand folder> <path to a playwright install>
const fs = require("fs");
const path = require("path");
const [dir, pw] = process.argv.slice(2);
const { chromium } = require(pw);
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  const jobs = [
    ["icons/icon.svg", "icons/icon.png"],
    ["icons/android-icon-foreground.svg", "icons/android-icon-foreground.png"],
    ["icons/android-icon-background.svg", "icons/android-icon-background.png"],
    ["icons/android-icon-monochrome.svg", "icons/android-icon-monochrome.png"],
    ["icons/splash-icon.svg", "icons/splash-icon.png"],
    ["icons/notification-icon.svg", "icons/notification-icon.png"],
    ["icons/favicon.svg", "icons/favicon.png"],
    ["aicfes-logo.svg", "aicfes-logo.png", 4],
    ["aicfes-mark.svg", "aicfes-mark-512.png", 8],
  ];
  for (const [src, dst, scale = 1] of jobs) {
    const svg = fs.readFileSync(path.join(dir, src), "utf8");
    const [, w, h] = svg.match(/width="(\d+)" height="(\d+)"/);
    const p = await b.newPage({ viewport: { width: +w * scale, height: +h * scale }, deviceScaleFactor: 1 });
    await p.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${w * scale}px;height:${h * scale}px}</style>${svg}`);
    await p.screenshot({ path: path.join(dir, dst), omitBackground: true });
    await p.close();
  }
  await b.close();
  console.log("rendered", jobs.length, "files");
})();
