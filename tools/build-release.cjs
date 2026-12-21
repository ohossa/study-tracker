"use strict";

const { createHash } = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const root = path.resolve(__dirname, "..");

async function buildRelease(release, read = file => fs.readFile(path.join(root, file))) {
  if (!Number.isSafeInteger(release) || release <= 7) {
    throw new Error("Supply a whole release number greater than 7.");
  }
  const worker = (await read("sw.js")).toString();
  const assets = JSON.parse(/const assets = (\[[\s\S]*?\])\.map\(/.exec(worker)[1]);
  const files = new Map(await Promise.all(assets.map(async file => [file, await read(file)])));
  const page = files.get("index.html").toString()
    .replace(/data-release="\d+"/, `data-release="${release}"`)
    .replace(/(share-preview\.png\?v=)\d+/g, (_, prefix) => prefix + release);
  files.set("index.html", Buffer.from(page));

  const manifest = Object.fromEntries([...files].map(([file, content]) => [
    file, createHash("sha256").update(content).digest("hex")
  ]));
  files.set("sw.js", Buffer.from(worker
    .replace(/const RELEASE = \d+;/, `const RELEASE = ${release};`)
    .replace("const ASSET_HASHES = null;", `const ASSET_HASHES = ${JSON.stringify(manifest)};`)));
  return files;
}

async function main() {
  const release = Number(process.argv[2] ?? (7 + Number(process.env.GITHUB_RUN_NUMBER)));
  const files = await buildRelease(release);
  const output = path.join(root, "dist");
  await fs.rm(output, { recursive: true, force: true });
  for (const [name, content] of files) {
    const destination = path.join(output, name);
    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.writeFile(destination, content);
  }
  console.log(`Built release ${release} with ${files.size} public files.`);
}

if (require.main === module) {
  main().catch(error => { console.error(error); process.exitCode = 1; });
}
module.exports = { buildRelease };
