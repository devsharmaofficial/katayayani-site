"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { upload } from "@vercel/blob/client";
import Link from "next/link";
import {
  ImagePlus,
  Video,
  Trash2,
  Star,
  ArrowLeft,
  ArrowRight,
  Search,
  ExternalLink,
  RotateCcw,
  Check,
  Loader2,
  Link2,
  Upload,
  AlertCircle,
} from "lucide-react";

interface ProductSummary {
  slug: string;
  name: string;
  fullName: string;
  brand: string;
  imageCount: number;
  videoCount: number;
  thumbnail: string;
  customized: boolean;
}

interface MediaItem {
  id: string;
  productSlug: string;
  type: "image" | "video";
  url: string;
  alt: string;
  sortOrder: number;
  isPrimary: boolean;
  isDefault: boolean;
}

function extractYouTubeId(url: string): string | null {
  if (url.includes("/shorts/")) {
    return url.split("/shorts/")[1].split("?")[0] || null;
  }
  if (url.includes("watch?v=")) {
    return url.split("watch?v=")[1].split("&")[0] || null;
  }
  if (url.includes("youtu.be/")) {
    return url.split("youtu.be/")[1].split("?")[0] || null;
  }
  return null;
}

function extractInstagramReelId(url: string): string | null {
  const match = url.match(/instagram\.com\/(?:reel|reels|p)\/([A-Za-z0-9_-]+)/i);
  return match ? match[1] : null;
}

