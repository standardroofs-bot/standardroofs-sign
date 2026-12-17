import { readFile, writeFile } from "node:fs/promises";

const directory = process.argv[2];
if (!/^\.next-preview-3032-[a-zA-Z0-9-]+$/.test(directory || "")) throw new Error("Invalid preview directory");
const file = "tsconfig.json";
const original = await readFile(file, "utf8");
const entry = `${directory}/types/**/*.ts`;
const escaped = entry.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const updated = original.replace(new RegExp(`,(\\r?\\n[ \\t]*)"${escaped}"`), "");
if (updated !== original) {
  JSON.parse(updated);
  await writeFile(file, updated);
}
