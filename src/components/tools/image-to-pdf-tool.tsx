"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  FileText,
  GripVertical,
  Loader2,
  RotateCcw,
  RotateCw,
  Trash2,
} from "lucide-react";
import { ImageDropzone } from "@/components/tools/image-dropzone";
import { Button, ButtonAnchor } from "@/components/ui/button";
import {
  IMAGE_ACCEPT_ATTR,
  IMAGE_LIMITS,
  PDF_IMAGES_PER_PAGE_OPTIONS,
  PDF_PAGE_PRESETS,
  buildOutputName,
  computeCanvasSize,
  computeFitGeometry,
  computeTargetSize,
  estimatePdfSizeRange,
  fitImageOnPage,
  formatBytes,
  hexToRgbUnit,
  isPdfSignature,
  isValidHexColor,
  normalizePdfRotation,
  pdfCellRect,
  pdfGrid,
  pdfPageCount,
  readableTextColor,
  resolvePageSize,
  reorderById,
  rotateSize,
  validateImageDimensions,
  validateImageFile,
  type PageOrientation,
  type PdfImagesPerPage,
  type PdfRotation,
} from "@/lib/tools/image-tool-pure";
import {
  canvasToBlob,
  createCanvas,
  decodeImageFile,
  preflightImageFile,
  type DecodedImage,
} from "@/lib/tools/image-client";
import { cn } from "@/lib/utils";

type Status = "idle" | "working" | "done" | "error";
type PageMode = keyof typeof PDF_PAGE_PRESETS | "fit";
type FitMode = "contain" | "cover";

type Item = {
  id: string;
  file: File;
  previewUrl: string;
  rotation: PdfRotation;
  width: number;
  height: number;
};
type Result = { url: string; name: string; size: number; pages: number };

const PAGE_OPTIONS: Array<{ value: PageMode; label: string }> = [
  { value: "a4", label: "A4" },
  { value: "letter", label: "Letter" },
  { value: "legal", label: "Legal" },
  { value: "fit", label: "Sesuaikan ukuran gambar" },
];

const ORIENTATION_OPTIONS: Array<{ value: PageOrientation; label: string }> = [
  { value: "portrait", label: "Potret" },
  { value: "landscape", label: "Lanskap" },
  { value: "auto", label: "Otomatis (ikuti gambar)" },
];

const FIT_OPTIONS: Array<{ value: FitMode; label: string; hint: string }> = [
  { value: "contain", label: "Contain", hint: "Muat penuh, latar mengisi ruang" },
  { value: "cover", label: "Cover", hint: "Penuhi halaman, tepi dipotong" },
];

/** `<input type="color">` hanya menerima bentuk #rrggbb. */
function colorInputValue(hex: string): string {
  if (!isValidHexColor(hex)) return "#ffffff";
  let value = hex.slice(1);
  if (value.length === 3 || value.length === 4) {
    value = value
      .slice(0, 3)
      .split("")
      .map((part) => part + part)
      .join("");
  } else {
    value = value.slice(0, 6);
  }
  return `#${value}`;
}

/** ID unik sederhana (fallback bila `crypto.randomUUID` tak tersedia). */
function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

