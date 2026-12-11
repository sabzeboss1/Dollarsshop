import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
import { getAdminSession } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getPersistentUploadsDir } from "@/lib/storage";

const PUBLIC_ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};

const ADMIN_ALLOWED_TYPES: Record<string, string> = {
  ...PUBLIC_ALLOWED_TYPES,
  "image/svg+xml": ".svg",
};

const RASTER_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 8 * 1024 * 1024; // Accept up to 8 MB raw phone photos, auto-compressed to WebP!

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const session = await getAdminSession();

    if (!session) {
      const rl = checkRateLimit(`upload:${ip}`, 10, 60_000);
      if (!rl.allowed) {
        return NextResponse.json(
          { error: "Trop de fichiers envoyés. Veuillez patienter une minute." },
          { status: 429 }
        );
      }
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Aucun fichier reçu." }, { status: 400 });
    }

    const allowed = session ? ADMIN_ALLOWED_TYPES : PUBLIC_ALLOWED_TYPES;
    let ext = allowed[file.type];
    if (!ext) {
      return NextResponse.json(
        {
          error: session
            ? "Format non pris en charge (JPG, PNG, WebP, SVG ou PDF uniquement)."
            : "Pour votre sécurité, seuls les fichiers JPG, PNG, WebP ou PDF sont acceptés.",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Le fichier dépasse la taille maximale autorisée (8 Mo)." },
        { status: 400 }
      );
    }

    // Optional Cloudinary cloud upload when configured in production
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;
    if (cloudName && uploadPreset) {
      const cloudForm = new FormData();
      cloudForm.append("file", file);
      cloudForm.append("upload_preset", uploadPreset);
      const cloudRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
        { method: "POST", body: cloudForm }
      );
      if (cloudRes.ok) {
        const cloudData = await cloudRes.json();
        if (cloudData.secure_url) {
          return NextResponse.json({ url: cloudData.secure_url }, { status: 201 });
        }
      }
    }

    let outputBuffer = Buffer.from(await file.arrayBuffer());

    // Automatic WebP compression & resizing (max 1400px, quality 82) for all raster photos
    if (RASTER_TYPES.has(file.type)) {
      try {
        outputBuffer = await sharp(outputBuffer)
          .rotate()
          .resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true })
          .webp({ quality: 82, effort: 4 })
          .toBuffer();
        ext = ".webp";
      } catch {
        // Fallback to original buffer if sharp cannot decode an exotic image
      }
    }

    const uploadsDir = getPersistentUploadsDir();
    await fs.mkdir(uploadsDir, { recursive: true });

    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    await fs.writeFile(path.join(uploadsDir, filename), outputBuffer);

    return NextResponse.json(
      {
        url: `/api/media/${filename}`,
        bytes: outputBuffer.length,
        format: ext.replace(".", ""),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/upload error:", err);
    return NextResponse.json(
      { error: "Erreur lors du téléversement du fichier." },
      { status: 500 }
    );
  }
}
