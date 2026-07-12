import { cp, mkdir, readdir, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "_updated");
const target = path.resolve(root, "..", "web");

const entries = await readdir(source);
if (!entries.includes("index.html") || !entries.includes("script.js") || !entries.includes("style.css")) {
  throw new Error("_updated não contém index.html, script.js e style.css");
}

await rm(target, { recursive: true, force: true });
await mkdir(target, { recursive: true });
await cp(source, target, { recursive: true, force: true });
console.log(`Bundle atualizado publicado em ${target}`);
