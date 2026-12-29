import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const [width, height, mode] of [
    [1440, 900, "desktop"],
    [390, 844, "mobile"],
    [1280, 720, "no-gl"],
    [360, 740, "limited"],
    [320, 640, "reduce"],
    [768, 1024, "static"],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      javaScriptEnabled: mode !== "static",
      reducedMotion: mode === "reduce" ? "reduce" : "no-preference",
    });
    const errors = [];
    const models = new Set();
    page.on("request", (r) => {
      if (r.url().endsWith(".glb")) models.add(r.url().split("/").pop());
      if (r.url().includes("/media/filme/"))
        errors.push("Sequência antiga solicitada");
    });
    page.on("console", (msg) => {
      if (/Shader Error|INVALID_OPERATION/.test(msg.text()))
        errors.push(msg.text());
    });
    if (mode === "limited")
      await page.addInitScript(() =>
        Object.defineProperty(navigator, "connection", {
          value: { saveData: true },
        }),
      );
    if (mode === "no-gl")
      await page.addInitScript(() =>
        Object.defineProperty(window, "WebGL2RenderingContext", {
          value: undefined,
        }),
      );
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.goto("http://127.0.0.1:9400/", { waitUntil: "networkidle" });
    assert.equal(await page.locator("main section").count(), 7);
    assert.equal(await page.locator("#produtos li").count(), 5);
    assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
    if (["desktop", "mobile"].includes(mode)) {
      await page.waitForSelector(".hero.playing");
      assert.deepEqual([...models].sort(), ["complexo.glb", "graneleiro.glb"]);
      assert.ok(
        await page
          .locator("canvas.film")
          .evaluate((el) => el.getContext("webgl2")?.drawingBufferWidth > 0),
      );
      const config = JSON.parse(
        await page.locator(".hero").getAttribute("data-film"),
      );
      for (const index of [1, 2, 3, 4, 3, 1, 0]) {
        const t = index === 0 ? 0 : config.shots[index][0] + 0.065;
        await page.evaluate((y) => scrollTo(0, y), t * height * config.screens);
        await page.waitForFunction(
          (label) =>
            document.querySelector(".count strong").textContent === label,
          config.shots[index][1],
          { timeout: 7500 },
        );
        await page.waitForTimeout(420);
      }
      assert.ok(await page.locator("h1").isVisible());
      await page.click(".toggle");
      await page.keyboard.press("Escape");
      assert.equal(
        await page.getAttribute(".toggle", "aria-expanded"),
        "false",
      );
      await page.click(".toggle");
      await page.click('#menu a[href$="produtos"]');
      await page.waitForTimeout(2000);
      assert.ok(
        Math.abs((await page.locator("#produtos").boundingBox()).y) < 4,
      );
    } else {
      assert.equal(
        await page.locator(".pin-spacer > .hero,.hero.playing").count(),
        0,
      );
      assert.ok(await page.locator(".film-status").isVisible());
      assert.equal(models.size, 0);
    }
    assert.deepEqual(errors, []);
    console.log(mode, "OK");
    await page.close();
  }
} finally {
  await browser.close();
}
