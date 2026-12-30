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
      // Avanço e retorno pelo trecho ferroviário no mesmo canvas.
      const arrival = config.screens * config.shots.at(-1)[0];
      const transfer = arrival + config.factoryScreens;
      const end = transfer + config.drainScreens;
      async function inspectStages(stages) {
        for (const [phase, a, b, key] of stages) {
          const start = phase === "factory" ? arrival : transfer;
          const duration =
            phase === "factory" ? config.factoryScreens : config.drainScreens;
          await page.evaluate(
            (y) => scrollTo(0, y),
            height * (start + (duration * (a + b)) / 2),
          );
          await page.waitForSelector('[data-stage="' + key + '"]', {
            state: "visible",
          });
        }
      }
      await inspectStages(config.stages);
      assert.ok(models.has("galpao.glb"));
      for (const progress of [0.43, 0.61, 0.78, 0.99, 0.61, 0.42, 0]) {
        await page.evaluate(
          (y) => scrollTo(0, y),
          (end + config.railScreens * progress) * height,
        );
        await page.waitForSelector('canvas[data-rail="ready"]', {
          timeout: 25000,
        });
        await page.waitForFunction(
          (visible) =>
            (getComputedStyle(document.querySelector(".rail-story"))
              .visibility ===
              "visible") ===
            visible,
          progress > 0.61,
        );
        await page.waitForTimeout(550);
      }
      assert.ok(models.has("ferrovia.glb"));
      await inspectStages(config.stages.slice().reverse());
      const map = page.locator(".site-map");
      await page.locator("#complexo").evaluate((el) => el.scrollIntoView());
      await map.waitFor({ state: "visible", timeout: 25000 });
      await map.locator(".pins button").first().click();
      assert.equal(await map.locator("strong").innerText(), "Tanques");
      await map.locator("canvas").press("ArrowRight");
      await map.locator('[data-action="in"]').click();
      await map.locator('[data-action="reset"]').click();
      assert.equal(await map.locator("strong").innerText(), "Vista geral");
      for (const [p, title] of [
        [0.2, "Silos"],
        [0.44, "Corte ilustrativo"],
        [0.665, "Edificações"],
        [0.75, "Tanques"],
        [0.89, "Galpões"],
        [1, "Vista geral"],
        [0.43, "Corte ilustrativo"],
        [0, "Vista geral"],
      ]) {
        await page.locator(".visit").evaluate((element, p) => {
          const box = element.getBoundingClientRect();
          scrollTo(0, scrollY + box.top + (box.height - innerHeight) * p);
        }, p);
        await page.waitForFunction(
          (title) =>
            document.querySelector(".tour-copy span")?.textContent === title,
          title,
        );
        assert.ok(Math.abs((await map.boundingBox()).y) < 3);
      }
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForTimeout(800);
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
      await page.waitForSelector("#produtos.rendered", { timeout: 15000 });
      await page.locator(".product-controls button").last().click();
      await page.waitForFunction(() =>
        document
          .querySelector(".product-controls span")
          .textContent.startsWith("02"),
      );
      await page.locator(".product-controls button").first().click();
      await page.waitForFunction(() =>
        document
          .querySelector(".product-controls span")
          .textContent.startsWith("01"),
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
