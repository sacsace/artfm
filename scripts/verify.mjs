import { chromium } from "playwright";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import assert from "node:assert/strict";
import path from "node:path";
import sharp from "sharp";

const require = createRequire(import.meta.url);
const output = path.resolve("test-results");
await mkdir(output, { recursive: true });
const data = await mkdtemp(path.join(output, "run-"));
const port = process.env.TEST_PORT || "3600";
const baseURL = "http://127.0.0.1:" + port;
const password = randomBytes(6).toString("base64url"); // Exercise the 8-character minimum.
const env = {
  ...process.env,
  NODE_ENV: "production",
  DATA_DIR: data,
  SITE_URL: "",
  ALLOW_INDEXING: "false",
  ADMIN_PASSWORD: password,
  ADMIN_SECRET: randomBytes(32).toString("hex"),
  SMTP_HOST: "127.0.0.1",
  SMTP_PORT: "1",
  SMTP_SECURE: "false",
  SMTP_USER: "test",
  SMTP_PASS: password,
  SMTP_FROM: "test@example.invalid",
  MAIL_TO: "test@example.invalid",
  RAILWAY_ENVIRONMENT_ID: "",
  RAILWAY_ENVIRONMENT: "",
  RAILWAY_PROJECT_ID: "",
  RAILWAY_VOLUME_MOUNT_PATH: "",
};
let server, browser;
async function start(simulateRailway = false) {
  server = spawn(
    process.execPath,
    [require.resolve("next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", port],
    {
      env: {
        ...env,
        RAILWAY_PROJECT_ID: simulateRailway ? "test" : "",
        MAIL_TO: simulateRailway ? "" : env.MAIL_TO,
      },
      stdio: "inherit",
    },
  );
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw new Error("Test server failed to start");
    await delay(120);
    try {
      if ((await fetch(baseURL + "/robots.txt")).ok && server.exitCode === null) return;
    } catch {}
  }
  throw new Error("Server not ready");
}
async function stop() {
  if (server && server.exitCode === null) {
    const finished = once(server, "exit");
    server.kill();
    await finished;
  }
}
const check = async (page, name) => {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(output, name + ".png"), caret: "initial" });
  const size = await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth]);
  assert.equal(size[0], size[1], name + " horizontal overflow: " + size.join("/"));
};
const errors = [];
const watch = (p) => {
  p.on("pageerror", (e) => {
    console.error(e.stack || e.message);
    errors.push(e.message);
  });
  p.on("console", (message) => {
    if (
      ["error", "warning"].includes(message.type()) &&
      /hydrat|same key|unique "key"/i.test(message.text())
    ) {
      errors.push(message.text());
    }
  });
  p.setDefaultTimeout(10000);
};
async function checkHero(page) {
  const { width, height } = page.viewportSize();
  const hero = await page.locator(".hero").boundingBox();
  const stage = await page.locator(".stage").boundingBox();
  const controls = await page.locator(".cell figcaption").boundingBox();
  const copy = await page.locator(".hero-copy").boundingBox();
  assert(Math.abs(hero.y + hero.height - height) <= 1, "Hero should fill the viewport at " + width);
  assert(
    stage.y + stage.height <= controls.y && controls.y + controls.height <= height,
    "Controls overlap at " + width,
  );
  assert(copy.x + copy.width <= stage.x || copy.y + copy.height <= stage.y, "Copy overlaps at " + width);
  assert.equal(
    (await page.locator(".hero .primary").boundingBox()).y,
    (await page.locator(".hero .secondary").boundingBox()).y,
  );
}
async function checkFooter(page, lang) {
  const base = page.locator(".footer-base");
  assert.match(await base.innerText(), /© \d{4} Art FM/);
  assert.equal(
    await base.getByText(lang === "ko" ? "관리자" : "Admin", { exact: true }).getAttribute("href"),
    "/admin",
  );
  assert.equal(await base.getByText(/MVS/).getAttribute("href"), "https://www.mvsystem.in/");
  assert.equal(
    await base.getByText("Minsub Ventures", { exact: true }).getAttribute("href"),
    "https://www.msventures.in/",
  );
  await base.scrollIntoViewIfNeeded();
  await check(page, "footer-" + lang);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
}
try {
  await start();
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const desktop = await browser.newPage({ baseURL, viewport: { width: 1440, height: 960 } });
  watch(desktop);
  const response = await desktop.goto("/en");
  assert.equal(response.status(), 200);
  assert.match(response.headers()["x-robots-tag"], /noindex/);
  assert.equal(await desktop.locator("html").getAttribute("lang"), "en");
  assert.equal(await desktop.locator("h1").innerText(), "Factory Automation Engineering");
  const cell = desktop.locator(".cell");
  await desktop.locator('[data-state="running"]').waitFor();
  const from = await cell.locator("#plan-piece").getAttribute("transform");
  const dispatch = await cell.locator("#plan-dispatch").getAttribute("transform");
  const shuttle = await cell.locator("#plan-shuttle").getAttribute("transform");
  await delay(600);
  assert.notEqual(await cell.locator("#plan-dispatch").getAttribute("transform"), dispatch);
  assert.notEqual(await cell.locator("#plan-shuttle").getAttribute("transform"), shuttle);
  assert.notEqual(await cell.locator("#plan-piece").getAttribute("transform"), from);
  await check(desktop, "desktop-running");
  await desktop.waitForFunction(
    () => document.querySelector("#plan-sensor").getAttribute("fill") === "#ff5b00",
  );
  // The handoff lasts 190 ms. Sample both transforms in the same animation frame.
  const handoff = await desktop.waitForFunction(() => {
    if (document.getElementById("transfer-wrist").getAttribute("transform") === "translate(-28 475)")
      return document.getElementById("plan-carton").getAttribute("transform");
  });
  assert.equal(await handoff.jsonValue(), "translate(-28 539)");
  await desktop.waitForFunction(() =>
    document.querySelector("#plan-wrist").getAttribute("transform").startsWith("translate(396 "),
  );
  await check(desktop, "transfer");
  await desktop.getByRole("button", { name: "Pause" }).click();
  await delay(120);
  const pausedAt = await cell.locator("#plan-piece").getAttribute("transform");
  const gripAt = await cell.locator("#transfer-wrist").getAttribute("transform");
  await delay(220);
  assert.equal(await cell.locator("#plan-piece").getAttribute("transform"), pausedAt);
  assert.equal(await cell.locator("#transfer-wrist").getAttribute("transform"), gripAt);
  await desktop.getByRole("button", { name: "Resume" }).click();
  await desktop.waitForFunction(() => document.getElementById("plan-scan").getAttribute("opacity") === "1");
  await cell.locator('#plan-ok[opacity="1"]').waitFor({ state: "attached" });
  await check(desktop, "desktop-en");
  await desktop.waitForFunction(() =>
    document.querySelector("#pack-wrist").getAttribute("transform").startsWith("translate(706 "),
  );
  await check(desktop, "dispatch");
  // The next part must arrive without a replay click.
  await cell.locator('#plan-sensor[fill="#ff5b00"]').waitFor({ state: "attached" });
  assert.equal(await cell.getAttribute("data-state"), "running");
  assert.equal(await cell.locator("#plan-ok").getAttribute("opacity"), "0");
  const scene = await desktop.locator(".stage").boundingBox();
  assert(scene.width >= 1440 * 0.6 && scene.height >= 960 * 0.8);
  await checkHero(desktop);
  await desktop.mouse.move(scene.x + scene.width * 0.45, scene.y + scene.height * 0.34);
  assert.equal(await cell.locator("#cell-drawing").isVisible(), true);
  assert.equal(await cell.locator('[mask="url(#reveal)"], #lens, #cell-equipment').count(), 0);
  assert.equal(await cell.getByRole("button", { name: /^(Drawing|Equipment)$/ }).count(), 0);
  await check(desktop, "drawing");
  for (const width of [961, 1024, 1192, 1280, 1291, 1361, 1400, 1440]) {
    await desktop.setViewportSize({ width, height: 960 });
    await checkHero(desktop);
    if (width === 1024 || width === 1280) await check(desktop, "laptop-" + width);
  }
  assert.equal(await cell.locator("button").count(), 1);
  assert(await cell.getByRole("button", { name: "Pause" }).isVisible());
  assert.equal(await cell.locator("[data-zoom]").count(), 0);
  await desktop.setViewportSize({ width: 1366, height: 768 });
  await checkHero(desktop);
  await check(desktop, "laptop-en");
  await desktop.setViewportSize({ width: 1440, height: 960 });
  await desktop.locator(".hero .secondary").click();
  await desktop.waitForFunction(
    () =>
      Math.abs(
        document.querySelector("#services").getBoundingClientRect().top -
          document.querySelector(".mast").offsetHeight,
      ) < 2,
  );
  const rows = desktop.locator("#services .service-row");
  assert.equal(await rows.count(), 5);
  const linePhoto = desktop.locator('.service-figure img[src="/uploads/profile-carrier.jpg"]');
  await linePhoto.evaluate((img) => img.decode());
  assert(
    await linePhoto.evaluate(
      (img) =>
        img.naturalWidth >= 1000 &&
        img.clientWidth <= img.naturalWidth &&
        img.clientHeight <= img.naturalHeight,
    ),
  );
  assert((await rows.last().boundingBox()).y + (await rows.last().boundingBox()).height <= 960);
  await delay(500);
  await check(desktop, "service-list-en");
  await rows.nth(1).hover();
  await desktop
    .locator('.service-figure img[src="/uploads/profile-supply.jpg"]')
    .evaluate((img) => img.decode());
  await rows.nth(1).click();
  await desktop.getByRole("dialog").waitFor();
  assert.equal(await desktop.locator("#preview-title").innerText(), "Material Infeed & Outfeed Systems");
  await delay(500);
  await check(desktop, "service-preview");
  await desktop.keyboard.press("Escape");
  await desktop.getByRole("dialog").waitFor({ state: "hidden" });
  await rows.last().focus();
  await desktop
    .locator('.service-figure img[src="/uploads/profile-installation.jpg"]')
    .evaluate((img) => img.decode());
  await desktop.keyboard.press("Enter");
  await desktop.getByRole("dialog").waitFor();
  assert.equal(await desktop.locator("#preview-title").innerText(), "Commissioning & Maintenance");
  assert.equal(await desktop.locator(".preview-copy .primary").getAttribute("href"), "/en/contact");
  await desktop.keyboard.press("Escape");
  await desktop.locator("#services .section-head a").click();
  await desktop.waitForURL("**/en/services");
  await desktop.locator(".card.enter").first().waitFor({ state: "attached" });
  await desktop.goBack();
  await desktop.locator(".cell").waitFor();
  await desktop.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await desktop.locator('[data-state="running"]').waitFor();
  await desktop.emulateMedia({ reducedMotion: "reduce" });
  await desktop.locator('[data-state="still"]').waitFor();
  await desktop.locator("#services").scrollIntoViewIfNeeded();
  await check(desktop, "services");
  await checkFooter(desktop, "en");
  assert.equal(await desktop.locator(".work").count(), 0);
  assert.equal(await rows.count(), 5);
  await desktop.goto("/");
  assert.equal(await desktop.locator("html").getAttribute("lang"), "ko");
  assert.equal(await desktop.locator("h1").innerText(), "공장 자동화 엔지니어링");
  await desktop.mouse.move(0, 0);
  await check(desktop, "desktop-static");
  await desktop.emulateMedia({ reducedMotion: "no-preference" });
  await desktop.locator('.cell[data-state="running"]').waitFor();
  await desktop.locator('#plan-ok[opacity="0"]').waitFor({ state: "attached" });
  await desktop.locator('#plan-ok[opacity="1"]').waitFor({ state: "attached" });
  await check(desktop, "desktop");
  assert.equal(
    await desktop
      .locator(".brand img")
      .first()
      .evaluate((e) => e.naturalWidth),
    1919,
  );
  const mobile = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  watch(mobile);
  await mobile.goto("/");
  await delay(400);
  assert.equal(await mobile.locator(".cell").getAttribute("data-state"), "still");
  assert.equal(await mobile.locator("#plan-ok").getAttribute("opacity"), "1");
  assert.equal(await mobile.locator(".cell button").count(), 0);
  await checkHero(mobile);
  await check(mobile, "mobile");
  await checkFooter(mobile, "ko");
  assert(
    (await mobile.locator(".hero .primary").boundingBox()).y <
      (await mobile.locator(".cell").boundingBox()).y,
  );
  assert(await mobile.locator(".cell #cell-drawing").isVisible());
  assert.equal(await mobile.getByRole("button", { name: /^(도면 보기|설비 보기)$/ }).count(), 0);
  await mobile.getByRole("link", { name: "English" }).click();
  await mobile.waitForURL(baseURL + "/en");
  await checkHero(mobile);
  await check(mobile, "mobile-en");
  await mobile.getByRole("link", { name: "한국어" }).click();
  await mobile.waitForURL(baseURL + "/");
  await check(mobile, "mobile-ko");
  await mobile.getByRole("button", { name: "메뉴" }).click();
  await mobile.locator("nav").waitFor();
  assert.equal(
    await mobile
      .locator(".mast nav a")
      .first()
      .evaluate((el) => getComputedStyle(el).fontSize),
    "17px",
  );
  await check(mobile, "mobile-menu");
  await mobile.keyboard.press("Escape");
  await mobile.locator("nav").waitFor({ state: "hidden" });
  await mobile.getByRole("button", { name: "메뉴" }).click();
  await mobile.locator("nav").getByText("서비스").click();
  await mobile.waitForURL("**/services");
  await mobile.locator(".card").nth(1).click();
  await mobile.waitForURL("**/services/material-infeed-outfeed");
  assert.equal(await mobile.locator("h1").innerText(), "자재 투입 및 산출 시스템");
  assert.match(await mobile.title(), /자재 투입 및 산출 시스템/);
  assert.doesNotMatch(await mobile.locator("main").innerText(), /로봇|그리퍼/);
  await check(mobile, "detail-ko");
  await mobile.getByRole("link", { name: "English" }).click();
  await mobile.waitForURL(baseURL + "/en/services/material-infeed-outfeed");
  assert.equal(await mobile.locator("h1").innerText(), "Material Infeed & Outfeed Systems");
  assert.equal(await mobile.locator("html").getAttribute("lang"), "en");
  assert.match(
    await mobile.locator('meta[name="description"]').getAttribute("content"),
    /Conveyors feed materials/,
  );
  for (const prefix of ["", "/en"]) {
    const old = await mobile.request.get(prefix + "/services/robot-integration");
    assert.equal(old.url(), baseURL + prefix + "/services/material-infeed-outfeed");
  }
  await mobile.emulateMedia({ reducedMotion: "no-preference" });
  await mobile.goto("/");
  await mobile.locator('[data-state="running"]').waitFor();
  assert.equal(await mobile.locator(".cell button").count(), 1);
  assert(await mobile.getByRole("button", { name: "일시정지" }).isVisible());
  await check(mobile, "mobile-running");
  await mobile.locator(".hero .secondary").tap();
  await mobile.waitForFunction(
    () =>
      Math.abs(
        document.querySelector("#services").getBoundingClientRect().top -
          document.querySelector(".mast").offsetHeight,
      ) < 2,
  );
  const mobileRows = mobile.locator("#services .service-row");
  assert.equal(await mobileRows.count(), 5);
  assert.equal(await mobile.locator(".service-thumb:visible").count(), 5);
  assert.equal(await mobile.locator(".service-figure").isVisible(), false);
  await delay(500);
  await check(mobile, "service-list-mobile");
  await mobileRows.nth(1).tap();
  await mobile.getByRole("dialog").waitFor();
  assert.equal(await mobile.locator("#preview-title").innerText(), "자재 투입 및 산출 시스템");
  await mobile.getByRole("button", { name: "닫기", exact: true }).tap();
  await mobileRows.nth(2).tap();
  await mobile.getByRole("dialog").waitFor();
  assert.equal(await mobile.locator("#preview-title").innerText(), "PLC·HMI 제어");
  assert.equal(await mobile.locator(".preview-more").getAttribute("href"), "/services/plc-hmi");
  await mobile.getByRole("button", { name: "닫기", exact: true }).tap();
  await mobile.emulateMedia({ reducedMotion: "reduce" });
  await mobile.locator('[data-state="still"]').waitFor();
  assert.equal(await mobileRows.count(), 5);
  const plain = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await plain.goto("/");
  await plain.locator("#services .service-row").nth(1).click();
  await plain.waitForURL("**/services/material-infeed-outfeed");
  await plain.close();
  const low = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 } });
  watch(low);
  await low.addInitScript(() => {
    Object.defineProperty(navigator, "hardwareConcurrency", { value: 2 });
    // Simulate cross-engine rounding even when Chromium and Node use the same math library.
    const atan2 = Math.atan2;
    Math.atan2 = (y, x) => atan2(y, x) + 1e-15;
  });
  const initial = await low.goto("/");
  await low.locator('#plan-ok[opacity="1"]').waitFor({ state: "attached" });
  assert.equal(await low.locator(".cell").getAttribute("data-state"), "still");
  const mismatches = await low.evaluate(
    (html) => {
      const server = new DOMParser().parseFromString(html, "text/html");
      const hero = server.querySelector(".cell");
      if (!hero?.querySelector("#cell-drawing") || hero.querySelector("#cell-equipment, #reveal")) {
        throw new Error("Server must render only the blueprint in the hero");
      }
      const moving = ["upper", "lower", "elbow", "wrist", "left", "right"];
      return [
        ...moving.map((id) => "pack-" + id),
        ...moving.map((id) => "transfer-" + id),
        ...[
          ...moving,
          "stock",
          "dispatch",
          "packed",
          "piece",
          "gate",
          "shutter",
          "queue",
          "carton",
          "load",
          "shuttle",
        ].map((id) => "plan-" + id),
      ].filter((id) => {
        const attr = "transform";
        return (
          server.getElementById(id).getAttribute(attr) !== document.getElementById(id).getAttribute(attr)
        );
      });
    },
    await initial.text(),
  );
  assert.deepEqual(mismatches, [], "Server and browser SVG poses must match");
  await low.close();
  // Both About and Contact embed the map. Keep the workflow independent of Google.
  for (const page of [desktop, mobile]) {
    await page.route("https://www.google.com/maps/embed**", (route) =>
      route.fulfill({ body: "", contentType: "text/html" }),
    );
  }
  for (const path of [
    "/about",
    "/ko/about",
    "/projects",
    "/en/projects",
    "/services",
    "/ko/contact",
    "/en/about",
    "/en/contact",
  ]) {
    const res = await mobile.goto(path);
    assert.equal(res.status(), 200);
    assert(await mobile.locator("h1").isVisible());
    assert(await mobile.evaluate(() => document.documentElement.scrollWidth === innerWidth), path);
  }
  console.log("PASS responsive home, bilingual routes, continuous cycles, pause, resume and reduced motion");
  await checkProfile(desktop, mobile);
  await runWorkflow(desktop, mobile);
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  await stop();
}

