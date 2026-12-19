import { mkdirSync } from "node:fs";
mkdirSync("artifacts/screenshots", { recursive: true });
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
const errors = [];
const p = await browser.newPage({ viewport: { width: 1440, height: 960 } });
p.setDefaultTimeout(5500);
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (["error", "warning"].includes(m.type()))
    errors.push(m.text().slice(0, 140));
});
p.on("requestfailed", (r) => {
  if (!r.failure().errorText.includes("ABORTED")) errors.push(r.url());
});
p.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.status() + r.url());
});
const click = (s) =>
  p.getByRole("button", { name: s, exact: true }).first().click();
const see = (s) => p.getByText(s, { exact: false }).first().waitFor();
const login = async (s) => {
  await p.goto("http://127.0.0.1:4174");
  await click(s);
  await click("Sign in");
  await p.locator("h1").filter({ hasText: "overview" }).waitFor();
};
const logout = async () => {
  await click("Sign out");
  await see("Sign in to");
};
async function check(role) {
  for (const width of [1440, 390]) {
    await p.setViewportSize({ width, height: 900 });
    const links = await p.locator("nav>button").allTextContents();
    for (let i = 0; i < links.length; i++) {
      if (width === 390) await p.locator(".menu").click();
      await p.locator("nav>button").nth(i).click();
      await p.waitForTimeout(180);
      assert.ok(await p.locator("h1").count(), links[i]);
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        role + width + links[i],
      );
      if (!i) {
        await p.waitForTimeout(1100);
        await p.screenshot({
          path: "artifacts/screenshots/" + role + width + ".png",
        });
      }
    }
  }
  await p.setViewportSize({ width: 1440, height: 900 });
  console.log(role, "navigation and viewports passed");
}
try {
  await login("Factory");
  await check("factory");
  await click("Machines");
  await click("Register machine");
  await p.locator("[name=name]").fill("Line test");
  await p.locator("[name=parts]").first().check();
  await p.locator("[name=verified]").check();
  await click("Save");
  await see("Line test");
  await p.locator('[title="Machine QR"]').last().click();
  const download = p.waitForEvent("download");
  await p.locator("a[download]").click();
  assert.equal((await download).suggestedFilename(), "MC-031.png");
  const qr = await p.locator(".dialog img").getAttribute("src");
  await click("Close");
  await click("Emergencies");
  await click("Report breakdown");
  await p.evaluate((url) => {
    navigator.mediaDevices.getUserMedia = async () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 320;
      const img = new Image();
      img.src = url;
      await img.decode();
      const stream = canvas.captureStream(10);
      const timer = setInterval(() => {
        if (!stream.active) clearInterval(timer);
        else canvas.getContext("2d").drawImage(img, 0, 0);
      }, 90);
      return stream;
    };
  }, qr);
  await click("Scan QR code");
  await p.waitForFunction(
    () => document.querySelector("[list=machines]").value === "MC-031",
    null,
    { timeout: 8000 },
  );
  console.log("QR decoded via simulated camera");
  await p.locator("[list=machines]").fill("");
  await p.locator("[list=machines]").fill("MC-031");
  await p.locator("form .primary").click();
  await see("Line test");
  await click("Find spare part");
  await click("Reserve");
  await see("OTP ");
  const otp = (await p.locator("article").first().innerText()).match(
    /OTP (\d+)/,
  )[1];
  await logout();
  await login("Hub operator");
  await check("hub");
  await click("Collections");
  await click("Verify OTP");
  await p.locator("[name=otp]").fill(otp);
  await click("Verify and unlock");
  await click("Confirm collection");
  await see("Collection recorded");
  await logout();
  await login("Supplier");
  await check("supplier");
  await click("Replenishment");
  await p
    .locator("tr")
    .filter({ hasText: "6205-ZZ-1" })
    .filter({ hasText: "Hingna" })
    .getByRole("button")
    .click();
  await see("Stock received");
  await logout();
  await login("Factory");
  await click("Confirm production restart");
  await see("Production restarted");
  await logout();
  await login("Admin");
  await check("admin");
  console.log("Browser workflow passed");
} finally {
  console.log("console/network", errors.slice(0, 8));
  await p.screenshot({ path: "artifacts/screenshots/" + "end.png" });
  await browser.close();
}
assert.equal(errors.length, 0);
