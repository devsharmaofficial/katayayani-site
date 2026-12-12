import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { isAdminAuthenticated } from "@/lib/product-media";

const ALLOWED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".gif",
  ".mp4",
  ".webm",
  ".mov",
  ".m4v",
]);

function sanitizeFilename(name: string): string {
  const ext = path.extname(name).toLowerCase();
  const base = path
    .basename(name, ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return `${base || "media"}-${Date.now()}${ALLOWED_EXTENSIONS.has(ext) ? ext : ""}`;
}

export async function POST(request: Request) {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const productSlug = String(formData.get("productSlug") || "general")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: "Unsupported file format. Upload JPG, PNG, WebP, AVIF, MP4, WebM, or MOV." },
        { status: 400 }
      );
    }

    const filename = sanitizeFilename(file.name);

    // Production on Vercel: upload directly to Vercel Blob
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`products/${productSlug}/${filename}`, file, {
        access: "public",
        addRandomSuffix: true,
      });
      return NextResponse.json({ url: blob.url, storage: "vercel-blob" });
    }

    // Local development fallback: save under public/uploads/products/
    if (process.env.VERCEL) {
      return NextResponse.json(
        {
          error:
            "BLOB_READ_WRITE_TOKEN is missing on Vercel. Please redeploy so the connected Blob store environment variable is active.",
        },
        { status: 500 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads", "products", productSlug);
    await fs.mkdir(uploadDir, { recursive: true });
    const bytes = Buffer.from(await file.arrayBuffer());
    const targetPath = path.join(uploadDir, filename);
    await fs.writeFile(targetPath, bytes);

    return NextResponse.json({
      url: `/uploads/products/${productSlug}/${filename}`,
      storage: "local-public",
    });
  } catch (error) {
    console.error("Media upload error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed" },
      { status: 500 }
    );
  }
}