async function checkProfile(desktop, mobile) {
  for (const [page, prefix] of [
    [desktop, ""],
    [mobile, "/en"],
  ]) {
    await page.goto(prefix + "/about");
    assert.match(await page.title(), /\| Art FM India$/);
    assert.equal(await page.locator('meta[property="og:site_name"]').getAttribute("content"), "Art FM India");
    assert.equal(
      await page.locator('meta[property="og:locale"]').getAttribute("content"),
      prefix ? "en_IN" : "ko_KR",
    );
    const description = await page.locator('meta[name="description"]').getAttribute("content");
    assert.match(description, prefix ? /Chennai/ : /첸나이/);
    assert.doesNotMatch(description, /Siheung|시흥/);
    assert.match(await page.locator(".lead").innerText(), /ART FM AUTOTECH INDIA/);
    assert.equal(
      await page.locator(".timelines h3").first().innerText(),
      prefix ? "Art FM India" : "인도 법인",
    );
    const clients = page.locator(".clients li");
    assert.equal(await clients.count(), 10);
    assert.equal(await page.locator(".history li").count(), 16);
    assert.match(await page.locator(".history").innerText(), /1993/);
    assert.match(await page.locator(".history").innerText(), /2025/);
    assert.equal(await clients.last().innerText(), prefix ? "Hyundai Welding" : "현대종합금속");
    assert.match(await page.locator(".clients .section-head p").innerText(), /2025/);
    const wordmark = await page.locator(".mast .brand").evaluate(async (el) => {
      const style = getComputedStyle(el);
      const faces = await document.fonts.load("600 16px Pretendard", el.textContent);
      return { size: style.fontSize, family: style.fontFamily, loaded: faces.length };
    });
    assert.match(wordmark.family, /^Pretendard/);
    assert(wordmark.loaded > 0);
    assert.equal(wordmark.size, prefix ? "14.5px" : "16px");
    assert.equal(await page.locator(".factory-photos img").count(), 2);
    await page
      .locator(".factory-photos img")
      .evaluateAll((images) => Promise.all(images.map((im) => im.decode())));
    const embed = await page.locator(".factory-map").getAttribute("src");
    assert.match(embed, /0xbea0734c67845a38/);
    assert(embed.includes(prefix ? "!1sen!" : "!1sko!"));
    assert.equal(
      await page.locator(".map-links a").first().getAttribute("href"),
      "https://maps.app.goo.gl/knte9JDEnBgaFE2u7",
    );
    assert.match(await page.locator(".map-links a").last().getAttribute("href"), /CIHM0ogKEICAgIDm7fes0gE/);
    assert.match(await page.locator(".lead").innerText(), /2008/);
    assert.equal(await page.locator(".fact a[href^='mailto']").count(), 1);
    assert.equal(await page.locator(".fact a[href^='tel:']").count(), 1);
    await check(page, "company-" + (prefix ? "en" : "ko"));
    assert.equal(await page.locator("#team, #greeting img").count(), 0);
    assert.match(
      await page.locator("#greeting p").innerText(),
      prefix ? /Thank you for visiting Art FM India/ : /아트에프엠 인도 법인을 찾아주셔서 감사합니다/,
    );
    await page.goto(prefix + "/gallery");
    assert.equal(await page.locator(".mast nav [aria-current]").getAttribute("href"), prefix + "/gallery");
    const photos = page.locator(".gallery-grid a");
    assert.equal(await photos.count(), 6);
    await photos.locator("img").evaluateAll((images) => Promise.all(images.map((im) => im.decode())));
    await check(page, "gallery-" + (prefix ? "en" : "ko"));
    await photos.first().click();
    const viewer = page.locator(".gallery-viewer[open]");
    await viewer.waitFor();
    await page.keyboard.press("ArrowLeft");
    await viewer.getByText("6 / 6").waitFor();
    await viewer.locator(".viewer-nav button").last().click();
    await viewer.getByText("1 / 6").waitFor();
    await viewer.locator("img").evaluate((im) => im.decode());
    await check(page, "gallery-viewer-" + (prefix ? "en" : "ko"));
    if (page === mobile) {
      await viewer.locator(".gallery-full").evaluate((el) => {
        const touch = (clientX) => new Touch({ identifier: 1, target: el, clientX, clientY: 150 });
        el.dispatchEvent(new TouchEvent("touchstart", { bubbles: true, touches: [touch(230)] }));
        el.dispatchEvent(new TouchEvent("touchend", { bubbles: true, changedTouches: [touch(85)] }));
      });
      await viewer.getByText("2 / 6").waitFor();
    }
    await page.keyboard.press("Escape");
    await viewer.waitFor({ state: "hidden" });
    await page.locator(".langs a:not([aria-current])").click();
    await page.waitForURL(baseURL + (prefix ? "" : "/en") + "/gallery");
    const contact = await page.goto(prefix + "/contact");
    const initialForm = (await contact.text()).match(/<form\b[^>]*class="inquiry"[\s\S]*?<\/form>/)?.[0];
    assert(initialForm);
    assert.doesNotMatch(initialForm, /<(input|textarea)\b/i);
    await page.locator('.inquiry input[name="name"]').waitFor();
    assert.deepEqual(
      await page.locator(".inquiry input").evaluateAll((fields) => fields.map((field) => field.autocomplete)),
      ["name", "organization", "email", "tel"],
    );
    assert.equal(await page.locator(".contact-location .factory-map").getAttribute("src"), embed);
    assert.equal(await page.locator(".map-links a").count(), 2);
    assert.equal(await page.locator(".fact a[href^='tel:']").getAttribute("href"), "tel:+919790713039");
    await page.goto(prefix + "/projects");
    if (page === desktop)
      assert.equal(
        await page
          .locator(".mast nav a")
          .first()
          .evaluate((el) => getComputedStyle(el).fontSize),
        "15px",
      );
    const entries = page.locator("#equipment .project-row");
    assert.equal(await entries.count(), 12);
    assert.equal(await page.locator(".work").count(), 0);
    assert.equal(await page.locator(".gallery-grid, .equipment-dialog").count(), 0);
    await check(page, "equipment-" + (prefix ? "en" : "ko"));
    await entries.nth(1).click();
    await page.waitForURL(baseURL + prefix + "/projects/equipment/nutrunner");
    const story = page.locator(".project-story");
    assert.deepEqual(
      await story.locator("h2").allTextContents(),
      prefix ? ["Equipment overview", "Equipment details"] : ["설비·치공구 개요", "설비·치공구 설명"],
    );
    assert.equal(await story.locator(".back").innerText(), prefix ? "All equipment" : "설비·치공구 목록");
    assert.equal(await story.locator("section").last().locator("p").count(), 2);
    await story.locator('img[src="/uploads/profile-fastening.jpg"]').evaluate((img) => img.decode());
    assert.match(await story.innerText(), /GIKEN/);
    assert.equal(await story.locator(".btn").getAttribute("href"), prefix + "/contact");
    await check(page, "equipment-detail-" + (prefix ? "en" : "ko"));
    await story.locator('[rel="prev"]').click();
    await page.waitForURL(baseURL + prefix + "/projects/equipment/jig");
    await story.locator('img[src="/uploads/profile-jig.jpg"]').evaluate((img) => img.decode());
    await story.locator(".back").click();
    await page.waitForURL(baseURL + prefix + "/projects#equipment-jig");
    await page.goto(prefix || "/");
    assert.equal(await page.locator(".equipment-list article").count(), 3);
    assert.equal(await clients.count(), 10);
    await page.locator(".clients").scrollIntoViewIfNeeded();
    const logos = page.locator(".clients img");
    assert.equal(await logos.count(), 10);
    await page.waitForFunction(() =>
      Array.from(document.querySelectorAll(".clients img")).every((im) => im.complete && im.naturalWidth > 0),
    );
    await logos.evaluateAll((images) => Promise.all(images.map((im) => im.decode())));
    await check(page, "clients-" + (prefix ? "en" : "ko"));
  }
  console.log("PASS bilingual profile, gallery controls, project list and equipment details");
}

