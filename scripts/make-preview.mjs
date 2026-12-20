// Builds a hostable copy of the static export in preview/ for hosts that
// reserve names starting with "_" (renames _next/ to next/ and keeps only
// the files index.html actually loads).
import fs from "node:fs";
import path from "node:path";

const src = "out";
const dst = "preview";
fs.rmSync(dst, { recursive: true, force: true });
fs.mkdirSync(dst, { recursive: true });

let html = fs.readFileSync(path.join(src, "index.html"), "utf8");
const refs = [...new Set([...html.matchAll(/\.\/(_next\/static\/[^"'\s)]+)/g)].map((m) => m[1]))];
for (const ref of refs) {
  const clean = ref.split("?")[0];
  const from = path.join(src, clean);
  if (!fs.existsSync(from)) continue;
  const to = path.join(dst, clean.replace(/^_next\//, "next/"));
  fs.mkdirSync(path.dirname(to), { recursive: true });
  let body = fs.readFileSync(from, "utf8");
  body = body.replaceAll("./_next/", "./next/").replaceAll('"/_next/', '"./next/');
  fs.writeFileSync(to, body);
}
html = html.replaceAll("./_next/", "./next/");
fs.writeFileSync(path.join(dst, "index.html"), html);
fs.copyFileSync(path.join(src, "icon.svg"), path.join(dst, "icon.svg"));
console.log("preview files:", refs.length + 2);
