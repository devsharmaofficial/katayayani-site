"use client";
import { SITE_URL, getAbsoluteImageUrl } from "@/config/site";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { AntiMetalButton } from "@/components/ui/anti-metal-button";
import type { Product } from "@/types";
import {
  ArrowRight,
  ArrowUpRight,
  Phone,
  MessageCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Package,
  Truck,
  FileText,
  Star,
  CheckCircle2,
  ShieldCheck,
  Settings,
  Sparkles,
  Wrench
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingActions from "@/components/layout/FloatingActions";
import ProductCard from "@/components/ui/ProductCard";
import PincodeChecker from "@/components/ui/PincodeChecker";
import ScrollReveal from "@/components/motion/ScrollReveal";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
const VideoShowcaseTeaser = dynamic(() => import("@/components/ui/video-showcase-teaser").then(m => m.VideoShowcaseTeaser));

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
  averageRating: string;
  reviewCount: number;
}

const LOCAL_INSTAGRAM_THUMBNAILS = new Set([
  "DafmBMVhVBs",
  "DafnacEhlnu",
  "DaizqZkRhB4",
  "DbP04gcBKGt",
  "DbP0c0bBdcZ",
  "DbP1VJ_hLbN",
  "DbPzywnBs0f",
  "DblTKvyhXuj",
  "DblnpQQhbOV",
  "DbsKeEUB73O",
  "Dbv_SG5hyOB",
]);

function extractInstagramReelId(url: string): string | null {
  const match = url.match(/instagram\.com\/(?:reel|reels|p)\/([A-Za-z0-9_-]+)/i);
  return match ? match[1] : null;
}

function isExternalUnconfiguredHost(src: string): boolean {
  return (
    src.startsWith("http") &&
    !src.includes("blob.vercel-storage.com") &&
    !src.includes("img.youtube.com") &&
    !src.includes("googleusercontent.com")
  );
}

