"use client";

import Link from "next/link";
import { ChevronDown, ChevronUp, Phone, MessageCircle, MapPin, Truck, Award } from "lucide-react";
import { useState } from "react";

// ─── FAQ DATA — Manufacturer, Delivery, Material & Wholesale Info Only (Zero Brand/Model Cannibalization) ─
const faqData = [
  {
    question: "How does Katayayani Enterprises manufacture tractor fiber hoods?",
    answer:
      "Every canopy at Katayayani Enterprises in Meerut is hand-laid using virgin isophthalic resin, multi-axial fiberglass matting, UV-stabilized automotive PU gelcoat, and heavy-gauge mild-steel U-pipe pillars with anti-vibration rubber bushes.",
  },
  {
    question: "What is the difference between a tractor fiber hood, punjabi hood, and fiber chatri?",
    answer:
      "All three refer to rigid FRP (Fiber Reinforced Plastic) tractor roof canopies. A Punjabi hood features heavy-duty double U-pipe styling popular for heavy haulage, while a fiber chatri often features an insulated down-ceiling inner roof finish.",
  },
  {
    question: "Is home delivery available across India?",
    answer:
      "Yes! Katayayani Enterprises dispatches directly from Meerut within 1–3 business days to Punjab, Haryana, UP, Gujarat, Maharashtra, Rajasthan, MP, AP, Telangana, Karnataka, Tamil Nadu, and all other states (Express 3–5 business days, Standard 10–12 business days).",
  },
  {
    question: "Do these canopies require welding or cutting during installation?",
    answer:
      "No. Every hood ships as a complete bolt-on kit with custom fender mounting brackets (chimtas), heavy MS U-pipes, rubber damping pads, and interlocking hardware, backed by video call support if needed.",
  },
  {
    question: "Where is the Katayayani Enterprises factory located?",
    answer:
      "Our manufacturing unit is at 30,9A, Tirupati Complex Wali Gali, Baghpat Road, Sabun Godam, Meerut, Uttar Pradesh — 250002, India (GSTIN: 09BGDPS3254A1ZL, IEC: BGDPS3254A). Call +91-9358273054 for factory visits or wholesale dealer rates.",
  },
];

// ─── BRAND MODEL DATA (Direct links to exact model product pages) ─────────────
const brandModels = [
  {
    brand: "Swaraj",
    keyword: "Swaraj Fiber Hoods",
    slug: "swaraj-frp-canopy",
    models: [
      { label: "Swaraj 744 FE", href: "/products/swaraj-744-fiber-hood" },
      { label: "Swaraj 855 FE", href: "/products/swaraj-855-fiber-hood" },
      { label: "Swaraj Fan & LED Hood", href: "/products/swaraj-tractor-fiber-hood-with-fan-and-led-lights" },
      { label: "All Swaraj Models", href: "/products/swaraj-frp-canopy" },
    ],
  },
  {
    brand: "Mahindra",
    keyword: "Mahindra Fiber Hoods",
    slug: "mahindra-frp-canopy",
    models: [
      { label: "Mahindra 575 DI", href: "/products/mahindra-575-fiber-hood" },
      { label: "Mahindra 475 DI", href: "/products/mahindra-475-fiber-hood" },
      { label: "Mahindra 275 DI", href: "/products/mahindra-275-fiber-hood" },
      { label: "Mahindra Arjun Novo", href: "/products/mahindra-arjun-novo-fiber-hood" },
    ],
  },
  {
    brand: "Sonalika",
    keyword: "Sonalika Fiber Hoods",
    slug: "sonalika-frp-canopy",
    models: [
      { label: "Sonalika DI 750 III", href: "/products/sonalika-di-750-fiber-hood" },
      { label: "Sonalika Tiger 50/55", href: "/products/sonalika-tiger-fiber-hood" },
      { label: "All Sonalika Models", href: "/products/sonalika-frp-canopy" },
    ],
  },
  {
    brand: "Massey Ferguson",
    keyword: "Massey Fiber Hoods",
    slug: "massey-ferguson-frp-canopy",
    models: [
      { label: "Massey 241 DI", href: "/products/massey-241-fiber-hood" },
      { label: "Massey 1035 DI", href: "/products/massey-1035-fiber-hood" },
      { label: "All Massey Models", href: "/products/massey-ferguson-frp-canopy" },
    ],
  },
  {
    brand: "John Deere",
    keyword: "John Deere Fiber Hoods",
    slug: "john-deere-frp-canopy",
    models: [
      { label: "John Deere 5050D", href: "/products/john-deere-5050d-fiber-hood" },
      { label: "John Deere 5310", href: "/products/john-deere-5310-fiber-hood" },
      { label: "All John Deere Models", href: "/products/john-deere-frp-canopy" },
    ],
  },
  {
    brand: "New Holland",
    keyword: "New Holland Fiber Hoods",
    slug: "new-holland-frp-canopy",
    models: [
      { label: "New Holland 3630 TX", href: "/products/new-holland-3630-fiber-hood" },
      { label: "All New Holland Models", href: "/products/new-holland-frp-canopy" },
    ],
  },
  {
    brand: "Eicher",
    keyword: "Eicher Fiber Hoods",
    slug: "eicher-frp-canopy",
    models: [
      { label: "Eicher 380 / 485", href: "/products/eicher-380-fiber-hood" },
      { label: "All Eicher Models", href: "/products/eicher-frp-canopy" },
    ],
  },
  {
    brand: "Farmtrac & More",
    keyword: "Multi-Brand Fiber Hoods",
    slug: "farmtrac-frp-canopy",
    models: [
      { label: "Farmtrac 60 / 45", href: "/products/farmtrac-frp-canopy" },
      { label: "Digitrac, ACE & Ford", href: "/products/digitrac-ace-ford-tractor-fiber-hood" },
      { label: "Powertrac Canopies", href: "/products/powertrac-frp-canopy" },
      { label: "Solis Tractor Canopies", href: "/products/solis-frp-canopy" },
      { label: "Deutz Fahr Canopies", href: "/products/deutz-fahr-frp-canopy" },
    ],
  },
];

