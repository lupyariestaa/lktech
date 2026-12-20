"use client";
/* eslint-disable @next/next/no-img-element -- Pratinjau memakai object URL blob lokal. */

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  Download,
  FileArchive,
  FileText,
  Loader2,
  RotateCcw,
  X,
} from "lucide-react";
import { ImageDropzone } from "@/components/tools/image-dropzone";
import { Button, ButtonAnchor } from "@/components/ui/button";
import { canvasToBlob, createCanvas } from "@/lib/tools/image-client";
import { inspectImageHeader } from "@/lib/tools/image-header-pure";
import { formatBytes } from "@/lib/tools/image-tool-pure";
import {
  PDF_LIMITS,
  buildPageImageName,
  computePageRenderSize,
  hasExpectedPdfImageOutput,
  pageNumbersByParity,
  parsePageRange,
  validatePdfFile,
  type PdfRenderFormat,
} from "@/lib/tools/pdf-tool-pure";
import { buildZipStore } from "@/lib/tools/zip-store";
import type { PDFDocumentProxy } from "pdfjs-dist";

type Status = "idle" | "reading" | "rendering" | "done" | "error";
type ItemStatus = "waiting" | "processing" | "success" | "failed" | "cancelled";

type Preview = { page: number; url: string; width: number; height: number };
type Result = {
  page: number;
  status: ItemStatus;
  blob?: Blob;
  url?: string;
  name?: string;
  size?: number;
  width?: number;
  height?: number;
  error?: string;
};
type ZipResult = { url: string; name: string; size: number };

const SCALE_OPTIONS: Array<{ value: number; label: string }> = [
  { value: 1, label: "Web · 72 dpi (1×)" },
  { value: 1.5, label: "Standar · 108 dpi (1,5×)" },
  { value: 2, label: "Cetak ringan · 144 dpi (2×)" },
  { value: 3, label: "Cetak · 216 dpi (3×)" },
];
const ACCEPT = "application/pdf,.pdf";
const JPEG_QUALITY = 0.92;

const STATUS_LABEL: Record<ItemStatus, string> = {
  waiting: "Menunggu",
  processing: "Merender…",
  success: "Selesai",
  failed: "Gagal",
  cancelled: "Dibatalkan",
};
const STATUS_STYLE: Record<ItemStatus, string> = {
  waiting: "bg-slate-100 text-slate-600",
  processing: "bg-blue-50 text-blue-700",
  success: "bg-emerald-50 text-emerald-700",
  failed: "bg-rose-50 text-rose-700",
  cancelled: "bg-amber-50 text-amber-700",
};

