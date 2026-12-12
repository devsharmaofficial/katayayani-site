import { Metadata } from "next";
import { SITE_URL } from "@/config/site";

export const metadata: Metadata = {
  title: { absolute: "Tractor Fiber Hood Guides & Prices | Katayayani" },
  description: "Guides, factory price lists & installation tips for tractor fiber hoods, punjabi hoods & fiber chatris across Swaraj, Mahindra, Sonalika & Massey.",
  alternates: {
    canonical: `${SITE_URL}/blogs`,
  },
  openGraph: {
    title: "Tractor Fiber Hood Guides & Prices | Katayayani",
    description: "Guides, factory price lists & installation tips for tractor fiber hoods, punjabi hoods & fiber chatris across Swaraj, Mahindra, Sonalika & Massey.",
    url: `${SITE_URL}/blogs`,
    images: [{ url: `${SITE_URL}/og-image.jpg`, width: 1200, height: 630, alt: "Katayayani Enterprises Tractor Fiber Hood Guides" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tractor Fiber Hood Guides & Prices | Katayayani",
    description: "Guides, factory price lists & installation tips for tractor fiber hoods, punjabi hoods & fiber chatris.",
    images: [`${SITE_URL}/og-image.jpg`],
  },
};

export default function BlogsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
