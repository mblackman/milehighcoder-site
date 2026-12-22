import fs from "fs/promises";
import path from "path";
import sharp from "sharp";

const SRC_ROOT = path.resolve("public/images");
const CACHE_ROOT = path.resolve(".cache/images");
const OUT_ROOT = path.resolve("_site/images");
const TARGET_DIRS = ["projects", "posts"];
const EXTENSIONS = new Set([".png", ".jpg", ".jpeg"]);

async function walk(dir) {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full)));
    } else if (EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      files.push(full);
    }
  }
  return files;
}

async function isFresh(srcStat, targetPath) {
  try {
    const stat = await fs.stat(targetPath);
    return stat.mtimeMs >= srcStat.mtimeMs && stat.size > 0;
  } catch {
    return false;
  }
}

async function ensureVariant(srcPath, relBase, format, options) {
  const srcStat = await fs.stat(srcPath);
  const cachePath = path.join(CACHE_ROOT, `${relBase}.${format}`);
  const outPath = path.join(OUT_ROOT, `${relBase}.${format}`);

  await fs.mkdir(path.dirname(cachePath), { recursive: true });
  await fs.mkdir(path.dirname(outPath), { recursive: true });

  if (!(await isFresh(srcStat, cachePath))) {
    await sharp(srcPath).toFormat(format, options).toFile(cachePath);
  }
  await fs.copyFile(cachePath, outPath);
}

async function main() {
  const files = [];
  for (const sub of TARGET_DIRS) {
    files.push(...(await walk(path.join(SRC_ROOT, sub))));
  }

  let converted = 0;
  for (const file of files) {
    const rel = path.relative(SRC_ROOT, file);
    const relBase = rel.slice(0, -path.extname(rel).length);
    await Promise.all([
      ensureVariant(file, relBase, "webp", { quality: 82 }),
      ensureVariant(file, relBase, "avif", { quality: 62 }),
    ]);
    converted++;
  }

  console.log(`[images] Optimized ${converted} source images to WebP + AVIF`);
}

main().catch((err) => {
  console.error("[images] Optimization failed:", err);
  process.exit(1);
});
