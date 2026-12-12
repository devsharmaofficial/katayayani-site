import { prisma } from "@/lib/prisma";
import {
  ensureProductMediaTables,
  getAllProductsWithLiveMedia,
} from "@/lib/product-media";
import ProductMediaManager from "./ProductMediaManager";

export const dynamic = "force-dynamic";

export default async function AdminProductsMediaPage() {
  const products = await getAllProductsWithLiveMedia();

  let customizedSlugs: string[] = [];
  try {
    await ensureProductMediaTables();
    const configs = await prisma.productMediaConfig.findMany({
      where: { useCustomMedia: true },
      select: { productSlug: true },
    });
    customizedSlugs = configs.map((c) => c.productSlug);
  } catch {
    customizedSlugs = [];
  }

  const customizedSet = new Set(customizedSlugs);

  const initialSummaries = products.map((p) => ({
    slug: p.slug,
    name: p.shortName || p.name,
    fullName: p.name,
    brand: p.brand,
    imageCount: p.images.length,
    videoCount: (p.videos || []).length,
    thumbnail: p.images[0]?.src || "/placeholder.jpg",
    customized: customizedSet.has(p.slug),
  }));

  return (
    <ProductMediaManager
      initialProducts={initialSummaries}
      blobConfigured={Boolean(process.env.BLOB_READ_WRITE_TOKEN)}
    />
  );
}
