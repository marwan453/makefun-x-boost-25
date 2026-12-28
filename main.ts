// X-boost entry program: validate POSTS.json and copy it to the output dir.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");
const raw = readFileSync(source, "utf8");
const data = JSON.parse(raw);

if (!data || !Array.isArray(data.posts)) {
  throw new Error("POSTS.json must contain a posts array");
}
if (data.posts.length < 1 || data.posts.length > 4) {
  throw new Error("posts must contain between 1 and 4 entries");
}
const pattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
for (const post of data.posts) {
  if (typeof post !== "string" || !pattern.test(post)) {
    throw new Error(`invalid X status URL: ${post}`);
  }
}
if (new Set(data.posts).size !== data.posts.length) {
  throw new Error("posts must not contain duplicates");
}

function writeAndVerify(dir: string): string {
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "POSTS.json");
  writeFileSync(target, raw);
  const copied = readFileSync(target, "utf8");
  if (copied !== raw) {
    throw new Error(`copy verification failed for ${target}`);
  }
  return target;
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
let written: string;
try {
  written = writeAndVerify(outDir);
} catch {
  written = writeAndVerify(join(here, "out"));
}
console.log(`wrote ${data.posts.length} posts to ${written}`);
