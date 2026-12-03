import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { getPersistentUploadsDir } from "@/lib/storage";

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const safeName = path.basename(filename);

  if (!safeName || safeName !== filename || safeName.startsWith(".")) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const ext = path.extname(safeName).toLowerCase();
  const contentType = MIME_BY_EXT[ext] || "application/octet-stream";

  const candidatePaths = [
    path.join(getPersistentUploadsDir(), safeName),
    path.join(process.cwd(), "public", "uploads", safeName),
  ];

  for (const filePath of candidatePaths) {
    try {
      const buffer = await fs.readFile(filePath);
      return new NextResponse(new Uint8Array(buffer), {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
          ...(ext === ".svg"
            ? { "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox" }
            : {}),
        },
      });
    } catch {
      // try next path
    }
  }

  return new NextResponse("Not Found", { status: 404 });
}
