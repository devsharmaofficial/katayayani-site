import { notFound } from "next/navigation";
import {
  getProductWithLiveMedia,
  getRelatedProductsWithLiveMedia,
} from "@/lib/product-media";
import { generateProductSchema, generateBreadcrumbSchema } from "@/lib/structured-data";
import { averageRating, reviewCount } from "@/lib/testimonials";
import ProductDetailClient from "@/components/products/ProductDetailClient";

export const revalidate = 60;

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductWithLiveMedia(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProductsWithLiveMedia(slug);
  const productSchema = generateProductSchema(product);
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Products", url: "/products" },
    { name: `${product.brand} Fiber Hood`, url: `/products/${product.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ProductDetailClient
        product={product}
        relatedProducts={relatedProducts}
        averageRating={averageRating}
        reviewCount={reviewCount}
      />
    </>
  );
}
