import { chromium } from "playwright-core";
import sharp from "sharp";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 740 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(4500);
  page.on("pageerror", console.error);
  const capture = async (name, w = 850) => {
    await page.waitForTimeout(350);
    await sharp(await page.screenshot())
      .resize(w)
      .jpeg()
      .toFile(name + ".jpg");
  };
  await page.goto("http://localhost:5179/", { waitUntil: "networkidle" });
  await capture("desktop");
  await page.click('[aria-label="Next look"]');
  await page.waitForSelector('h1:text("Riviera")');
  await page.click(".caption button");
  await page.click('.sizes button:text-is("M")');
  await page.click(".buy");
  await page.click(".buy");
  await page.click(".buy");
  await page.waitForSelector("text=Demo order complete");
  await page.keyboard.press("Escape");
  await page.click('header button:text-is("Atelier")');
  await page.waitForSelector(".garment:not([hidden]) img");
  await capture("dress");
  await page.click('header button:text-is("Women")');
  await capture("women");
  await page.click('header button:text-is("Men")');
  await capture("men");
  await page.click(".logo");
  await page.setViewportSize({ width: 390, height: 844 });
  await capture("mobile", 345);
} finally {
  await browser.close();
}
