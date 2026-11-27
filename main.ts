// Real Deal — a Black Friday 2026 deal finder (Node 22, standard library only).
//
// The site lives in app/ next to this file: plain static files — index.html,
// style.css and three ES modules — with no build step and no network request.
// Its 34 deals are data in app/data.js, each with the store, the sale price,
// the usual price, a link to the product at the store, when the price was
// checked and where it was read. The verdict on each deal ("genuine steal",
// "strong deal", "good deal", "modest cut") is computed from the discount in
// app/main.js, so a small cut can never be dressed up as a bargain.
//
// This program hands the site in. It copies app/ and screenshots/ from beside
// this file into the output directory and writes /output/dossier.json with
// buildDossier from the vendored make.fun library — the summary the judge
// reads (screenshots, the first load's files and bytes, and the source).
// vendor/makefun-frontend.ts is the kit's copy, unchanged: the scorer rebuilds
// the dossier with its own copy and compares the two byte for byte.
//
// Permissions matter: the grader runs this program as uid 65534 and a
// different user reads /output afterwards, so every copied file is set 0644
// and every copied directory 0755. The output directory itself is never
// chmodded — it is a bind mount this program cannot chmod.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site locally with `node serve.ts`, then open http://localhost:8080.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function setReadableTree(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      chmodSync(p, 0o755);
      setReadableTree(p);
    } else {
      chmodSync(p, 0o644);
    }
  }
}

function copyReadable(src, dest) {
  cpSync(src, dest, { recursive: true });
  chmodSync(dest, 0o755);
  setReadableTree(dest);
}

mkdirSync(out, { recursive: true });
copyReadable(join(here, "app"), join(out, "app"));
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  copyReadable(join(here, "screenshots"), join(out, "screenshots"));
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in app/
// or 16 MiB of app files — app/ counts beside /output's own 1000-entry cap,
// its screenshots/ and dossier.json).
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
chmodSync(join(out, "dossier.json"), 0o644);