async function checkAdminDialogs(desktop) {
  const page = await browser.newPage({
    baseURL,
    viewport: desktop.viewportSize(),
    storageState: await desktop.context().storageState(),
  });
  watch(page);
  const native = [];
  page.on("dialog", async (dialog) => {
    native.push(dialog.type());
    await dialog.dismiss();
  });
  const button = (name) => page.getByRole("button", { name, exact: true });
  try {
    await page.goto("/services");
    await page.goto("/admin");
    await button("갤러리").click();
    const title = page.getByLabel("갤러리 메뉴명 및 제목");
    await title.fill("미저장 제목");
    await page.keyboard.press("F5");
    await page.getByRole("dialog", { name: "저장하지 않고 새로고침할까요?" }).waitFor();
    await button("계속 편집").click();
    await page.getByRole("dialog").waitFor({ state: "hidden" });
    assert.equal(await title.inputValue(), "미저장 제목");
    await button("회사 소개").click();
    await page.keyboard.press("Alt+ArrowLeft");
    await page.getByRole("dialog", { name: "저장하지 않고 나갈까요?" }).waitFor();
    await check(page, "admin-leave");
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "hidden" });
    await button("갤러리").click();
    assert.equal(await title.inputValue(), "미저장 제목");
    await page.keyboard.press("Alt+ArrowLeft");
    await button("나가기").click();
    await page.waitForURL(baseURL + "/services");
    assert.deepEqual(native, []);
    console.log("PASS admin leave and refresh shortcuts, cancel retains edits, no duplicate warning");
  } finally {
    await page.close();
  }
}

async function checkImageLibrary(admin, visitor) {
  const button = (name) => admin.getByRole("button", { name, exact: true });
  const dialog = admin.locator("dialog.media-browser");
  const choices = dialog.locator(".media-grid button");
  const trigger = button("등록된 이미지 선택");
  const checkLayout = async () => {
    assert(
      await choices.evaluateAll((buttons) =>
        buttons.every((button) => {
          const card = button.getBoundingClientRect();
          const label = button.querySelector("span").getBoundingClientRect();
          return (
            label.bottom <= card.bottom + 1 &&
            label.top >= button.querySelector("img").getBoundingClientRect().bottom - 1
          );
        }),
      ),
      "Preview images must not overlap their labels or adjacent rows",
    );
  };
  await button("대표 인사말").click();
  await trigger.click();
  await dialog.waitFor();
  assert.equal(await choices.count(), 21);
  assert.doesNotMatch(await dialog.innerText(), /profile-|\.jpg|\.webp/);
  const thumb = choices.first().locator("img");
  await thumb.evaluate((img) => img.decode());
  const url = await thumb.getAttribute("src");
  assert.match(url, /\?thumbnail=1$/);
  assert.equal((await visitor.request.get(url)).status(), 404);
  const metadata = await sharp(await (await admin.request.get(url)).body()).metadata();
  assert.equal(metadata.format, "webp");
  assert(metadata.width <= 280 && metadata.height <= 190);
  await dialog.locator("img").evaluateAll((images) => Promise.all(images.map((img) => img.decode())));
  await checkLayout();
  await check(admin, "admin-image-library");
  await dialog.getByRole("searchbox").fill("공장 외관");
  assert.equal(await choices.count(), 1);
  await choices.first().click();
  await dialog.waitFor({ state: "detached" });
  assert.match(await trigger.innerText(), /공장 외관/);
  await trigger.locator("img").evaluate((img) => img.decode());
  await admin.locator(".photo-field > img").evaluate((img) => img.decode());
  await check(admin, "admin-selected-photo");
  await trigger.click();
  await dialog.locator("button[aria-current]").waitFor();
  await admin.setViewportSize({ width: 390, height: 844 });
  await dialog
    .locator("img")
    .first()
    .evaluate((img) => img.decode());
  await check(admin, "admin-image-library-mobile");
  await checkLayout();
  await admin.keyboard.press("Escape");
  await dialog.waitFor({ state: "detached" });
  assert.match(await trigger.innerText(), /공장 외관/);
  await trigger.click();
  await button("선택 해제").click();
  await dialog.waitFor({ state: "detached" });
  assert.equal(await trigger.locator("img").count(), 0);
  assert(await button("저장 및 게시").isDisabled());
  await admin.setViewportSize({ width: 1440, height: 960 });
  await button("회사 소개").click();
  assert.equal(await admin.locator(".media-trigger img").count(), 2);
  for (const section of ["서비스", "설비·치공구", "갤러리"]) {
    await button(section).click();
    await admin.locator(".list-row .entry").first().click();
    await trigger.locator("img").waitFor();
    await trigger.click();
    await dialog.locator("button[aria-current] img").waitFor();
    await button("닫기").click();
    await dialog.waitFor({ state: "detached" });
  }
  await button("English").click();
  await button("Choose an existing image").click();
  await dialog.getByRole("searchbox").fill("FACTORY EXTERIOR");
  assert.equal(await choices.innerText(), "Factory exterior");
  await button("Close").click();
  await dialog.waitFor({ state: "detached" });
  await button("한국어").click();
  console.log("PASS image previews, names, search, selection, cancel, clear and private thumbnail access");
}

