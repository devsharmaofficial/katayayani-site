import { SITE_URL } from "@/config/site";
import type { Metadata } from "next";


export const metadata: Metadata = {
  title: { absolute: "Get Tractor Fiber Hood Price Quote | Katayayani" },
  description:
    "Request factory-direct tractor fiber hood, punjabi hood & fiber chatri pricing for Swaraj, Mahindra, Sonalika & all brands. Call +91-9358273054.",
  keywords: [
    "tractor fiber hood price enquiry",
    "punjabi hood price enquiry",
    "fiber chatri price quote",
    "tractor fiber hood online",
    "buy fiber hood for tractor",
  ],
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Katayayani Enterprises",
    url: `${SITE_URL}/enquiry`,
    title: "Request Tractor Fiber Hood Price Quote | Katayayani Enterprises",
    description:
      "Submit your tractor fiber hood enquiry and get a price quote within 24 hours. Punjabi hood, fiber chatri for all tractor brands. Best factory-direct price guaranteed.",
    images: [
      {
        url: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "Katayayani Enterprises - Request Tractor Fiber Hood Price Quote",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Request Tractor Fiber Hood Price Quote | Katayayani Enterprises",
    description: "Get best price quote for tractor fiber hood, punjabi hood & fiber chatri. 24-hour response guaranteed.",
    images: [`${SITE_URL}/og-image.jpg`],
  },
};