// ─── FAQ ACCORDION ───────────────────────────────────────────────────────────
function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-gray-100 last:border-0">
      <button
        className="w-full flex items-start justify-between gap-4 py-5 text-left group min-h-[48px]"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={open ? `Collapse answer for: ${q}` : `Expand answer for: ${q}`}
      >
        <span className="text-[14px] md:text-[15px] font-semibold text-[#012d1d] leading-snug group-hover:text-[#104e33] transition-colors">
          {q}
        </span>
        <span className="shrink-0 mt-0.5 text-[#012d1d]/60 group-hover:text-[#012d1d] transition-colors">
          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </span>
      </button>
      {open && (
        <p className="pb-5 text-[13px] md:text-[14px] text-gray-500 leading-relaxed pr-6">
          {a}
        </p>
      )}
    </div>
  );
}

// ─── MAIN EXPORT ─────────────────────────────────────────────────────────────
export default function HomepageSEOContent() {
  // FAQ JSON-LD — unlocks Google Featured Snippets (Position 0)
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqData.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* ════════════════════════════════════════════════════════════
          SECTION A — H1 + INTRO (invisible to casual users, visible to Google)
          Placed inside a clean contained block at the page bottom
          ════════════════════════════════════════════════════════════ */}
      <section className="bg-[#f8faf9] border-t border-[#012d1d]/8 py-16 md:py-20">
        <div className="max-w-[1280px] mx-auto px-6">

          {/* ── Top header ── */}
          <div className="text-center max-w-[720px] mx-auto mb-14">
            <div className="inline-flex items-center gap-2 bg-[#012d1d]/5 text-[#012d1d] text-[11px] font-bold uppercase tracking-[0.18em] px-4 py-2 rounded-full mb-5">
              <Award size={13} />
              India's #1 Tractor Fiber Hood Manufacturer
            </div>
            <h2 className="text-[28px] md:text-[38px] font-black text-[#012d1d] leading-tight mb-4">
              Factory-Direct FRP Canopies Engineered in Meerut
            </h2>
            <p className="text-[24px] md:text-[20px] font-semibold text-[#795900] mb-5">
              Heavy-Duty Fiberglass · Custom Model Brackets · Pan-India Dispatch
            </p>
            <p className="text-[15px] text-gray-600 leading-relaxed">
              <strong>Katayayani Enterprises</strong> (Baghpat Road, Meerut UP) designs and fabricates UV-coated FRP tractor roofs, mounting U-pipes, and accessories in-house. Select your exact tractor brand or model below to view dedicated specs, photos, and factory pricing.
            </p>
            {/* CTA row */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-7">
              <a
                href="tel:+919358273054"
                className="inline-flex items-center justify-center gap-2 bg-[#012d1d] text-white font-bold px-7 py-3.5 rounded-full hover:bg-[#104e33] transition-all shadow-md text-[14px]"
              >
                <Phone size={16} />
                Call for Price: +91-9358273054
              </a>
              <a
                href="https://wa.me/919358273054?text=Hello%20Katayayani%20Enterprises%2C%0A%0AI%20am%20interested%20in%20exploring%20your%20premium%20tractor%20fiber%20hoods.%20Could%20you%20please%20share%20your%20latest%20catalog%20and%20pricing%20details%3F%0A%0AThank%20you!"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#25D366] text-[#012d1d] font-bold px-7 py-3.5 rounded-full hover:bg-[#1da851] hover:text-white transition-all shadow-md text-[14px]"
              >
                <MessageCircle size={16} />
                WhatsApp Us
              </a>
            </div>
            {/* Trust badges */}
            <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 mt-6 text-[12px] text-gray-500 font-medium">
              <span className="flex items-center gap-1.5"><Truck size={12} className="text-[#012d1d]" /> Home Delivery India</span>
              <span className="flex items-center gap-1.5"><Award size={12} className="text-[#012d1d]" /> Factory Direct Price</span>
              <span className="flex items-center gap-1.5"><MapPin size={12} className="text-[#012d1d]" /> Meerut, Uttar Pradesh</span>
            </div>
          </div>

          {/* ── Brand × Model Grid ── */}
          <div className="mb-14">
            <h2 className="text-[18px] md:text-[22px] font-black text-[#012d1d] text-center mb-2">
              Fiber Hood Price — Brand Wise
            </h2>
            <p className="text-center text-[13px] text-gray-500 mb-8">
              Click your tractor brand to view models &amp; get the best price
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {brandModels.map((b) => (
                <div
                  key={b.slug}
                  className="bg-white border border-gray-100 rounded-xl p-4 hover:border-[#012d1d]/25 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#795900] mb-1.5 leading-tight">
                      {b.keyword}
                    </div>
                    <Link
                      href={`/products/${b.slug}`}
                      className="block text-[15px] font-black text-[#012d1d] mb-2.5 hover:text-[#104e33] transition-colors leading-tight"
                    >
                      {b.brand} Fiber Hood
                    </Link>
                    <ul className="space-y-1.5 mb-3">
                      {b.models.map((m) => (
                        <li key={m.href} className="text-[12px] flex items-center gap-1.5">
                          <span className="w-1 h-1 rounded-full bg-[#795900] shrink-0" />
                          <Link
                            href={m.href}
                            className="text-gray-600 hover:text-[#012d1d] hover:underline font-medium"
                          >
                            {m.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    href={`/products/${b.slug}`}
                    className="text-[11px] font-bold text-[#795900] hover:text-[#012d1d] transition-colors"
                  >
                    View {b.brand} Models →
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* ── About Section (Factory Quality & Engineering Focus — No Model Cannibalization) ── */}
          <div className="bg-white rounded-2xl border border-gray-100 p-8 mb-14 shadow-sm">
            <h2 className="text-[20px] md:text-[24px] font-black text-[#012d1d] mb-5">
              About Katayayani Enterprises — FRP Tractor Canopy Manufacturing
            </h2>
            <div className="text-[14px] text-gray-600 leading-relaxed space-y-4 max-w-[900px]">
              <p>
                <strong>Katayayani Enterprises</strong> is a dedicated manufacturer of rigid Fiber Reinforced Plastic (FRP) tractor roofs based in{" "}
                <strong>Meerut, Uttar Pradesh</strong> (GSTIN: 09BGDPS3254A1ZL, IEC: BGDPS3254A), supplying farmers, tractor workshops, and agricultural dealers across India since 2010.
              </p>
              <p>
                Unlike roadside cloth covers or thin recycled-plastic shells, our canopies are molded with virgin isophthalic resin, multi-axial fiberglass matting, UV-stabilized automotive PU gelcoat, and reinforced mild-steel U-pipes so they withstand 45°C summer sun, monsoon downpours, and heavy field vibration without cracking or fading.
              </p>
              <p>
                Choose your exact tractor brand or style from our dedicated model catalog — including heavy double-pipe Punjabi hoods, insulated down-ceiling chatris, and full U-pipe mounting bundles — and order factory-direct with pan-India doorstep delivery and Cash on Delivery support.
              </p>
            </div>
          </div>

          {/* ── Top Searched Tractor Fiber Hoods (Internal Links for SEO) ── */}
          <div className="mb-14">
            <h2 className="text-[18px] md:text-[22px] font-black text-[#012d1d] text-center mb-6">
              Top Searched Tractor Fiber Hoods &amp; Prices
            </h2>
            <div className="flex flex-wrap justify-center gap-3 max-w-[1000px] mx-auto">
              <Link href="/products/punjabi-tractor-hood" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Punjabi Tractor Hood Price</Link>
              <Link href="/products/tractor-fiber-chatri" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Tractor Fiber Chatri Price</Link>
              <Link href="/products/tractor-u-pipe-and-fiber-hood" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Tractor U-Pipe &amp; Fiber Hood</Link>
              <Link href="/products/swaraj-744-fiber-hood" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Swaraj 744 Fiber Hood Price</Link>
              <Link href="/products/mahindra-frp-canopy" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Mahindra Tractor Fiber Hood Price</Link>
              <Link href="/products/mahindra-275-fiber-hood" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Mahindra 275 Fiber Hood Price</Link>
              <Link href="/products/sonalika-di-750-fiber-hood" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Sonalika Tractor Fiber Hood Price</Link>
              <Link href="/products/swaraj-855-fiber-hood" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Swaraj 855 Fiber Hood Price</Link>
              <Link href="/products/massey-241-fiber-hood" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Massey 241 Fiber Hood Price</Link>
              <Link href="/products/john-deere-5050d-fiber-hood" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">John Deere 5050D Fiber Hood</Link>
              <Link href="/products/new-holland-3630-fiber-hood" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">New Holland 3630 Fiber Hood</Link>
              <Link href="/products/digitrac-ace-ford-tractor-fiber-hood" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Digitrac &amp; ACE Fiber Hood</Link>
              <Link href="/products/heavy-duty-double-pipe-tractor-punjabi-hood-fiber-roof-canopy" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Double Pipe Punjabi Hood</Link>
              <Link href="/products/swaraj-tractor-fiber-hood-with-fan-and-led-lights" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Swaraj Fiber Hood with Fan &amp; LED</Link>
              <Link href="/products/tractor-music-system-fiber-hood-dj-canopy-punjabi-chatri" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Music System DJ Fiber Hood</Link>
              <Link href="/products/universal-tractor-fiber-hood-roof-canopy-chatri-punjabi-hood" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Universal Tractor Roof Canopy</Link>
            </div>
          </div>

          {/* ── Price Guides & Installation Articles (Direct 1-click links for Googlebot) ── */}
          <div className="mb-14">
            <h2 className="text-[18px] md:text-[22px] font-black text-[#012d1d] text-center mb-2">
              Tractor Fiber Hood Price Lists, Comparisons &amp; Fitting Guides
            </h2>
            <p className="text-center text-[13px] text-gray-500 mb-6">
              Read detailed buyer guides from our Meerut factory team
            </p>
            <div className="flex flex-wrap justify-center gap-3 max-w-[1000px] mx-auto">
              <Link href="/blogs" className="bg-[#012d1d] text-white text-[13px] font-semibold px-4 py-2 rounded-full hover:bg-[#104e33] transition-all shadow-sm">All Tractor Hood Guides</Link>
              <Link href="/blogs/punjabi-tractor-hood-price-vs-fiber-chatri-india-guide" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Punjabi Hood vs Fiber Chatri Guide</Link>
              <Link href="/blogs/how-to-install-fiber-hood-on-tractor" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">How to Install Tractor Fiber Hood</Link>
              <Link href="/blogs/tractor-u-pipe-fiber-hood-accessories-fan-repair-guide" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">U-Pipe, Fan &amp; Repair Guide</Link>
              <Link href="/blogs/massey-241-farmtrac-eicher-new-holland-3630-fiber-hood-price" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Massey 241, NH 3630 &amp; JD Price List</Link>
              <Link href="/blogs/tractor-fiber-hood-prices-in-india-andhra-pradesh-tamil-nadu-karnataka" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">AP, TN &amp; Karnataka Hood Prices</Link>
              <Link href="/blogs/best-tractor-fiber-hood-manufacturer-in-meerut-india-price-list" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Meerut Factory 2026 Price List</Link>
              <Link href="/blogs/best-tractor-fiber-hood-price-india" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">India Fiber Hood Price Guide</Link>
              <Link href="/blogs/best-fiber-hood-manufacturer-india" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Best FRP Hood Manufacturer</Link>
              <Link href="/blogs/top-tractor-fiber-hood-exporter-india-katayayani-enterprises" className="bg-white border border-gray-200 text-[#012d1d] text-[13px] font-semibold px-4 py-2 rounded-full hover:border-[#012d1d] hover:bg-[#f8faf9] transition-all shadow-sm">Tractor Hood Exporter India</Link>
            </div>
          </div>

          {/* ── FAQ Section ── */}
          <div>
            <h2 className="text-[20px] md:text-[24px] font-black text-[#012d1d] text-center mb-2">
              Tractor Fiber Hood — Frequently Asked Questions
            </h2>
            <p className="text-center text-[13px] text-gray-500 mb-8">
              Everything you need to know about Punjabi Hood Price, Fiber Chatri &amp; More
            </p>

            <div className="bg-white border border-gray-100 rounded-2xl px-6 md:px-8 shadow-sm max-w-[860px] mx-auto">
              {faqData.map((f, i) => (
                <FaqItem key={i} q={f.question} a={f.answer} />
              ))}
            </div>

            <div className="text-center mt-8">
              <a
                href="tel:+919358273054"
                className="inline-flex items-center gap-2 bg-[#012d1d] text-white font-bold px-8 py-4 rounded-full hover:bg-[#104e33] transition-all shadow-md text-[14px]"
              >
                <Phone size={16} />
                Have more questions? Call: +91-9358273054
              </a>
            </div>
          </div>

        </div>
      </section>
    </>
  );
}
