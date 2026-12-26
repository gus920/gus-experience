#!/usr/bin/env node
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const index = path.join(dist, "client", "index.html");
const worker = path.join(root, "worker", "index.js");
const hosting = path.join(root, ".openai", "hosting.json");

for (const file of [index, worker, hosting]) {
  if (!existsSync(file)) throw new Error("Missing Sites build input: " + file);
}

mkdirSync(path.join(dist, "server"), { recursive: true });
mkdirSync(path.join(dist, ".openai"), { recursive: true });
copyFileSync(worker, path.join(dist, "server", "index.js"));
copyFileSync(hosting, path.join(dist, ".openai", "hosting.json"));

const sportsIndex = path.join(dist, "client", "sports", "index.html");
if (existsSync(sportsIndex)) {
  const builtIndex = readFileSync(index, "utf8");
  const script = builtIndex.match(/<script type="module" crossorigin src="\/assets\/index-[^"]+\.js"><\/script>/);
  const style = builtIndex.match(/<link rel="stylesheet" crossorigin href="\/assets\/index-[^"]+\.css">/);
  if (!script || !style) throw new Error("Built index.html is missing hashed app assets");
  const sportsHtml = readFileSync(sportsIndex, "utf8")
    .replace(/<script type="module" crossorigin src="\/assets\/index-[^"]+\.js"><\/script>/, script[0])
    .replace(/<link rel="stylesheet" crossorigin href="\/assets\/index-[^"]+\.css">/, style[0]);
  writeFileSync(sportsIndex, sportsHtml);
}

console.log("Prepared Sites build: dist/server/index.js and dist/.openai/hosting.json");
