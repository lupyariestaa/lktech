"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowDownToLine, Check, Copy, Download, Eraser, Sparkles, Wand2 } from "lucide-react";
import { Button, ButtonAnchor } from "@/components/ui/button";
import {
  BASE64_LIMITS,
  CSV_PREVIEW_LIMITS,
  TEXT_LIMITS,
  countTextStats,
  transformText,
  type CsvDelimiterOption,
  type JsonIndent,
  type LineEnding,
  type TextMode,
  type TextStats,
  type TransformMeta,
} from "@/lib/tools/text-pure";
import { cn } from "@/lib/utils";

const MODE_OPTIONS: Array<{
  value: TextMode;
  label: string;
  group: "JSON" | "Teks & data" | "Base64";
}> = [
  { value: "json-pretty", label: "Rapikan JSON", group: "JSON" },
  { value: "json-minify", label: "Minify JSON", group: "JSON" },
  { value: "text-clean", label: "Rapikan teks", group: "Teks & data" },
  { value: "csv-clean", label: "Rapikan CSV", group: "Teks & data" },
  { value: "url-clean", label: "Rapikan daftar URL", group: "Teks & data" },
  { value: "base64-encode", label: "Encode Base64", group: "Base64" },
  { value: "base64-decode", label: "Decode Base64", group: "Base64" },
];

const INDENT_OPTIONS: Array<{ value: JsonIndent; label: string }> = [
  { value: 2, label: "2 spasi" },
  { value: 4, label: "4 spasi" },
  { value: "tab", label: "Tab" },
];

const CSV_DELIMITER_OPTIONS: Array<{ value: CsvDelimiterOption; label: string }> = [
  { value: "auto", label: "Deteksi otomatis" },
  { value: ",", label: "Koma (,)" },
  { value: ";", label: "Titik koma (;)" },
  { value: "\t", label: "Tab" },
];

const SAMPLES: Record<TextMode, string> = {
  "json-pretty":
    '{"nama":"LKTech","layanan":["website","mobile"],"aktif":true,"harga":{"mulai":1500000,"mata":"IDR"}}',
  "json-minify":
    '{"nama":"LKTech","layanan":["website","mobile"],"aktif":true,"harga":{"mulai":1500000,"mata":"IDR"}}',
  "text-clean": "halo dunia  \n\n\n\n  lktech  \n",
  "csv-clean": 'nama,kota,nilai\r\n"Budi, S","Bandung",90\r\nSiti,"Jakarta",85\r\n',
  "url-clean": " https://Example.com:443/a \nhttps://example.com/a\nhttp://contoh.test/path \n",
  "base64-encode": "Halo, LKTech!",
  "base64-decode": "SGFsbywgTEtUZWNoIQ==",
};

/** Label delimiter CSV yang ramah dibaca. */
function delimiterLabel(delimiter: "," | ";" | "\t"): string {
  if (delimiter === ",") return "koma";
  if (delimiter === ";") return "titik koma";
  return "tab";
}

/** Ringkas selisih statistik dengan tanda yang jelas. */
function formatDelta(delta: number, unit: string): string {
  if (delta === 0) return `0 ${unit}`;
  return `${delta > 0 ? "+" : "−"}${Math.abs(delta).toLocaleString("id-ID")} ${unit}`;
}

