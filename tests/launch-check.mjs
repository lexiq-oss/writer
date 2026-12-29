// Drives an installed copy of Lexiq Writer the way a new user would: open it, create a paper, type in it,
// use the terminal and compile the PDF.   node launch-check.mjs <path to the installed app> <expected version>
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { _electron as electron } from "playwright-core";

const [executablePath, version] = process.argv.slice(2);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lexiq-check-"));
const workspace = path.join(tmp, "papers");
const shots = path.resolve("screenshots");
fs.mkdirSync(shots, { recursive: true });

const app = await electron.launch({
  executablePath,
  env: { ...process.env, LEXIQ_USER_DATA: path.join(tmp, "data"), LEXIQ_WORKSPACE: workspace, LEXIQ_NO_KEYCHAIN: "1", LEXIQ_NO_SKILL_UPDATES: "1" },
  timeout: 90_000,
});
const win = await app.firstWindow({ timeout: 90_000 });
const errors = [];
win.on("pageerror", (e) => errors.push(e.message));
const pass = (text) => console.log(`PASS  ${text}`);

try {
  await win.waitForSelector("text=All projects", { timeout: 60_000 });
  const info = await app.evaluate(({ app }) => ({ version: app.getVersion(), packaged: app.isPackaged }));
  assert.deepEqual(info, { version, packaged: true });
  pass(`version ${version} opens`);
  await win.screenshot({ path: path.join(shots, "1-home.png") });

  const id = await win.evaluate(async () => {
    const r = await fetch("/api/projects", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "Launch check", template: "article" }) });
    if (!r.ok) throw new Error(`Creating a project failed: ${r.status} ${await r.text()}`);
    return (await r.json()).id;
  });
  await win.evaluate((id) => {
    history.pushState(null, "", `/project/${id}`);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, id);
  await win.waitForSelector(".cm-content", { timeout: 60_000 });
  pass("a new paper opens in the editor");

  const main = path.join(workspace, "Launch check", "main.tex");
  await win.locator(".cm-content").first().click();
  await win.keyboard.press(process.platform === "darwin" ? "Meta+Home" : "Control+Home");
  await win.keyboard.type("% typed by the launch check");
  await win.keyboard.press("Enter");
  await until(() => fs.readFileSync(main, "utf8").includes("% typed by the launch check"), 20_000, "the edit to reach main.tex on disk");
  pass("typing is saved to the .tex file on disk");

  // Type at a person's pace, so saves and the file watcher run between keys, then compare every line with the disk.
  const lines = Array.from({ length: 24 }, (_, i) => (i % 2 ? `\\typeout{line ${i}}` : `% line ${i} the quick brown fox jumps over`));
  for (const line of lines) {
    await win.keyboard.type(line, { delay: 40 });
    await win.keyboard.press("Enter");
  }
  await win.waitForTimeout(4000);
  assert.deepEqual(fs.readFileSync(main, "utf8").split(/\r?\n/).slice(1, lines.length + 1), lines);
  pass("no letters are lost when typing at normal speed");
  if (process.env.CHECK_TEX === "1") {
    await win.keyboard.type("\\RequirePackage{fastacro}");
    await win.keyboard.press("Enter");
    await until(() => fs.readFileSync(main, "utf8").includes("\\RequirePackage{fastacro}"), 20_000, "the fastacro line to reach main.tex on disk");
  }

  const output = await win.evaluate((projectId) => new Promise(async (resolve, reject) => {
    const { id } = await window.lexiq.invoke("term:create", { projectId, cols: 80, rows: 24 });
    const command = window.lexiq.platform === "win32" ? "Write-Output ('LEXIQ_' + 'READY')\r" : "printf 'LEXIQ_%s\\n' READY\r";
    let text = "";
    const send = () => window.lexiq.invoke("term:write", id, command);
    const again = setInterval(send, 5000);
    const stop = () => { clearInterval(again); clearTimeout(limit); off(); window.lexiq.invoke("term:kill", id); };
    const limit = setTimeout(() => { stop(); reject(new Error(`Terminal gave no answer: ${JSON.stringify(text.slice(-300))}`)); }, 60_000);
    const off = window.lexiq.on("term:data", (session, data) => {
      if (session !== id) return;
      window.lexiq.invoke("term:ack", id, data.length);
      text += data;
      if (text.includes("LEXIQ_READY")) { stop(); resolve(text); }
    });
    setTimeout(send, 1500);
  }), id);
  assert.match(output, /LEXIQ_READY/);
  pass("the terminal runs commands");

  if (process.env.CHECK_TEX === "1") {
    await win.locator(".cm-content").first().click();
    await win.keyboard.press(process.platform === "darwin" ? "Meta+Enter" : "Control+Enter");
    await win.waitForSelector('[data-testid="pdf-scroller"] canvas', { timeout: 240_000 });
    pass("LaTeX compiles and the PDF is shown");
    const build = path.join(workspace, "Launch check", ".lexiq", "build");
    const loaded = () => fs.readdirSync(build).some((d) => /[\\/]tex[\\/]fastacro[\\/]fastacro\.sty/.test(fs.readFileSync(path.join(build, d, "main.log"), "utf8").replace(/\r?\n/g, "")));
    await until(loaded, 60_000, "the build log to show the fastacro that ships with the app");
    pass("the built-in fastacro package loads");
  }
  await win.waitForTimeout(1500);
  await win.screenshot({ path: path.join(shots, "2-editor.png") });
  assert.deepEqual(errors, []);
  pass("no errors in the window");
} catch (error) {
  await win.screenshot({ path: path.join(shots, "failure.png") }).catch(() => {});
  console.error((await win.locator("body").innerText().catch(() => "")).slice(0, 3000));
  throw error;
} finally {
  await app.close();
}

async function until(done, ms, what) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { if (done()) return; } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${what}`);
}
