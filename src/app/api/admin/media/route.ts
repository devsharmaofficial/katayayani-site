import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { del } from "@vercel/blob";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAllProducts } from "@/lib/products";
import {
  ensureCustomizedForSlug,
  ensureProductMediaTables,
  getAllProductsWithLiveMedia,
  getEffectiveProductMedia,
  isAdminAuthenticated,
} from "@/lib/product-media";

function revalidateProductRoutes(slug: string) {
  try {
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${slug}`);
    revalidatePath("/admin/dashboard/products");
  } catch {
    // Ignore revalidation errors outside Next request lifecycle
  }
}

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("add"),
    productSlug: z.string().min(1),
    type: z.enum(["image", "video"]),
    url: z.string().min(1),
    alt: z.string().optional().default(""),
    makePrimary: z.boolean().optional().default(false),
  }),
  z.object({
    action: z.literal("update"),
    productSlug: z.string().min(1),
    id: z.string().min(1),
    alt: z.string().optional(),
    url: z.string().min(1).optional(),
    isPrimary: z.boolean().optional(),
  }),
  z.object({
    action: z.literal("reorder"),
    productSlug: z.string().min(1),
    type: z.enum(["image", "video"]),
    orderedIds: z.array(z.string().min(1)).min(1),
  }),
  z.object({
    action: z.literal("delete"),
    productSlug: z.string().min(1),
    id: z.string().min(1),
  }),
  z.object({
    action: z.literal("reset"),
    productSlug: z.string().min(1),
  }),
]);

export async function GET(request: Request) {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");

  if (slug) {
    const result = await getEffectiveProductMedia(slug);
    return NextResponse.json({
      slug,
      customized: result.customized,
      items: result.items,
      blobConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    });
  }

  await ensureProductMediaTables();
  const [liveProducts, configs] = await Promise.all([
    getAllProductsWithLiveMedia(),
    prisma.productMediaConfig.findMany({ where: { useCustomMedia: true } }),
  ]);

  const customizedSet = new Set(configs.map((c) => c.productSlug));
  const summary = liveProducts.map((p) => ({
    slug: p.slug,
    name: p.shortName || p.name,
    brand: p.brand,
    imageCount: p.images.length,
    videoCount: (p.videos || []).length,
    thumbnail: p.images[0]?.src || "/placeholder.jpg",
    customized: customizedSet.has(p.slug),
  }));

  return NextResponse.json({
    products: summary,
    totalProducts: getAllProducts().length,
    blobConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
  });
}

export async function POST(request: Request) {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = actionSchema.parse(body);
    const { productSlug } = parsed;

    if (parsed.action === "reset") {
      await ensureProductMediaTables();
      await prisma.productMedia.deleteMany({ where: { productSlug } });
      await prisma.productMediaConfig.deleteMany({ where: { productSlug } });
      revalidateProductRoutes(productSlug);
      const updated = await getEffectiveProductMedia(productSlug);
      return NextResponse.json({ success: true, ...updated });
    }

    // Ensure default static media is copied to DB on first customization
    await ensureCustomizedForSlug(productSlug);

    if (parsed.action === "add") {
      const existingOfType = await prisma.productMedia.findMany({
        where: { productSlug, type: parsed.type },
        orderBy: { sortOrder: "asc" },
      });

      if (parsed.type === "image" && parsed.makePrimary) {
        await prisma.productMedia.updateMany({
          where: { productSlug, type: "image" },
          data: { isPrimary: false },
        });
        // Shift existing images down so new primary sits at sortOrder 0
        for (let i = 0; i < existingOfType.length; i++) {
          await prisma.productMedia.update({
            where: { id: existingOfType[i].id },
            data: { sortOrder: i + 1 },
          });
        }
      }

      const nextSortOrder =
        parsed.type === "image" && parsed.makePrimary
          ? 0
          : existingOfType.length > 0
            ? Math.max(...existingOfType.map((e) => e.sortOrder)) + 1
            : 0;

      const isPrimary =
        parsed.type === "image" && (parsed.makePrimary || existingOfType.length === 0);

      await prisma.productMedia.create({
        data: {
          id: `pm_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
          productSlug,
          type: parsed.type,
          url: parsed.url.trim(),
          alt: parsed.alt.trim(),
          sortOrder: nextSortOrder,
          isPrimary,
        },
      });
    } else if (parsed.action === "update") {
      const target = await prisma.productMedia.findFirst({
        where: { id: parsed.id, productSlug },
      });
      if (!target) {
        return NextResponse.json({ error: "Media item not found" }, { status: 404 });
      }

      if (parsed.isPrimary && target.type === "image") {
        await prisma.productMedia.updateMany({
          where: { productSlug, type: "image" },
          data: { isPrimary: false },
        });
      }

      await prisma.productMedia.update({
        where: { id: parsed.id },
        data: {
          ...(parsed.alt !== undefined ? { alt: parsed.alt.trim() } : {}),
          ...(parsed.url !== undefined ? { url: parsed.url.trim() } : {}),
          ...(parsed.isPrimary !== undefined ? { isPrimary: parsed.isPrimary } : {}),
        },
      });
    } else if (parsed.action === "reorder") {
      for (let idx = 0; idx < parsed.orderedIds.length; idx++) {
        await prisma.productMedia.updateMany({
          where: { id: parsed.orderedIds[idx], productSlug, type: parsed.type },
          data: {
            sortOrder: idx,
            ...(parsed.type === "image" ? { isPrimary: idx === 0 } : {}),
          },
        });
      }
    } else if (parsed.action === "delete") {
      const target = await prisma.productMedia.findFirst({
        where: { id: parsed.id, productSlug },
      });
      if (!target) {
        return NextResponse.json({ error: "Media item not found" }, { status: 404 });
      }

      await prisma.productMedia.delete({ where: { id: parsed.id } });

      // Ensure another image becomes primary if the primary image was deleted
      if (target.type === "image" && target.isPrimary) {
        const nextFirst = await prisma.productMedia.findFirst({
          where: { productSlug, type: "image" },
          orderBy: { sortOrder: "asc" },
        });
        if (nextFirst) {
          await prisma.productMedia.update({
            where: { id: nextFirst.id },
            data: { isPrimary: true },
          });
        }
      }

      // Clean up orphaned Vercel Blob file if applicable
      if (
        process.env.BLOB_READ_WRITE_TOKEN &&
        target.url.includes(".blob.vercel-storage.com/")
      ) {
        try {
          await del(target.url);
        } catch (blobErr) {
          console.warn("Could not delete blob file:", blobErr);
        }
      }
    }

    revalidateProductRoutes(productSlug);
    const updated = await getEffectiveProductMedia(productSlug);
    return NextResponse.json({ success: true, ...updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request payload", issues: error.issues },
        { status: 400 }
      );
    }
    console.error("Admin media update error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update media" },
      { status: 500 }
    );
  }
}
