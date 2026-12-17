import path from "node:path";

export function resolveSafeStoragePath(storageRoot: string, relativePath: string): string {
  const root = path.resolve(storageRoot);
  const cleanRelative = relativePath.replace(/\\/g, "/").replace(/^\/+/, "");
  const resolved = path.resolve(root, cleanRelative);
  if (resolved !== root && !resolved.startsWith(root + path.sep)) throw new Error("Invalid storage path");
  return resolved;
}
