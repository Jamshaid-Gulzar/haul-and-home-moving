// Real-time screenshots + console errors via Chrome DevTools Protocol.
// node tools/shot.mjs <outDir> <width>x<height> name:scrollY[:waitMs][:js] ...
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";

const [outDir, size, ...shots] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 9333;
mkdirSync(outDir, { recursive: true });
const proc = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, "--disable-gpu", "--hide-scrollbars",
  `--window-size=${W},${H}`, `--user-data-dir=${outDir}/prof`, "about:blank"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(); const errors = [];
try {
  let target;
  for (let k = 0; k < 40 && !target; k++) {
    await sleep(250);
    try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t => t.type === "page"); } catch {}
  }
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
    if (m.method === "Runtime.exceptionThrown") errors.push("EXC " + m.params.exceptionDetails.exception?.description);
    if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)) errors.push(m.params.type + " " + m.params.args.map(a => a.value ?? a.description).join(" "));
    if (m.method === "Log.entryAdded" && m.params.entry.level === "error") errors.push("LOG " + m.params.entry.text + " " + (m.params.entry.url || ""));
  };
  const send = (method, params = {}) => Promise.race([new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); }), sleep(15000).then(() => { throw new Error("timeout " + method); })]);
  await send("Runtime.enable"); await send("Log.enable"); await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600 });
  await send("Page.navigate", { url: process.env.URL || "http://127.0.0.1:5173/" + (process.env.Q ?? "?nointro") });
  await sleep(+(process.env.FIRST ?? 3500));
  for (const s of shots) {
    const [name, y, wait = "1500", ...js] = s.split(":");
    await send("Runtime.evaluate", { expression: `window.scrollTo(0,${y});` });
    // "@m x y [x y ...]" moves the real mouse through those points (trusted events), anything else is evaluated as JS
    if (js.length && js.join(":").startsWith("@m")) {
      const n = js.join(":").slice(2).trim().split(/\s+/).map(Number);
      await sleep(300);
      for (let k = 0; k + 1 < n.length; k += 2) {
        await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: n[k], y: n[k + 1] });
        await sleep(40);
      }
    } else if (js.length && js.join(":").startsWith("@c")) {
      // "@c x y" real left click at that point
      const [cx, cy] = js.join(":").slice(2).trim().split(/\s+/).map(Number);
      await sleep(300);
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: cx, y: cy });
      await send("Input.dispatchMouseEvent", { type: "mousePressed", x: cx, y: cy, button: "left", clickCount: 1 });
      await sleep(60);
      await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: cx, y: cy, button: "left", clickCount: 1 });
    } else if (js.length) { await sleep(300); await send("Runtime.evaluate", { expression: js.join(":") }); }
    await sleep(+wait);
    const { data } = await send("Page.captureScreenshot", { format: "jpeg", quality: 70 });
    writeFileSync(`${outDir}/${name}.jpg`, Buffer.from(data, "base64"));
  }
  const info = await send("Runtime.evaluate", { expression: "document.documentElement.scrollHeight", returnByValue: true });
  console.log("scrollHeight", info.result.value);
  if (process.env.EVAL) { const r = await send("Runtime.evaluate", { expression: process.env.EVAL, returnByValue: true }); console.log("EVAL", JSON.stringify(r.result.value ?? r.result.description)); }
} finally {
  console.log(errors.length ? errors.join("\n") : "no console errors");
  try { ws && ws.close(); } catch {}
  proc.kill();
}
