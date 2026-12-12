import { Metadata } from "next";
import { getBlogBySlug } from "@/lib/blogs";
import { SITE_URL, getAbsoluteImageUrl } from "@/config/site";

function buildBlogTitle(rawTitle: string): string {
  const cleaned = rawTitle
    .replace(/\s*\|\s*Katayayani(?:\s+Enterprises)?\s*$/i, "")
    .trim();
  const withBrand = `${cleaned} | Katayayani`;
  if (withBrand.length <= 60) return withBrand;
  if (cleaned.length <= 60) return cleaned;
  const cut = cleaned.slice(0, 57).replace(/\s+\S*$/, "");
  return `${cut}…`;
}

function buildBlogDesc(desc: string): string {
  if (desc.length <= 158) return desc;
  const cut = desc.slice(0, 155).replace(/\s+\S*$/, "");
  return `${cut}…`;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const blog = getBlogBySlug(slug);

  if (!blog) {
    return {
      title: { absolute: "Blog Not Found | Katayayani Enterprises" },
    };
  }

  const finalTitle = buildBlogTitle(blog.seo.title);
  const finalDesc = buildBlogDesc(blog.seo.description);
  const imageUrl = getAbsoluteImageUrl(blog.image);

  return {
    title: { absolute: finalTitle },
    description: finalDesc,
    keywords: blog.seo.keywords.slice(0, 12),
    alternates: {
      canonical: `${SITE_URL}/blogs/${blog.slug}`,
    },
    openGraph: {
      title: finalTitle,
      description: finalDesc,
      url: `${SITE_URL}/blogs/${blog.slug}`,
      type: "article",
      publishedTime: blog.publishedAt,
      authors: [blog.author],
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: blog.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: finalTitle,
      description: finalDesc,
      images: [imageUrl],
    },
  };
}

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
