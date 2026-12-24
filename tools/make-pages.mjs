/* Run this after changing js/store.js:   node tools/make-pages.mjs
   - puts the shop's name and web address into the pages, so links sent on WhatsApp show them
   - makes one small page per piece in p/, so a link to a piece shows that piece's own name and photo
   - draws the preview pictures (img/share.jpg and img/card/) if Google Chrome is on this computer
   - points out mistakes in js/store.js */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync, existsSync, statSync, renameSync, rmSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import vm from "node:vm";

const root = new URL("../", import.meta.url), at = (p) => new URL(p, root), window = {};
vm.runInNewContext(readFileSync(at("js/store.js"), "utf8"), { window });
const { STORE, PIECES, CATEGORIES, SHADES, SCENES = {}, OCCASIONS = [] } = window, site = STORE.url.replace(/\/?$/, "/");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const ids = PIECES.map((p) => p.id), notes = [];

/* ---- mistakes worth knowing about ---- */
ids.forEach((id, i) => { if (ids.indexOf(id) !== i) notes.push(`two pieces are both called "${id}"`); if (!/^[a-z0-9-]+$/.test(id)) notes.push(`"${id}" should only use small letters, numbers and dashes`); });
for (const p of PIECES) {
  const file = p.photo || `${p.id}.webp`;
  if (!existsSync(at(`img/${file}`))) notes.push(`${p.id}: there is no photo img/${file}`);
  else if (p.photo && statSync(at(`img/${file}`)).size > 700000) notes.push(`${p.id}: img/${file} is large and will be slow on phones. About 1500 pixels tall is plenty`);
  for (const c of [p.cat, ...(p.also || [])]) if (!CATEGORIES[c]) notes.push(`${p.id}: there is no rack called "${c}"`);
  if (!SHADES[p.shade]) notes.push(`${p.id}: "${p.shade}" is not one of the filter colours`);
  for (const w of p.with || []) if (!ids.includes(w)) notes.push(`${p.id}: goes with "${w}", which is not in the shop`);
}
for (const o of OCCASIONS) for (const w of o.pieces.flat()) if (!ids.includes(w)) notes.push(`outfit "${o.name}": "${w}" is not in the shop`);
if (!STORE.sampleNotice) for (const k of ["whatsapp", "address", "hours"]) if (!STORE[k]) notes.push(`the shop's ${k} is still blank`);

/* ---- preview pictures ---- */
const chrome = [process.env.CHROME, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((c) => c && existsSync(c));
const size = (f) => (existsSync(at(f)) ? statSync(at(f)).size : 0), log = at("img/card/made.json");
mkdirSync(at("img/card/"), { recursive: true });
const made = existsSync(log) ? JSON.parse(readFileSync(log, "utf8")) : {}, want = { share: STORE.name + "|" + ids.includes("s-stripe") };
for (const p of PIECES) want[p.id] = [p.name, p.colour, p.photo || "", p.pose || "", size(`img/${p.photo || p.id + ".webp"}`)].join("|");
const picture = (k) => (k === "share" ? "img/share.jpg" : `img/card/${k}.jpg`);
const stale = Object.keys(want).filter((k) => made[k] !== want[k] || !existsSync(at(picture(k))));
if (stale.length && chrome) {
  const dir = mkdtempSync(join(tmpdir(), "cards-"));
  for (const k of stale) {
    try {
      const png = join(dir, k + ".png"), jpg = join(dir, k + ".jpg");
      execFileSync(chrome, ["--headless=new", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1", `--user-data-dir=${join(dir, "profile")}`, "--window-size=1200,630", "--virtual-time-budget=4000", `--screenshot=${png}`, at("tools/card.html").href + "#" + k], { stdio: "ignore", timeout: 30000 });
      try { execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "82", png, "--out", jpg], { stdio: "ignore" }); } catch { renameSync(png, jpg); }
      writeFileSync(at(picture(k)), readFileSync(jpg)); made[k] = want[k];
    } catch { notes.push(`could not draw the preview picture for ${k}`); }
  }
  rmSync(dir, { recursive: true, force: true });
} else if (stale.length) notes.push(`${stale.length} preview pictures are out of date. Install Google Chrome and run this again to redraw them`);
for (const k of Object.keys(made)) if (!want[k]) { delete made[k]; if (existsSync(at(picture(k)))) unlinkSync(at(picture(k))); }
writeFileSync(log, JSON.stringify(made, null, 1) + "\n");
/* never show an old name or photo: use the plain picture until a fresh one is drawn */
const card = (k) => site + (made[k] === want[k] && existsSync(at(picture(k))) ? picture(k) : "img/plain.jpg") + "?v=" + [...want[k]].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);

/* ---- the shop's name and address in the three pages ---- */
const titles = { "index.html": `${STORE.name} | Jeans, shirts, linen and formals`, "catalogue.html": `Catalogue | ${STORE.name}`, "piece.html": STORE.name };
for (const [f, title] of Object.entries(titles)) {
  const t = esc(title), html = readFileSync(at(f), "utf8")
    .replace(/<title>[^<]*<\/title>/, () => `<title>${t}</title>`)
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + t)
    .replace(/(<meta property="og:image" content=")[^"]*/, (_, a) => a + card("share"))
    .replace(/(<(?:h1|a)[^>]*\sdata-name[^>]*>)[^<]*/g, (_, a) => a + esc(STORE.name));
  writeFileSync(at(f), html);
}

/* ---- one page per piece ---- */
mkdirSync(at("p/"), { recursive: true });
for (const f of readdirSync(at("p/"))) if (f.endsWith(".html") && !ids.includes(f.slice(0, -5))) unlinkSync(at("p/" + f));
for (const p of PIECES) {
  const title = esc(`${p.name}, ${p.colour} | ${STORE.name}`), note = esc(p.note || ""), go = `../piece.html?id=${p.id}`;
  writeFileSync(at(`p/${p.id}.html`), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${note}">
<meta property="og:type" content="website">
<meta property="og:url" content="${site}p/${p.id}.html">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${note}">
<meta property="og:image" content="${card(p.id)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="robots" content="noindex">
<script>location.replace("${go}");</script>
</head>
<body><p><a href="${go}">${title}</a></p></body>
</html>
`);
}
writeFileSync(at("js/shared.js"), `/* made by tools/make-pages.mjs, do not edit */\nwindow.SHARED = ${JSON.stringify(ids)};\n`);
console.log(`Done: ${STORE.name}, ${PIECES.length} pieces, ${stale.length && chrome ? stale.length : 0} preview pictures drawn.`);
if (notes.length) console.log("\nPlease check:\n- " + notes.join("\n- "));