async function checkTraffic(admin) {
  const report = async () => (await admin.request.get("/api/admin/traffic")).json();
  const overview = admin.locator(".traffic");
  await overview.locator(".traffic-periods").waitFor();
  const before = (await report()).total;
  const guest = await browser.newPage({ baseURL });
  watch(guest);
  try {
    const api = guest.request;
    assert.equal((await api.get("/api/admin/traffic")).status(), 401);
    const sample = { source: "direct" };
    assert.equal((await api.post("/api/visits", { data: { ...sample, page: "admin" } })).status(), 400);
    assert.equal(
      (
        await api.post("/api/visits", { data: sample, headers: { Origin: "https://other.invalid" } })
      ).status(),
      403,
    );
    assert.equal(
      (await api.post("/api/visits", { data: sample, headers: { "user-agent": "Googlebot/2.1" } })).status(),
      204,
    );
    assert.equal((await admin.request.post("/api/visits", { data: sample })).status(), 204);
    const visit = async (load, source) => {
      const received = guest.waitForResponse("**/api/visits");
      await load();
      const response = await received;
      assert.equal(response.status(), 200);
      assert.deepEqual(Object.keys(response.request().postDataJSON()), ["source"]);
      if (source) assert.equal(response.request().postDataJSON().source, source);
    };
    await visit(
      () => guest.goto("/en/services", { referer: "https://www.google.co.in/search?q=private-term" }),
      "google",
    );
    await visit(() => guest.locator('.mast nav a[href="/en/projects"]').click());
    await visit(() => guest.reload());
    await guest.context().clearCookies();
    await visit(() => guest.goto("/?utm_medium=social&utm_campaign=private-campaign"), "social");
    const totals = (await report()).total;
    assert.equal(totals.visits, before.visits + 2);
    assert.equal(totals.views, before.views + 4);
    assert.deepEqual(Object.keys(totals).sort(), ["sources", "views", "visits"]);
    assert.equal(totals.sources.social, (before.sources.social ?? 0) + 1);
    assert.equal(totals.sources.google, (before.sources.google ?? 0) + 1);
    assert.doesNotMatch(
      await readFile(path.join(data, "visits.json"), "utf8"),
      /private-|https?:|Mozilla|"devices"|"pages"/,
    );
    const update = admin.waitForResponse("**/api/admin/traffic");
    await overview.getByRole("button", { name: "새로고침" }).click();
    await update;
    const periods = overview.locator(".traffic-periods button");
    await periods.last().click();
    await periods.last().getByText(`${totals.visits}회 방문`, { exact: true }).waitFor();
    await overview.getByText("구글", { exact: true }).waitFor();
    assert.deepEqual(await overview.locator("h3").allTextContents(), ["유입 경로"]);
    await periods.nth(1).click();
    await check(admin, "traffic");
    await admin.setViewportSize({ width: 390, height: 844 });
    await check(admin, "traffic-mobile");
    await admin.setViewportSize({ width: 1440, height: 960 });
    console.log("PASS traffic sessions, total page views, attribution, access, refresh and exclusions");
  } finally {
    await guest.close();
  }
}

