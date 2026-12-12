import { SITE_URL, getAbsoluteImageUrl } from "@/config/site";
import type { Metadata } from "next";
import { getProductSlugs } from "@/lib/products";
import { getProductWithLiveMedia } from "@/lib/product-media";

const BRAND = "Katayayani Enterprises";

/**
 * Build a concise, non-duplicated title.
 *
 * Product SEO titles already contain a brand suffix in some entries, and the
 * root layout appends `| Katayayani Enterprises` via its template. That used to
 * produce titles like `... | Katayayani Enterprises | Katayayani Enterprises`.
 * This strips any existing brand suffix, keeps the primary keyword segment and
 * caps the result at a sensible SERP length.
 */
function buildTitle(seoTitle: string): string {
  const cleaned = seoTitle
    .replace(/\s*\|\s*Katayayani(?:\s+Enterprises)?\s*$/i, "")
    .replace(/\s*\|\s*Katayayani\s*$/i, "")
    .trim();

  const primary = cleaned.split("|")[0].trim();
  const fullBrand = `${primary} | ${BRAND}`;
  if (fullBrand.length <= 60) return fullBrand;

  const shortBrand = `${primary} | Katayayani`;
  if (shortBrand.length <= 60) return shortBrand;
  if (primary.length <= 60) return primary;

  const cut = primary.slice(0, 57).replace(/\s+\S*$/, "");
  return `${cut}…`;
}

function buildDescription(desc: string): string {
  if (desc.length <= 158) return desc;
  const cut = desc.slice(0, 155).replace(/\s+\S*$/, "");
  return `${cut}…`;
}


export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductWithLiveMedia(slug);

  if (!product) {
    return {
      title: { absolute: "Product Not Found | Katayayani Enterprises" },
      description: "The requested FRP tractor canopy product could not be found.",
    };
  }

  const primaryImage = product.images[0];
  const imageUrl = primaryImage
    ? getAbsoluteImageUrl(primaryImage.src)
    : `${SITE_URL}/og-image.jpg`;

  const finalTitle = buildTitle(product.seo.title);
  const finalDesc = buildDescription(product.seo.description);

  return {
    title: { absolute: finalTitle },
    description: finalDesc,
    keywords: product.seo.keywords.slice(0, 12),
    alternates: {
      canonical: `${SITE_URL}/products/${slug}`,
    },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: "Katayayani Enterprises",
      url: `${SITE_URL}/products/${slug}`,
      title: finalTitle,
      description: finalDesc,
      images: product.images.slice(0, 4).map((img) => ({
        url: getAbsoluteImageUrl(img.src),
        width: img.width,
        height: img.height,
        alt: img.alt,
      })),
    },
    twitter: {
      card: "summary_large_image",
      title: finalTitle,
      description: finalDesc,
      images: [imageUrl],
    },
  };
}

export async function generateStaticParams() {
  const slugs = getProductSlugs();
  return slugs.map((slug) => ({ slug }));
}
