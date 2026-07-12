import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const expected = path.join(root, "_updated");
const actual = path.resolve(root, "..", "web");
const hash = async (file) => createHash("sha256").update(await readFile(file)).digest("hex");
const walk = async (dir, base = dir) => (await readdir(dir, { withFileTypes: true })).flatMap((entry) =>
  entry.isDirectory() ? [] : [path.relative(base, path.join(dir, entry.name))]);
const walkAll = async (dir, base = dir) => {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...await walkAll(full, base));
    else result.push(path.relative(base, full));
  }
  return result.sort();
};

const expectedFiles = await walkAll(expected);
const actualFiles = await walkAll(actual);
const errors = [];
if (JSON.stringify(expectedFiles) !== JSON.stringify(actualFiles)) errors.push("a lista de arquivos é diferente");
for (const file of expectedFiles) {
  try {
    if (await hash(path.join(expected, file)) !== await hash(path.join(actual, file))) errors.push(`${file}: hash diferente`);
  } catch { errors.push(`${file}: ausente`); }
}
if (errors.length) throw new Error(`Bundle sem paridade:\n${errors.join("\n")}`);
console.log(`Paridade byte-a-byte confirmada em ${expectedFiles.length} arquivos.`);
