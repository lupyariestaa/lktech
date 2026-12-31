"use client";

/**
 * Utilitas untuk modal overlay (drawer mobile & bottom sheet): tandai semua
 * anak langsung `<body>` selain elemen yang harus tetap interaktif sebagai
 * `inert`. Dengan begitu latar belakang tidak bisa difokus, diklik, atau
 * dibaca screen reader selama dialog terbuka, tanpa menyentuh layout.
 */

const SKIP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "LINK",
  "TEMPLATE",
  "NEXT-ROUTE-ANNOUNCER",
]);

/** Naik dari `el` sampai anak langsung `<body>` yang memuatnya. */
function bodyChildContaining(el: Element | null): Element | null {
  let node: Element | null = el;
  while (node && node.parentElement && node.parentElement !== document.body) {
    node = node.parentElement;
  }
  return node && node.parentElement === document.body ? node : null;
}

/**
 * Tandai semua anak langsung `<body>` di luar `keep` sebagai `inert`.
 * Mengembalikan fungsi pemulih yang hanya mengembalikan elemen yang tadinya
 * aktif (tidak menimpa `inert` milik React/komponen lain).
 */
export function inertOtherBodyChildren(
  keep: ReadonlyArray<Element | null | undefined>,
): () => void {
  const body = document.body;
  if (!body) return () => {};

  const keepSet = new Set<Element>();
  for (const el of keep) {
    const child = bodyChildContaining(el ?? null);
    if (child) keepSet.add(child);
  }

  const changed: Array<{ el: HTMLElement; prev: boolean }> = [];
  for (const child of Array.from(body.children)) {
    if (SKIP_TAGS.has(child.tagName)) continue;
    if (keepSet.has(child)) continue;
    const node = child as HTMLElement;
    if (typeof node.inert !== "boolean") continue;
    if (node.inert) continue;
    node.inert = true;
    changed.push({ el: node, prev: false });
  }

  return () => {
    for (const { el, prev } of changed) {
      if (el.isConnected) el.inert = prev;
    }
  };
}
