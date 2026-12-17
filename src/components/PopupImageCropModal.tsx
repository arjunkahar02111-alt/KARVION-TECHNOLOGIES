"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Crop, Loader2, X, ZoomIn } from "lucide-react";
import type { PopupAspectRatio } from "@/lib/types";

const ASPECT_MAP: Record<PopupAspectRatio, number | null> = {
  "16:9": 16 / 9,
  "4:3": 4 / 3,
  "3:2": 3 / 2,
  "1:1": 1,
  auto: null,
};

export function PopupImageCropModal({
  file,
  initialAspect = "16:9",
  onCancel,
  onUploaded,
}: {
  file: File | null;
  initialAspect?: PopupAspectRatio;
  onCancel: () => void;
  onUploaded: (url: string, altSuggestion: string) => void;
}) {
  const [imgSrc, setImgSrc] = useState<string>("");
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [aspect, setAspect] = useState<PopupAspectRatio>(initialAspect);
  const [zoom, setZoom] = useState<number>(1);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [format, setFormat] = useState<"image/webp" | "image/jpeg" | "image/png">("image/webp");
  const [quality, setQuality] = useState<number>(0.88);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!file) {
      setImgSrc("");
      setImgEl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setImgSrc(url);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setError("");
    const img = new Image();
    img.onload = () => setImgEl(img);
    img.onerror = () => setError("Unable to decode image preview.");
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imgEl) return;
    const targetRatio = ASPECT_MAP[aspect] ?? (imgEl.width / Math.max(1, imgEl.height));
    const outW = 960;
    const outH = Math.max(240, Math.round(outW / targetRatio));
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, outW, outH);
    ctx.fillStyle = "#080D16";
    ctx.fillRect(0, 0, outW, outH);

    const baseScale = Math.max(outW / imgEl.width, outH / imgEl.height);
    const drawW = imgEl.width * baseScale * zoom;
    const drawH = imgEl.height * baseScale * zoom;
    const maxPanX = Math.max(0, (drawW - outW) / 2);
    const maxPanY = Math.max(0, (drawH - outH) / 2);
    const x = (outW - drawW) / 2 + (offsetX / 100) * maxPanX;
    const y = (outH - drawH) / 2 + (offsetY / 100) * maxPanY;

    ctx.drawImage(imgEl, x, y, drawW, drawH);
  }, [imgEl, aspect, zoom, offsetX, offsetY]);

  if (!file) return null;

  const isAnimatedGif = file.type === "image/gif";

  const handleUploadOriginalOrCropped = async (useOriginal: boolean) => {
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      if (useOriginal || isAnimatedGif || !canvasRef.current) {
        formData.append("file", file, file.name);
        if (imgEl) {
          formData.append("width", String(imgEl.width));
          formData.append("height", String(imgEl.height));
        }
      } else {
        const canvas = canvasRef.current;
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, format, quality)
        );
        if (!blob) throw new Error("Failed to encode cropped image.");
        const ext = format === "image/png" ? "png" : format === "image/jpeg" ? "jpg" : "webp";
        const baseName = file.name.replace(/\.[^.]+$/, "");
        formData.append("file", blob, `${baseName}.${ext}`);
        formData.append("width", String(canvas.width));
        formData.append("height", String(canvas.height));
      }

      const res = await fetch("/api/admin/popup-media/", {
        method: "POST",
        body: formData,
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok || !json?.data?.asset?.url) {
        setError(json?.error?.message || "Upload failed.");
        return;
      }
      const cleanAlt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
      onUploaded(json.data.asset.url, cleanAlt);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload error.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="liquid-glass-strong w-full max-w-3xl rounded-3xl border border-white/15 bg-[#080D16] overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Crop className="w-4 h-4 text-[#00C8FF]" />
            Image Crop, Aspect Ratio &amp; WebP Optimizer
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close crop studio"
            className="text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {isAnimatedGif ? (
            <div className="space-y-3">
              <div className="rounded-2xl overflow-hidden border border-white/10 bg-black/40 flex items-center justify-center max-h-72">
                <img src={imgSrc} alt={file.name} className="max-h-72 object-contain" />
              </div>
              <p className="text-xs text-[#00C8FF]">
                GIF detected — preserving original animated frames without flattening.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              <div className="md:col-span-7 rounded-2xl overflow-hidden border border-white/15 bg-[#060910] flex items-center justify-center p-2">
                <canvas ref={canvasRef} className="max-w-full max-h-72 rounded-xl object-contain" />
              </div>

              <div className="md:col-span-5 space-y-3.5 text-xs">
                <div>
                  <div className="text-[11px] font-mono-tech text-neutral-400 mb-1.5">Aspect Ratio</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(["16:9", "4:3", "3:2", "1:1", "auto"] as PopupAspectRatio[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setAspect(r)}
                        className={`px-2.5 py-1 rounded-full font-mono-tech border cursor-pointer ${
                          aspect === r
                            ? "bg-[#087CFF]/25 text-white border-[#00C8FF]"
                            : "bg-white/5 text-neutral-400 border-white/10"
                        }`}
                      >
                        {r === "auto" ? "Original" : r}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="flex items-center justify-between text-[11px] font-mono-tech text-neutral-400 mb-1">
                    <span className="inline-flex items-center gap-1">
                      <ZoomIn className="w-3 h-3" /> Zoom ({zoom.toFixed(2)}x)
                    </span>
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={2.4}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full accent-[#00C8FF]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="text-[11px] font-mono-tech text-neutral-400 mb-1">Pan X</div>
                    <input
                      type="range"
                      min={-100}
                      max={100}
                      value={offsetX}
                      onChange={(e) => setOffsetX(Number(e.target.value))}
                      className="w-full accent-[#00C8FF]"
                    />
                  </div>
                  <div>
                    <div className="text-[11px] font-mono-tech text-neutral-400 mb-1">Pan Y</div>
                    <input
                      type="range"
                      min={-100}
                      max={100}
                      value={offsetY}
                      onChange={(e) => setOffsetY(Number(e.target.value))}
                      className="w-full accent-[#00C8FF]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="text-[11px] font-mono-tech text-neutral-400 mb-1">Output Format</div>
                    <select
                      aria-label="Compressed output format"
                      value={format}
                      onChange={(e) => setFormat(e.target.value as "image/webp" | "image/jpeg" | "image/png")}
                      className="w-full bg-[#0B1424] border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    >
                      <option value="image/webp">WebP (Recommended)</option>
                      <option value="image/jpeg">JPEG</option>
                      <option value="image/png">PNG Lossless</option>
                    </select>
                  </div>
                  <div>
                    <div className="text-[11px] font-mono-tech text-neutral-400 mb-1">
                      Quality ({Math.round(quality * 100)}%)
                    </div>
                    <input
                      type="range"
                      min={0.65}
                      max={0.96}
                      step={0.01}
                      value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))}
                      className="w-full accent-[#00C8FF] mt-1.5"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {error ? <div className="text-xs text-red-400">{error}</div> : null}

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-full border border-white/15 text-xs text-neutral-300 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            {!isAnimatedGif ? (
              <button
                type="button"
                disabled={uploading}
                onClick={() => void handleUploadOriginalOrCropped(true)}
                className="px-4 py-2 rounded-full bg-white/10 border border-white/15 text-xs text-white hover:bg-white/15 cursor-pointer disabled:opacity-50"
              >
                Upload Original Uncropped
              </button>
            ) : null}
            <button
              type="button"
              disabled={uploading}
              onClick={() => void handleUploadOriginalOrCropped(false)}
              className="px-5 py-2 rounded-full bg-gradient-to-r from-[#087CFF] to-[#00C8FF] text-[#080D16] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              {isAnimatedGif ? "Upload GIF" : "Save Cropped & Optimized"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
