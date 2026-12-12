import type { NextConfig } from "next";

const SITE_URL = "https://katayayanienterprises.online";

const nextConfig: NextConfig = {
  // Compression for Core Web Vitals improvement
  compress: true,

  // Target modern browsers to eliminate unnecessary polyfills (~14 KiB savings)
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },

  // Image optimization — AVIF + WebP, lower default quality for smaller sizes
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [35, 60, 75],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 64, 128, 256, 384, 512],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
    dangerouslyAllowSVG: false,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/aida-public/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/aida/**",
      },
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.blob.vercel-storage.com",
        pathname: "/**",
      },
    ],
  },

  // SEO & Security HTTP Headers
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          // Prevents clickjacking
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // Prevents MIME type sniffing
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Controls referrer info for privacy
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // XSS protection
          { key: "X-XSS-Protection", value: "1; mode=block" },
          // Permissions policy — restrict unnecessary browser APIs
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self), interest-cohort=()",
          },
        ],
      },
      // Sitemap: long cache, proper content-type, allow crawlers
      {
        source: "/sitemap.xml",
        headers: [
          {
            key: "Content-Type",
            value: "application/xml; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
          },
        ],
      },
      // Cache static assets aggressively for Core Web Vitals
      {
        source: "/products/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/:file(.*\\.(?:png|jpg|jpeg|webp|avif|svg|ico|woff2|woff))",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },

  // Force redirect old domains to new domain for SEO and PageRank transfer
  async redirects() {
    return [
      // Consolidated duplicate keyword pages into their brand hubs (301).
      // Each of these targeted the same query as the brand hub, splitting signals.
      // `statusCode: 301` is used instead of `permanent: true` because Next.js
      // maps `permanent: true` to 308; a literal 301 matches the migration plan.
      {
        source: "/products/swaraj-tractor-fiber-roof-canopy-chatri-punjabi-hood",
        destination: "/products/swaraj-frp-canopy",
        statusCode: 301,
      },
      {
        source: "/products/mahindra-tractor-fiber-hood-roof-canopy-chatri-punjabi-hood",
        destination: "/products/mahindra-frp-canopy",
        statusCode: 301,
      },
      {
        source: "/products/sonalika-tractor-fiber-hood-roof-canopy-chatri-punjabi-hood",
        destination: "/products/sonalika-frp-canopy",
        statusCode: 301,
      },
      {
        source: "/products/john-deere-tractor-fiber-hood-roof-canopy-chatri-punjabi-hood",
        destination: "/products/john-deere-frp-canopy",
        statusCode: 301,
      },
      {
        source: "/products/massey-ferguson-tractor-fiber-hood-roof-canopy-chatri-punjabi-hood",
        destination: "/products/massey-ferguson-frp-canopy",
        statusCode: 301,
      },
      {
        source: "/products/new-holland-tractor-fiber-hood-roof-canopy-chatri-punjabi-hood",
        destination: "/products/new-holland-frp-canopy",
        statusCode: 301,
      },
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "katayayani-site.vercel.app",
          },
        ],
        destination: "https://www.katayayanienterprises.online/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "katayayani-site-mac19.vercel.app",
          },
        ],
        destination: "https://www.katayayanienterprises.online/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "katayayanienterprises.vercel.app",
          },
        ],
        destination: "https://www.katayayanienterprises.online/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "katayayanienterprises.com",
          },
        ],
        destination: "https://www.katayayanienterprises.online/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "www.katayayanienterprises.com",
          },
        ],
        destination: "https://www.katayayanienterprises.online/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "katayayanienterprises.online",
          },
        ],
        destination: "https://www.katayayanienterprises.online/:path*",
        permanent: true,
      },
    ];
  },

  // Redirect trailing slashes for canonical URL consistency
  trailingSlash: false,
};

export default nextConfig;