async function runWorkflow(desktop, mobile) {
  const api = desktop.request;
  assert.equal((await api.get("/api/admin/dashboard")).status(), 401);
  assert.equal((await api.post("/api/admin/save", { data: { revision: 0 } })).status(), 401);
  assert.equal((await api.post("/api/inquiries", { data: { name: " ", email: "bad" } })).status(), 422);
  await mobile.goto("/en/contact");
  // Model the attributes and sibling that autofill tools insert as fields appear.
  await mobile.locator('.inquiry input[name="email"]').evaluate((input) => {
    input.dataset.sharkid = "__2";
    input.dataset.sharklabel = "email";
    const icon = document.createElement("shark-icon-container");
    icon.dataset.sharkidcontainer = "__2";
    icon.style.position = "absolute";
    input.after(icon);
  });
  await check(mobile, "contact");
  await mobile.getByRole("button", { name: "Send Inquiry" }).click();
  assert.equal(
    await mobile.locator('[name="name"]').evaluate((el) => el.validationMessage),
    "Enter your name.",
  );
  for (const [field, value] of Object.entries({
    name: "Test",
    company: "Fixture",
    email: "test@example.com",
    overview: "Automate a single station.",
  }))
    await mobile.locator(`[name="${field}"]`).fill(value);
  const phone = mobile.locator('[name="phone"]');
  await phone.fill("not a phone number");
  await mobile.getByRole("button", { name: "Send Inquiry" }).click();
  await mobile.getByText("Check the phone number or leave this field blank.").waitFor();
  await phone.fill("");
  assert.equal(await phone.getAttribute("aria-invalid"), "false");
  await mobile.getByRole("button", { name: "Send Inquiry" }).click();
  await mobile.locator(".success").waitFor();
  const stored = JSON.parse(await readFile(path.join(data, "inquiries.json"), "utf8"));
  assert.equal(stored.length, 1);
  assert.equal(stored[0].mail, "failed");
  console.log("PASS inquiry validation, record retained on SMTP failure, unauthenticated access denied");
  const button = (name, page = desktop) => page.getByRole("button", { name, exact: true });
  for (const page of [desktop, mobile]) {
    const login = await page.goto("/admin");
    assert.doesNotMatch(await login.text(), /autocomplete="current-password"/i);
    const field = page.locator('input[name="password"]');
    await field.waitFor();
    assert.equal(await field.getAttribute("autocomplete"), "current-password");
    assert.equal(await field.getAttribute("minlength"), "8");
    await field.fill(password.slice(0, 7));
    assert(await field.evaluate((input) => input.validity.tooShort));
    await field.clear();
    await field.evaluate((el) => el.setAttribute("data-sharkid", "__0"));
    await button("English", page).click();
    assert.equal(await page.locator(".login h1").innerText(), "Admin sign-in");
    await button("한국어", page).click();
    await check(page, page === desktop ? "login-desktop" : "login-mobile");
  }
  await desktop.locator('[name="password"]').fill(password);
  await button("로그인").click();
  await desktop.locator(".stats").waitFor();
  assert.equal(await desktop.locator(".workspace svg").count(), 0);
  assert.equal(await desktop.locator(".publication tbody tr").count(), 5);
  await checkTraffic(desktop);
  await check(desktop, "admin");
  const korean = desktop.getByRole("radio", { name: "한국어" });
  const english = desktop.getByRole("radio", { name: "English" });
  await english.check();
  assert.equal(await desktop.locator("main h1").innerText(), "Overview");
  await desktop.getByRole("heading", { name: "Traffic sources" }).waitFor();
  await desktop.reload();
  await desktop.locator(".stats").waitFor();
  assert(await english.isChecked());
  assert.equal(await desktop.locator("html").getAttribute("lang"), "en");
  await button("Media").click();
  await korean.check();
  assert.equal(await desktop.locator("main h1").innerText(), "이미지·동영상");
  await english.check();
  assert.equal(await desktop.locator("main h1").innerText(), "Media");
  assert.match(await desktop.locator(".workspace main").innerText(), /Upload a JPEG/);
  await desktop.locator("nav button").filter({ hasText: "Inbox" }).click();
  await desktop.setViewportSize({ width: 390, height: 844 });
  await korean.check();
  assert.equal(await desktop.locator("main h1").innerText(), "문의 관리");
  await desktop.setViewportSize({ width: 1440, height: 960 });
  console.log("PASS unified admin language for overview, media, inbox and reload");
  for (const [section, englishName] of [
    ["홈 · 진행 절차", "Home & process"],
    ["회사 소개", "Company"],
    ["구성원", "Team"],
    ["갤러리", "Gallery"],
    ["서비스", "Services"],
    ["설비·치공구", "Equipment & tooling"],
    ["프로젝트 실적", "Projects"],
    ["문의 페이지", "Contact"],
  ]) {
    await button(section).click();
    const firstHeading = desktop.locator("fieldset > .panel").first().locator("h2");
    assert.equal(await firstHeading.innerText(), "페이지 제목", section);
    assert.equal(await desktop.getByRole("heading", { name: "페이지 제목", exact: true }).count(), 1);
    if (section === "갤러리") {
      await desktop
        .locator(".list-row img")
        .evaluateAll((images) => Promise.all(images.map((im) => im.decode())));
      await check(desktop, "admin-gallery");
      await desktop.setViewportSize({ width: 390, height: 844 });
      await check(desktop, "admin-gallery-mobile");
      await desktop.setViewportSize({ width: 1440, height: 960 });
    }
    await english.check();
    assert.equal(await desktop.locator("main h1").innerText(), englishName);
    assert.equal(await firstHeading.innerText(), "Page title", englishName);
    await button("한국어").click();
    assert(await korean.isChecked());
  }
  console.log("PASS page title comes first in all eight admin sections in Korean and English");
  await checkImageLibrary(desktop, mobile);
  await checkAdminDialogs(desktop);
  await desktop.locator("nav button").filter({ hasText: "문의 관리" }).click();
  await desktop.getByText("발송 실패", { exact: true }).waitFor();
  await desktop.getByRole("checkbox").click();
  await desktop.locator('input[type="checkbox"]:checked').waitFor();
  await button("홈 · 진행 절차").click();
  const headline = desktop.getByLabel("대표 문구");
  assert.equal(await headline.inputValue(), "공장 자동화 엔지니어링");
  assert(await korean.isChecked());
  await english.check();
  const englishHeadline = desktop.getByLabel("Headline", { exact: true });
  const original = await englishHeadline.inputValue();
  assert.equal(original, "Factory Automation Engineering");
  const changed = "Automation QA";
  await englishHeadline.fill(changed);
  await english.press("ArrowLeft");
  assert(await korean.isChecked());
  assert.equal(await headline.inputValue(), "공장 자동화 엔지니어링");
  await english.check();
  assert.equal(await englishHeadline.inputValue(), changed);
  await check(desktop, "editing");
  await desktop.route(
    "**/api/admin/save",
    (route) => route.fulfill({ status: 500, json: { error: "storage" } }),
    { times: 1 },
  );
  const dialogs = [];
  desktop.on("dialog", async (dialog) => {
    dialogs.push(dialog.message());
    await dialog.dismiss();
  });
  await button("Discard").click();
  const prompt = desktop.getByRole("dialog", { name: "Discard changes?", exact: true });
  await prompt.waitFor();
  assert(await button("Keep editing").evaluate((el) => el === document.activeElement));
  await desktop.keyboard.press("Escape");
  await prompt.waitFor({ state: "hidden" });
  assert.equal(await desktop.getByLabel("Headline", { exact: true }).inputValue(), changed);
  await button("Save & publish").click();
  await desktop.getByText(/Save failed/).waitFor();
  assert.equal(await desktop.getByLabel("Headline", { exact: true }).inputValue(), changed);
  const home = async () => {
    await mobile.goto("/en");
    return mobile.locator("h1").innerText();
  };
  assert.equal(await home(), original);
  await button("Save & publish").click();
  await desktop.getByText("Saved and published", { exact: true }).waitFor();
  assert.deepEqual(dialogs, []);
  assert.equal(await home(), changed);
  const published = await (await api.get("/api/admin/dashboard")).json();
  assert.equal(published.revision, 1);
  assert.deepEqual(published.draft, published.published);
  assert.equal(
    (await api.post("/api/admin/save", { data: { revision: 0, content: published.draft } })).status(),
    409,
  );
  console.log("PASS bilingual editing, save failure + retry, one-click publication and conflict check");
  await desktop.setViewportSize({ width: 390, height: 844 });
  await check(desktop, "admin-mobile");
  await button("Menu").click();
  await button("Services").click();
  assert.equal(await desktop.locator("fieldset > .panel").first().locator("h2").innerText(), "Page title");
  await check(desktop, "admin-services");
  await button("Material Infeed & Outfeed Systems").click();
  await check(desktop, "admin-detail");
  await desktop.getByRole("checkbox").uncheck();
  await button("Discard").click();
  await prompt.getByRole("button", { name: "Discard changes", exact: true }).click();
  await desktop.locator('input[type="checkbox"]:checked').waitFor();
  await desktop.getByRole("checkbox").uncheck();
  await button("Save & publish").click();
  await desktop.getByText("Saved and published", { exact: true }).waitFor();
  await mobile.goto("/");
  assert.equal(await mobile.locator("#services .service-row").count(), 4);
  await desktop.setViewportSize({ width: 1440, height: 960 });
  const showOnSite = desktop.getByLabel("Show on site", { exact: true });
  for (const section of ["Equipment & tooling", "Services"]) {
    await button(section).click();
    await button("Add").click();
    assert(await showOnSite.isChecked(), section + " should default to visible");
    if (section === "Equipment & tooling") {
      await desktop.getByLabel("Equipment overview", { exact: true }).waitFor();
      await desktop.getByLabel("Equipment details", { exact: true }).waitFor();
      await button("Save & publish").click();
      await desktop.getByText("Equipment 13 · Equipment name", { exact: true }).waitFor();
      await korean.check();
      await desktop.getByText("설비·치공구 13 · 설비·치공구명", { exact: true }).waitFor();
      await english.check();
    }
    await showOnSite.uncheck();
    assert(!(await showOnSite.isChecked()));
    await button("Discard").click();
    await prompt.getByRole("button", { name: "Discard changes", exact: true }).click();
    await button("Add").waitFor();
  }
  await button("Material Infeed & Outfeed Systems").click();
  assert(!(await showOnSite.isChecked()), "Opening an existing hidden service should leave it hidden");
  console.log("PASS new service and equipment visibility defaults, opt-out and existing hidden service");
  await button("Projects").click();
  await button("Add project").click();
  assert(await desktop.getByLabel("Approved for publication", { exact: true }).isChecked());
  await desktop.getByLabel("Project name", { exact: true }).fill("Assembly example");
  await desktop.getByLabel("Project overview", { exact: true }).fill("Overview of the work");
  await desktop.getByLabel("Project details", { exact: true }).fill("First step.\n\nSecond step.");
  await korean.check();
  const projectOverview = desktop.getByRole("textbox", { name: "프로젝트 개요", exact: true });
  const approval = desktop.getByLabel("공개 승인", { exact: true });
  assert(await approval.isChecked());
  await approval.uncheck();
  const projectDetails = desktop.getByRole("textbox", { name: "프로젝트 내용", exact: true });
  assert.equal(await projectOverview.inputValue(), "Overview of the work");
  assert.equal(await projectDetails.inputValue(), "First step.\n\nSecond step.");
  await desktop.getByLabel("프로젝트명").fill("조립 공정 예시");
  await projectOverview.fill("기존 조립 공정의 작업 조건을 확인했습니다.");
  await projectDetails.fill("첫 문단입니다.\n\n둘째 문단입니다.");
  await check(desktop, "project-editor");
  await button("저장 및 게시").click();
  await desktop.getByText("저장 및 게시 완료", { exact: true }).waitFor();
  await button("프로젝트 추가").waitFor();
  assert.equal(await projectOverview.count(), 0);
  await button("조립 공정 예시").click();
  assert(!(await approval.isChecked()));
  assert.deepEqual(dialogs, []);
  await button("검색 · SEO").click();
  const seoPage = desktop.locator(".seo-fields select");
  await seoPage.selectOption("about");
  assert.match(await desktop.locator(".search-preview p").innerText(), /인도 법인/);
  await check(desktop, "seo-india");
  await seoPage.selectOption("services/plc-hmi");
  const description = "첸나이 공장의 조립·검사 설비 제어";
  await desktop.getByRole("textbox", { name: "검색 설명", exact: true }).fill(description);
  assert.equal(await desktop.locator(".search-preview p").innerText(), description);
  await button("저장 및 게시").click();
  await desktop.getByText("저장 및 게시 완료", { exact: true }).waitFor();
  const controls = published.published.services.find((row) => row.id === "plc-hmi");
  for (const lang of ["ko", "en"]) {
    await mobile.goto((lang === "en" ? "/en" : "") + "/services/plc-hmi");
    assert.equal(await mobile.title(), controls.seo.title[lang] + " | Art FM India");
    assert.equal(await mobile.locator("h1").innerText(), controls.title[lang]);
    assert.equal(
      await mobile.locator('meta[name="description"]').getAttribute("content"),
      lang === "ko" ? description : controls.seo.description.en,
    );
  }
  console.log("PASS India-first metadata, independent bilingual edits and project approval defaults");
  assert.equal((await api.get("/services/material-infeed-outfeed")).status(), 404);
  const photo = await sharp({ create: { width: 16, height: 16, channels: 3, background: "#ef6815" } })
    .png()
    .toBuffer();
  const uploaded = await api.post("/api/admin/upload", {
    data: photo,
    headers: { "Content-Type": "image/png" },
  });
  const { file } = await uploaded.json();
  assert(file);
  assert.equal((await mobile.request.get("/uploads/" + file)).status(), 404);
  const dashboard = async () => (await api.get("/api/admin/dashboard")).json();
  const current = await dashboard();
  const draft = current.draft;
  const hiddenProject = draft.projects[0];
  assert.equal(hiddenProject.visible, false);
  assert.equal(hiddenProject.detail.en, "First step.\n\nSecond step.");
  assert.equal((await mobile.request.get("/projects/" + hiddenProject.id)).status(), 404);
  assert.equal((await mobile.request.get("/en/projects/" + hiddenProject.id)).status(), 404);
  draft.company.clients.en = "";
  draft.company.clients.ko = "현대위아\n기아, 현대위아";
  draft.showChennaiMap = false;
  assert.equal(current.images.filter((f) => f.startsWith("profile-")).length, 21);
  for (const file of current.images.filter((f) => f.startsWith("profile-"))) {
    const response = await api.get("/uploads/" + file);
    assert.equal(response.status(), 200);
    assert.equal((await sharp(await response.body()).metadata()).format, "jpeg");
  }
  const removedPhoto = draft.products[0].image;
  draft.products[0].visible = false;
  assert.equal((await mobile.request.get("/uploads/" + removedPhoto)).status(), 200);
  draft.projects.push({
    id: "fixture",
    title: { en: "Approved test", ko: "테스트" },
    summary: { en: "summary", ko: "요약" },
    detail: { en: "details", ko: "내용" },
    image: file,
    visible: true,
  });
  const save = await api.post("/api/admin/save", { data: { revision: current.revision, content: draft } });
  assert(save.ok());
  assert.equal((await mobile.request.get("/projects/fixture")).status(), 200);
  const traffic = (await (await api.get("/api/admin/traffic")).json()).total;
  await stop();
  await start(true);
  assert.deepEqual((await (await api.get("/api/admin/traffic")).json()).total, traffic);
  const after = await dashboard();
  assert(after.volumeWarning);
  assert.equal((await mobile.request.get("/uploads/" + removedPhoto)).status(), 404);
  assert.equal((await api.get("/uploads/" + removedPhoto)).status(), 200);
  assert.equal(after.inquiries[0].handled, true);
  assert.equal(after.inquiries[0].mail, "failed");
  await mobile.goto("/en/contact");
  assert.equal(await mobile.locator(".contact-location, .factory-map, .map-links").count(), 0);
  await mobile.locator('.inquiry input[name="name"]').waitFor();
  assert.equal(await home(), changed);
  assert.equal(await mobile.locator(".clients").count(), 0);
  await mobile.getByText("Approved test", { exact: true }).waitFor();
  await mobile.getByText("Approved test", { exact: true }).click();
  await mobile.waitForURL(baseURL + "/en/projects/fixture");
  await mobile.waitForFunction(() => document.title === "Approved test | Art FM India");
  assert.deepEqual(await mobile.locator(".story-layout h2").allTextContents(), ["Project overview", "Project details"]);
  assert.equal(await mobile.locator(".story-layout figure img").getAttribute("alt"), "Approved test");
  assert.equal(await mobile.locator('meta[name="description"]').getAttribute("content"), "summary");
  assert.equal(await mobile.locator(".story-layout section p").first().innerText(), "summary");
  assert.equal(await mobile.locator(".story-layout section p").last().innerText(), "details");
  await mobile.getByRole("link", { name: "한국어" }).click();
  await mobile.waitForURL(baseURL + "/projects/fixture");
  assert.equal(await mobile.locator("h1").innerText(), "테스트");
  assert.equal(await mobile.locator(".story-layout section p").last().innerText(), "내용");
  assert.equal((await mobile.request.get("/projects/equipment/jig")).status(), 404);
  await mobile.goto("/projects");
  assert.equal(await mobile.locator(".work .project-row").count(), 1);
  assert.equal(await mobile.locator(".project-list").first().getAttribute("id"), "work");
  await mobile.goto("/");
  assert.deepEqual(await mobile.locator(".clients li").allTextContents(), ["현대위아", "기아"]);
  assert.equal(await mobile.locator(".clients img").count(), 2);
  assert.equal((await mobile.request.get("/uploads/client-doosan.png")).status(), 404);
  assert.equal((await mobile.request.get("/uploads/client-kia.png")).status(), 200);
  assert.equal((await mobile.request.get("/uploads/" + file)).status(), 200);
  const batch = await Promise.all(
    Array.from({ length: 5 }, (_, index) =>
      api.post("/api/inquiries", {
        data: {
          name: "Tester " + index,
          company: "Fixture",
          email: "test@example.com",
          overview: "Concurrency check",
        },
      }),
    ),
  );
  assert(batch.every((response) => response.status() === 201));
  const received = (await dashboard()).inquiries;
  assert.equal(received.length, 6);
  assert.equal(received.filter((row) => row.mail === "unconfigured").length, 5);
  console.log("PASS simultaneous submissions and unconfigured notification status");
  console.log(
    "PASS service visibility, image privacy, projects, Railway warning, inquiry + upload + publish persistence after restart",
  );
  await checkProjectMedia(desktop, mobile);
  await checkCompanyEditor(desktop, mobile);
  await checkLinkedRemoval(desktop, mobile);
  await checkImmediateRemoval(desktop, mobile);
}

