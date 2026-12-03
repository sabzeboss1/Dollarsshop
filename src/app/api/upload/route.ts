import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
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

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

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
    const ext = allowed[file.type];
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
        { error: "Le fichier dépasse la taille maximale autorisée (5 Mo)." },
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

    // Persistent storage served dynamically via /api/media/[filename] (works in next start / VPS)
    const buffer = Buffer.from(await file.arrayBuffer());
    const uploadsDir = getPersistentUploadsDir();
    await fs.mkdir(uploadsDir, { recursive: true });

    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    await fs.writeFile(path.join(uploadsDir, filename), buffer);

    return NextResponse.json({ url: `/api/media/${filename}` }, { status: 201 });
  } catch (err) {
    console.error("POST /api/upload error:", err);
    return NextResponse.json(
      { error: "Erreur lors du téléversement du fichier." },
      { status: 500 }
    );
  }
}
