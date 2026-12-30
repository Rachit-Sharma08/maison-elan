import { chromium } from "playwright-core";
import sharp from "sharp";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const url = process.argv[2] || "http://localhost:5179/";
try {
  for (const [width, height] of [
    [1280, 740],
    [390, 844],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
      isMobile: width < 500,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await p.goto(url, { waitUntil: "networkidle" });
    const capture = async (name) => {
      await p.waitForTimeout(460);
      await sharp(await p.screenshot())
        .resize(width === 390 ? 330 : 775)
        .toFile(name + width + ".jpg");
    };
    const step = await p.evaluate(() =>
      Math.round(Math.min(285, Math.max(170, innerHeight * 0.3))),
    );
    if (width === 1280) {
      await p.mouse.move(645, 350);
      await p.mouse.wheel(0, 100);
      await p.waitForSelector('h1:has-text("Riviera")', { timeout: 5000 });
      assert.match(await p.locator("h1").innerText(), /Riviera/);
      await p.mouse.wheel(0, -100);
      await p.waitForSelector('h1:has-text("Belted")', { timeout: 5000 });
      assert.match(await p.locator("h1").innerText(), /Belted/);
    } else {
      const cdp = await p.context().newCDPSession(p);
      async function drag(x, y, dx, dy) {
        for (let i = 0; i <= 12; i++) {
          await cdp.send("Input.dispatchTouchEvent", {
            type: i === 0 ? "touchStart" : "touchMove",
            touchPoints: [{ x: x + (i * dx) / 12, y: y + (i * dy) / 12 }],
          });
          await p.waitForTimeout(22);
        }
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
        await p.waitForTimeout(750);
      }
      await drag(195, 500, 0, -200);
      assert.doesNotMatch(await p.locator("h1").innerText(), /Belted/);
      let title = await p.locator("h1").innerText();
      await drag(280, 350, -140, 0);
      assert.notEqual(await p.locator("h1").innerText(), title);
    }
    await p.evaluate((y) => scrollTo(0, y), step * 16);
    await capture("end");
    await p.locator(".scroll").click();
    await p.waitForSelector(".garment:not([hidden]) img", { timeout: 12000 });
    await p.waitForTimeout(850);
    await capture("pair");
    await p.evaluate(() => scrollBy(0, innerHeight * 0.68));
    await capture("silk");
    await p.evaluate(() => scrollBy(0, innerHeight * 0.7));
    await capture("last");
    await p.locator(".salonTabs button:last-child").click();
    await p.waitForTimeout(960);
    await capture("solo");
    assert.equal(await p.locator(".salon .garment img").count(), 11);
    assert.ok(
      await p
        .locator(".salon .garment img")
        .evaluateAll((imgs) =>
          imgs.every(
            (img) => img.naturalWidth > 0 && img.src.includes("/salon/"),
          ),
        ),
    );
    await p.locator(".salonTabs button").nth(1).click();
    await p.waitForTimeout(950);
    await capture("vintage");
    assert.match(await p.locator(".piece").innerText(), /Rose Shirt/);
    assert.equal(await p.locator("#collection article").count(), 23);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    console.log({ width, errors });
    assert.equal(errors.length, 0);
    await p.close();
  }
} finally {
  await browser.close();
}