async function checkImmediateRemoval(admin, visitor) {
  const api = admin.request;
  const dashboard = async () => (await api.get("/api/admin/dashboard")).json();
  const button = (name) => admin.getByRole("button", { name, exact: true });
  const sections = [
    ["members", "구성원", "/about"],
    ["gallery", "갤러리", "/gallery"],
    ["services", "서비스", "/services"],
    ["products", "설비·치공구", "/projects"],
    ["projects", "프로젝트 실적", "/projects"],
  ];
  const id = "removal-test";
  const seed = await dashboard();
  // Reuse an ID in different lists to verify the server scopes the operation to one list.
  for (const [section] of sections) {
    const title = { ko: "삭제 테스트 " + section, en: "Delete test " + section };
    seed.draft[section].push({
      id,
      title,
      summary: title,
      detail: title,
      alt: title,
      image: "profile-chennai.jpg",
      visible: true,
    });
  }
  const publish = async (db) => {
    assert((await api.post("/api/admin/save", { data: { content: db.draft, revision: db.revision } })).ok());
  };
  await publish(seed);
  const before = await dashboard();
  const endpoint = "/api/admin/delete-item";
  const data = { section: "members", id, revision: before.revision };
  assert.equal((await visitor.request.post(endpoint, { data })).status(), 401);
  assert.equal((await api.post(endpoint, { data: { ...data, section: "company" } })).status(), 400);
  assert.equal((await api.post(endpoint, { data: { ...data, id: "absent" } })).status(), 404);
  await admin.setViewportSize({ width: 1440, height: 960 });
  await admin.goto("/admin");
  await admin.getByRole("radio", { name: "한국어" }).check();
  await button("구성원").click();
  const row = admin.locator(".list-row").last();
  const confirm = admin.getByRole("dialog").getByRole("button", { name: "항목 삭제" });
  const remove = async () => {
    await row.getByRole("button", { name: "삭제", exact: true }).click();
    await confirm.click();
  };
  await row.getByRole("button", { name: "삭제", exact: true }).click();
  await admin.getByText(/즉시 삭제됩니다/).waitFor();
  await button("취소").click();
  await admin.route(
    "**" + endpoint,
    (route) => route.fulfill({ status: 500, json: { error: "storage" } }),
    { times: 1 },
  );
  await remove();
  await admin.getByText(/삭제 실패/).waitFor();
  assert.equal((await dashboard()).revision, before.revision);
  assert.match(await row.innerText(), /삭제 테스트 members/);

  // A stale tab may retry after an unrelated change, but must not delete a changed record.
  before.draft.members.at(-1).title.ko = "수정된 이름";
  await publish(before);
  await remove();
  await admin.getByText(/다른 곳에서 이 항목을 수정/).waitFor();
  assert.match(await row.innerText(), /수정된 이름/);
  const other = await dashboard();
  other.draft.copy.aboutTitle.ko = "다른 창에서 수정";
  await publish(other);
  const expected = await dashboard();
  const heading = admin.getByLabel("대표 문구");
  for (const [section, menu, path] of sections) {
    if (section === "gallery") {
      await button("홈 · 진행 절차").click();
      await heading.fill("Unpublished change");
    }
    await button(menu).click();
    const target = expected.published[section].at(-1);
    assert.equal(target.id, id);
    const entry = admin.locator(".list-row").filter({ hasText: target.title.ko });
    await entry.waitFor();
    await remove();
    await entry.waitFor({ state: "detached" });
    expected.draft[section].pop();
    expected.published[section].pop();
    const result = await dashboard();
    assert.equal(result.revision, ++expected.revision);
    assert.deepEqual(result.published, expected.published);
    assert.deepEqual(result.draft, expected.draft);
    assert.deepEqual(result.images, expected.images);
    assert.equal(await button("저장 및 게시").isDisabled(), section === "members");
    for (const prefix of ["", "/en"]) {
      const response = await visitor.request.get(prefix + path);
      assert.equal(response.status(), section === "gallery" && !result.published.gallery.some((i) => i.visible) ? 404 : 200);
      assert(!(await response.text()).includes(prefix ? target.title.en : target.title.ko));
    }
  }
  await button("홈 · 진행 절차").click();
  assert.equal(await heading.inputValue(), "Unpublished change");
  await button("변경 취소").click();
  await button("변경 사항 취소").click();
  await button("구성원").click();
  await button("구성원 추가").click();
  await button("목록으로").click();
  await remove();
  await admin.getByText("항목 삭제 완료", { exact: true }).waitFor();
  assert(await button("저장 및 게시").isDisabled());
  await admin.reload();
  await button("구성원").click();
  assert.equal(await admin.locator(".list-row").count(), expected.draft.members.length);
  assert.equal((await dashboard()).revision, expected.revision);
  console.log("PASS immediate deletion in five menus, cancellation, failure, conflicts and unsaved edits");
}

async function checkLinkedRemoval(admin, visitor) {
  const api = admin.request;
  const dashboard = async () => (await api.get("/api/admin/dashboard")).json();
  const button = (name) => admin.getByRole("button", { name, exact: true });
  const { draft, revision } = await dashboard();
  const fixture = draft.projects.find((row) => row.id === "fixture");
  const file = fixture.image;
  const alt = { ko: "공유 파일", en: "Shared photo" };
  const photo = { id: "shared", title: alt, summary: alt, detail: alt, alt, image: file, visible: true };
  draft.aboutImage = draft.factoryImage = draft.greeting.image = file;
  draft.members.push(photo);
  draft.gallery.push(photo);
  draft.products[0].image = draft.services[0].image = file;
  fixture.attachments = [{ image: "profile-rail.jpg", alt }];
  draft.projects[0].attachments.push({ image: file, alt });
  const clip = draft.projects[0].video;
  if (clip) draft.gallery.push({ ...photo, id: "film", image: draft.projects[0].image, video: clip });
  assert((await api.post("/api/admin/save", { data: { content: draft, revision } })).ok());
  const before = await dashboard();
  const remove = (file, revision) => ({ data: { file, revision, detach: true } });
  assert.equal(
    (await visitor.request.post("/api/admin/remove", remove(file, before.revision))).status(),
    401,
  );
  assert.equal((await api.post("/api/admin/remove", remove(file, revision))).status(), 409);
  assert.equal(
    (await api.post("/api/admin/remove", remove("profile-rail.jpg", before.revision))).status(),
    400,
  );
  await admin.goto("/admin");
  await button("홈 · 진행 절차").click();
  const headline = admin.getByLabel("대표 문구");
  await headline.fill("미저장 테스트");
  await button("이미지·동영상").click();
  await admin.getByRole("radio", { name: "English" }).check();
  const card = admin
    .locator(".gallery > div")
    .filter({ has: admin.locator('img[src="/uploads/' + file + '"]') });
  const removeButton = card.getByRole("button", { name: "Delete", exact: true });
  const dialog = admin.getByRole("dialog");
  await removeButton.click();
  assert.match(await dialog.innerText(), /Gallery · Shared photo/);
  assert.match(await dialog.innerText(), /Projects · Approved test/);
  await button("Cancel").click();
  await dialog.waitFor({ state: "detached" });
  assert.equal((await dashboard()).revision, before.revision);
  assert.equal((await visitor.request.get("/uploads/" + file)).status(), 200);
  // Exercise the authenticated thumbnail path before deleting in the same server process.
  const thumbnail = await api.get("/uploads/" + file + "?thumbnail=1");
  assert.equal(thumbnail.status(), 200);
  assert.equal((await sharp(await thumbnail.body()).metadata()).format, "webp");
  await removeButton.click();
  await dialog.waitFor();
  await check(admin, "remove-linked");
  await button("Delete permanently").click();
  await card.waitFor({ state: "detached" });
  const after = await dashboard();
  assert.equal(after.revision, before.revision + 1);
  assert.equal((await api.get("/uploads/" + file)).status(), 404);
  assert(!JSON.stringify(after).includes(file));
  assert.deepEqual(after.published, after.draft);
  assert.deepEqual(after.published.copy.headline, before.published.copy.headline);
  assert.equal(after.published.gallery[0].visible, false);
  assert.deepEqual(after.published.gallery[0].summary, alt);
  assert.equal(after.published.members[0].visible, true);
  assert.equal(after.published.projects.find((row) => row.id === "fixture").image, "profile-rail.jpg");
  await admin.getByRole("radio", { name: "한국어" }).check();
  await button("홈 · 진행 절차").click();
  assert.equal(await headline.inputValue(), "미저장 테스트");
  await button("저장 및 게시").click();
  await admin.getByText("저장 및 게시 완료", { exact: true }).waitFor();
  assert.equal((await dashboard()).published.copy.headline.ko, "미저장 테스트");
  if (clip) {
    await button("이미지·동영상").click();
    await admin.setViewportSize({ width: 390, height: 844 });
    const video = admin
      .locator(".gallery > div")
      .filter({ has: admin.locator('video[src="/uploads/' + clip.file + '"]') });
    await video.getByRole("button", { name: "삭제" }).click();
    await dialog.waitFor();
    await check(admin, "remove-video-mobile");
    await button("영구 삭제").click();
    await video.waitFor({ state: "detached" });
    const result = await dashboard();
    assert(!JSON.stringify(result).includes(clip.file));
    assert.equal(result.published.projects[0].image, after.published.projects[0].attachments[0].image);
    assert.equal(result.published.gallery[1].visible, false);
    assert(result.images.includes(draft.projects[0].image), "Removing a video must not delete another file");
  }
  await stop();
  await start(true);
  const final = await dashboard();
  assert(!JSON.stringify(final).includes(file));
  if (clip) assert(!JSON.stringify(final).includes(clip.file));
  assert(
    (await api.post("/api/admin/save", { data: { content: final.draft, revision: final.revision } })).ok(),
  );
  console.log(
    "PASS deletion after thumbnail preview, protected originals, draft preservation, gallery hiding, cover promotion and restart",
  );
}

