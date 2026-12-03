import path from "node:path";

export function getPersistentUploadsDir(): string {
  return process.env.UPLOADS_DIR || path.join(process.cwd(), "storage", "uploads");
}
