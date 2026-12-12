import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  getAllProducts,
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/products";
import type { Product, ProductImage } from "@/types";

export interface EffectiveMediaItem {
  id: string;
  productSlug: string;
  type: "image" | "video";
  url: string;
  alt: string;
  sortOrder: number;
  isPrimary: boolean;
  isDefault: boolean;
}

let tablesReadyPromise: Promise<void> | null = null;

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  return cookieStore.get("admin_token")?.value === "true";
}

export async function ensureProductMediaTables(): Promise<void> {
  if (!tablesReadyPromise) {
    tablesReadyPromise = (async () => {
      await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "ProductMedia" (
          "id" TEXT NOT NULL PRIMARY KEY,
          "productSlug" TEXT NOT NULL,
          "type" TEXT NOT NULL,
          "url" TEXT NOT NULL,
          "alt" TEXT NOT NULL DEFAULT '',
          "sortOrder" INTEGER NOT NULL DEFAULT 0,
          "isPrimary" BOOLEAN NOT NULL DEFAULT 0,
          "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `);
      await prisma.$executeRawUnsafe(`
        CREATE INDEX IF NOT EXISTS "ProductMedia_productSlug_sortOrder_idx"
        ON "ProductMedia"("productSlug", "sortOrder")
      `);
      await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "ProductMediaConfig" (
          "productSlug" TEXT NOT NULL PRIMARY KEY,
          "useCustomMedia" BOOLEAN NOT NULL DEFAULT 1,
          "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `);
    })().catch((err) => {
      tablesReadyPromise = null;
      throw err;
    });
  }
  return tablesReadyPromise;
}

function buildDefaultMediaItems(product: Product): EffectiveMediaItem[] {
  const imageItems: EffectiveMediaItem[] = (product.images || []).map((img, idx) => ({
    id: `def_${product.slug}_img_${idx}`,
    productSlug: product.slug,
    type: "image",
    url: img.src,
    alt: img.alt || `${product.name} - View ${idx + 1}`,
    sortOrder: idx,
    isPrimary: idx === 0,
    isDefault: true,
  }));

  const videoItems: EffectiveMediaItem[] = (product.videos || []).map((url, idx) => ({
    id: `def_${product.slug}_vid_${idx}`,
    productSlug: product.slug,
    type: "video",
    url,
    alt: `${product.shortName} Video ${idx + 1}`,
    sortOrder: idx,
    isPrimary: false,
    isDefault: true,
  }));

  return [...imageItems, ...videoItems];
}

export async function ensureCustomizedForSlug(slug: string): Promise<void> {
  await ensureProductMediaTables();
  const existingConfig = await prisma.productMediaConfig.findUnique({
    where: { productSlug: slug },
  });
  if (existingConfig?.useCustomMedia) return;

  const product = getProductBySlug(slug);
  if (!product) {
    throw new Error(`Product not found: ${slug}`);
  }

  // Clear any stale rows and seed defaults with deterministic IDs
  await prisma.productMedia.deleteMany({ where: { productSlug: slug } });

  const defaults = buildDefaultMediaItems(product);
  for (const item of defaults) {
    await prisma.productMedia.create({
      data: {
        id: item.id,
        productSlug: slug,
        type: item.type,
        url: item.url,
        alt: item.alt,
        sortOrder: item.sortOrder,
        isPrimary: item.isPrimary,
      },
    });
  }

  await prisma.productMediaConfig.upsert({
    where: { productSlug: slug },
    create: { productSlug: slug, useCustomMedia: true },
    update: { useCustomMedia: true },
  });
}

export async function getEffectiveProductMedia(slug: string): Promise<{
  customized: boolean;
  items: EffectiveMediaItem[];
}> {
  const product = getProductBySlug(slug);
  if (!product) {
    return { customized: false, items: [] };
  }

  try {
    await ensureProductMediaTables();
    const config = await prisma.productMediaConfig.findUnique({
      where: { productSlug: slug },
    });

    if (!config?.useCustomMedia) {
      return { customized: false, items: buildDefaultMediaItems(product) };
    }

    const rows = await prisma.productMedia.findMany({
      where: { productSlug: slug },
      orderBy: [{ type: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
    });

    return {
      customized: true,
      items: rows.map((row) => ({
        id: row.id,
        productSlug: row.productSlug,
        type: row.type === "video" ? "video" : "image",
        url: row.url,
        alt: row.alt,
        sortOrder: row.sortOrder,
        isPrimary: row.isPrimary,
        isDefault: false,
      })),
    };
  } catch (err) {
    console.warn(`Falling back to static media for ${slug}:`, err);
    return { customized: false, items: buildDefaultMediaItems(product) };
  }
}

function mergeProductWithRows(
  product: Product,
  rows: {
    id: string;
    type: string;
    url: string;
    alt: string;
    sortOrder: number;
    isPrimary: boolean;
  }[]
): Product {
  const imageRows = rows
    .filter((r) => r.type === "image")
    .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder);

  const videoRows = rows
    .filter((r) => r.type === "video")
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const mergedImages: ProductImage[] =
    imageRows.length > 0
      ? imageRows.map((r, idx) => ({
          src: r.url,
          alt: r.alt || `${product.name} - View ${idx + 1}`,
          width: 800,
          height: 800,
        }))
      : product.images;

  const mergedVideos = videoRows.map((r) => r.url);

  return {
    ...product,
    images: mergedImages,
    videos: mergedVideos,
  };
}

export async function getProductWithLiveMedia(slug: string): Promise<Product | undefined> {
  const product = getProductBySlug(slug);
  if (!product) return undefined;

  try {
    await ensureProductMediaTables();
    const config = await prisma.productMediaConfig.findUnique({
      where: { productSlug: slug },
    });
    if (!config?.useCustomMedia) return product;

    const rows = await prisma.productMedia.findMany({
      where: { productSlug: slug },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    return mergeProductWithRows(product, rows);
  } catch (err) {
    console.warn(`Failed loading live media for ${slug}:`, err);
    return product;
  }
}

export async function getAllProductsWithLiveMedia(): Promise<Product[]> {
  const baseProducts = getAllProducts();

  try {
    await ensureProductMediaTables();
    const [configs, allRows] = await Promise.all([
      prisma.productMediaConfig.findMany({ where: { useCustomMedia: true } }),
      prisma.productMedia.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
    ]);

    const customizedSlugs = new Set(configs.map((c) => c.productSlug));
    if (customizedSlugs.size === 0) return baseProducts;

    const rowsBySlug = new Map<string, typeof allRows>();
    for (const row of allRows) {
      if (!customizedSlugs.has(row.productSlug)) continue;
      const list = rowsBySlug.get(row.productSlug) || [];
      list.push(row);
      rowsBySlug.set(row.productSlug, list);
    }

    return baseProducts.map((p) => {
      if (!customizedSlugs.has(p.slug)) return p;
      return mergeProductWithRows(p, rowsBySlug.get(p.slug) || []);
    });
  } catch (err) {
    console.warn("Failed loading live product media map:", err);
    return baseProducts;
  }
}

export async function getRelatedProductsWithLiveMedia(
  currentSlug: string,
  limit: number = 3
): Promise<Product[]> {
  const related = getRelatedProducts(currentSlug, limit);
  const allLive = await getAllProductsWithLiveMedia();
  const bySlug = new Map(allLive.map((p) => [p.slug, p]));
  return related.map((p) => bySlug.get(p.slug) || p);
}