export default function ProductDetailClient({
  product,
  relatedProducts,
  averageRating,
  reviewCount,
}: ProductDetailClientProps) {
  const router = useRouter();
  const slug = product.slug;

  const allMedia = useMemo(() => {
    if (!product) return [];
    const media: any[] = [];
    (product.images || []).forEach(img => {
      media.push({ type: 'image', data: img });
    });
    (product.videos || []).forEach(url => {
      let videoId = "";
      if (url.includes("/shorts/")) {
        videoId = url.split("/shorts/")[1].split("?")[0];
      } else if (url.includes("watch?v=")) {
        videoId = url.split("watch?v=")[1].split("&")[0];
      } else if (url.includes("youtu.be/")) {
        videoId = url.split("youtu.be/")[1].split("?")[0];
      }
      const instaId = extractInstagramReelId(url);
      if (videoId) {
        media.push({ type: 'video', data: { kind: 'youtube', url, videoId } });
      } else if (instaId) {
        media.push({
          type: 'video',
          data: {
            kind: 'instagram',
            url,
            reelId: instaId,
            thumb: LOCAL_INSTAGRAM_THUMBNAILS.has(instaId)
              ? `/instagram/${instaId}.jpg`
              : null,
          },
        });
      } else if (url) {
        media.push({ type: 'video', data: { kind: 'direct', url } });
      }
    });
    return media;
  }, [product]);

  const [selectedImage, setSelectedImage] = useState(0);
  const [direction, setDirection] = useState(0); // -1 for left, 1 for right
  const [autoplayKey, setAutoplayKey] = useState(0);
  
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxScale, setLightboxScale] = useState(1);
  const [lightboxPosition, setLightboxPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (isLightboxOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isLightboxOpen]);

  useEffect(() => {
    if (allMedia.length <= 1) return;
    if (allMedia[selectedImage]?.type === 'video') return;
    const interval = setInterval(() => {
      setDirection(1);
      setSelectedImage((prev) => (prev + 1) % allMedia.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [allMedia, selectedImage, autoplayKey]);

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (allMedia.length <= 1) return;
    setDirection(-1);
    setSelectedImage((prev) => (prev - 1 + allMedia.length) % allMedia.length);
    setAutoplayKey((k) => k + 1);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (allMedia.length <= 1) return;
    setDirection(1);
    setSelectedImage((prev) => (prev + 1) % allMedia.length);
    setAutoplayKey((k) => k + 1);
  };

  const handleZoomIn = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLightboxScale((prev) => Math.min(prev + 0.5, 4));
  };

  const handleZoomOut = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLightboxScale((prev) => {
      const next = Math.max(prev - 0.5, 1);
      if (next === 1) {
        setLightboxPosition({ x: 0, y: 0 });
      }
      return next;
    });
  };

  const handleResetZoom = () => {
    setLightboxScale(1);
    setLightboxPosition({ x: 0, y: 0 });
  };



  const whatsappMessage = encodeURIComponent(
    `Hello Katayayani Enterprises,\n\nI am looking to upgrade my tractor with your premium *${product.brand} ${product.name.replace(product.brand + ' ', '')}*.\n\nCould you please share the latest pricing, available colors, and delivery details?\n\nThank you!`
  );

  return (
    <>
      <Navbar />
      <main className="flex-grow pt-24 sm:pt-28 pb-24 w-full max-w-full overflow-x-clip">
        <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6 lg:px-[24px] pt-4 pb-12 w-full max-w-full">
          {/* Breadcrumb */}
          <Breadcrumbs
            items={[
              { name: "Home", url: "/" },
              { name: "Products", url: "/products" },
              { name: `${product.brand} Fiber Hood`, url: `/products/${product.slug}` },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 w-full max-w-full">
            {/* Left: Image Gallery */}
            <div className="w-full max-w-full min-w-0">
              <ScrollReveal>
                {/* Main Image */}
                <div className="group/carousel relative aspect-square md:aspect-[4/3] max-h-[50vh] md:max-h-[55vh] w-full rounded-xl overflow-hidden bg-white/40 backdrop-blur-md border border-white/50 mb-[16px]">
                  
                  {/* Carousel Container */}
                  <div 
                    onClick={() => {
                      if (allMedia[selectedImage]?.type === 'image') {
                        setIsLightboxOpen(true);
                        setLightboxScale(1);
                        setLightboxPosition({ x: 0, y: 0 });
                      }
                    }}
                    className={`relative w-full h-full overflow-hidden ${allMedia[selectedImage]?.type === 'image' ? 'cursor-zoom-in' : ''}`}
                  >
                    <div
                      key={selectedImage}
                      className="absolute inset-0 w-full h-full animate-in fade-in duration-300"
                    >
                      {allMedia[selectedImage]?.type === 'image' ? (
                        <Image
                          src={allMedia[selectedImage].data.src ?? "/placeholder.jpg"}
                          alt={allMedia[selectedImage].data.alt ?? product.name}
                          fill
                          className="object-contain"
                          sizes="(max-width: 1024px) 100vw, 60vw"
                          unoptimized={isExternalUnconfiguredHost(allMedia[selectedImage].data.src ?? "")}
                          priority
                          fetchPriority="high"
                        />
                      ) : allMedia[selectedImage]?.data.kind === 'youtube' ? (
                        <iframe
                          width="100%"
                          height="100%"
                          src={`https://www.youtube.com/embed/${allMedia[selectedImage]?.data.videoId}?autoplay=1&mute=1`}
                          title="YouTube video player"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full"
                        ></iframe>
                      ) : allMedia[selectedImage]?.data.kind === 'instagram' ? (
                        <div className="w-full h-full flex items-center justify-center bg-black">
                          <iframe
                            key={allMedia[selectedImage]?.data.reelId}
                            src={`https://www.instagram.com/reel/${allMedia[selectedImage]?.data.reelId}/embed/`}
                            title={`${product.name} Instagram Reel`}
                            frameBorder="0"
                            scrolling="no"
                            allowFullScreen
                            className="w-full max-w-[380px] h-full bg-white rounded-lg border-0"
                          />
                        </div>
                      ) : (
                        <video
                          key={allMedia[selectedImage]?.data.url}
                          src={allMedia[selectedImage]?.data.url}
                          controls
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-contain bg-black"
                        />
                      )}
                    </div>
                  </div>

                  {/* Brand Badge */}
                  <div className="absolute top-[16px] left-[16px] bg-white/90 backdrop-blur-sm px-[12px] py-[6px] rounded-lg shadow-sm border border-outline-variant/20 z-10 pointer-events-none">
                    <span className="text-label-sm text-primary tracking-wider uppercase font-bold">
                      {product.brand}
                    </span>
                  </div>
                  {product.isNew && (
                    <div className="absolute top-[16px] right-[16px] bg-secondary-container px-[12px] py-[6px] rounded-lg shadow-sm z-10 pointer-events-none">
                      <span className="text-label-sm text-on-secondary-container tracking-wider uppercase font-bold">
                        New
                      </span>
                    </div>
                  )}

                  {/* Zoom indicator button */}
                  {allMedia[selectedImage]?.type === 'image' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsLightboxOpen(true);
                      setLightboxScale(1);
                      setLightboxPosition({ x: 0, y: 0 });
                    }}
                    className="absolute bottom-4 right-4 z-20 p-2.5 rounded-full bg-white/90 hover:bg-white text-primary shadow-[0_4px_12px_rgba(0,0,0,0.15)] border border-gray-200/50 flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-110 active:scale-95"
                    aria-label="Enlarge image"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
                    </svg>
                  </button>
                  )}

                  {/* Navigation Arrows */}
                  {allMedia.length > 1 && (
                    <>
                      <button
                        onClick={handlePrev}
                        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-[0_4px_12px_rgba(0,0,0,0.15)] border border-gray-200/50 opacity-0 group-hover/carousel:opacity-100 transition-all duration-300 pointer-events-auto z-20 flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95"
                        aria-label="Previous image"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        onClick={handleNext}
                        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-[0_4px_12px_rgba(0,0,0,0.15)] border border-gray-200/50 opacity-0 group-hover/carousel:opacity-100 transition-all duration-300 pointer-events-auto z-20 flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95"
                        aria-label="Next image"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </div>

                {/* Thumbnail Strip */}
                {allMedia.length > 1 && (
                  <div className="flex gap-[8px] overflow-x-auto pb-2 scrollbar-none snap-x mb-6 max-w-full">
                    {allMedia.map((media, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setDirection(idx > selectedImage ? 1 : -1);
                          setSelectedImage(idx);
                          setAutoplayKey((k) => k + 1);
                        }}
                        className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 snap-start ${
                          idx === selectedImage
                            ? "border-primary"
                            : "border-transparent hover:border-outline-variant"
                        }`}
                      >
                        {media.type === 'image' ? (
                          <Image
                            src={media.data.src}
                            alt={media.data.alt}
                            fill
                            className="object-cover"
                            sizes="80px"
                            unoptimized={isExternalUnconfiguredHost(media.data.src ?? "")}
                          />
                        ) : media.data.kind === 'youtube' ? (
                          <div className="w-full h-full relative group flex items-center justify-center bg-black">
                            <Image 
                               src={`https://img.youtube.com/vi/${media.data.videoId}/hqdefault.jpg`}
                               alt="Video Thumbnail"
                               fill
                               className="object-cover opacity-60"
                               sizes="80px"
                             />
                             <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                               <svg className="w-8 h-8 text-white drop-shadow-md" fill="currentColor" viewBox="0 0 24 24">
                                 <path d="M8 5v14l11-7z" />
                               </svg>
                             </div>
                          </div>
                        ) : media.data.kind === 'instagram' ? (
                          <div className="w-full h-full relative group flex items-center justify-center bg-gradient-to-tr from-[#f09433] via-[#c13584] to-[#bc1888]">
                            {media.data.thumb && (
                              <Image
                                src={media.data.thumb}
                                alt={`${product.name} Reel`}
                                fill
                                className="object-cover opacity-80"
                                sizes="80px"
                              />
                            )}
                            <span className="absolute top-1 left-1 px-1 py-0.5 rounded bg-black/70 text-[8px] font-black text-white tracking-wide">
                              REEL
                            </span>
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <svg className="w-7 h-7 text-white drop-shadow-md" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M8 5v14l11-7z" />
                              </svg>
                            </div>
                          </div>
                        ) : (
                          <div className="w-full h-full relative group flex items-center justify-center bg-slate-900">
                            <video
                              src={media.data.url}
                              muted
                              playsInline
                              preload="metadata"
                              className="w-full h-full object-cover opacity-70 pointer-events-none"
                            />
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <svg className="w-8 h-8 text-white drop-shadow-md" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M8 5v14l11-7z" />
                              </svg>
                            </div>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </ScrollReveal>

              <ScrollReveal delay={0.1}>
                {/* Embedded smaller version for the product page */}
                <div className="hidden md:block">
                  <VideoShowcaseTeaser compact />
                </div>
              </ScrollReveal>

            </div>

            {/* Right: Product Info + Sticky Enquiry */}
            <div className="w-full max-w-full min-w-0">
              <ScrollReveal direction="right">
                <div className="lg:sticky lg:top-[104px]">
                  {/* Product Name & Direct Value Subtitle */}
                  <h1 className="text-2xl sm:text-3xl lg:text-headline-md font-bold text-on-surface mb-[8px] break-words">
                    {product.name}
                  </h1>
                  <p className="text-sm sm:text-[15px] text-gray-600 leading-relaxed mb-3">
                    {product.shortDescription}
                  </p>

                  {/* Trust Badge & Rating */}
                  <div className="flex flex-col gap-3 mb-[24px] w-full max-w-full">
                    <div className="flex flex-wrap items-center gap-y-2 gap-x-3">
                      <span className="text-[12px] sm:text-[13px] md:text-[14px] text-[#012d1d] bg-gradient-to-r from-[#d6f54a] to-[#c5ea2c] shadow-[0_4px_12px_rgba(214,245,74,0.3)] border border-[#c5ea2c] px-3 sm:px-3.5 py-1.5 rounded-full font-black flex items-center gap-2 tracking-wide shrink-0">
                        <svg className="w-4 h-4 md:w-5 md:h-5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        CASH ON DELIVERY AVAILABLE
                      </span>
                    </div>
                    
                    <Link href="/store-rating" className="flex items-center gap-2 group max-w-fit px-3 py-1.5 -ml-3 rounded-full hover:bg-gray-100 transition-colors">
                      <div className="flex items-center">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star key={star} className={`w-[18px] h-[18px] ${star <= Math.round(Number(averageRating)) ? "text-amber-400 fill-amber-400" : "text-gray-200"}`} />
                        ))}
                      </div>
                      <span className="text-sm font-semibold text-gray-700 group-hover:text-primary transition-colors">{averageRating} ({reviewCount} verified reviews)</span>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-primary transition-colors" />
                    </Link>
                  </div>

                  {/* Price Block */}
                  <div className="mb-[24px] w-full max-w-full">
                    <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
                      <span className="text-red-600 bg-red-50 border border-red-100 px-2 sm:px-2.5 py-1 rounded-lg font-bold text-base sm:text-xl flex items-center tracking-tight shadow-sm shrink-0">
                        ↓25%
                      </span>
                      <span className="text-gray-400 line-through text-lg sm:text-2xl font-medium tracking-tight shrink-0">
                        ₹19,500
                      </span>
                      <span className="text-slate-900 text-[32px] min-[360px]:text-[38px] sm:text-[44px] md:text-[48px] font-[900] tracking-tighter drop-shadow-sm leading-none shrink-0" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                        ₹14,500
                      </span>
                    </div>
                  </div>

                  {/* Compatible Models - Accordion */}
                  <details className="mb-[24px] group bg-white border border-gray-200 rounded-xl overflow-hidden cursor-pointer hover:border-gray-300 transition-colors">
                    <summary className="px-4 py-3.5 flex items-center justify-between outline-none list-none [&::-webkit-details-marker]:hidden">
                      <span className="text-[13px] font-bold text-gray-800 tracking-wide uppercase">
                        Perfect Fit Guarantee
                      </span>
                      <ChevronDown className="w-4 h-4 text-gray-500 transition-transform duration-300 group-open:-rotate-180" />
                    </summary>
                    <div className="px-4 pb-4 pt-2 border-t border-gray-100/50">
                      <p className="text-[14px] text-gray-600 leading-relaxed mb-4">
                        Engineered to fit <strong className="text-gray-900 font-bold">EVERY SINGLE {product.brand.toUpperCase()}</strong> tractor model seamlessly, with zero vibration.
                      </p>
                      
                      <div className="flex flex-wrap gap-2">
                        {product.compatibleModels.map((model) => (
                          <span
                            key={model}
                            className="inline-flex items-center px-3 py-1.5 bg-white text-gray-600 text-[13px] font-medium rounded-full border border-gray-200 shadow-sm"
                          >
                            {model}
                          </span>
                        ))}
                        <span className="inline-flex items-center px-3 py-1.5 bg-[#f5f5f5] text-gray-800 text-[13px] font-bold rounded-full">
                          & All Other {product.brand} Models
                        </span>
                      </div>
                    </div>
                  </details>

                  {/* CTA Buttons */}
                  <div className="space-y-[14px] mb-[24px]">
                    <AntiMetalButton 
                      onClick={() => router.push(`/payment-options?product=${product.slug}`)}
                      label="Buy Now"
                    />
                    <Link
                      href={`https://wa.me/919358273054?text=${whatsappMessage}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative w-full h-12 p-1 ps-6 pe-14 flex items-center justify-center text-sm font-medium rounded-full group transition-all duration-500 hover:ps-14 hover:pe-6 overflow-hidden cursor-pointer bg-[#25D366] text-white hover:bg-[#128C7E] shadow-md"
                    >
                      <span className="relative z-10 transition-all duration-500 font-bold">
                        Chat on WhatsApp for best price
                      </span>
                      <div className="absolute right-1 w-10 h-10 bg-white text-[#128C7E] rounded-full flex items-center justify-center transition-all duration-500 group-hover:right-[calc(100%-44px)] group-hover:rotate-45">
                        <ArrowUpRight className="w-4 h-4 text-[#128C7E]" />
                      </div>
                    </Link>
                    <Link
                      href="tel:+919358273054"
                      className="w-full flex items-center justify-center gap-2 border-2 border-secondary text-secondary text-label-md px-[24px] py-[14px] rounded-lg hover:bg-secondary/5 transition-colors font-bold shadow-sm"
                    >
                      <Phone className="w-[18px] h-[18px]" />
                      Call for Pricing
                    </Link>
                  </div>

                  <div className="divider-gold mb-[24px]" />

                  {/* Pincode Checker */}
                  <div className="mb-[24px]">
                    <PincodeChecker />
                  </div>


                </div>
              </ScrollReveal>
            </div>
          </div>

          {/* Detailed Product Information */}
          <div className="mt-[64px] space-y-[48px]">
            {/* MOQ & Delivery Info - Full Width */}
            <ScrollReveal>
              <div className="group relative flex flex-col sm:flex-row items-stretch sm:items-center justify-around bg-gradient-to-r from-[#eef2ef] via-white to-[#f4efe8] border border-gray-200/60 rounded-[20px] sm:rounded-[24px] p-5 sm:p-8 shadow-sm overflow-hidden gap-5 sm:gap-4">
                 
                 <div className="relative flex items-center gap-4 sm:gap-6 z-10">
                   <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white rounded-xl sm:rounded-2xl flex items-center justify-center text-[#063b27] shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100 shrink-0">
                     <Package className="w-6 h-6 sm:w-8 sm:h-8" />
                   </div>
                   <div>
                     <p className="text-[11px] sm:text-xs text-gray-500 uppercase tracking-widest font-extrabold mb-0.5 sm:mb-1">Minimum Order Quantity</p>
                     <p className="text-xl sm:text-2xl text-[#063b27] font-black">1 Piece</p>
                   </div>
                 </div>
                 
                 <div className="hidden sm:block w-px h-16 bg-gray-200 relative z-10"></div>
                 <div className="sm:hidden w-full h-px bg-gray-200/60 relative z-10"></div>
                 
                 <div className="relative flex items-center gap-4 sm:gap-6 z-10">
                   <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white rounded-xl sm:rounded-2xl flex items-center justify-center text-[#063b27] shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100 shrink-0">
                     <Truck className="w-6 h-6 sm:w-8 sm:h-8" />
                   </div>
                   <div>
                     <p className="text-[11px] sm:text-xs text-gray-500 uppercase tracking-widest font-extrabold mb-0.5 sm:mb-1">Delivery Time</p>
                     <p className="text-xl sm:text-2xl text-[#063b27] font-black">10 - 12 Days</p>
                   </div>
                 </div>
              </div>
            </ScrollReveal>

            {/* Premium Minimalist Bento Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-12">
              
              {/* Main Technical Specs (Spans 8 cols) */}
              <ScrollReveal direction="up" delay={0.1} className="lg:col-span-8">
                <div className="bg-[#f9fafb] rounded-2xl sm:rounded-[2rem] p-5 sm:p-8 md:p-10 border border-gray-100 h-full">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center border border-gray-100">
                      <Settings className="w-5 h-5 text-gray-700" />
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight">Technical Specs</h3>
                  </div>
                  
                  <div className="flex flex-col">
                    {(product.specifications && product.specifications.length > 0
                      ? product.specifications
                      : [
                          { label: "Brand", value: product.brand },
                          { label: "Type", value: "Tractor Roof Fibre Canopy" },
                          { label: "Material", value: "Heavy Duty Mild Steel & FRP" },
                          { label: "Finish", value: "Weather-Resistant Paint" },
                          { label: "Origin", value: "Made in India" },
                          { label: "Compatibility", value: `All ${product.brand} Models` },
                        ]
                    ).map((spec, idx, arr) => (
                      <div
                        key={spec.label}
                        className={`flex justify-between items-center gap-4 py-4 ${
                          idx < arr.length - 1 ? "border-b border-gray-200/60" : ""
                        }`}
                      >
                        <span className="text-[15px] font-semibold text-gray-500">{spec.label}</span>
                        <span className="text-[15px] font-bold text-gray-900 text-right">{spec.value}</span>
                      </div>
                    ))}
                    {product.colorVariants.length > 0 && (
                      <div className="flex justify-between items-center gap-4 py-4 border-t border-gray-200/60">
                        <span className="text-[15px] font-semibold text-gray-500">Available Shades</span>
                        <span className="text-[15px] font-bold text-[#012d1d] text-right">
                          {product.colorVariants.map((c) => c.name).join(", ")}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </ScrollReveal>

              {/* Included Features (Spans 4 cols) */}
              <ScrollReveal direction="up" delay={0.2} className="lg:col-span-4">
                <div className="bg-[#012d1d] rounded-2xl sm:rounded-[2rem] p-5 sm:p-8 md:p-10 h-full text-white relative overflow-hidden group/box hover:shadow-xl transition-all duration-500">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#d6f54a]/10 rounded-full blur-3xl group-hover/box:bg-[#d6f54a]/20 transition-all duration-500" />
                  
                  <div className="flex items-center gap-3 mb-8 relative z-10">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md">
                      <Package className="w-5 h-5 text-[#d6f54a]" />
                    </div>
                    <h3 className="text-2xl font-black tracking-tight text-white">What's Included</h3>
                  </div>
                  
                  <ul className="space-y-4 relative z-10">
                    {[
                      "ToolBox with Lock & Key",
                      "LED Projector Lights",
                      "Heavy Duty Fan",
                      "Side Mirrors",
                      "Handles",
                      "Custom Music Speakers",
                      "Siren Light",
                      "U Pipe",
                      "Tail Lights",
                      "DRL Lights"
                    ].map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-3 group/item cursor-default">
                        <CheckCircle2 className="w-5 h-5 text-[#d6f54a]/70 group-hover/item:text-[#d6f54a] group-hover/item:scale-110 group-hover/item:drop-shadow-[0_0_8px_rgba(214,245,74,0.5)] transition-all duration-300 flex-shrink-0" />
                        <span className="text-[15px] font-medium text-gray-300 group-hover/item:text-white transition-colors duration-300">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>

              {/* FRP Quality & Build (Spans 12 cols, wide format) */}
              <ScrollReveal direction="up" delay={0.3} className="lg:col-span-12">
                <div className="bg-white rounded-2xl sm:rounded-[2rem] p-5 sm:p-8 md:p-10 border border-gray-100 shadow-sm">
                  <div className="flex flex-col gap-3 mb-10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5 text-[#012d1d]" />
                      </div>
                      <h3 className="text-2xl font-black text-gray-900 tracking-tight">Build Quality</h3>
                    </div>
                    <p className="text-gray-500 text-[15px] font-medium leading-relaxed max-w-2xl">
                      Engineered for the toughest farming conditions. Our fiber canopies ensure zero vibration and maximum longevity.
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    <div className="p-6 rounded-2xl bg-[#f9fafb] border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-colors">
                      <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center mb-4">
                        <Wrench className="w-5 h-5 text-gray-700" />
                      </div>
                      <span className="block text-[15px] font-bold text-gray-900 leading-snug">Heavy Duty<br/>Support Pipe</span>
                    </div>

                    <div className="p-6 rounded-2xl bg-[#f9fafb] border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-colors">
                      <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center mb-4">
                        <ShieldCheck className="w-5 h-5 text-gray-700" />
                      </div>
                      <span className="block text-[15px] font-bold text-gray-900 leading-snug">High-Strength<br/>Fibre Canopy</span>
                    </div>

                    <div className="p-6 rounded-2xl bg-[#f9fafb] border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-colors">
                      <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center mb-4">
                        <Settings className="w-5 h-5 text-gray-700" />
                      </div>
                      <span className="block text-[15px] font-bold text-gray-900 leading-snug">Interlocking Bolts<br/><span className="text-gray-500 font-semibold">(No Vibration)</span></span>
                    </div>

                    <div className="p-6 rounded-2xl bg-[#f9fafb] border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-colors">
                      <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center mb-4">
                        <CheckCircle2 className="w-5 h-5 text-gray-700" />
                      </div>
                      <span className="block text-[15px] font-bold text-gray-900 leading-snug">Guaranteed<br/>Precision Fitting</span>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            </div>


          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <section className="mt-[64px]">
              <ScrollReveal>
                <div className="divider-gold mb-[32px]" />
                <h2 className="text-headline-sm text-primary mb-[24px]">
                  More Tractor Fiber Hood Options
                </h2>
              </ScrollReveal>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[24px]">
                {relatedProducts.map((p) => (
                  <ScrollReveal key={p.id}>
                    <ProductCard product={p} />
                  </ScrollReveal>
                ))}
                
                <ScrollReveal>
                  <Link
                    href="/products"
                    className="group bg-white rounded-[32px] shadow-sm border border-gray-100/50 hover:shadow-lg transition-all duration-300 p-4 flex flex-col justify-between h-full relative w-full max-w-[420px] mx-auto md:max-w-none transform hover:-translate-y-1"
                  >
                    <div>
                      {/* Visual Stacked Cards Effect */}
                      <div className="relative aspect-[4/3] w-full bg-[#f8fbf9] rounded-[24px] overflow-hidden flex items-center justify-center mb-4 border border-gray-100 group-hover:bg-[#f2f7f4] transition-colors duration-300">
                        {/* Decorative background glow */}
                        <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-xl pointer-events-none" />
                        
                        <div className="relative w-20 h-20">
                          {/* Stacked Card 3 (Back) */}
                          <div className="absolute inset-0 bg-white border border-primary/5 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.02)] transform translate-x-4 -translate-y-3 rotate-6 group-hover:translate-x-6 group-hover:-translate-y-5 group-hover:rotate-12 transition-all duration-300" />
                          {/* Stacked Card 2 (Middle) */}
                          <div className="absolute inset-0 bg-white border border-primary/10 rounded-2xl shadow-[0_4px_12px_rgba(0,0,0,0.03)] transform -translate-x-2 -translate-y-2 -rotate-3 group-hover:-translate-x-3 group-hover:-translate-y-3 group-hover:-rotate-6 transition-all duration-300" />
                          {/* Stacked Card 1 (Front) */}
                          <div className="absolute inset-0 bg-gradient-to-br from-[#318664] to-[#225f46] border border-white/20 rounded-2xl flex flex-col items-center justify-center shadow-lg transform group-hover:scale-105 transition-transform duration-300">
                            <span className="text-[20px] font-black leading-none text-white">11+</span>
                            <span className="text-[10px] uppercase font-bold text-emerald-200 tracking-wider mt-1.5">Brands</span>
                          </div>
                        </div>
                      </div>

                      <div className="px-1 flex-grow flex flex-col justify-between">
                        <div>

                          {/* Title Row */}
                          <div className="flex justify-between items-baseline mb-1">
                            <h3 className="text-gray-900 text-[18px] md:text-[20px] font-bold tracking-tight w-full">
                              Explore All Options
                            </h3>
                          </div>

                          {/* Short Description */}
                          <p className="text-gray-500 text-[14px] leading-relaxed line-clamp-2 min-h-[40px] mt-1.5">
                            Custom heavy-duty fiber hoods & canopies for Swaraj, Mahindra, Sonalika, and all other major tractor brands.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pb-1">
                      <div className="w-full bg-[#18181b] hover:bg-black text-white py-3.5 rounded-2xl text-[14px] font-semibold text-center transition-all duration-200 shadow-sm hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 group-hover:gap-3 cursor-pointer">
                        <span>View All Brands</span>
                        <svg className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                        </svg>
                      </div>
                    </div>
                  </Link>
                </ScrollReveal>
              </div>
            </section>
          )}
          {/* ── Product-Specific Buying Guide & Key Highlights ── */}
          <ScrollReveal>
            <div className="mt-16 bg-gradient-to-br from-[#f0faf5] to-white border border-[#012d1d]/10 rounded-2xl p-5 sm:p-8 space-y-6">
              <div>
                <h2 className="text-[20px] sm:text-[22px] font-black text-[#012d1d] mb-3">
                  {product.name} — Factory Price, Fitment &amp; Specifications
                </h2>
                <p className="text-[14px] sm:text-[15px] text-gray-700 leading-relaxed mb-4">
                  {product.description}
                </p>
                <p className="text-[14px] text-gray-600 leading-relaxed">
                  Compatible across {product.compatibleModels.slice(0, 6).join(", ")}
                  {product.compatibleModels.length > 6 ? ` and other ${product.brand} models` : ""}, this {product.shortName} is dispatched directly from Katayayani Enterprises (Baghpat Road, Meerut) in {product.colorVariants.map((c) => c.name).join(", ")} factory-matched finishes. Every crate includes pre-drilled mild-steel U-pipes, anti-vibration rubber dampers, mounting hardware, and step-by-step installation guidance so local mechanics can bolt it onto original fender or axle points with zero welding.
                </p>
              </div>

              {product.features && product.features.length > 0 && (
                <div>
                  <h3 className="text-[16px] font-bold text-[#012d1d] mb-3">
                    Key Highlights for {product.brand} Operators
                  </h3>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {product.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-[14px] text-gray-700 bg-white/80 border border-emerald-900/10 rounded-xl px-3.5 py-2.5">
                        <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-2 border-t border-[#012d1d]/10 flex flex-wrap gap-2.5 text-[13px]">
                <span className="font-bold text-[#012d1d] py-1.5">Explore Related Hoods &amp; Guides:</span>
                <Link href="/products/punjabi-tractor-hood" className="px-3.5 py-1.5 rounded-full bg-white border border-gray-200 text-[#012d1d] font-semibold hover:border-[#012d1d] transition-colors">
                  Punjabi Tractor Hood Price
                </Link>
                <Link href="/products/tractor-fiber-chatri" className="px-3.5 py-1.5 rounded-full bg-white border border-gray-200 text-[#012d1d] font-semibold hover:border-[#012d1d] transition-colors">
                  Tractor Fiber Chatri Price
                </Link>
                <Link href="/products/tractor-u-pipe-and-fiber-hood" className="px-3.5 py-1.5 rounded-full bg-white border border-gray-200 text-[#012d1d] font-semibold hover:border-[#012d1d] transition-colors">
                  Tractor U-Pipe &amp; Fiber Hood Combo
                </Link>
                <Link href="/blogs/how-to-install-fiber-hood-on-tractor" className="px-3.5 py-1.5 rounded-full bg-white border border-gray-200 text-[#012d1d] font-semibold hover:border-[#012d1d] transition-colors">
                  Installation &amp; Fitting Guide
                </Link>
              </div>
            </div>

            {/* ── Model-Specific SEO FAQ ── */}
            <div className="mt-6 bg-white border border-[#012d1d]/10 rounded-2xl p-5 sm:p-8">
              <h2 className="text-[18px] font-black text-[#012d1d] mb-5">
                Frequently Asked Questions — {product.shortName}
              </h2>
              <div className="space-y-5">
                <div>
                  <h3 className="text-[15px] font-bold text-[#012d1d] mb-1">
                    What is the {product.shortName} factory price in India?
                  </h3>
                  <p className="text-[14px] text-gray-600">
                    The factory-direct price for {product.name} starts at ₹14,500 (inclusive of 5% GST) vs. ₹19,500 typical retail dealer rates. Call{" "}
                    <a href="tel:+919358273054" className="text-[#012d1d] font-bold hover:underline">+91-9358273054</a>{" "}
                    for exact accessory configuration and bulk dealer quotes.
                  </p>
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#012d1d] mb-1">
                    Which tractor models does {product.shortName} fit?
                  </h3>
                  <p className="text-[14px] text-gray-600">
                    This canopy is precision-drilled for {product.compatibleModels.slice(0, 5).join(", ")}
                    {product.compatibleModels.length > 5 ? ` and ${product.compatibleModels.length - 5}+ more ${product.brand} models` : ""}. Available in{" "}
                    {product.colorVariants.map((c) => c.name).join(", ")} factory-matched finishes.
                  </p>
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#012d1d] mb-1">
                    How long does pan-India delivery and fitting take?
                  </h3>
                  <p className="text-[14px] text-gray-600">
                    Orders dispatch from our Meerut factory within 1–3 business days, with Express delivery in 3–5 business days and Standard transport delivery in 10–12 business days across India. Every kit ships with matching MS U-pipes, anti-vibration bolts, and step-by-step video support.
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </main>
      <Footer />
      <FloatingActions />
      
      {/* Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 w-full max-w-full bg-white border-t border-gray-200 p-2 sm:p-2.5 z-[100] flex gap-2 sm:gap-2.5 shadow-[0_-4px_12px_rgba(0,0,0,0.05)] box-border">
        <Link
          href={`https://wa.me/919358273054?text=${whatsappMessage}`}
          target="_blank"
          className="flex-1 flex items-center justify-center bg-white border border-gray-300 text-gray-900 font-bold rounded-lg py-2.5 hover:bg-gray-50 transition text-sm sm:text-base text-center"
        >
          Add to cart
        </Link>
        <Link
          href={`/checkout?product=${product.slug}`}
          className="flex-1 flex flex-col items-center justify-center bg-[#FFC200] text-gray-900 font-bold rounded-lg py-1.5 hover:bg-[#F0B600] transition shadow-sm text-center"
        >
          <span className="text-xs sm:text-sm">Buy now</span>
          <span className="text-[10px] sm:text-[11px] leading-tight">at ₹14,500</span>
        </Link>
      </div>
      
      {isLightboxOpen && (
        <div
          className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex flex-col justify-between select-none animate-in fade-in duration-300"
          onClick={() => setIsLightboxOpen(false)}
        >
            {/* Header: Zoom and Close Controls */}
            <div 
              className="flex justify-between items-center p-4 md:p-6 bg-gradient-to-b from-black/60 to-transparent absolute top-0 left-0 right-0 z-30"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-white text-body-md font-medium px-4 py-2 rounded-lg bg-black/25 backdrop-blur-sm border border-white/5">
                Image {selectedImage + 1} of {allMedia.length}
              </div>
              <div className="flex items-center gap-2 md:gap-4">
                <button
                  onClick={handleZoomOut}
                  disabled={lightboxScale <= 1}
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                  title="Zoom Out"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12h-15" />
                  </svg>
                </button>
                
                <span className="text-white text-label-md min-w-[50px] text-center bg-black/30 px-2.5 py-1 rounded-md border border-white/5">
                  {Math.round(lightboxScale * 100)}%
                </span>

                <button
                  onClick={handleZoomIn}
                  disabled={lightboxScale >= 4}
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                  title="Zoom In"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                </button>

                <button
                  onClick={handleResetZoom}
                  disabled={lightboxScale === 1 && lightboxPosition.x === 0 && lightboxPosition.y === 0}
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                  title="Reset Zoom"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 9V4.5M9 9H4.5M9 9L3 3m12 6V4.5M15 9h4.5M15 9l6-6m-6 12v4.5m0-4.5h4.5m-4.5 0l6 6M9 15v4.5M9 15H4.5m4.5 0L3 21" />
                  </svg>
                </button>

                <div className="w-px h-6 bg-white/10 mx-1" />

                <button
                  onClick={() => setIsLightboxOpen(false)}
                  className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/35 text-white flex items-center justify-center transition-colors cursor-pointer"
                  title="Close Lightbox"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Navigation Arrows */}
            {allMedia.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrev(e);
                    handleResetZoom();
                  }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/40 hover:bg-black/60 text-white border border-white/10 flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95 z-30"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNext(e);
                    handleResetZoom();
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/40 hover:bg-black/60 text-white border border-white/10 flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95 z-30"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            {/* Main Interactive Zoomable Image Area */}
            <div 
              className="flex-grow w-full h-full flex items-center justify-center overflow-hidden p-4 md:p-8"
              onClick={() => setIsLightboxOpen(false)}
            >
              <div 
                className="relative w-full max-w-5xl h-[70vh] flex items-center justify-center"
                onClick={(e) => e.stopPropagation()}
              >
                <div
                  style={{
                    transform: `scale(${lightboxScale})`,
                    transition: "transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)"
                  }}
                  className="w-full h-full relative flex items-center justify-center"
                  onDoubleClick={() => {
                    if (lightboxScale > 1) {
                      handleResetZoom();
                    } else {
                      setLightboxScale(2.5);
                    }
                  }}
                >
                  {allMedia[selectedImage]?.type === 'image' ? (
                  <Image
                    src={allMedia[selectedImage].data.src ?? "/placeholder.jpg"}
                    alt={allMedia[selectedImage].data.alt ?? product.name}
                    fill
                    className="object-contain pointer-events-none"
                    sizes="100vw"
                    unoptimized={isExternalUnconfiguredHost(allMedia[selectedImage].data.src ?? "")}
                    priority
                  />
                  ) : allMedia[selectedImage]?.data.kind === 'youtube' ? (
                    <div className="w-full h-full max-w-4xl mx-auto flex items-center justify-center">
                      <iframe
                        width="100%"
                        height="80%"
                        src={`https://www.youtube.com/embed/${allMedia[selectedImage]?.data.videoId}?autoplay=1`}
                        title="YouTube video player"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full aspect-video"
                      ></iframe>
                    </div>
                  ) : allMedia[selectedImage]?.data.kind === 'instagram' ? (
                    <div className="w-full h-full max-w-[420px] mx-auto flex items-center justify-center">
                      <iframe
                        src={`https://www.instagram.com/reel/${allMedia[selectedImage]?.data.reelId}/embed/`}
                        title={`${product.name} Instagram Reel`}
                        frameBorder="0"
                        scrolling="no"
                        allowFullScreen
                        className="w-full h-[80vh] max-h-[680px] rounded-2xl bg-white border-0"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-full max-w-4xl mx-auto flex items-center justify-center">
                      <video
                        src={allMedia[selectedImage]?.data.url}
                        controls
                        autoPlay
                        playsInline
                        className="w-full max-h-[80vh] aspect-video bg-black rounded-xl"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Caption and Hints */}
            <div 
              className="p-6 text-center bg-gradient-to-t from-black/80 to-transparent text-white relative z-30"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="text-body-md font-semibold mb-2">
                {allMedia[selectedImage]?.type === 'image' ? (allMedia[selectedImage].data.alt ?? product.name) : `Video: ${product.name}`}
              </p>
              <p className="text-label-sm text-gray-400">
                Tip: Double-click to zoom in/out.
              </p>
            </div>
          </div>
        )}
    </>
  );
}
