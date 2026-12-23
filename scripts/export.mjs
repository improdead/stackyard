// The figure as a sharp PNG, for a deck, a chat or a document.
//   node export.mjs <folder> [--out pictures] [--scale 2] [--name file-name]
import { mkdirSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { launch } from "./browser.mjs";
const args = process.argv.slice(2); const opt = {}; const rest = [];
for (let i = 0; i < args.length; i += 1) if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[(i += 1)]; else rest.push(args[i]);
const dir = resolve(rest[0] || "."); const out = resolve(opt.out || join(dir, "pictures")); const scale = Number(opt.scale || 2); mkdirSync(out, { recursive: true });
const b = await launch();
try {
  const p = await b.page({ width: 1600, height: 1200, scale }); await p.goto(pathToFileURL(join(dir, "figure.html")).href); const [w, h] = await p.eval(() => { const v = document.querySelector("svg.iso").viewBox.baseVal; return [v.width, v.height]; });
  await p.size(w, h); await p.eval(() => { const v = document.querySelector("svg.iso"); v.pauseAnimations(); v.setCurrentTime(1.1); }); await p.wait(80); const file = join(out, `${opt.name || basename(dir)}.png`); await p.shot(file); console.log(file);
} finally { await b.close(); }
