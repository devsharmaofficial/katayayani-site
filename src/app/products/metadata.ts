import { SITE_URL } from "@/config/site";
import type { Metadata } from "next";


export const metadata: Metadata = {
  title: { absolute: "Tractor Fiber Hood & Punjabi Hood Catalog | Katayayani" },
  description:
    "Browse 30+ factory-direct tractor fiber hoods, punjabi hoods & fiber chatris at ₹14,500. Fits Swaraj, Mahindra, Sonalika, Massey & more. Order online.",
  keywords: [
    "tractor fiber hood price",
    "punjabi tractor hood price",
    "tractor fiber chatri price",
    "fiber hood for tractor",
    "mahindra tractor fiber hood price",
    "swaraj 744 fiber hood price",
    "sonalika tractor fiber hood price",
    "massey tractor fiber hood price",
    "tractor u pipe and fiber hood price",
    "Katayayani Enterprises",
  ],
  alternates: {
    canonical: `${SITE_URL}/products`,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Katayayani Enterprises",
    url: `${SITE_URL}/products`,
    title: "Tractor Fiber Hood Price | Punjabi Hood | Fiber Chatri All Brands — Katayayani Enterprises",
    description:
      "Best factory price tractor fiber hood (punjabi hood / fiber chatri) for all brands — Swaraj 744/855, Mahindra, Sonalika, Eicher & more. Home delivery across India. Call +91-9358273054.",
    images: [
      {
        url: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "Katayayani Enterprises - Tractor Fiber Hood & Punjabi Hood Manufacturer India",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tractor Fiber Hood Price | Punjabi Hood | Fiber Chatri — Katayayani Enterprises",
    description: "Best price tractor fiber hood, punjabi hood & fiber chatri for Swaraj, Mahindra, Sonalika, JD & all brands. Meerut manufacturer. Home delivery India.",
    images: [`${SITE_URL}/og-image.jpg`],
  },
};