/** Tool Formatter Teks — rapikan JSON/teks/CSV/URL. Diproses di browser. */
export function TextFormatterTool() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<TextMode>("json-pretty");
  const [indent, setIndent] = useState<JsonIndent>(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [lineEnding, setLineEnding] = useState<LineEnding>("lf");
  const [dedupe, setDedupe] = useState(false);
  const [csvDelimiter, setCsvDelimiter] = useState<CsvDelimiterOption>("auto");
  const [urlNormalize, setUrlNormalize] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
  const [outputStats, setOutputStats] = useState<TextStats | null>(null);
  const [resultMeta, setResultMeta] = useState<TransformMeta | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const urlRef = useRef<string | null>(null);
  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  const inputStats = useMemo(() => countTextStats(input), [input]);
  const isJson = mode === "json-pretty" || mode === "json-minify";
  const isText = mode === "text-clean";
  const isCsv = mode === "csv-clean";
  const isUrl = mode === "url-clean";
  const isBase64 = mode === "base64-encode" || mode === "base64-decode";
  const overLimit = inputStats.chars > TEXT_LIMITS.maxInputChars;

  const clearResult = () => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    setOutput(null);
    setOutputStats(null);
    setResultMeta(null);
    setResultUrl(null);
    setError(null);
  };

  const onProcess = () => {
    const result = transformText(input, {
      mode,
      indent,
      sortKeys: isJson && sortKeys,
      lineEnding,
      removeDuplicateLines: isText && dedupe,
      csvDelimiter: isCsv ? csvDelimiter : undefined,
      urlNormalize: isUrl && urlNormalize,
    });
    clearResult();
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setOutput(result.output);
    setOutputStats(result.stats);
    setResultMeta(result.meta ?? null);
    const mimeType = isJson
      ? "application/json"
      : isCsv
        ? "text/csv"
        : "text/plain";
    const blob = new Blob([result.output], { type: mimeType });
    const url = URL.createObjectURL(blob);
    urlRef.current = url;
    setResultUrl(url);
  };

  const onCopy = async () => {
    if (output === null) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard tidak tersedia — hasil tetap bisa disalin manual */
    }
  };

  const downloadName = isJson ? "hasil.json" : isCsv ? "hasil.csv" : "hasil.txt";
  const changeSummary = useMemo(() => {
    if (!outputStats) return null;
    return {
      lineDelta: outputStats.lines - inputStats.lines,
      charDelta: outputStats.chars - inputStats.chars,
      byteDelta: outputStats.bytes - inputStats.bytes,
    };
  }, [outputStats, inputStats]);

  const useOutputAsInput = () => {
    if (output === null) return;
    if (
      input.trim() &&
      input !== output &&
      !window.confirm("Ganti masukan dengan hasil? Draf masukan saat ini akan hilang.")
    ) {
      return;
    }
    setInput(output);
    clearResult();
  };

  const inputPlaceholder = isCsv
    ? "Tempel CSV di sini…"
    : isUrl
      ? "Tempel satu URL http/https per baris…"
      : isBase64
        ? mode === "base64-encode"
          ? "Tempel teks UTF-8 yang akan di-encode ke Base64…"
          : "Tempel Base64 standar yang akan di-decode…"
        : "Tempel JSON atau teks di sini…";

  return (
    <div className="flex flex-col gap-6">
      {/* Kontrol */}
      <div className="flex flex-wrap items-end gap-4 rounded-3xl border border-slate-200 bg-white p-5">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-secondary">Mode</span>
          <select
            value={mode}
            onChange={(e) => {
              setMode(e.target.value as TextMode);
              clearResult();
            }}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-secondary focus:ring-2 focus:ring-primary focus:outline-none"
          >
            {(["JSON", "Teks & data", "Base64"] as const).map((group) => (
              <optgroup key={group} label={group}>
                {MODE_OPTIONS.filter((option) => option.group === group).map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>

        {mode === "json-pretty" && (
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-secondary">Indentasi</span>
            <select
              value={String(indent)}
              onChange={(e) => {
                setIndent(e.target.value === "tab" ? "tab" : (Number(e.target.value) as 2 | 4));
                clearResult();
              }}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-secondary focus:ring-2 focus:ring-primary focus:outline-none"
            >
              {INDENT_OPTIONS.map((o) => (
                <option key={String(o.value)} value={String(o.value)}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        )}

        {isJson && (
          <label className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-secondary">
            <input
              type="checkbox"
              checked={sortKeys}
              onChange={(e) => {
                setSortKeys(e.target.checked);
                clearResult();
              }}
              className="h-4 w-4 accent-primary"
            />
            Urutkan kunci
          </label>
        )}

        {isCsv && (
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-secondary">Delimiter CSV</span>
            <select
              value={csvDelimiter}
              onChange={(e) => {
                setCsvDelimiter(e.target.value as CsvDelimiterOption);
                clearResult();
              }}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-secondary focus:ring-2 focus:ring-primary focus:outline-none"
            >
              {CSV_DELIMITER_OPTIONS.map((option) => (
                <option key={String(option.value)} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        )}

        {isUrl && (
          <label className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-secondary">
            <input
              type="checkbox"
              checked={urlNormalize}
              onChange={(e) => {
                setUrlNormalize(e.target.checked);
                clearResult();
              }}
              className="h-4 w-4 accent-primary"
            />
            Normalisasi URL
          </label>
        )}

        {(isText || isCsv || isUrl) && (
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-secondary">Akhir baris</span>
            <select
              value={lineEnding}
              onChange={(e) => {
                setLineEnding(e.target.value as LineEnding);
                clearResult();
              }}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-secondary focus:ring-2 focus:ring-primary focus:outline-none"
            >
              <option value="lf">LF (Unix)</option>
              <option value="crlf">CRLF (Windows)</option>
            </select>
          </label>
        )}

        {isText && (
          <label className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-secondary">
            <input
              type="checkbox"
              checked={dedupe}
              onChange={(e) => {
                setDedupe(e.target.checked);
                clearResult();
              }}
              className="h-4 w-4 accent-primary"
            />
            Hapus baris duplikat
          </label>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={onProcess} disabled={overLimit || input.trim() === ""}>
            <Wand2 className="h-4 w-4" />
            Proses
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setInput(SAMPLES[mode]);
              clearResult();
            }}
          >
            <Sparkles className="h-4 w-4" />
            Muat contoh
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setInput("");
              clearResult();
            }}
          >
            <Eraser className="h-4 w-4" />
            Bersihkan
          </Button>
        </div>

        {isCsv && (
          <p className="w-full text-xs text-muted">
            Delimiter dan kutip divalidasi; isi sel tidak diubah. Hanya gaya kutip,
            BOM awal, dan akhir baris yang dinormalisasi.
          </p>
        )}
        {isUrl && (
          <p className="w-full text-xs text-muted">
            URL hanya divalidasi dan dinormalisasi secara lokal; tidak ada alamat yang
            di-fetch.
          </p>
        )}
        {isBase64 && (
          <p className="w-full text-xs text-muted">
            Base64 adalah encoding, bukan enkripsi. Diproses lokal di browser; batas{" "}
            {BASE64_LIMITS.maxBytes.toLocaleString("id-ID")} byte UTF-8. Spasi dan baris
            baru pada masukan decode diabaikan.
          </p>
        )}
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {error
          ? `Gagal: ${error}`
          : output !== null
            ? "Hasil siap disalin atau diunduh."
            : ""}
      </p>

      {error && (
        <p className="flex items-start gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Masukan */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <label htmlFor="tf-input" className="text-sm font-semibold text-secondary">
              Masukan
            </label>
            <span className="text-xs text-muted">
              {inputStats.chars.toLocaleString("id-ID")} kar ·{" "}
              {inputStats.lines.toLocaleString("id-ID")} baris
            </span>
          </div>
          <textarea
            id="tf-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            placeholder={inputPlaceholder}
            aria-invalid={overLimit || undefined}
            className={cn(
              "min-h-[320px] w-full resize-y rounded-2xl border bg-white p-4 font-mono text-sm text-secondary placeholder:text-slate-500 focus:ring-2 focus:ring-primary focus:outline-none",
              overLimit ? "border-rose-300" : "border-slate-200",
            )}
          />
          {overLimit && (
            <p className="text-xs text-rose-600">
              Teks melebihi batas {TEXT_LIMITS.maxInputChars.toLocaleString("id-ID")}{" "}
              karakter. Pangkas dulu sebelum memproses.
            </p>
          )}
        </div>

        {/* Hasil */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-secondary">Hasil</span>
            <span className="flex items-center gap-2">
              <button
                type="button"
                onClick={onCopy}
                disabled={output === null}
                aria-label="Salin hasil"
                className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </span>
          </div>
          <textarea
            readOnly
            value={output ?? ""}
            aria-label="Hasil"
            placeholder="Hasil akan muncul di sini…"
            className="min-h-[320px] w-full resize-y rounded-2xl border border-slate-200 bg-surface p-4 font-mono text-sm text-secondary placeholder:text-slate-500 focus:ring-2 focus:ring-primary focus:outline-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-muted">
              {outputStats
                ? `${outputStats.chars.toLocaleString("id-ID")} kar · ${outputStats.words.toLocaleString("id-ID")} kata · ${outputStats.lines.toLocaleString("id-ID")} baris · ${outputStats.bytes.toLocaleString("id-ID")} byte`
                : "Belum ada hasil."}
            </span>
            {changeSummary && (
              <span className="text-xs font-semibold text-slate-600">
                {formatDelta(changeSummary.charDelta, "karakter")} ·{" "}
                {formatDelta(changeSummary.lineDelta, "baris")}
              </span>
            )}
          </div>
          {resultMeta?.kind === "csv" && (
            <p className="text-xs font-semibold text-slate-600">
              CSV · {resultMeta.rowCount.toLocaleString("id-ID")} baris ×{" "}
              {resultMeta.columnCount.toLocaleString("id-ID")} kolom · delimiter{" "}
              {delimiterLabel(resultMeta.delimiter)}
            </p>
          )}
          {resultMeta?.kind === "url" && (
            <p className="text-xs font-semibold text-slate-600">
              {resultMeta.total.toLocaleString("id-ID")} URL ·{" "}
              {resultMeta.unique.toLocaleString("id-ID")} unik ·{" "}
              {resultMeta.duplicates.toLocaleString("id-ID")} duplikat dihapus
            </p>
          )}
          {resultMeta?.kind === "base64" && (
            <p className="text-xs font-semibold text-slate-600">
              Base64 {resultMeta.direction} ·{" "}
              {resultMeta.inputBytes.toLocaleString("id-ID")} →{" "}
              {resultMeta.outputBytes.toLocaleString("id-ID")} byte
            </p>
          )}
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={useOutputAsInput}
              disabled={output === null}
            >
              <ArrowDownToLine className="h-4 w-4" />
              Pakai hasil sebagai masukan
            </Button>
            {resultUrl && (
              <ButtonAnchor href={resultUrl} download={downloadName} variant="outline" size="sm">
                <Download className="h-4 w-4" />
                Unduh
              </ButtonAnchor>
            )}
          </div>
        </div>
      </div>

      {resultMeta?.kind === "csv" && resultMeta.previewRows.length > 0 && (
        <section className="rounded-3xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-sm font-semibold text-secondary">Pratinjau tabel CSV</h2>
            <p className="text-xs text-muted">
              {resultMeta.truncatedRows || resultMeta.truncatedColumns
                ? `Dibatasi ${CSV_PREVIEW_LIMITS.maxRows} baris × ${CSV_PREVIEW_LIMITS.maxColumns} kolom`
                : `${resultMeta.rowCount.toLocaleString("id-ID")} baris × ${resultMeta.columnCount.toLocaleString("id-ID")} kolom`}
            </p>
          </div>
          <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-full text-left text-xs">
              <tbody>
                {resultMeta.previewRows.map((row, rowIndex) => (
                  <tr
                    key={`row-${rowIndex}`}
                    className={
                      rowIndex === 0
                        ? "bg-slate-50 font-semibold text-secondary"
                        : "text-slate-600"
                    }
                  >
                    {row.map((cell, cellIndex) => (
                      <td
                        key={`cell-${rowIndex}-${cellIndex}`}
                        className="max-w-[16rem] border-b border-slate-100 px-3 py-2 align-top font-mono whitespace-pre-wrap break-words"
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[11px] text-muted">
            Pratinjau dibatasi agar tetap ringan; hasil unduhan tetap berisi seluruh baris.
          </p>
        </section>
      )}
    </div>
  );
}
