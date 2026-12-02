#!/usr/bin/env node
/* Rebuilds the two pages that are copies of index.html. Run it after every change to index.html:

     node tools/build-pages.mjs

   showcase.html       index.html with its own address (canonical, og:url, hreflang), as before.
   academy/index.html  index.html's styles, header, footer, booking sheet, viewers and script, wrapped around the Academy's own parts,
                       which live in academy/index.html itself: the block between the <!--ac:meta and <!--/ac:meta--> markers
                       (title, description, Open Graph, canonical) and <main>…</main>. Edit those two parts there; everything else here.
   The Academy page also gets its Arabic text written in before the first paint, taken from the T table in index.html. */
import {readFileSync, writeFileSync} from "node:fs";

const ROOT = new URL("..", import.meta.url), B = "https://alishaker-profile.github.io";
const rd = f => readFileSync(new URL(f, ROOT), "utf8"), wr = (f, s) => writeFileSync(new URL(f, ROOT), s);
const span = (s, a, b) => {const i = s.indexOf(a); if (i < 0) throw Error("not found: " + a);
  const j = s.indexOf(b, i + a.length); if (j < 0) throw Error("not found: " + b); return [i, j + b.length]};
const swap = (s, a, b, rep) => {const [i, j] = span(s, a, b); return s.slice(0, i) + rep + s.slice(j)};
const once = (s, a, b) => {if (s.split(a).length !== 2) throw Error("expected exactly once: " + a); return s.replace(a, () => b)};

const S = rd("index.html");
const HOME_LINKS = `<link rel="canonical" href="${B}/">
<link rel="alternate" hreflang="en" href="${B}/">
<link rel="alternate" hreflang="ar" href="${B}/?lang=ar">
<link rel="alternate" hreflang="x-default" href="${B}/">`;

/* showcase.html */
let sc = once(S, `<meta property="og:url" content="${B}/">`, `<meta property="og:url" content="${B}/showcase.html">`);
sc = once(sc, HOME_LINKS, HOME_LINKS.replace(/href="https:\/\/alishaker-profile\.github\.io\/(\?lang=ar)?"/g, (_, q) => `href="${B}/showcase.html${q || ""}"`));
wr("showcase.html", sc);

/* academy/index.html */
const A = rd("academy/index.html");
const meta = A.slice(...span(A, "<!--ac:meta", "<!--/ac:meta-->"));
const main = A.slice(...span(A, '<main id="main" tabindex="-1">', "</main>"));
const icon = (/<link rel="icon"[^>]*>/.exec(S) || [""])[0];

let ac = swap(S, "<title>", HOME_LINKS, meta + "\n" + icon);
ac = swap(ac, "/*@ac*/", "/*@/ac*/", '/*@ac*/document.documentElement.classList.add("ac-on");window.AC_PAGE=1;   /* the Academy page */ /*@/ac*/');
ac = once(ac, '<html lang="en" dir="ltr" data-mode="dark">', '<html lang="en" dir="ltr" data-mode="dark" class="ac-on">');   /* readable without JS */
ac = once(ac, '<script src="config.js"></script>', '<script src="../config.js"></script>');
const [hi, hj] = span(ac, '<header class="hdr" id="hdr">', "</header>");
const hdr = ac.slice(hi, hj)
  .replace('class="brand" href="#top"', 'class="brand" href="../"')
  .replace(/href="#(vault|work|how)"/g, 'href="../#$1"')
  .replace('class="nav-ac" href="academy/"', 'class="nav-ac" href="./" aria-current="page"');
ac = ac.slice(0, hi) + hdr + ac.slice(hj);

/* Arabic before the first paint: every data-i key in the header and the Academy content, from T.ar */
const tl = S.split("\n").find(l => l.startsWith("const T="));
const T = JSON.parse(tl.slice(8, tl.lastIndexOf("}") + 1));
const keys = [...new Set([...(hdr + main).matchAll(/data-i="([^"]+)"/g)].map(m => m[1]))];
const D = {}; keys.forEach(k => {if (typeof T.ar[k] === "string") D[k] = T.ar[k]});
const pre = `\n<script>/* Arabic Academy text before the first paint (written by tools/build-pages.mjs from T) */
(function(){if(document.documentElement.lang!=="ar")return;var D=${JSON.stringify(D).replace(/<\//g, "<\\/")};document.querySelectorAll("header [data-i],#main [data-i]").forEach(function(e){var v=D[e.getAttribute("data-i")];if(v==null)return;var at=e.getAttribute("data-attr");if(at)e.setAttribute(at,v);else if(e.hasAttribute("data-html"))e.innerHTML=v;else e.textContent=v})})();</script>`;
ac = swap(ac, '<main id="main" tabindex="-1">', "</main>", main + pre);

/* nothing in the copied parts may point at a file relative to the site root */
const rel = [...ac.matchAll(/\s(?:href|src)="(?!https?:|#|mailto:|tel:|data:|\.\.\/|\.\/|')([^"]+)"/g)].map(m => m[1]);
if (rel.length) throw Error("relative links that would break under /academy/: " + rel.join(", "));
wr("academy/index.html", ac);
console.log(`showcase.html ${sc.length} B · academy/index.html ${ac.length} B · ${Object.keys(D).length} Arabic keys before paint`);
