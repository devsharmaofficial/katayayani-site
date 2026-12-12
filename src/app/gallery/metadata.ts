import { SITE_URL } from "@/config/site";
import type { Metadata } from "next";


export const metadata: Metadata = {
  title: { absolute: "Tractor Fiber Hood Photos & Gallery | Katayayani" },
  description:
    "View real photos of tractor fiber hoods, punjabi hoods & fiber chatris for Swaraj, Mahindra, Sonalika, Eicher & New Holland. Pan-India delivery.",
  keywords: [
    "tractor fiber hood gallery",
    "tractor fiber hood photos",
    "punjabi hood gallery",
    "fiber chatri photos",
    "tractor fiber hood design",
  ],
  alternates: {
    canonical: `${SITE_URL}/gallery`,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Katayayani Enterprises",
    url: `${SITE_URL}/gallery`,
    title: "Tractor Fiber Hood Gallery | Real Product Photos | Katayayani Enterprises",
    description:
      "Real product photos of premium tractor fiber hood, punjabi hood & fiber chatri for all brands. See quality before you buy.",
    images: [
      {
        url: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "Katayayani Enterprises FRP Tractor Fiber Hood Gallery - All Brands",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tractor Fiber Hood Gallery | Katayayani Enterprises",
    description: "Real product photos of premium tractor fiber hood, punjabi hood & fiber chatri. All brands available.",
    images: [`${SITE_URL}/og-image.jpg`],
  },
};