/** Tool Gambar ke PDF — gabungkan beberapa gambar lokal jadi satu PDF. */
export function ImageToPdfTool() {
  const [items, setItems] = useState<Item[]>([]);
  const [pageMode, setPageMode] = useState<PageMode>("a4");
  const [imagesPerPage, setImagesPerPage] = useState<PdfImagesPerPage>(1);
  const [orientation, setOrientation] = useState<PageOrientation>("portrait");
  const [margin, setMargin] = useState(24);
  const [fitMode, setFitMode] = useState<FitMode>("contain");
  const [background, setBackground] = useState("#ffffff");
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [pageNumbers, setPageNumbers] = useState(false);
  const [coverPage, setCoverPage] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [result, setResult] = useState<Result | null>(null);

  const urlRef = useRef<string | null>(null);
  const previewsRef = useRef<Set<string>>(new Set());

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      for (const u of previewsRef.current) URL.revokeObjectURL(u);
    },
    [],
  );

  const clearResult = () => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    setResult(null);
    setStatus((prev) => (prev === "done" ? "idle" : prev));
  };

  const addFiles = async (files: FileList | File[]) => {
    const incoming = Array.from(files);
    if (incoming.length === 0) return;

    const accepted: Item[] = [];
    const problems: string[] = [];
    let count = items.length;

    for (const f of incoming) {
      if (count >= IMAGE_LIMITS.maxPdfImages) {
        problems.push(`Maksimum ${IMAGE_LIMITS.maxPdfImages} gambar per PDF.`);
        break;
      }
      const check = validateImageFile(f);
      if (!check.ok) {
        problems.push(`${f.name}: ${check.reason}`);
        continue;
      }
      try {
        // Wajib sebelum object URL preview: elemen <img> dapat mendekode URL itu.
        const header = await preflightImageFile(f);
        const previewUrl = URL.createObjectURL(f);
        previewsRef.current.add(previewUrl);
        accepted.push({
          id: makeId(),
          file: f,
          previewUrl,
          rotation: 0,
          width: header.width,
          height: header.height,
        });
        count += 1;
      } catch (cause) {
        problems.push(
          `${f.name}: ${cause instanceof Error ? cause.message : "Header gambar tidak dapat dibaca."}`,
        );
      }
    }

    if (accepted.length > 0) {
      setItems((prev) => [...prev, ...accepted]);
      clearResult();
    }
    setError(problems.length > 0 ? problems.join(" ") : null);
    if (problems.length > 0 && accepted.length === 0) setStatus("error");
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        previewsRef.current.delete(target.previewUrl);
      }
      return prev.filter((i) => i.id !== id);
    });
    setSelectedIds((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    clearResult();
  };

  const moveItem = (id: string, dir: -1 | 1) => {
    setItems((prev) => {
      const index = prev.findIndex((i) => i.id === id);
      const next = index + dir;
      if (index < 0 || next < 0 || next >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[next]] = [copy[next], copy[index]];
      return copy;
    });
    clearResult();
  };

  const reorderItem = (id: string, targetId: string) => {
    setItems((prev) => reorderById(prev, id, targetId));
    clearResult();
  };

  const rotateItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, rotation: normalizePdfRotation(item.rotation + 90) }
          : item,
      ),
    );
    clearResult();
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    setSelectedIds(new Set(items.map((item) => item.id)));
  };

  const clearSelection = () => {
    setSelectedIds(new Set());
  };

  const rotateSelected = () => {
    if (selectedIds.size === 0) return;
    setItems((prev) =>
      prev.map((item) =>
        selectedIds.has(item.id)
          ? { ...item, rotation: normalizePdfRotation(item.rotation + 90) }
          : item,
      ),
    );
    clearResult();
  };

  const removeSelected = () => {
    if (selectedIds.size === 0) return;
    setItems((prev) => {
      for (const item of prev) {
        if (selectedIds.has(item.id)) {
          URL.revokeObjectURL(item.previewUrl);
          previewsRef.current.delete(item.previewUrl);
        }
      }
      return prev.filter((item) => !selectedIds.has(item.id));
    });
    setSelectedIds(new Set());
    clearResult();
  };

  const reset = () => {
    for (const u of previewsRef.current) URL.revokeObjectURL(u);
    previewsRef.current.clear();
    clearResult();
    setItems([]);
    setSelectedIds(new Set());
    setDraggingId(null);
    setError(null);
    setStatus("idle");
    setProgress({ done: 0, total: 0 });
  };

  const buildPdf = async () => {
    if (items.length === 0) return;
    if (!isValidHexColor(background)) {
      setError("Kode warna latar tidak valid. Gunakan format #rrggbb.");
      setStatus("error");
      return;
    }
    clearResult();
    setStatus("working");
    setError(null);
    setProgress({ done: 0, total: items.length });
    try {
      const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
      const pdf = await PDFDocument.create();
      pdf.setProducer("LKTech Tools");
      pdf.setCreator("LKTech Tools");
      if (title.trim()) pdf.setTitle(title.trim());
      if (author.trim()) pdf.setAuthor(author.trim());

      const backgroundRgb = hexToRgbUnit(background);
      if (!backgroundRgb) throw new Error("Kode warna latar tidak valid.");
      const pageBackground = rgb(
        backgroundRgb.r,
        backgroundRgb.g,
        backgroundRgb.b,
      );
      const textColor =
        hexToRgbUnit(readableTextColor(background)) ??
        { r: 0.06, g: 0.09, b: 0.16 };
      const pageNumberFont =
        pageNumbers && pageMode !== "fit"
          ? await pdf.embedFont(StandardFonts.Helvetica)
          : null;
      const coverTitleFont = coverPage
        ? await pdf.embedFont(StandardFonts.HelveticaBold)
        : null;
      const coverBodyFont =
        coverPage && author.trim()
          ? await pdf.embedFont(StandardFonts.Helvetica)
          : null;

      if (coverPage && coverTitleFont) {
        let coverW: number = PDF_PAGE_PRESETS.a4.width;
        let coverH: number = PDF_PAGE_PRESETS.a4.height;
        if (pageMode !== "fit") {
          const coverSize = resolvePageSize(
            PDF_PAGE_PRESETS[pageMode],
            orientation,
            coverW,
            coverH,
          );
          coverW = coverSize.width;
          coverH = coverSize.height;
        }
        const cover = pdf.addPage([coverW, coverH]);
        cover.drawRectangle({
          x: 0,
          y: 0,
          width: coverW,
          height: coverH,
          color: pageBackground,
        });
        const titleText = title.trim() || "Dokumen";
        const maxTitleWidth = coverW - 144;
        let titleSize = Math.min(34, coverH / 16);
        while (
          titleSize > 14 &&
          coverTitleFont.widthOfTextAtSize(titleText, titleSize) > maxTitleWidth
        ) {
          titleSize -= 2;
        }
        const titleWidth = coverTitleFont.widthOfTextAtSize(
          titleText,
          titleSize,
        );
        cover.drawText(titleText, {
          x: (coverW - titleWidth) / 2,
          y: coverH / 2 + 18,
          size: titleSize,
          font: coverTitleFont,
          color: rgb(textColor.r, textColor.g, textColor.b),
        });
        if (coverBodyFont) {
          const authorText = author.trim();
          const authorSize = 13;
          const authorWidth = coverBodyFont.widthOfTextAtSize(
            authorText,
            authorSize,
          );
          cover.drawText(authorText, {
            x: (coverW - authorWidth) / 2,
            y: coverH / 2 - 16,
            size: authorSize,
            font: coverBodyFont,
            color: rgb(textColor.r, textColor.g, textColor.b),
          });
        }
      }

      const perPage: PdfImagesPerPage = pageMode === "fit" ? 1 : imagesPerPage;
      const pageCount = pdfPageCount(items.length, perPage, coverPage);
      const pageGroups: Item[][] = [];
      for (let i = 0; i < items.length; i += perPage) {
        pageGroups.push(items.slice(i, i + perPage));
      }

      let done = 0;
      for (let pageIndex = 0; pageIndex < pageGroups.length; pageIndex += 1) {
        const group = pageGroups[pageIndex];
        const first = group[0];
        let firstDecoded: DecodedImage | null = null;
        try {
          let pageW: number;
          let pageH: number;
          if (pageMode === "fit" || orientation === "auto") {
            // Ukuran/orientasi halaman harus mengikuti gambar setelah decode
            // (termasuk orientasi EXIF), bukan dimensi mentah header.
            await preflightImageFile(first.file);
            firstDecoded = await decodeImageFile(first.file);
            const firstCheck = validateImageDimensions(
              firstDecoded.width,
              firstDecoded.height,
            );
            if (!firstCheck.ok) throw new Error(firstCheck.reason);
            const firstRotated = rotateSize(
              firstDecoded.width,
              firstDecoded.height,
              first.rotation,
            );
            if (pageMode === "fit") {
              const target = computeTargetSize(
                firstRotated.width,
                firstRotated.height,
                IMAGE_LIMITS.maxOutputDimension,
              );
              pageW = target.width;
              pageH = target.height;
            } else {
              const size = resolvePageSize(
                PDF_PAGE_PRESETS[pageMode],
                orientation,
                firstRotated.width,
                firstRotated.height,
              );
              pageW = size.width;
              pageH = size.height;
            }
          } else {
            const size = resolvePageSize(
              PDF_PAGE_PRESETS[pageMode],
              orientation,
              1,
              1,
            );
            pageW = size.width;
            pageH = size.height;
          }

          const pageMargin = pageMode === "fit" ? 0 : margin;
          const grid = pdfGrid(perPage, pageW, pageH);
          const page = pdf.addPage([pageW, pageH]);
          page.drawRectangle({
            x: 0,
            y: 0,
            width: pageW,
            height: pageH,
            color: pageBackground,
          });

          for (let cellIndex = 0; cellIndex < group.length; cellIndex += 1) {
            const item = group[cellIndex];
            let decoded: DecodedImage;
            if (cellIndex === 0 && firstDecoded) {
              decoded = firstDecoded;
              firstDecoded = null;
            } else {
              await preflightImageFile(item.file);
              decoded = await decodeImageFile(item.file);
            }
            try {
              const dimCheck = validateImageDimensions(decoded.width, decoded.height);
              if (!dimCheck.ok) throw new Error(dimCheck.reason);
              const rotation = normalizePdfRotation(item.rotation);
              const rotated = rotateSize(decoded.width, decoded.height, rotation);
              const useJpeg = item.file.type === "image/jpeg";

              const cell = pdfCellRect(
                pageW,
                pageH,
                pageMargin,
                grid.columns,
                grid.rows,
                cellIndex,
              );
              const contentW = cell.width;
              const contentH = cell.height;
              const useCover = pageMode !== "fit" && fitMode === "cover";

              let canvasW: number;
              let canvasH: number;
              let crop: ReturnType<typeof computeFitGeometry> | null = null;
              if (useCover) {
                // Kanvas mengikuti rasio sel agar cover hanya memotong tepi.
                const box = computeCanvasSize(
                  rotated.width,
                  rotated.height,
                  IMAGE_LIMITS.maxOutputDimension,
                  contentW / contentH,
                );
                canvasW = box.width;
                canvasH = box.height;
                crop = computeFitGeometry(
                  rotated.width,
                  rotated.height,
                  canvasW,
                  canvasH,
                  "cover",
                );
              } else {
                const target = computeTargetSize(
                  rotated.width,
                  rotated.height,
                  IMAGE_LIMITS.maxOutputDimension,
                );
                canvasW = target.width;
                canvasH = target.height;
              }

              const canvas = createCanvas(canvasW, canvasH);
              const ctx = canvas.getContext("2d");
              if (!ctx) throw new Error("Kanvas gambar tidak tersedia di browser ini.");
              if (useJpeg) {
                // JPEG tak mendukung alfa → latar halaman agar transparan tidak jadi hitam.
                ctx.fillStyle = background;
                ctx.fillRect(0, 0, canvasW, canvasH);
              }

              ctx.save();
              if (crop) {
                const scaleX = canvasW / crop.sw;
                const scaleY = canvasH / crop.sh;
                ctx.translate(-crop.sx * scaleX, -crop.sy * scaleY);
                ctx.scale(scaleX, scaleY);
              } else {
                ctx.scale(canvasW / rotated.width, canvasH / rotated.height);
              }
              if (rotation === 90) {
                ctx.translate(rotated.width, 0);
                ctx.rotate(Math.PI / 2);
              } else if (rotation === 180) {
                ctx.translate(rotated.width, rotated.height);
                ctx.rotate(Math.PI);
              } else if (rotation === 270) {
                ctx.translate(0, rotated.height);
                ctx.rotate(-Math.PI / 2);
              }
              ctx.drawImage(decoded.source, 0, 0);
              ctx.restore();

              const blob = await canvasToBlob(
                canvas,
                useJpeg ? "image/jpeg" : "image/png",
                useJpeg ? 0.92 : undefined,
              );
              const bytes = new Uint8Array(await blob.arrayBuffer());
              const embedded = useJpeg
                ? await pdf.embedJpg(bytes)
                : await pdf.embedPng(bytes);

              const fit = fitImageOnPage(
                embedded.width,
                embedded.height,
                contentW,
                contentH,
                0,
              );
              page.drawImage(embedded, {
                x: cell.x + fit.x,
                y: cell.y + fit.y,
                width: fit.width,
                height: fit.height,
              });
            } finally {
              decoded.release();
            }
            done += 1;
            setProgress({ done, total: items.length });
          }

          if (pageNumberFont) {
            // Sampul tidak bernomor, tetapi tetap dihitung dalam total halaman.
            const pageOffset = coverPage ? 1 : 0;
            const label = `${pageIndex + 1 + pageOffset} / ${pageCount}`;
            const size = 9;
            const textWidth = pageNumberFont.widthOfTextAtSize(label, size);
            page.drawText(label, {
              x: (pageW - textWidth) / 2,
              y: Math.max(10, pageMargin / 2 - 4),
              size,
              font: pageNumberFont,
              color: rgb(textColor.r, textColor.g, textColor.b),
            });
          }
        } finally {
          firstDecoded?.release();
        }
      }

      const bytes = await pdf.save();
      if (!isPdfSignature(bytes)) {
        throw new Error("PDF gagal diverifikasi: signature %PDF- tidak ditemukan.");
      }
      const arrayBuffer = bytes.buffer.slice(
        bytes.byteOffset,
        bytes.byteOffset + bytes.byteLength,
      ) as ArrayBuffer;
      const blob = new Blob([arrayBuffer], { type: "application/pdf" });

      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const url = URL.createObjectURL(blob);
      urlRef.current = url;
      setResult({
        url,
        name: buildOutputName(items[0]?.file.name ?? "", "pdf", "dokumen"),
        size: blob.size,
        pages: pdf.getPageCount(),
      });
      setStatus("done");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Terjadi kesalahan saat menyusun PDF.",
      );
      setStatus("error");
    }
  };

  const working = status === "working";
  const backgroundValid = isValidHexColor(background);
  const totalInputBytes = items.reduce((sum, item) => sum + item.file.size, 0);
  const allSelected = items.length > 0 && selectedIds.size === items.length;
  const perPage: PdfImagesPerPage = pageMode === "fit" ? 1 : imagesPerPage;
  const totalPages = pdfPageCount(items.length, perPage, coverPage);
  const sizeEstimate = estimatePdfSizeRange(
    items.map((item) => ({ bytes: item.file.size, type: item.file.type })),
    totalPages,
  );

  return (
    <div className="flex flex-col gap-6">
      <p role="status" aria-live="polite" className="sr-only">
        {status === "working"
          ? `Menyusun PDF, ${progress.done} dari ${progress.total} gambar.`
          : status === "done"
            ? "PDF siap diunduh."
            : status === "error"
              ? `Gagal menyusun PDF: ${error ?? "kesalahan tidak diketahui"}`
              : ""}
      </p>
      <ImageDropzone
        onFiles={addFiles}
        accept={IMAGE_ACCEPT_ATTR}
        multiple
        disabled={working || items.length >= IMAGE_LIMITS.maxPdfImages}
        label={items.length === 0 ? "Pilih gambar" : "Tambah gambar"}
        hint={`Hingga ${IMAGE_LIMITS.maxPdfImages} gambar, maks ${formatBytes(
          IMAGE_LIMITS.maxFileBytes,
        )} per berkas.`}
      />

      {items.length > 0 && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-secondary">
              {items.length} gambar · urutan atas ke bawah
              {perPage > 1 ? ` · ${perPage}/halaman` : ""}
            </p>
            <button
              type="button"
              onClick={reset}
              disabled={working}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-500 transition-colors hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Kosongkan
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={allSelected ? clearSelection : selectAll}
              disabled={working}
              className="rounded-full border border-slate-200 px-3 py-1 font-semibold text-slate-600 transition-colors hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed"
            >
              {allSelected ? "Bersihkan pilihan" : "Pilih semua"}
            </button>
            {selectedIds.size > 0 && (
              <>
                <span className="font-semibold text-secondary">
                  {selectedIds.size} dipilih
                </span>
                <button
                  type="button"
                  onClick={rotateSelected}
                  disabled={working}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 font-semibold text-slate-600 transition-colors hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  Putar terpilih 90°
                </button>
                <button
                  type="button"
                  onClick={removeSelected}
                  disabled={working}
                  className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3 py-1 font-semibold text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50 disabled:cursor-not-allowed"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus terpilih
                </button>
              </>
            )}
            <span className="text-muted">
              Tarik kartu atau pakai tombol panah untuk mengubah urutan.
            </span>
          </div>

          <ul aria-label="Daftar gambar" className="mt-4 flex flex-col gap-3">
            {items.map((item, index) => (
              <li
                key={item.id}
                draggable={!working}
                onDragStart={(e) => {
                  setDraggingId(item.id);
                  e.dataTransfer.setData("text/plain", item.id);
                  e.dataTransfer.effectAllowed = "move";
                }}
                onDragOver={(e) => {
                  if (working) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const id = e.dataTransfer.getData("text/plain") || draggingId;
                  if (id && id !== item.id) reorderItem(id, item.id);
                  setDraggingId(null);
                }}
                onDragEnd={() => setDraggingId(null)}
                className={cn(
                  "flex flex-col gap-2 rounded-2xl border border-slate-100 bg-surface p-3 sm:flex-row sm:items-center sm:gap-3",
                  draggingId === item.id && "opacity-50",
                )}
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span
                    aria-hidden
                    className="hidden cursor-grab text-slate-400 active:cursor-grabbing sm:block"
                  >
                    <GripVertical className="h-4 w-4" />
                  </span>
                  <input
                    type="checkbox"
                    aria-label={`Pilih ${item.file.name}`}
                    checked={selectedIds.has(item.id)}
                    disabled={working}
                    onChange={() => toggleSelect(item.id)}
                    className="h-4 w-4 shrink-0 rounded border-slate-300 accent-primary"
                  />
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-xs font-bold text-primary shadow-sm">
                    {index + 1}
                  </span>
                  <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                    {/* Object URL lokal. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.previewUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-secondary">
                      {item.file.name}
                    </span>
                    <span className="block text-xs text-muted">
                      {formatBytes(item.file.size)}
                      {item.rotation > 0 && ` · rotasi ${item.rotation}°`}
                    </span>
                  </span>
                </div>
                <span className="flex shrink-0 items-center justify-end gap-1">
                  <IconButton
                    label="Naikkan urutan"
                    disabled={working || index === 0}
                    onClick={() => moveItem(item.id, -1)}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </IconButton>
                  <IconButton
                    label="Turunkan urutan"
                    disabled={working || index === items.length - 1}
                    onClick={() => moveItem(item.id, 1)}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </IconButton>
                  <IconButton
                    label={`Putar ${item.file.name} 90 derajat`}
                    disabled={working}
                    onClick={() => rotateItem(item.id)}
                  >
                    <RotateCw className="h-4 w-4" />
                  </IconButton>
                  <IconButton
                    label="Hapus gambar"
                    disabled={working}
                    onClick={() => removeItem(item.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </IconButton>
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 rounded-2xl border border-slate-200 p-4">
              <span className="text-xs font-semibold text-secondary">Ukuran halaman</span>
              <select
                value={pageMode}
                onChange={(e) => {
                  const nextMode = e.target.value as PageMode;
                  setPageMode(nextMode);
                  if (nextMode === "fit") setImagesPerPage(1);
                  clearResult();
                }}
                disabled={working}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-secondary focus:ring-2 focus:ring-primary/30 focus:outline-none"
              >
                {PAGE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>

            <label
              className={cn(
                "flex flex-col gap-2 rounded-2xl border border-slate-200 p-4",
                pageMode === "fit" && "opacity-50",
              )}
            >
              <span className="text-xs font-semibold text-secondary">Orientasi halaman</span>
              <select
                value={orientation}
                onChange={(e) => {
                  setOrientation(e.target.value as PageOrientation);
                  clearResult();
                }}
                disabled={working || pageMode === "fit"}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-secondary focus:ring-2 focus:ring-primary/30 focus:outline-none"
              >
                {ORIENTATION_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <span className="text-[11px] text-muted">
                {pageMode === "fit"
                  ? "Ukuran halaman mengikuti gambar."
                  : perPage > 1
                    ? "Otomatis mengikuti gambar pertama tiap halaman."
                    : "Otomatis mengikuti rasio tiap gambar."}
              </span>
            </label>

            <label
              className={cn(
                "flex flex-col gap-2 rounded-2xl border border-slate-200 p-4",
                pageMode === "fit" && "opacity-50",
              )}
            >
              <span className="text-xs font-semibold text-secondary">
                Gambar per halaman
              </span>
              <select
                aria-label="Gambar per halaman"
                value={imagesPerPage}
                onChange={(e) => {
                  setImagesPerPage(Number(e.target.value) as PdfImagesPerPage);
                  clearResult();
                }}
                disabled={working || pageMode === "fit"}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-secondary focus:ring-2 focus:ring-primary/30 focus:outline-none"
              >
                {PDF_IMAGES_PER_PAGE_OPTIONS.map((value) => (
                  <option key={value} value={value}>
                    {value} gambar
                  </option>
                ))}
              </select>
              <span className="text-[11px] text-muted">
                {pageMode === "fit"
                  ? "Tidak tersedia saat halaman mengikuti ukuran gambar."
                  : imagesPerPage === 1
                    ? "Satu gambar memenuhi area konten."
                    : `${imagesPerPage} gambar dalam sel terpisah; otomatis mengikuti gambar pertama.`}
              </span>
            </label>

            <label
              className={cn(
                "flex flex-col gap-2 rounded-2xl border border-slate-200 p-4",
                pageMode === "fit" && "opacity-50",
              )}
            >
              <span className="flex items-center justify-between text-xs font-semibold text-secondary">
                Tepi halaman
                <span className="font-mono text-muted">{margin} pt</span>
              </span>
              <input
                type="range"
                min={0}
                max={96}
                step={8}
                value={margin}
                disabled={working || pageMode === "fit"}
                onChange={(e) => {
                  setMargin(Number(e.target.value));
                  clearResult();
                }}
                className="h-2 w-full cursor-pointer accent-primary"
              />
              <span className="text-[11px] text-muted">
                Jarak tepi di sekeliling gambar.
              </span>
            </label>

            <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 p-4">
              <span className="text-xs font-semibold text-secondary">Mode gambar</span>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Mode gambar">
                {FIT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={
                      working || (opt.value === "cover" && pageMode === "fit")
                    }
                    aria-pressed={fitMode === opt.value}
                    onClick={() => {
                      setFitMode(opt.value);
                      clearResult();
                    }}
                    className={cn(
                      "rounded-xl border p-2.5 text-left text-xs transition-colors focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none disabled:cursor-not-allowed",
                      fitMode === opt.value
                        ? "border-primary bg-primary-50 font-semibold text-primary"
                        : "border-slate-200 text-secondary hover:border-primary/40",
                    )}
                  >
                    <span className="block font-semibold">{opt.label}</span>
                    <span className="mt-0.5 block opacity-70">{opt.hint}</span>
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-muted">
                {pageMode === "fit"
                  ? "Contain selalu dipakai saat halaman mengikuti gambar."
                  : fitMode === "cover"
                    ? perPage > 1
                      ? "Cover memotong tiap gambar agar memenuhi selnya."
                      : "Cover memotong tepi gambar agar memenuhi area halaman."
                    : perPage > 1
                      ? "Contain memuat tiap gambar; latar mengisi sisa sel."
                      : "Contain memuat seluruh gambar; latar mengisi ruang kosong."}
              </span>
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 p-4 sm:col-span-2">
              <span className="text-xs font-semibold text-secondary">Latar halaman</span>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="color"
                  aria-label="Pilih warna latar halaman"
                  value={colorInputValue(background)}
                  disabled={working}
                  onChange={(e) => {
                    setBackground(e.target.value);
                    clearResult();
                  }}
                  className="h-9 w-12 cursor-pointer rounded-lg border border-slate-200 bg-white p-1 disabled:cursor-not-allowed"
                />
                <input
                  type="text"
                  aria-label="Kode warna latar halaman"
                  value={background}
                  maxLength={9}
                  disabled={working}
                  onChange={(e) => {
                    setBackground(e.target.value);
                    clearResult();
                  }}
                  className={cn(
                    "h-9 w-32 rounded-lg border px-2.5 font-mono text-sm text-secondary focus:ring-2 focus:ring-primary/30 focus:outline-none",
                    backgroundValid ? "border-slate-200" : "border-rose-300",
                  )}
                />
                <span
                  className={cn(
                    "text-[11px]",
                    backgroundValid ? "text-muted" : "text-rose-600",
                  )}
                >
                  {backgroundValid
                    ? "Gunakan format #rrggbb."
                    : "Kode warna tidak valid."}
                </span>
              </div>
              <span className="text-[11px] text-muted">
                Gambar transparan menampilkan warna latar ini secara konsisten.
              </span>
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 p-4 sm:col-span-2">
              <span className="text-xs font-semibold text-secondary">
                Metadata dokumen (opsional)
              </span>
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  aria-label="Judul dokumen"
                  placeholder="Judul dokumen"
                  value={title}
                  maxLength={120}
                  disabled={working}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    clearResult();
                  }}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-secondary focus:ring-2 focus:ring-primary/30 focus:outline-none"
                />
                <input
                  type="text"
                  aria-label="Penulis dokumen"
                  placeholder="Penulis"
                  value={author}
                  maxLength={80}
                  disabled={working}
                  onChange={(e) => {
                    setAuthor(e.target.value);
                    clearResult();
                  }}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-secondary focus:ring-2 focus:ring-primary/30 focus:outline-none"
                />
              </div>
              <label className="mt-1 flex items-center gap-2 text-xs text-secondary">
                <input
                  type="checkbox"
                  checked={pageNumbers}
                  disabled={working || pageMode === "fit"}
                  onChange={(e) => {
                    setPageNumbers(e.target.checked);
                    clearResult();
                  }}
                  className="h-4 w-4 rounded border-slate-300 accent-primary"
                />
                Nomor halaman
                <span className="text-muted">
                  {pageMode === "fit"
                    ? "(tidak tersedia untuk ukuran gambar)"
                    : "(di bagian bawah halaman)"}
                </span>
              </label>
              <label className="mt-1 flex items-center gap-2 text-xs text-secondary">
                <input
                  type="checkbox"
                  checked={coverPage}
                  disabled={working}
                  onChange={(e) => {
                    setCoverPage(e.target.checked);
                    clearResult();
                  }}
                  className="h-4 w-4 rounded border-slate-300 accent-primary"
                />
                Halaman sampul
                <span className="text-muted">
                  {pageMode === "fit" || orientation === "auto"
                    ? "(judul/penulis; A4 potret)"
                    : "(judul/penulis sebelum gambar)"}
                </span>
              </label>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button
              onClick={buildPdf}
              disabled={working || !backgroundValid || items.length === 0}
            >
              {working ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menyusun… {progress.done}/{progress.total}
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4" />
                  Buat PDF
                </>
              )}
            </Button>
            <p className="text-xs text-muted">
              {totalPages} halaman
              {coverPage ? " (termasuk sampul)" : ""} · total input{" "}
              {formatBytes(totalInputBytes)}
            </p>
            <p
              className="basis-full text-[11px] text-muted"
              title="Perkiraan berdasarkan ukuran berkas input; ukuran akhir bisa berbeda."
            >
              Perkiraan kasar hasil: {formatBytes(sizeEstimate.min)}–
              {formatBytes(sizeEstimate.max)} · ukuran pasti muncul setelah PDF
              dibuat.
            </p>
          </div>
        </div>
      )}

      {error && (
        <p className="flex items-start gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      {result && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600">
            <Check className="h-4 w-4" />
            PDF siap diunduh
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            <Stat label="Nama berkas" value={result.name} />
            <Stat label="Ukuran" value={formatBytes(result.size)} />
            <Stat label="Halaman" value={`${result.pages}`} />
          </dl>
          <div className="mt-5 flex flex-wrap gap-3">
            <ButtonAnchor href={result.url} download={result.name}>
              <Download className="h-4 w-4" />
              Unduh PDF
            </ButtonAnchor>
            <Button variant="outline" onClick={reset}>
              Mulai lagi
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function IconButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-primary/40 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-surface px-4 py-3">
      <dt className="text-[11px] font-medium text-muted">{label}</dt>
      <dd className="mt-0.5 truncate font-semibold text-secondary">{value}</dd>
    </div>
  );
}