async function checkProjectMedia(admin, visitor) {
  const api = admin.request;
  const dashboard = async () => (await api.get("/api/admin/dashboard")).json();
  const button = (name) => admin.getByRole("button", { name, exact: true });
  const entry = admin.locator(".list-row .entry").filter({ hasText: "조립 공정 예시" });
  const editor = admin.locator(".project-media-editor");
  const saveAndReopen = async () => {
    await button("저장 및 게시").click();
    await admin.getByText("저장 및 게시 완료", { exact: true }).waitFor();
    await entry.waitFor();
    assert.equal(await editor.count(), 0);
    assert.equal(await admin.evaluate(() => window.scrollY), 0);
    await entry.click();
  };
  await admin.goto("/admin");
  await button("프로젝트 실적").click();
  await entry.click();
  const rows = editor.locator("li");
  const testVideo = process.env.TEST_MP4;
  const files = [
    path.resolve("assets/profile/profile-rail.jpg"),
    path.resolve("assets/profile/profile-carrier.jpg"),
  ];
  if (testVideo) files.push(testVideo);
  await editor.locator('input[type="file"]').setInputFiles(files);
  await rows.nth(files.length - 1).waitFor({ timeout: 30000 });
  assert.equal(await editor.getByLabel("대체 텍스트 (선택)", { exact: true }).count(), 2);
  const approval = admin.getByLabel("공개 승인", { exact: true });
  await approval.check();
  await admin.route(
    "**/api/admin/save",
    (route) => route.fulfill({ status: 500, json: { error: "storage" } }),
    { times: 1 },
  );
  await button("저장 및 게시").click();
  await admin.getByText(/저장 실패/).waitFor();
  assert.equal(await rows.count(), files.length);
  assert(await approval.isChecked());
  await saveAndReopen();
  const blank = (await dashboard()).published.projects[0];
  assert.deepEqual(blank.alt, { en: "", ko: "" });
  assert.deepEqual(blank.attachments[0].alt, { en: "", ko: "" });
  await visitor.goto("/projects/" + blank.id);
  const activeImage = visitor.locator(".project-stage img");
  assert.equal(await activeImage.getAttribute("alt"), blank.title.ko);
  await visitor.locator(".project-strip button").nth(1).click();
  assert.equal(await activeImage.getAttribute("src"), "/uploads/" + blank.attachments[0].image);
  assert.equal(await activeImage.getAttribute("alt"), blank.title.ko);
  await approval.uncheck();
  console.log("PASS publishing a cover and additional project photos without alternative text");
  await rows.nth(0).getByRole("textbox").fill("이송 레일");
  await rows.nth(1).getByRole("textbox").fill("캐리어");
  if (testVideo) await rows.nth(2).getByRole("textbox").fill("공정 영상");
  await button("등록된 파일 추가").click();
  await admin.getByRole("dialog").getByRole("button", { name: "조립 현장", exact: true }).click();
  await rows.nth(files.length).waitFor();
  assert.equal(await rows.last().locator("img").getAttribute("src"), "/uploads/profile-assembly.jpg");
  await rows.last().getByText("연결 해제").click();
  await rows.nth(1).getByText("대표로 지정").click();
  assert.equal(await rows.first().getByRole("textbox").inputValue(), "캐리어");
  await rows.nth(1).getByText("위로").click();
  if (testVideo) await rows.last().getByText("대표로 지정").click();
  await admin.getByRole("radio", { name: "English" }).check();
  assert.equal(await rows.last().getByRole("textbox").inputValue(), "캐리어");
  await rows.last().getByRole("textbox").fill("Assembly carrier");
  await admin.getByRole("radio", { name: "한국어" }).check();
  await editor.scrollIntoViewIfNeeded();
  await check(admin, "project-media-admin");
  await admin.setViewportSize({ width: 390, height: 844 });
  await editor.evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
  await check(admin, "project-media-admin-mobile");
  await saveAndReopen();
  await admin.setViewportSize({ width: 1440, height: 960 });
  console.log("PASS project save returns to list on desktop and mobile, failed save keeps media editor open");
  const { published, revision } = await dashboard();
  const project = published.projects[0];
  assert.equal(project.attachments.length, files.length - 1);
  assert.deepEqual(project.attachments.at(-1).alt, { en: "Assembly carrier", ko: "캐리어" });
  const sources = [project.image, ...project.attachments.map((a) => a.image)];
  if (testVideo) sources.push(project.video.file);
  for (const file of sources) {
    assert.equal((await visitor.request.get("/uploads/" + file)).status(), 404);
    assert.equal((await api.post("/api/admin/remove", { data: { file, revision } })).status(), 409);
  }
  await admin.getByLabel("공개 승인", { exact: true }).check();
  await saveAndReopen();
  if (testVideo) {
    await rows.first().getByText("아래로").click();
    await saveAndReopen();
    const changed = (await dashboard()).published.projects[0];
    assert.equal(changed.attachments[0].video.file, project.video.file);
    const part = await visitor.request.get("/uploads/" + project.video.file, {
      headers: { Range: "bytes=0-31" },
    });
    assert.equal(part.status(), 206);
    assert.equal((await part.body()).length, 32);
    await rows.nth(1).getByText("대표로 지정").click();
    await saveAndReopen();
  }
  await stop();
  await start(true);
  const restored = await dashboard();
  assert.deepEqual(restored.published.projects[0], { ...project, visible: true });
  for (const [page, prefix] of [
    [visitor, ""],
    [admin, "/en"],
  ]) {
    await page.goto(prefix + "/projects/" + project.id);
    const viewer = page.locator(".project-viewer");
    const thumbs = viewer.locator(".project-strip button");
    assert.equal(await thumbs.count(), files.length);
    if (testVideo) {
      const video = viewer.locator("video");
      assert.equal(await video.getAttribute("poster"), "/uploads/" + project.image);
      assert(await video.evaluate((el) => el.paused && !el.autoplay && el.controls));
      await video.evaluate((el) => {
        el.muted = true;
        return el.play();
      });
      await page.waitForFunction(() => document.querySelector(".project-viewer video").currentTime > 0);
      await video.evaluate((el) => el.pause());
      await check(page, "project-video-" + (prefix ? "en" : "ko"));
    }
    await thumbs.last().click();
    const main = viewer.locator(".project-stage img");
    await main.evaluate((img) => img.decode());
    assert.equal(await main.getAttribute("alt"), prefix ? "Assembly carrier" : "캐리어");
    await check(page, "project-photos-" + (prefix ? "en" : "ko"));
    await viewer.locator(".project-step button").last().click();
    assert.equal(await thumbs.first().getAttribute("aria-pressed"), "true");
  }
  restored.draft.projects[0].visible = false;
  assert(
    (
      await api.post("/api/admin/save", { data: { content: restored.draft, revision: restored.revision } })
    ).ok(),
  );
  for (const file of sources) assert.equal((await visitor.request.get("/uploads/" + file)).status(), 404);
  console.log(
    "PASS batch project media, cover, order, privacy, deletion checks, bilingual details and restart" +
      (testVideo ? " including MP4 playback and seek" : ""),
  );
}

