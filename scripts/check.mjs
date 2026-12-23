// Draws the figure and reports what a careful eye would: a name over an edge or under a solid, two names that read as one,
// a wire through a name or a solid, a wire that ends in the air, something cut off, letters too small to read.
//   node check.mjs <folder> [--out shots] [--width 1200]
// Exit code 1 when anything is wrong.
import { existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { launch } from "./browser.mjs";
const args = process.argv.slice(2); const opt = {}; const rest = [];
for (let i = 0; i < args.length; i += 1) if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[(i += 1)]; else rest.push(args[i]);
const dir = resolve(rest[0] || "."); const out = resolve(opt.out || join(dir, "shots")); mkdirSync(out, { recursive: true });
const page = join(dir, "figure.html");
if (!existsSync(page)) { console.log(`No figure.html in ${dir}. Run its build.mjs first.`); process.exit(1); }
const url = pathToFileURL(page).href; let count = 0; const say = (where, what) => { count += 1; console.log(`${where}: ${what}`); };

// Reads the picture the way the screen paints it: for points along every name, what is on top of it and what is under it.
function auditIso(want) {
  const bad = []; const svg = document.querySelector("svg.iso"); const vb = svg.viewBox.baseVal; const R = svg.getBoundingClientRect(); const k = R.width / vb.width;
  const css = document.createElement("style"); css.textContent = "svg.iso text{pointer-events:bounding-box!important}svg.iso [data-quiet],svg.iso [data-quiet] *{pointer-events:none!important}"; document.head.append(css);
  const cx = (e) => { const g = e.closest("[data-solid]"); return g ? g.dataset.solid || "a solid" : ""; };
  const texts = [...svg.querySelectorAll("text")].filter((t) => t.textContent.trim()); const say = (t) => `"${t.textContent}"`; let small = [1e9, ""];
  for (const t of texts) {
    const b = t.getBBox(), m = t.getScreenCTM(), fs = Number(t.getAttribute("font-size") || 12); const at = (u, v) => { const p = new DOMPoint(b.x + b.width * u, b.y + b.height * v).matrixTransform(m); return [p.x, p.y]; };
    const size = fs * Math.hypot(m.a, m.b) / k * (want / vb.width); if (size < small[0]) small = [size, t.textContent];
    const on = new Set(), under = new Set(), over = new Set(); let out = false;
    const n = Math.max(4, Math.ceil(b.width / 5));
    for (const v of [0.34, 0.52, 0.72]) for (let i = 0; i <= n; i += 1) {
      const [x, y] = at(0.01 + (0.98 * i) / n, v); if (x < R.left + 4 || x > R.right - 4 || y < R.top + 4 || y > R.bottom - 4) { out = true; continue; }
      const stack = document.elementsFromPoint(x, y).filter((e) => svg.contains(e) && e !== svg); const me = stack.indexOf(t); if (me < 0) continue;
      stack.slice(0, me).forEach((e) => (e.tagName === "text" ? over.add(say(e)) : e.hasAttribute("data-wire") ? over.add("a wire") : over.add(cx(e) || "a mark")));
      const below = stack.slice(me + 1); const wireUnder = below.find((e) => e.hasAttribute("data-wire")); const face = below.find((e) => e.tagName !== "text" && !e.hasAttribute("data-wire") && getComputedStyle(e).fill !== "none");
      if (wireUnder && below.indexOf(wireUnder) < below.indexOf(face)) under.add("wire"); if (face) on.add(face);
    }
    if (out) bad.push(`outside the picture: ${say(t)}`);
    over.forEach((o) => bad.push(`${say(t)} is covered by ${o}`)); if (under.size) bad.push(`a wire runs through ${say(t)}`);
    const solids = new Set([...on].map(cx).filter(Boolean)); if (on.size > 1) bad.push(`${say(t)} runs over an edge${solids.size ? ` onto ${[...solids].join(", ")}` : ""}: it needs a longer plate, a shorter name or a bigger step`);
  }
  // Two names in one line need a clear gap, or they read as one.
  const flat = texts.map((t) => { const m = t.transform.baseVal.consolidate()?.matrix; const b = t.getBBox(); return { t, b, fs: Number(t.getAttribute("font-size")), m: m || svg.createSVGMatrix().translate(0, 0) }; });
  for (const p of flat) for (const q of flat) { if (p === q || ["a", "b", "c", "d"].some((x) => Math.abs(p.m[x] - q.m[x]) > 0.01)) continue; const o = new DOMPoint(q.b.x, q.b.y + q.b.height).matrixTransform(p.m.inverse().multiply(q.m)); const gap = o.x - (p.b.x + p.b.width); if (Math.abs(o.y - p.b.y - p.b.height) < 3 && gap > -p.b.width && gap < 0.95 * p.fs && o.x > p.b.x) bad.push(`${say(p.t)} and ${say(q.t)} read as one line: shorten one, or make the step bigger`); }
  // A wire in the air may end on a solid, but not cross another one.
  for (const w of svg.querySelectorAll("path[data-wire]")) {
    const len = w.getTotalLength(), m = w.getScreenCTM(); const crossed = new Map();
    for (let s = 14; s < len - 14; s += 4) { const q = w.getPointAtLength(s), p = new DOMPoint(q.x, q.y).matrixTransform(m); const stack = document.elementsFromPoint(p.x, p.y); const me = stack.indexOf(w); if (me < 0) continue; const g = stack.slice(me + 1).find((e) => svg.contains(e) && e.tagName !== "text" && !e.hasAttribute("data-wire")); const c = g && cx(g); if (c) crossed.set(c, (crossed.get(c) || 0) + 4); }
    crossed.forEach((v, c) => { if (v > 12) bad.push(`a wire crosses ${c}: go around it, or draw it with f.under so it passes behind`); });
  }
  // Both ends of a wire have to touch something: a solid, a plate or another wire.
  for (const w of svg.querySelectorAll("path[data-wire]")) {
    const len = w.getTotalLength(), m = w.getScreenCTM();
    for (const [s, which] of [[0, "starts"], [len, "ends"]]) {
      const q = w.getPointAtLength(s), hit = [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2], [3, 3], [-3, 3], [3, -3], [-3, -3], [0, 5], [5, 0], [-5, 0], [0, -5]].some(([dx, dy]) => { const p = new DOMPoint(q.x + dx, q.y + dy).matrixTransform(m); return document.elementsFromPoint(p.x, p.y).some((e) => e !== w && svg.contains(e) && e !== svg && e.tagName !== "text" && !e.hasAttribute("data-paper")); });
      if (!hit) bad.push(`a wire ${which} in the air at ${Math.round(q.x)},${Math.round(q.y)}`);
    }
  }
  for (const g of svg.querySelectorAll("[data-solid]")) { const r = g.getBoundingClientRect(); if (r.left < R.left || r.right > R.right || r.top < R.top || r.bottom > R.bottom) bad.push(`cut off: ${g.dataset.solid || "a solid"}`); }
  css.remove(); const seen = [...svg.querySelectorAll("polygon, [data-wire]")].map((e) => e.getBoundingClientRect()); const L = Math.min(...seen.map((r) => r.left)), T = Math.min(...seen.map((r) => r.top)), X = Math.max(...seen.map((r) => r.right)), Y = Math.max(...seen.map((r) => r.bottom));
  return { bad: [...new Set(bad)], small, margins: [L - R.left, T - R.top, R.right - X, R.bottom - Y].map((v) => Math.round(v / k)), size: [vb.width, vb.height] };
}

