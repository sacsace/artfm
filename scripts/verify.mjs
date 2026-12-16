import { chromium } from "playwright";
import { mkdir, mkdtemp, readFile } from "node:fs/promises";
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
const password = randomBytes(18).toString("hex");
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
  await cell.locator('#transfer-wrist[transform="translate(-28 475)"]').waitFor({ state: "attached" });
  assert.equal(await cell.locator("#plan-carton").getAttribute("transform"), "translate(-28 539)");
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
  await cell.locator('#plan-scan[opacity="1"]').waitFor({ state: "attached" });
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
    // Keep the isolated workflow independent of the third-party map server.
    await page.route("https://www.google.com/maps/embed**", (route) =>
      route.fulfill({ body: "", contentType: "text/html" }),
    );
    await page.goto(prefix + "/about");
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
    await page.goto(prefix + "/contact");
    assert.equal(await page.locator(".map-links a").count(), 2);
    assert.equal(await page.locator(".fact a[href^='tel:']").getAttribute("href"), "tel:+919790713039");
    await page.goto(prefix + "/projects");
    const entries = page.locator(".equipment-list article");
    assert.equal(await entries.count(), 12);
    assert.equal(await page.locator(".work").count(), 0);
    await check(page, "equipment-" + (prefix ? "en" : "ko"));
    await entries.first().locator("button").click();
    const dialog = page.locator(".equipment-dialog[open]");
    await dialog.waitFor();
    await dialog.locator(".equipment-nav button").last().click();
    const checkPhoto = async (name) => {
      const selector = `.equipment-dialog[open] img[src="/uploads/profile-${name}.jpg"]`;
      await page.waitForFunction((selector) => {
        const img = document.querySelector(selector);
        return img?.complete && img.naturalWidth > 0;
      }, selector);
      await dialog.locator("img").evaluate((img) => img.decode());
    };
    await checkPhoto("fastening");
    assert.match(await dialog.innerText(), /GIKEN/);
    await check(page, "equipment-detail-" + (prefix ? "en" : "ko"));
    await page.keyboard.press("ArrowLeft");
    await checkPhoto("jig");
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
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
  console.log("PASS bilingual profile, equipment gallery and keyboard controls");
}

async function runWorkflow(desktop, mobile) {
  const api = desktop.request;
  assert.equal((await api.get("/api/admin/dashboard")).status(), 401);
  assert.equal((await api.post("/api/admin/publish", { data: { revision: 0 } })).status(), 401);
  assert.equal((await api.post("/api/inquiries", { data: { name: " ", email: "bad" } })).status(), 422);
  await mobile.goto("/en/contact");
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
  await mobile.getByText("Enter a phone number or leave this field blank.").waitFor();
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
    await field.evaluate((el) => el.setAttribute("data-sharkid", "__0"));
    await button("English", page).click();
    assert.equal(await page.locator(".login h1").innerText(), "Admin sign in");
    await button("한국어", page).click();
    await check(page, page === desktop ? "login-desktop" : "login-mobile");
  }
  await desktop.locator('[name="password"]').fill(password);
  await button("로그인").click();
  await desktop.locator(".stats").waitFor();
  await check(desktop, "admin");
  await desktop.locator("nav button").filter({ hasText: "문의 관리" }).click();
  await desktop.getByText("발송 실패", { exact: true }).waitFor();
  await desktop.getByRole("checkbox").click();
  await desktop.locator("input:checked").waitFor();
  await button("홈 · 진행 절차").click();
  const headline = desktop.getByLabel("대표 문구");
  assert.equal(await headline.inputValue(), "공장 자동화 엔지니어링");
  await desktop.getByLabel("편집 언어").selectOption("en");
  const original = await headline.inputValue();
  const changed = "Automation QA";
  await headline.fill(changed);
  await desktop.getByLabel("편집 언어").selectOption("ko");
  assert.equal(await headline.inputValue(), "공장 자동화 엔지니어링");
  await desktop.getByLabel("편집 언어").selectOption("en");
  assert.equal(await headline.inputValue(), changed);
  await button("English").click();
  await check(desktop, "editing");
  await desktop.route(
    "**/api/admin/save",
    (route) => route.fulfill({ status: 500, json: { error: "storage" } }),
    { times: 1 },
  );
  await button("Save draft").click();
  await desktop.getByText(/Save failed/).waitFor();
  await button("Save draft").click();
  await desktop.getByText("Draft saved").waitFor();
  const home = async () => {
    await mobile.goto("/en");
    return mobile.locator("h1").innerText();
  };
  assert.equal(await home(), original);
  desktop.on("dialog", (dialog) => dialog.accept());
  await button("Publish").click();
  await desktop.getByText("Published", { exact: true }).waitFor();
  assert.equal(await home(), changed);
  assert.equal((await api.post("/api/admin/publish", { data: { revision: 0 } })).status(), 409);
  console.log("PASS editing across languages, save error + retry, draft isolation, publish, conflict check");
  await desktop.setViewportSize({ width: 390, height: 844 });
  await check(desktop, "admin-mobile");
  await button("Menu").click();
  await button("Services").click();
  await check(desktop, "admin-services");
  await button("Material Infeed & Outfeed Systems").click();
  await check(desktop, "admin-detail");
  await desktop.getByRole("checkbox").uncheck();
  await button("Save draft").click();
  await desktop.getByText("Draft saved").waitFor();
  await button("Publish").click();
  await desktop.getByText("Published", { exact: true }).waitFor();
  await mobile.goto("/");
  assert.equal(await mobile.locator("#services .service-row").count(), 4);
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
  draft.company.clients.en = "";
  draft.company.clients.ko = "현대위아\n기아, 현대위아";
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
    alt: { en: "test", ko: "테스트" },
    visible: true,
  });
  const save = await api.post("/api/admin/save", { data: { revision: current.revision, content: draft } });
  assert(save.ok());
  assert((await api.post("/api/admin/publish", { data: { revision: (await save.json()).revision } })).ok());
  await stop();
  await start(true);
  const after = await dashboard();
  assert(after.volumeWarning);
  assert.equal((await mobile.request.get("/uploads/" + removedPhoto)).status(), 404);
  assert.equal((await api.get("/uploads/" + removedPhoto)).status(), 200);
  assert.equal(after.inquiries[0].handled, true);
  assert.equal(after.inquiries[0].mail, "failed");
  assert.equal(await home(), changed);
  assert.equal(await mobile.locator(".clients").count(), 0);
  await mobile.getByText("Approved test", { exact: true }).waitFor();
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
}