async function checkCompanyEditor(admin, visitor) {
  const api = admin.request;
  const dashboard = async () => (await api.get("/api/admin/dashboard")).json();
  const button = (name) => admin.getByRole("button", { name, exact: true });
  const lang = (code) => admin.getByRole("radio", { name: code === "ko" ? "한국어" : "English" }).check();
  const photo = path.resolve("assets/profile/profile-rail.jpg");
  const upload = async (label) => {
    await admin.getByLabel(label).setInputFiles(photo);
    const preview = admin.locator(".photo-field > img");
    await preview.waitFor();
    await preview.evaluate((im) => im.decode());
    assert.doesNotMatch(await admin.locator(".media-trigger").innerText(), /\.webp/);
    await admin.locator(".media-trigger img").evaluate((im) => im.decode());
    return preview.getAttribute("src");
  };
  const before = await dashboard();
  await admin.setViewportSize({ width: 1440, height: 960 });
  await admin.goto("/admin");
  await button("대표 인사말").click();
  await admin.getByLabel("사이트에 공개").check();
  await admin.getByLabel("인사말 본문").fill("방문해 주셔서 감사합니다.\n\n테스트 인사말입니다.");
  await admin.getByLabel(/서명/).fill("테스트 대표");
  const greeting = await upload("대표 사진 업로드");
  await lang("en");
  assert.equal(await admin.getByLabel(/Signature/).inputValue(), "테스트 대표");
  const greetingText = admin.getByRole("textbox", { name: "CEO message", exact: true });
  assert.equal(await greetingText.inputValue(), before.published.greeting.message.en);
  await greetingText.fill("Welcome to Art FM.");
  await button("Company").click();
  await admin.getByText(/publish the first profile/).waitFor();
  await button("Manage team").click();
  await button("Add member").click();
  assert(await admin.getByLabel("Show on site").isChecked(), "New team members should default to visible");
  await button("Save & publish").click();
  await admin.getByText("Team member 1 · Name", { exact: true }).waitFor();
  await lang("ko");
  await admin.getByText("구성원 1 · 이름", { exact: true }).waitFor();
  await lang("en");
  const rejected = await dashboard();
  assert.equal(rejected.revision, before.revision);
  assert.deepEqual(rejected.draft, before.draft);
  assert.deepEqual(rejected.published, before.published);
  await admin.getByLabel("Name", { exact: true }).fill("Test Member");
  await admin.getByLabel("Department and role").fill("Engineering");
  await lang("ko");
  const showMember = admin.getByLabel("사이트에 공개");
  assert.equal(await admin.getByLabel("이름", { exact: true }).inputValue(), "Test Member");
  assert.equal(await admin.getByLabel("부서·직책").inputValue(), "Engineering");
  await admin.getByLabel("이름", { exact: true }).fill("테스트 구성원");
  await admin.getByLabel("부서·직책").fill("설계팀");
  const member = await upload("구성원 사진 업로드");
  await check(admin, "member-edit");
  await visitor.goto("/about");
  assert.equal(await visitor.locator("#team, #greeting img").count(), 0);
  assert.equal(await visitor.locator("#greeting p").textContent(), before.published.greeting.message.ko);
  for (const url of [greeting, member]) {
    assert.equal((await visitor.request.get(url)).status(), 404);
  }
  const saveMember = async () => {
    await button("저장 및 게시").click();
    await admin.getByText("저장 및 게시 완료", { exact: true }).waitFor();
    await button("테스트 구성원").waitFor();
    assert.equal(await button("목록으로").count(), 0);
    const heading = await admin.getByLabel("구성원 제목").boundingBox();
    const add = await button("구성원 추가").boundingBox();
    assert(heading.y + heading.height < add.y);
  };
  await saveMember();
  await check(admin, "member-list");
  await button("테스트 구성원").click();
  await showMember.uncheck();
  await saveMember();
  await visitor.reload();
  assert.equal(await visitor.locator("#team").count(), 0);
  await button("테스트 구성원").click();
  assert(!(await showMember.isChecked()), "Editing a hidden member should preserve the saved choice");
  await showMember.check();
  await admin.setViewportSize({ width: 390, height: 844 });
  await admin.getByLabel("소개", { exact: true }).fill("설계 담당");
  await check(admin, "member-edit-mobile");
  await saveMember();
  await check(admin, "member-list-mobile");
  assert.equal((await dashboard()).published.members[0].detail.ko, "설계 담당");
  console.log("PASS member save returns to list below page title, validation failure keeps editor open");
  await button("메뉴").click();
  await button("갤러리").click();
  const showGalleryItem = admin.getByLabel("사이트에 공개", { exact: true });
  const chooseGalleryFiles = async (files) => {
    const dialog = admin.waitForEvent("filechooser");
    await button("사진 추가").click();
    const picker = await dialog;
    assert(picker.isMultiple());
    assert.match(await picker.element().getAttribute("accept"), /video\/mp4/);
    await picker.setFiles(files);
  };
  assert.equal(await admin.locator('input[type="file"]:visible').count(), 0);
  await chooseGalleryFiles([]);
  assert.equal(await admin.locator(".list-row").count(), 6);
  await chooseGalleryFiles(photo);
  await showGalleryItem.waitFor();
  assert(await showGalleryItem.isChecked(), "A single new gallery photo should start checked");
  await button("변경 취소").click();
  await button("변경 사항 취소").waitFor();
  await check(admin, "admin-discard-mobile");
  await button("변경 사항 취소").click();
  await chooseGalleryFiles({
    name: "invalid.png",
    mimeType: "image/png",
    buffer: Buffer.from("invalid"),
  });
  await admin.getByText(/invalid\.png/).waitFor();
  const galleryFiles = [photo, photo];
  if (process.env.TEST_MP4) galleryFiles.push(process.env.TEST_MP4);
  await chooseGalleryFiles(galleryFiles);
  await button("사진 8").waitFor();
  await check(admin, "gallery-edit-mobile");
  if (process.env.TEST_MP4) {
    await admin.locator(".list-row .entry").filter({ hasText: "동영상 9" }).click();
    assert(await showGalleryItem.isChecked(), "A new gallery video should start checked");
    await showGalleryItem.uncheck();
    await button("목록으로").click();
  }
  await button("사진 8").click();
  assert(await showGalleryItem.isChecked());
  await showGalleryItem.uncheck();
  await button("목록으로").click();
  await button("사진 7").click();
  assert(await showGalleryItem.isChecked(), "Bulk gallery uploads should start checked");
  await admin.getByLabel("제목", { exact: true }).fill("테스트 현장");
  await lang("en");
  assert.equal(await admin.getByLabel("Title", { exact: true }).inputValue(), "테스트 현장");
  await admin.getByLabel("Title", { exact: true }).fill("Gallery test");
  await lang("ko");
  await button("저장 및 게시").click();
  await admin.getByText("저장 및 게시 완료", { exact: true }).waitFor();
  const { draft, revision } = await dashboard();
  assert.deepEqual(draft.greeting.name, { ko: "테스트 대표", en: "테스트 대표" });
  assert.deepEqual(draft.members[0].title, { ko: "테스트 구성원", en: "Test Member" });
  assert.deepEqual(draft.members[0].summary, { ko: "설계팀", en: "Engineering" });
  const gallery = "/uploads/" + draft.gallery[6].image;
  const privatePhoto = "/uploads/" + draft.gallery[7].image;
  assert.equal(draft.gallery[6].visible, true);
  assert.equal(draft.gallery[7].visible, false);
  if (process.env.TEST_MP4) assert.equal(draft.gallery[8].visible, false);
  await button("목록으로").click();
  await button("사진 8").click();
  assert(!(await showGalleryItem.isChecked()), "Editing a hidden gallery photo must preserve its visibility");
  console.log("PASS single and bulk gallery visibility defaults and manual opt-out");
  for (const url of [greeting, member, gallery, privatePhoto]) {
    assert.match(url, /^\/uploads\/[a-f0-9-]+\.webp$/);
    assert.equal((await visitor.request.get(url)).status(), url === privatePhoto ? 404 : 200);
  }
  assert.equal(
    (await api.post("/api/admin/remove", { data: { file: draft.members[0].image, revision } })).status(),
    409,
  );
  await visitor.reload();
  assert.equal(await visitor.locator("#team, #greeting").count(), 2);
  await stop();
  await start(true);
  await admin.setViewportSize({ width: 1440, height: 960 });
  await admin.goto("/about#greeting");
  await admin.locator("#greeting img").evaluate((im) => im.decode());
  await admin.locator("#greeting").scrollIntoViewIfNeeded();
  await check(admin, "company-greeting");
  for (const prefix of ["", "/en"]) {
    await visitor.goto(prefix + "/about");
    await visitor.locator('a[href="#team"]').click();
    assert.equal(await visitor.locator("#team h3").innerText(), prefix ? "Test Member" : "테스트 구성원");
    assert.equal(await visitor.locator("#team img").getAttribute("src"), member);
    assert.equal(await visitor.locator("#greeting img").getAttribute("src"), greeting);
    assert.match(await visitor.locator("#greeting p").innerText(), prefix ? /Welcome/ : /방문/);
    await check(visitor, "team-" + (prefix ? "en" : "ko"));
    await visitor.goto(prefix + "/gallery");
    assert.equal(await visitor.locator(".gallery-grid li").count(), 7);
    await visitor.locator(".gallery-grid a").last().click();
    await visitor.locator(".gallery-viewer[open] img").evaluate((im) => im.decode());
    assert.equal(await visitor.locator("#photo-title").innerText(), prefix ? "Gallery test" : "테스트 현장");
    await visitor.keyboard.press("Escape");
  }
  for (const url of [greeting, member, gallery]) assert.equal((await visitor.request.get(url)).status(), 200);
  assert.equal((await visitor.request.get(privatePhoto)).status(), 404);
  // Simulate an older editor submitting only one language without switching tabs.
  async function publish({ draft, revision }) {
    const response = await api.post("/api/admin/save", { data: { content: draft, revision } });
    assert(response.ok());
    return dashboard();
  }
  const initial = await dashboard();
  initial.draft.members.push({
    ...initial.draft.members[0],
    id: "one-language",
    title: { ko: "추가 구성원", en: "  " },
    summary: { ko: "", en: "Engineering" },
    detail: { ko: "첫 줄\n둘째 줄", en: "" },
    image: "",
  });
  const copied = await publish(initial);
  const second = copied.published.members[1];
  assert.deepEqual(second.title, { ko: "추가 구성원", en: "추가 구성원" });
  assert.deepEqual(second.summary, { ko: "Engineering", en: "Engineering" });
  assert.deepEqual(second.detail, { ko: "첫 줄\n둘째 줄", en: "첫 줄\n둘째 줄" });
  copied.draft.members[1].title.en = "Second member";
  copied.draft.greeting.name.ko = "대표이사";
  for (let n = 3; n <= 7; n++) {
    copied.draft.members.push({
      ...copied.draft.members[0],
      id: `member-${n}`,
      title: { ko: `구성원 ${n}`, en: `Member ${n}` },
    });
  }
  const latest = await publish(copied);
  assert.deepEqual(latest.published.members[1].title, { ko: "추가 구성원", en: "Second member" });
  assert.deepEqual(latest.published.greeting.name, { ko: "대표이사", en: "테스트 대표" });
  console.log("PASS first entry copied in both directions, independent edits after saving");
  for (const [page, prefix, columns] of [
    [admin, "", 6],
    [visitor, "/en", 2],
  ]) {
    // The desktop page is already on /about#greeting. Changing only the hash would reuse old content.
    if (page === admin) await page.reload();
    else await page.goto(prefix + "/about#team");
    const team = page.locator("#team");
    await team.evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    assert.equal(await team.locator("li").count(), 7);
    assert.equal(await team.locator(".portrait").count(), 6);
    assert.equal(await team.locator("h3").nth(1).innerText(), prefix ? "Second member" : "추가 구성원");
    await page.evaluate(() => document.fonts.ready);
    const title = await team.locator("h2").boundingBox();
    const photo = await team.locator("img").first().boundingBox();
    assert(title.y + title.height < photo.y && title.x === photo.x);
    const names = await team
      .locator("h3")
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().top));
    assert(photo.width <= 96 && photo.y + photo.height < names[0]);
    assert.equal(names.filter((y) => y === names[0]).length, columns);
    assert(names[columns] > names[0]);
    await check(page, prefix ? "team-mobile" : "team-desktop");
  }
  console.log("PASS team heading above portraits, six profiles per desktop row and two on mobile");
  latest.draft.greeting.visible = false;
  latest.draft.members.forEach((i) => (i.visible = false));
  latest.draft.gallery.forEach((i) => (i.visible = false));
  const saved = await api.post("/api/admin/save", {
    data: { content: latest.draft, revision: latest.revision },
  });
  assert(saved.ok());
  for (const url of [greeting, member, gallery, "/gallery", "/en/gallery"]) {
    assert.equal((await visitor.request.get(url)).status(), 404);
  }
  await visitor.goto("/about");
  assert.equal(await visitor.locator('#greeting,#team,a[href="/gallery"]').count(), 0);
  console.log(
    "PASS CEO message, team photos, bulk gallery uploads, bilingual publishing, image access and restart",
  );
  // Exercise an older content.json in the temporary test directory only.
  await stop();
  const snapshot = path.join(data, "content.json");
  const legacy = JSON.parse(await readFile(snapshot, "utf8"));
  for (const version of [legacy.published, legacy.draft]) {
    delete version.members;
    delete version.greeting;
    delete version.gallery;
    delete version.copy.gallery;
    delete version.copy.projectIntro;
    delete version.copy.teamTitle;
    delete version.copy.greetingTitle;
    delete version.seo.gallery;
  }
  legacy.draft.copy.aboutTitle.ko = "기존 초안";
  await writeFile(snapshot, JSON.stringify(legacy));
  await start(true);
  const restored = await dashboard();
  assert.equal(restored.draft.copy.aboutTitle.ko, "기존 초안");
  assert.equal(restored.published.copy.aboutTitle.ko, legacy.published.copy.aboutTitle.ko);
  assert.deepEqual(restored.draft.members, []);
  assert.deepEqual(restored.published.gallery, []);
  assert.equal(restored.published.greeting.visible, false);
  assert.equal((await visitor.request.get("/gallery")).status(), 404);
  assert(
    (
      await api.post("/api/admin/save", { data: { revision: restored.revision, content: restored.draft } })
    ).ok(),
  );
  console.log("PASS legacy drafts and published content stay separate without new photos");
}