/** PDF Render Studio — pilih, pratinjau, render berurutan, lalu unduh/ZIP lokal. */
export function PdfToImageTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [format, setFormat] = useState<PdfRenderFormat>("png");
  const [scale, setScale] = useState(2);
  const [rangeInput, setRangeInput] = useState("");
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [previews, setPreviews] = useState<Preview[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [zipping, setZipping] = useState(false);
  const [zip, setZip] = useState<ZipResult | null>(null);
  const rangeInputId = useId();

  const docRef = useRef<PDFDocumentProxy | null>(null);
  const previewUrlsRef = useRef(new Set<string>());
  const resultUrlsRef = useRef(new Set<string>());
  const zipRef = useRef<ZipResult | null>(null);
  const cancelRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(
    () => () => {
      mountedRef.current = false;
      for (const url of previewUrlsRef.current) URL.revokeObjectURL(url);
      for (const url of resultUrlsRef.current) URL.revokeObjectURL(url);
      previewUrlsRef.current.clear();
      resultUrlsRef.current.clear();
      docRef.current?.loadingTask.destroy().catch(() => {});
      docRef.current = null;
    },
    [],
  );

  const clearZip = () => {
    const current = zipRef.current;
    if (current) {
      URL.revokeObjectURL(current.url);
      resultUrlsRef.current.delete(current.url);
    }
    zipRef.current = null;
    setZip(null);
  };

  const clearResults = () => {
    clearZip();
    for (const url of resultUrlsRef.current) URL.revokeObjectURL(url);
    resultUrlsRef.current.clear();
    setResults([]);
  };

  const clearPreviews = () => {
    for (const url of previewUrlsRef.current) URL.revokeObjectURL(url);
    previewUrlsRef.current.clear();
    setPreviews([]);
  };

  const reset = () => {
    if (status === "reading" || status === "rendering" || zipping) return;
    clearResults();
    clearPreviews();
    docRef.current?.loadingTask.destroy().catch(() => {});
    docRef.current = null;
    setFile(null);
    setPageCount(0);
    setRangeInput("");
    setSelectedPages([]);
    setError(null);
    setNotice(null);
    setStatus("idle");
    setProgress({ done: 0, total: 0 });
  };

  const resetOutputForSetting = () => {
    if (status === "rendering" || zipping) return;
    if (results.length > 0) {
      clearResults();
      setNotice("Pengaturan berubah — hasil sebelumnya dibersihkan. Render lagi.");
    }
  };

  const makePreviews = async (doc: PDFDocumentProxy, total: number) => {
    const count = Math.min(total, PDF_LIMITS.maxPages);
    const generated: Preview[] = [];
    for (let pageNumber = 1; pageNumber <= count; pageNumber += 1) {
      const page = await doc.getPage(pageNumber);
      try {
        const base = page.getViewport({ scale: 1 });
        const thumbScale = Math.min(0.32, 220 / Math.max(base.width, base.height));
        const viewport = page.getViewport({ scale: thumbScale });
        const canvas = createCanvas(viewport.width, viewport.height);
        try {
          await page.render({ canvas, viewport, background: "#ffffff" }).promise;
          const blob = await canvasToBlob(canvas, "image/png");
          const url = URL.createObjectURL(blob);
          previewUrlsRef.current.add(url);
          generated.push({ page: pageNumber, url, width: canvas.width, height: canvas.height });
        } finally {
          canvas.width = 1;
          canvas.height = 1;
        }
      } finally {
        page.cleanup();
      }
      if (mountedRef.current) setPreviews([...generated]);
    }
  };

  const onFiles = async (files: FileList | File[]) => {
    const picked = Array.from(files)[0];
    if (!picked) return;
    const check = validatePdfFile(picked);
    if (!check.ok) {
      reset();
      setError(check.reason);
      setStatus("error");
      return;
    }

    reset();
    setStatus("reading");
    try {
      const buffer = await picked.arrayBuffer();
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
      const doc = await pdfjs.getDocument({
        data: buffer,
        cMapUrl: "/pdfjs/cmaps/",
        cMapPacked: true,
        standardFontDataUrl: "/pdfjs/standard_fonts/",
        wasmUrl: "/pdfjs/wasm/",
        iccUrl: "/pdfjs/iccs/",
      }).promise;
      docRef.current = doc;
      setFile(picked);
      setPageCount(doc.numPages);
      const initial = Array.from(
        { length: Math.min(doc.numPages, PDF_LIMITS.maxPages) },
        (_, index) => index + 1,
      );
      setSelectedPages(initial);
      setRangeInput("");
      await makePreviews(doc, doc.numPages);
      if (!mountedRef.current) return;
      setNotice(
        doc.numPages > PDF_LIMITS.maxPages
          ? `Pratinjau dan satu proses dibatasi ${PDF_LIMITS.maxPages} halaman pertama. Pilih rentang lain untuk halaman setelahnya.`
          : null,
      );
      setStatus("idle");
    } catch (cause) {
      setError(describeError(cause));
      setStatus("error");
    }
  };

  const setPages = (next: number[]) => {
    const normalized = [...new Set(next)]
      .filter((page) => Number.isInteger(page) && page >= 1 && page <= pageCount)
      .sort((a, b) => a - b);
    if (normalized.length > PDF_LIMITS.maxPages) {
      setSelectedPages(normalized.slice(0, PDF_LIMITS.maxPages));
      setNotice(`Maksimum ${PDF_LIMITS.maxPages} halaman per proses. Pilihan dipangkas.`);
    } else {
      setSelectedPages(normalized);
    }
    resetOutputForSetting();
  };

  const togglePage = (page: number) => {
    if (status === "rendering" || zipping) return;
    setPages(selectedPages.includes(page) ? selectedPages.filter((item) => item !== page) : [...selectedPages, page]);
  };

  const applyRange = () => {
    const parsed = parsePageRange(rangeInput, pageCount);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    setError(null);
    setPages(parsed.pages);
  };

  const renderPages = async (pages: number[], retry = false) => {
    const doc = docRef.current;
    if (!doc || !file || pages.length === 0 || status === "rendering" || zipping) return;
    cancelRef.current = false;
    setError(null);
    clearZip();
    setStatus("rendering");
    setProgress({ done: 0, total: pages.length });

    if (retry) {
      setResults((current) =>
        current.map((item) =>
          pages.includes(item.page)
            ? { page: item.page, status: "waiting" as const }
            : item,
        ),
      );
    } else {
      clearResults();
      setResults(pages.map((page) => ({ page, status: "waiting" })));
    }

    let done = 0;
    for (const pageNumber of pages) {
      if (cancelRef.current) {
        setResults((current) =>
          current.map((item) =>
            item.page === pageNumber && item.status === "waiting"
              ? { ...item, status: "cancelled" as const }
              : item,
          ),
        );
        done += 1;
        setProgress({ done, total: pages.length });
        continue;
      }
      setResults((current) =>
        current.map((item) => (item.page === pageNumber ? { ...item, status: "processing" } : item)),
      );
      try {
        const page = await doc.getPage(pageNumber);
        try {
          const base = page.getViewport({ scale: 1 });
          const size = computePageRenderSize(base.width, base.height, scale);
          const viewport = page.getViewport({ scale: size.scale });
          const canvas = createCanvas(viewport.width, viewport.height);
          try {
            await page.render({ canvas, viewport, background: "#ffffff" }).promise;
            if (cancelRef.current) throw new CancelledRenderError();
            const blob = await canvasToBlob(
              canvas,
              format === "jpeg" ? "image/jpeg" : "image/png",
              format === "jpeg" ? JPEG_QUALITY : undefined,
            );
            const bytes = new Uint8Array(await blob.slice(0, 256 * 1024).arrayBuffer());
            if (!hasExpectedPdfImageOutput(format, blob.type, bytes)) {
              throw new Error("Signature hasil tidak cocok dengan format yang dipilih.");
            }
            const header = inspectImageHeader(bytes);
            if (!header.ok || header.width !== canvas.width || header.height !== canvas.height) {
              throw new Error("Dimensi hasil tidak dapat diverifikasi.");
            }
            const url = URL.createObjectURL(blob);
            resultUrlsRef.current.add(url);
            setResults((current) =>
              current.map((item) =>
                item.page === pageNumber
                  ? {
                      page: pageNumber,
                      status: "success" as const,
                      blob,
                      url,
                      name: buildPageImageName(
                        file.name,
                        pageNumber,
                        doc.numPages,
                        format === "jpeg" ? "jpg" : "png",
                      ),
                      size: blob.size,
                      width: header.width,
                      height: header.height,
                    }
                  : item,
              ),
            );
          } finally {
            canvas.width = 1;
            canvas.height = 1;
          }
        } finally {
          page.cleanup();
        }
      } catch (cause) {
        const cancelled = cause instanceof CancelledRenderError || cancelRef.current;
        setResults((current) =>
          current.map((item) =>
            item.page === pageNumber
              ? {
                  ...item,
                  status: cancelled ? ("cancelled" as const) : ("failed" as const),
                  error: cancelled ? undefined : describeError(cause),
                }
              : item,
          ),
        );
      }
      done += 1;
      setProgress({ done, total: pages.length });
    }
    if (!mountedRef.current) return;
    setStatus("done");
    if (cancelRef.current) setNotice("Render dihentikan. Halaman yang belum selesai ditandai dibatalkan.");
  };

  const retryPage = (page: number) => void renderPages([page], true);

  const buildZip = async () => {
    if (status === "rendering" || zipping || !file) return;
    const successes = results.filter(
      (item): item is Result & Required<Pick<Result, "blob" | "name" | "size">> =>
        item.status === "success" && Boolean(item.blob && item.name && item.size !== undefined),
    );
    if (successes.length === 0) return;
    const totalBytes = successes.reduce((total, item) => total + item.size, 0);
    const maxZipBytes = 100 * 1024 * 1024;
    if (totalBytes > maxZipBytes) {
      setError(`Total hasil ${formatBytes(totalBytes)} melebihi batas aman ZIP ${formatBytes(maxZipBytes)}. Unduh satu per satu.`);
      return;
    }
    setZipping(true);
    setError(null);
    try {
      const entries = await Promise.all(
        successes.map(async (item) => ({
          name: item.name,
          data: new Uint8Array(await item.blob.arrayBuffer()),
        })),
      );
      const bytes = buildZipStore(entries);
      clearZip();
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/zip" });
      const url = URL.createObjectURL(blob);
      resultUrlsRef.current.add(url);
      const next = {
        url,
        name: `${file.name.replace(/\.[^./\\]+$/, "") || "pdf"}-gambar.zip`,
        size: blob.size,
      };
      zipRef.current = next;
      setZip(next);
      setNotice(`ZIP berisi ${entries.length} hasil yang sudah diverifikasi.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ZIP hasil tidak dapat dibuat.");
    } finally {
      if (mountedRef.current) setZipping(false);
    }
  };

  const previewPages = previews.map((item) => item.page);
  const selectedSet = useMemo(() => new Set(selectedPages), [selectedPages]);
  const successCount = results.filter((item) => item.status === "success").length;
  const failed = results.filter((item) => item.status === "failed");
  const busy = status === "reading" || status === "rendering" || zipping;

  return (
    <div className="flex flex-col gap-6">
      <p role="status" aria-live="polite" className="sr-only">
        {status === "reading"
          ? "Membaca PDF dan membuat pratinjau halaman."
          : status === "rendering"
            ? `Merender halaman ${progress.done} dari ${progress.total}.`
            : status === "done"
              ? `${successCount} gambar siap diunduh.`
              : error ?? ""}
      </p>

      {!file ? (
        <ImageDropzone
          onFiles={onFiles}
          accept={ACCEPT}
          disabled={busy}
          label="Pilih berkas PDF"
          dropHint="atau seret & lepas PDF ke sini"
          hint={`Maks ${formatBytes(PDF_LIMITS.maxFileBytes)} · ${PDF_LIMITS.maxPages} halaman per proses.`}
        />
      ) : (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-50 text-primary">
                <FileText className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-secondary">{file.name}</p>
                <p className="text-xs text-muted">{formatBytes(file.size)} · {pageCount} halaman</p>
              </div>
            </div>
            <button type="button" onClick={reset} disabled={busy} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-500 transition-colors hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed">
              <RotateCcw className="h-3.5 w-3.5" /> Ganti berkas
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <label className="flex flex-col gap-2 rounded-2xl border border-slate-200 p-4">
              <span className="text-xs font-semibold text-secondary">Format</span>
              <select value={format} disabled={busy} onChange={(event) => { resetOutputForSetting(); setFormat(event.target.value as PdfRenderFormat); }} className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-secondary focus:ring-2 focus:ring-primary focus:outline-none">
                <option value="png">PNG — transparansi tidak dibutuhkan</option>
                <option value="jpeg">JPG — kualitas 92%, latar putih</option>
              </select>
            </label>
            <label className="flex flex-col gap-2 rounded-2xl border border-slate-200 p-4">
              <span className="text-xs font-semibold text-secondary">Resolusi</span>
              <select value={scale} disabled={busy} onChange={(event) => { resetOutputForSetting(); setScale(Number(event.target.value)); }} className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-secondary focus:ring-2 focus:ring-primary focus:outline-none">
                {SCALE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
            <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 p-4">
              <span className="text-xs font-semibold text-secondary">Halaman dipilih</span>
              <p className="text-sm font-bold text-primary">{selectedPages.length} dari {pageCount}</p>
              <p className="text-[11px] leading-relaxed text-muted">Maksimum {PDF_LIMITS.maxPages} per render. Klik kartu atau gunakan pilihan cepat.</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            <button type="button" disabled={busy} onClick={() => setPages(previewPages)} className="rounded-full border border-slate-200 px-3 py-1.5 font-semibold text-slate-600 hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed">Pilih semua pratinjau</button>
            <button type="button" disabled={busy} onClick={() => setPages([])} className="rounded-full border border-slate-200 px-3 py-1.5 font-semibold text-slate-600 hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed">Bersihkan pilihan</button>
            <button type="button" disabled={busy} onClick={() => setPages(pageNumbersByParity(pageCount, "odd"))} className="rounded-full border border-slate-200 px-3 py-1.5 font-semibold text-slate-600 hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed">Halaman ganjil</button>
            <button type="button" disabled={busy} onClick={() => setPages(pageNumbersByParity(pageCount, "even"))} className="rounded-full border border-slate-200 px-3 py-1.5 font-semibold text-slate-600 hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed">Halaman genap</button>
            <div className="flex min-w-56 flex-1 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 focus-within:ring-2 focus-within:ring-primary">
              <label htmlFor={rangeInputId} className="shrink-0 font-semibold text-slate-600">Rentang</label>
              <input id={rangeInputId} value={rangeInput} disabled={busy} onChange={(event) => setRangeInput(event.target.value)} placeholder="1-3,5 atau 8-" className="min-w-0 flex-1 bg-transparent text-secondary outline-none placeholder:text-slate-500" />
              <button type="button" disabled={busy} onClick={applyRange} className="font-semibold text-primary disabled:cursor-not-allowed">Pakai</button>
            </div>
          </div>
        </section>
      )}

      {file && previews.length > 0 && (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div><h2 className="text-lg font-bold text-secondary">Pilih halaman</h2><p className="mt-1 text-sm text-muted">Pratinjau dibuat lokal. Bingkai biru masuk antrean render.</p></div>
            <p className="text-xs text-muted">{previews.length} pratinjau</p>
          </div>
          <ul aria-label="Pratinjau halaman PDF" className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {previews.map((preview) => {
              const selected = selectedSet.has(preview.page);
              return <li key={preview.page}><button type="button" aria-pressed={selected} disabled={busy} onClick={() => togglePage(preview.page)} className={`group w-full overflow-hidden rounded-2xl border text-left transition-colors focus:outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed ${selected ? "border-primary bg-primary-50" : "border-slate-200 bg-white hover:border-primary/40"}`}>
                <span className="grid h-32 place-items-center overflow-hidden bg-slate-50 p-2 sm:h-36">{/* Object URL lokal; Next Image tidak menangani blob URL. */}<img src={preview.url} alt={`Pratinjau halaman ${preview.page}`} className="h-full w-full object-contain" /></span>
                <span className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-secondary"><span>Hal. {preview.page}</span><span className={selected ? "text-primary" : "text-muted"}>{selected ? "Dipilih" : "Pilih"}</span></span>
              </button></li>;
            })}
          </ul>
          {pageCount > previews.length && <p className="mt-4 text-xs text-muted">Halaman setelah {previews.length} tetap dapat dipilih melalui input Rentang, hingga {PDF_LIMITS.maxPages} halaman per proses.</p>}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button onClick={() => void renderPages(selectedPages)} disabled={busy || selectedPages.length === 0}>
              {status === "rendering" ? <><Loader2 className="h-4 w-4 animate-spin" /> Merender… {progress.done}/{progress.total}</> : "Render halaman dipilih"}
            </Button>
            {status === "rendering" && <Button variant="outline" onClick={() => { cancelRef.current = true; }}><X className="h-4 w-4" /> Hentikan setelah halaman ini</Button>}
          </div>
        </section>
      )}

      {notice && <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{notice}</p>}
      {error && <p className="flex items-start gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><span>{error}</span></p>}

      {results.length > 0 && <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><div className="flex items-center gap-2 text-sm font-semibold text-emerald-600"><Check className="h-4 w-4" /> {successCount} hasil terverifikasi</div><p className="mt-1 text-xs text-muted">MIME, signature, dan dimensi hasil diperiksa sebelum unduh atau ZIP.</p></div>
          <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => void renderPages(failed.map((item) => item.page), true)} disabled={busy || failed.length === 0}>Ulangi gagal ({failed.length})</Button><Button variant="outline" size="sm" onClick={() => void buildZip()} disabled={busy || successCount === 0}><FileArchive className="h-4 w-4" /> {zipping ? "Menyiapkan ZIP…" : "Buat ZIP hasil"}</Button></div>
        </div>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((result) => <li key={result.page} className="overflow-hidden rounded-2xl border border-slate-200">
            <div className="grid h-40 place-items-center overflow-hidden bg-slate-50">{result.url ? <>{/* Object URL lokal; Next Image tidak menangani blob URL. */}<img src={result.url} alt={`Hasil halaman ${result.page}`} className="h-full w-full object-contain" /></> : result.status === "processing" ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : <FileText className="h-6 w-6 text-slate-300" />}</div>
            <div className="p-3"><div className="flex items-center justify-between gap-2"><p className="font-semibold text-secondary">Hal. {result.page}</p><span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[result.status]}`}>{STATUS_LABEL[result.status]}</span></div>
              {result.status === "success" && <p className="mt-1 text-[11px] text-muted">{result.width} × {result.height} px · {formatBytes(result.size ?? 0)}</p>}
              {result.error && <p className="mt-1 line-clamp-2 text-[11px] text-rose-700">{result.error}</p>}
              <div className="mt-3 flex gap-2">{result.url && result.name && <ButtonAnchor href={result.url} download={result.name} variant="outline" size="sm"><Download className="h-4 w-4" /> Unduh</ButtonAnchor>}{result.status === "failed" && <Button variant="outline" size="sm" onClick={() => retryPage(result.page)} disabled={busy}>Ulangi</Button>}</div>
            </div>
          </li>)}
        </ul>
      </section>}

      {zip && <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-emerald-200 bg-emerald-50 p-5"><div><p className="font-semibold text-emerald-800">ZIP hasil siap</p><p className="text-xs text-emerald-700">{formatBytes(zip.size)} · hanya hasil terverifikasi.</p></div><ButtonAnchor href={zip.url} download={zip.name}><Download className="h-4 w-4" /> Unduh ZIP</ButtonAnchor></section>}
    </div>
  );
}

class CancelledRenderError extends Error {}

/** Terjemahkan error pdf.js menjadi pesan jujur dan dapat ditindaklanjuti. */
function describeError(error: unknown): string {
  const name = (error as { name?: string } | null)?.name;
  if (name === "PasswordException") return "PDF ini dilindungi kata sandi. Buka proteksinya dulu, lalu coba lagi.";
  if (name === "InvalidPDFException") return "Berkas ini bukan PDF yang valid atau rusak.";
  if (error instanceof Error && error.message) return error.message;
  return "Terjadi kesalahan saat merender PDF.";
}
