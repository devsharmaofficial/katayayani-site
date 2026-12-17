import { SITE_URL, getAbsoluteImageUrl } from "@/config/site";
// ============================================================================
// Katayayani Enterprises — Structured Data Helpers
// For generating JSON-LD structured data for SEO.
// ============================================================================

import type { Product } from "@/types";
import { testimonials, averageRating, reviewCount } from "@/lib/testimonials";

const COMPACT_SKU_MAP: Record<string, string> = {
  "heavy-duty-double-pipe-tractor-punjabi-hood-fiber-roof-canopy": "ke-double-pipe-punjabi-hood",
  "tractor-music-system-fiber-hood-dj-canopy-punjabi-chatri": "ke-music-system-dj-fiber-hood",
  "universal-tractor-fiber-hood-roof-canopy-chatri-punjabi-hood": "ke-universal-tractor-fiber-hood",
};

/**
 * Google Merchant Listings enforces a strict 50-character maximum for `sku`.
 * Preserve existing slugs <= 50 chars and map longer slugs to stable <= 50-char SKUs.
 */
export function getProductSku(slug: string): string {
  if (COMPACT_SKU_MAP[slug]) return COMPACT_SKU_MAP[slug];
  if (slug.length <= 50) return slug;
  return slug.slice(0, 50).replace(/-+$/, "");
}

const ORGANIZATION_REF = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "Katayayani Enterprises",
  vatID: "09BGDPS3254A1ZL",
  url: SITE_URL,
  telephone: "+91-9358273054",
  image: `${SITE_URL}/katayayani-enterprises-logo.png`,
  address: {
    "@type": "PostalAddress",
    streetAddress: "30,9A, Tirupati Complex Wali Gali, Baghpat Road, Sabun Godam",
    addressLocality: "Meerut",
    addressRegion: "Uttar Pradesh",
    postalCode: "250002",
    addressCountry: "IN",
  },
};

export function generateOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    "@id": `${SITE_URL}/#organization`,
    name: "Katayayani Enterprises",
    url: SITE_URL,
    logo: `${SITE_URL}/katayayani-enterprises-logo.png`,
    telephone: "+91-9358273054",
    email: "agroindustriesmeerut@gmail.com",
    vatID: "09BGDPS3254A1ZL",
    sameAs: [
      "https://www.indiamart.com/katayayanienterprises/",
      "https://youtube.com/@katayayanienterprises.meerut",
      "https://www.instagram.com/katayayani.enterprises/",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+91-9358273054",
      contactType: "customer service",
      areaServed: "IN",
      availableLanguage: ["Hindi", "English"],
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: "30,9A, Tirupati Complex Wali Gali, Baghpat Road, Sabun Godam",
      addressLocality: "Meerut",
      addressRegion: "Uttar Pradesh",
      postalCode: "250002",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 28.97119,
      longitude: 77.6657833,
    },
  };
}

export function generateProductSchema(product: Product) {
  const verifiedReviews = testimonials
    .filter((t) => t.rating >= 4 && t.text.length >= 15)
    .slice(0, 3)
    .map((t) => ({
      "@type": "Review",
      reviewRating: {
        "@type": "Rating",
        ratingValue: t.rating,
        bestRating: 5,
        worstRating: 1,
      },
      author: {
        "@type": "Person",
        name: t.name,
      },
      reviewBody: t.text,
    }));

  return {
    "@context": "https://schema.org/",
    "@type": "Product",
    name: product.name,
    alternateName: [
      `${product.brand} fiber hood`,
      `${product.brand} fiber chatri`,
      `${product.brand} punjabi hood`,
      `${product.brand} tractor fiber hood price`,
    ],
    image: product.images.map((img) => getAbsoluteImageUrl(img.src)),
    description: product.description,
    sku: getProductSku(product.slug),
    mpn: getProductSku(product.slug),
    material: "Fiber Reinforced Plastic (FRP) & Heavy-Duty Mild Steel",
    ...(product.colorVariants.length > 0
      ? { color: product.colorVariants.slice(0, 3).map((c) => c.name).join("/") }
      : {}),
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    manufacturer: ORGANIZATION_REF,
    category: product.category || "Tractor Fiber Hoods",
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: averageRating,
      reviewCount: reviewCount,
      bestRating: 5,
      worstRating: 1,
    },
    review: verifiedReviews,
    offers: {
      "@type": "Offer",
      price: "14500",
      priceCurrency: "INR",
      priceValidUntil: "2027-12-31",
      validFrom: "2025-01-01",
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      url: `${SITE_URL}/products/${product.slug}`,
      seller: ORGANIZATION_REF,
      areaServed: "IN",
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "IN",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 2,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
      },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: 0,
          currency: "INR",
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "IN",
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            minValue: 1,
            maxValue: 3,
            unitCode: "DAY",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: 10,
            maxValue: 12,
            unitCode: "DAY",
          },
        },
      },
    },
    additionalProperty: [
      { "@type": "PropertyValue", name: "Material", value: "Heavy-Duty Fiber Hood (FRP)" },
      { "@type": "PropertyValue", name: "Compatible Brand", value: product.brand },
      ...(product.colorVariants.length > 0
        ? [{ "@type": "PropertyValue", name: "Available Colors", value: product.colorVariants.map((c) => c.name).join(", ") }]
        : []),
      ...(product.compatibleModels.length > 0
        ? [{ "@type": "PropertyValue", name: "Compatible Models", value: product.compatibleModels.slice(0, 6).join(", ") }]
        : []),
    ],
  };
}

export function generateBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.url}`,
    })),
  };
}
