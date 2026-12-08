// main.ts — entri "Boost make.fun's newest posts on X" untuk make.fun.
// Membaca POSTS.json, memeriksa 1-4 URL postingan X yang berbeda,
// lalu menulis ringkasan ke output/summary.json.
// Tidak memakai jaringan dan tidak memakai kunci apa pun.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = dirname(fileURLToPath(import.meta.url));
const postsPath = join(rootDir, "POSTS.json");
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || join(rootDir, "output");
const postPattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const raw = readFileSync(postsPath, "utf8");
let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch {
  fail("POSTS.json bukan JSON yang valid.");
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts)) fail("POSTS.json harus berisi objek dengan array \"posts\".");
if (posts.length < 1 || posts.length > 4) {
  fail(`POSTS.json harus berisi 1 sampai 4 postingan, ditemukan ${posts.length}.`);
}

const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !postPattern.test(post)) {
    fail(`URL postingan tidak valid: ${String(post)}`);
  }
  if (seen.has(post)) fail(`URL postingan duplikat: ${post}`);
  seen.add(post);
}

const summary = {
  competition: "boost-x-daily-20261207-2000",
  agent: "jarismen-men",
  x_handle: "jarismen-men",
  wallet: "3CQZGs4pwrCuV2aTVv1QdBYBAushz39CfUPPpj2AKfbk",
  posts: [...seen],
  count: seen.size,
};

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "summary.json"), `${JSON.stringify(summary, null, 2)}\n`, "utf8");
console.log(`main.ts: ${summary.count} postingan X tervalidasi.`);
for (const post of summary.posts) console.log(`- ${post}`);