const b = await launch();
try {
  const p = await b.page({ width: 1600, height: 1200, scale: 1.5 }); await p.goto(url); p.errors.forEach((e) => say("page", e));
  const box = await p.eval(() => { const s = document.querySelector("svg.iso").viewBox.baseVal; return [s.width, s.height]; }); await p.size(box[0], box[1]); await p.wait(80);
  const want = Number(opt.width || 1200); const r = await p.eval(auditIso, want); r.bad.forEach((x) => say("figure", x));
  if (r.small[0] < 8) say("figure", `smallest letters are ${r.small[0].toFixed(1)}px when shown ${want}px wide ("${r.small[1]}"): 8px is the least that reads`);
  await p.shot(join(out, "figure.png")); console.log(`space around the drawing: left ${r.margins[0]}, top ${r.margins[1]}, right ${r.margins[2]}, bottom ${r.margins[3]} of ${r.size.join("x")}; smallest letters ${r.small[0].toFixed(1)}px at ${want}px wide`);
  const q = await b.page({ width: 390, height: 844, scale: 2 }); await q.goto(url); if (await q.eval(() => document.documentElement.scrollWidth > innerWidth)) say("figure at 390", "the page itself scrolls sideways"); await q.shot(join(out, "figure-390.png"));
} finally { await b.close(); }
console.log(count ? `${count} to fix. Pictures in ${out}` : `Clean. Now look at the pictures yourself: ${out}`); process.exitCode = count ? 1 : 0;