export default function ProductMediaManager({
  initialProducts,
  blobConfigured,
}: {
  initialProducts: ProductSummary[];
  blobConfigured: boolean;
}) {
  const [products, setProducts] = useState<ProductSummary[]>(initialProducts);
  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialProducts[0]?.slug || ""
  );
  const [search, setSearch] = useState("");
  const [brandFilter, setBrandFilter] = useState("All");

  const [items, setItems] = useState<MediaItem[]>([]);
  const [customized, setCustomized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState<string>("");

  const [makeUploadPrimary, setMakeUploadPrimary] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [imageAltInput, setImageAltInput] = useState("");
  const [videoUrlInput, setVideoUrlInput] = useState("");
  const [editingAltId, setEditingAltId] = useState<string | null>(null);
  const [editingAltText, setEditingAltText] = useState("");

  const brands = useMemo(() => {
    const set = new Set(products.map((p) => p.brand));
    return ["All", ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesBrand = brandFilter === "All" || p.brand === brandFilter;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.fullName.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q);
      return matchesBrand && matchesSearch;
    });
  }, [products, search, brandFilter]);

  const selectedProduct = useMemo(
    () => products.find((p) => p.slug === selectedSlug) || products[0],
    [products, selectedSlug]
  );

  const imageItems = useMemo(
    () =>
      items
        .filter((i) => i.type === "image")
        .sort(
          (a, b) =>
            Number(b.isPrimary) - Number(a.isPrimary) ||
            a.sortOrder - b.sortOrder
        ),
    [items]
  );

  const videoItems = useMemo(
    () =>
      items
        .filter((i) => i.type === "video")
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [items]
  );

  const syncSidebarStats = useCallback(
    (slug: string, nextItems: MediaItem[], isCustom: boolean) => {
      const imgs = nextItems.filter((i) => i.type === "image");
      const vids = nextItems.filter((i) => i.type === "video");
      const primary = imgs.find((i) => i.isPrimary) || imgs[0];
      setProducts((prev) =>
        prev.map((p) =>
          p.slug === slug
            ? {
                ...p,
                imageCount: imgs.length,
                videoCount: vids.length,
                thumbnail: primary?.url || p.thumbnail,
                customized: isCustom,
              }
            : p
        )
      );
    },
    []
  );

  const loadProductMedia = useCallback(async (slug: string) => {
    if (!slug) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/admin/media?slug=${encodeURIComponent(slug)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load media");
      setItems(data.items || []);
      setCustomized(Boolean(data.customized));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load media");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProductMedia(selectedSlug);
  }, [selectedSlug, loadProductMedia]);

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3500);
  };

  const postMediaAction = async (payload: Record<string, unknown>, msg: string) => {
    setSaving(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");
      setItems(data.items || []);
      setCustomized(Boolean(data.customized));
      syncSidebarStats(
        String(payload.productSlug),
        data.items || [],
        Boolean(data.customized)
      );
      showSuccess(msg);
      return true;
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Action failed");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const uploadFileToStorage = async (
    file: File,
    type: "image" | "video"
  ): Promise<string> => {
    // Use direct Vercel Blob client upload when configured (supports large videos up to 100MB)
    if (blobConfigured) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-");
      const blob = await upload(
        `products/${selectedSlug}/${Date.now()}-${safeName}`,
        file,
        {
          access: "public",
          handleUploadUrl: "/api/admin/media/blob-upload",
          onUploadProgress: (progress) => {
            setUploadStatus(
              `Uploading ${type} (${Math.round(progress.percentage)}%)...`
            );
          },
        }
      );
      return blob.url;
    }

    // Fallback to server upload endpoint (works in local dev)
    setUploadStatus(`Uploading ${file.name}...`);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("productSlug", selectedSlug);

    const res = await fetch("/api/admin/media/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Upload failed");
    return data.url;
  };

  const handleFileSelection = async (
    fileList: FileList | null,
    type: "image" | "video"
  ) => {
    if (!fileList || fileList.length === 0 || !selectedProduct) return;
    setErrorMsg("");
    setSaving(true);

    try {
      const files = Array.from(fileList);
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setUploadStatus(`Uploading ${i + 1}/${files.length}: ${file.name}...`);
        const url = await uploadFileToStorage(file, type);
        const defaultAlt =
          type === "image"
            ? `${selectedProduct.fullName} - Photo ${imageItems.length + i + 1}`
            : `${selectedProduct.name} Video ${videoItems.length + i + 1}`;

        await postMediaAction(
          {
            action: "add",
            productSlug: selectedSlug,
            type,
            url,
            alt: defaultAlt,
            makePrimary: type === "image" && makeUploadPrimary && i === 0,
          },
          `${type === "image" ? "Photo" : "Video"} uploaded and published!`
        );
      }
      setMakeUploadPrimary(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadStatus("");
      setSaving(false);
    }
  };

  const handleAddByUrl = async (type: "image" | "video") => {
    const rawUrl = (type === "image" ? imageUrlInput : videoUrlInput).trim();
    if (!rawUrl || !selectedProduct) return;

    const ok = await postMediaAction(
      {
        action: "add",
        productSlug: selectedSlug,
        type,
        url: rawUrl,
        alt:
          type === "image"
            ? imageAltInput.trim() || `${selectedProduct.fullName} Photo`
            : `${selectedProduct.name} Video`,
        makePrimary: type === "image" && makeUploadPrimary,
      },
      `${type === "image" ? "Photo URL" : "Video URL"} added!`
    );

    if (ok) {
      if (type === "image") {
        setImageUrlInput("");
        setImageAltInput("");
        setMakeUploadPrimary(false);
      } else {
        setVideoUrlInput("");
      }
    }
  };

  const handleMove = async (
    list: MediaItem[],
    index: number,
    delta: -1 | 1,
    type: "image" | "video"
  ) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const reordered = [...list];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);

    await postMediaAction(
      {
        action: "reorder",
        productSlug: selectedSlug,
        type,
        orderedIds: reordered.map((i) => i.id),
      },
      "Order updated!"
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-gray-900">
            Product Photos &amp; Videos Manager
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Upload, reorder, set cover photos, edit SEO alt text, or add YouTube / MP4 videos for any tractor hood product. Changes publish live immediately.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span
            className={`px-3 py-1.5 rounded-full border ${
              blobConfigured
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-amber-50 text-amber-800 border-amber-200"
            }`}
          >
            {blobConfigured
              ? "Cloud Media Storage Connected (Vercel Blob)"
              : "Local Media Mode (public/uploads)"}
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-semibold">
          <Check className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: Product Picker */}
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products (Swaraj, Punjabi, 744...)"
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-600 outline-none"
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {brands.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBrandFilter(b)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                    brandFilter === b
                      ? "bg-[#012d1d] text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[640px] overflow-y-auto divide-y divide-gray-100">
            {filteredProducts.map((p) => {
              const active = p.slug === selectedSlug;
              return (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => setSelectedSlug(p.slug)}
                  className={`w-full text-left p-3.5 flex items-center gap-3 transition-colors ${
                    active ? "bg-emerald-50/80" : "hover:bg-gray-50"
                  }`}
                >
                  <img
                    src={p.thumbnail}
                    alt={p.name}
                    className="w-12 h-12 rounded-xl object-cover bg-gray-100 border border-gray-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold uppercase text-emerald-700">
                        {p.brand}
                      </span>
                      {p.customized && (
                        <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">
                          Custom
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-sm font-bold truncate ${
                        active ? "text-[#012d1d]" : "text-gray-900"
                      }`}
                    >
                      {p.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {p.imageCount} photos · {p.videoCount} videos
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Workspace: Selected Product Media */}
        <section className="lg:col-span-8 space-y-6">
          {selectedProduct && (
            <>
              {/* Product Header */}
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    {selectedProduct.brand} · {customized ? "Customized Media" : "Default Media"}
                  </span>
                  <h3 className="text-xl font-black text-gray-900 mt-0.5">
                    {selectedProduct.fullName}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">/products/{selectedProduct.slug}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/products/${selectedProduct.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-800 hover:bg-gray-50"
                  >
                    View Live Page <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                  {customized && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => {
                        if (
                          confirm(
                            "Reset this product back to its built-in default photos and videos?"
                          )
                        ) {
                          postMediaAction(
                            { action: "reset", productSlug: selectedSlug },
                            "Restored default photos and videos."
                          );
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
                    </button>
                  )}
                </div>
              </div>

              {loading ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-12 flex items-center justify-center gap-2 text-gray-500">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Loading product media...</span>
                </div>
              ) : (
                <>
                  {/* PHOTOS SECTION */}
                  <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h4 className="text-lg font-black text-gray-900 flex items-center gap-2">
                          <ImagePlus className="w-5 h-5 text-emerald-700" />
                          Product Photos ({imageItems.length})
                        </h4>
                        <p className="text-xs text-gray-500">
                          First/Cover photo appears on product cards, homepage slider &amp; Google rich snippets.
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#012d1d] hover:bg-[#024a30] text-white text-sm font-bold cursor-pointer transition-colors shrink-0">
                        <Upload className="w-4 h-4" />
                        <span>Upload Photos</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                          multiple
                          disabled={saving}
                          onChange={(e) => {
                            handleFileSelection(e.target.files, "image");
                            e.currentTarget.value = "";
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* Upload options + Paste URL */}
                    <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-200/80 space-y-3">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={makeUploadPrimary}
                          onChange={(e) => setMakeUploadPrimary(e.target.checked)}
                          className="rounded border-gray-300 text-emerald-700"
                        />
                        Make next uploaded / added photo the Main Cover photo
                      </label>

                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="url"
                          value={imageUrlInput}
                          onChange={(e) => setImageUrlInput(e.target.value)}
                          placeholder="Or paste photo URL (https://... or /products/...)"
                          className="flex-1 px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                        <input
                          type="text"
                          value={imageAltInput}
                          onChange={(e) => setImageAltInput(e.target.value)}
                          placeholder="SEO Alt text (optional)"
                          className="sm:w-52 px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                        <button
                          type="button"
                          disabled={saving || !imageUrlInput.trim()}
                          onClick={() => handleAddByUrl("image")}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-bold hover:bg-black disabled:opacity-40"
                        >
                          <Link2 className="w-4 h-4" /> Add URL
                        </button>
                      </div>
                    </div>

                    {uploadStatus && (
                      <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 bg-emerald-50 px-3.5 py-2.5 rounded-xl border border-emerald-200">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{uploadStatus}</span>
                      </div>
                    )}

                    {/* Photo Grid */}
                    {imageItems.length === 0 ? (
                      <p className="text-sm text-gray-500 py-6 text-center">
                        No photos added yet. Upload a photo above.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {imageItems.map((item, idx) => (
                          <div
                            key={item.id}
                            className={`rounded-xl border p-3 flex flex-col gap-2.5 ${
                              item.isPrimary
                                ? "border-emerald-500 bg-emerald-50/30"
                                : "border-gray-200 bg-white"
                            }`}
                          >
                            <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-gray-100 border border-gray-100">
                              <img
                                src={item.url}
                                alt={item.alt || selectedProduct.name}
                                className="w-full h-full object-contain"
                              />
                              {item.isPrimary && (
                                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-emerald-700 text-white text-[10px] font-black uppercase tracking-wide flex items-center gap-1">
                                  <Star className="w-3 h-3 fill-current" /> Cover
                                </span>
                              )}
                              <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/65 text-white text-[10px] font-bold">
                                #{idx + 1}
                              </span>
                            </div>

                            {/* Alt Text Editor */}
                            {editingAltId === item.id ? (
                              <div className="flex gap-1.5">
                                <input
                                  type="text"
                                  value={editingAltText}
                                  onChange={(e) => setEditingAltText(e.target.value)}
                                  className="flex-1 px-2 py-1 text-xs border border-gray-300 rounded outline-none"
                                  placeholder="SEO alt description"
                                />
                                <button
                                  type="button"
                                  disabled={saving}
                                  onClick={async () => {
                                    const ok = await postMediaAction(
                                      {
                                        action: "update",
                                        productSlug: selectedSlug,
                                        id: item.id,
                                        alt: editingAltText,
                                      },
                                      "Alt text saved!"
                                    );
                                    if (ok) setEditingAltId(null);
                                  }}
                                  className="px-2 py-1 bg-emerald-700 text-white text-xs font-bold rounded"
                                >
                                  Save
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingAltId(item.id);
                                  setEditingAltText(item.alt);
                                }}
                                className="text-left text-xs text-gray-600 hover:text-gray-900 truncate"
                                title="Click to edit SEO alt text"
                              >
                                Alt: {item.alt || "Click to add alt text"}
                              </button>
                            )}

                            {/* Action Buttons */}
                            <div className="flex items-center justify-between gap-1 pt-1 border-t border-gray-100">
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={saving || idx === 0}
                                  onClick={() =>
                                    handleMove(imageItems, idx, -1, "image")
                                  }
                                  className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-30"
                                  title="Move earlier"
                                >
                                  <ArrowLeft className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={saving || idx === imageItems.length - 1}
                                  onClick={() =>
                                    handleMove(imageItems, idx, 1, "image")
                                  }
                                  className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-30"
                                  title="Move later"
                                >
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="flex items-center gap-1">
                                {!item.isPrimary && (
                                  <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() =>
                                      postMediaAction(
                                        {
                                          action: "update",
                                          productSlug: selectedSlug,
                                          id: item.id,
                                          isPrimary: true,
                                        },
                                        "Cover photo updated!"
                                      )
                                    }
                                    className="px-2 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold hover:bg-amber-100"
                                  >
                                    Set Cover
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={saving || imageItems.length <= 1}
                                  onClick={() => {
                                    if (confirm("Delete this photo from the product?")) {
                                      postMediaAction(
                                        {
                                          action: "delete",
                                          productSlug: selectedSlug,
                                          id: item.id,
                                        },
                                        "Photo removed."
                                      );
                                    }
                                  }}
                                  className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-30"
                                  title={
                                    imageItems.length <= 1
                                      ? "Keep at least 1 product photo"
                                      : "Delete photo"
                                  }
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* VIDEOS SECTION */}
                  <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h4 className="text-lg font-black text-gray-900 flex items-center gap-2">
                          <Video className="w-5 h-5 text-emerald-700" />
                          Product Videos ({videoItems.length})
                        </h4>
                        <p className="text-xs text-gray-500">
                          Upload MP4/WebM/MOV files directly or add YouTube, Shorts, or Instagram Reel links.
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#012d1d] hover:bg-[#024a30] text-white text-sm font-bold cursor-pointer transition-colors shrink-0">
                        <Upload className="w-4 h-4" />
                        <span>Upload Video</span>
                        <input
                          type="file"
                          accept="video/mp4,video/webm,video/quicktime,video/x-m4v"
                          disabled={saving}
                          onChange={(e) => {
                            handleFileSelection(e.target.files, "video");
                            e.currentTarget.value = "";
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-200/80 flex flex-col sm:flex-row gap-2">
                      <input
                        type="url"
                        value={videoUrlInput}
                        onChange={(e) => setVideoUrlInput(e.target.value)}
                        placeholder="Paste YouTube, YouTube Shorts, Instagram Reel, or MP4 URL..."
                        className="flex-1 px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                      <button
                        type="button"
                        disabled={saving || !videoUrlInput.trim()}
                        onClick={() => handleAddByUrl("video")}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-bold hover:bg-black disabled:opacity-40"
                      >
                        <Link2 className="w-4 h-4" /> Add Video Link
                      </button>
                    </div>

                    {videoItems.length === 0 ? (
                      <p className="text-sm text-gray-500 py-4 text-center">
                        No videos added for this product yet.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {videoItems.map((vid, idx) => {
                          const ytId = extractYouTubeId(vid.url);
                          const instaId = extractInstagramReelId(vid.url);
                          return (
                            <div
                              key={vid.id}
                              className="rounded-xl border border-gray-200 p-3 flex items-center gap-3 bg-white"
                            >
                              <div className="w-28 aspect-video rounded-lg overflow-hidden bg-black shrink-0 relative flex items-center justify-center">
                                {ytId ? (
                                  <img
                                    src={`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`}
                                    alt={vid.alt}
                                    className="w-full h-full object-cover"
                                  />
                                ) : instaId ? (
                                  <span className="text-xs font-black text-white bg-gradient-to-tr from-[#f09433] via-[#c13584] to-[#bc1888] w-full h-full flex items-center justify-center">
                                    IG REEL
                                  </span>
                                ) : (
                                  <video
                                    src={vid.url}
                                    muted
                                    preload="metadata"
                                    className="w-full h-full object-cover"
                                  />
                                )}
                              </div>

                              <div className="min-w-0 flex-1 space-y-1">
                                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                                  {ytId ? "YouTube" : instaId ? "Instagram Reel" : "Uploaded Video"}
                                </span>
                                <p className="text-xs font-medium text-gray-700 truncate">
                                  {vid.url}
                                </p>
                                <div className="flex items-center gap-1.5 pt-1">
                                  <button
                                    type="button"
                                    disabled={saving || idx === 0}
                                    onClick={() =>
                                      handleMove(videoItems, idx, -1, "video")
                                    }
                                    className="p-1 rounded border border-gray-200 hover:bg-gray-100 disabled:opacity-30"
                                    title="Move earlier"
                                  >
                                    <ArrowLeft className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={saving || idx === videoItems.length - 1}
                                    onClick={() =>
                                      handleMove(videoItems, idx, 1, "video")
                                    }
                                    className="p-1 rounded border border-gray-200 hover:bg-gray-100 disabled:opacity-30"
                                    title="Move later"
                                  >
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => {
                                      if (confirm("Remove this video from the product?")) {
                                        postMediaAction(
                                          {
                                            action: "delete",
                                            productSlug: selectedSlug,
                                            id: vid.id,
                                          },
                                          "Video removed."
                                        );
                                      }
                                    }}
                                    className="ml-auto p-1 rounded border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-30"
                                    title="Remove video"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
