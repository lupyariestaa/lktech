import { expect, type Page } from "@playwright/test";

export type A11yReport = {
  viewportWidth: number;
  docOverflowPx: number;
  elementOverflow: Array<{
    tag: string;
    text: string;
    left: number;
    right: number;
  }>;
  duplicateIds: string[];
  unnamed: Array<{ tag: string; id: string; className: string }>;
  missingAlt: string[];
  skipLinks: Array<{ href: string; exists: boolean }>;
  mainIds: string[];
  headingJump: string | null;
};

/**
 * Ambil laporan regresi a11y + reflow dari halaman aktif:
 * overflow horizontal, id duplikat, kontrol tanpa nama, alt gambar, skip link,
 * landmark main, dan lompatan level heading.
 */
export async function collectA11yReport(page: Page): Promise<A11yReport> {
  return page.evaluate(() => {
    const viewportWidth = window.innerWidth;

    const clippedByAncestor = (element: Element) => {
      let parent = element.parentElement;
      while (
        parent &&
        parent !== document.documentElement &&
        parent !== document.body
      ) {
        const style = getComputedStyle(parent);
        if (/(auto|scroll|hidden|clip)/.test(style.overflowX)) return true;
        parent = parent.parentElement;
      }
      return false;
    };

    const elementOverflow: A11yReport["elementOverflow"] = [];
    for (const element of document.querySelectorAll("body *")) {
      if (element.closest('[aria-hidden="true"]')) continue;
      const style = getComputedStyle(element);
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        style.position === "fixed"
      ) {
        continue;
      }
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if (rect.right > viewportWidth + 1 || rect.left < -1) {
        if (clippedByAncestor(element)) continue;
        elementOverflow.push({
          tag: element.tagName.toLowerCase(),
          text: (element.textContent ?? "")
            .trim()
            .replace(/\s+/g, " ")
            .slice(0, 70),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
        });
      }
    }

    const nameFor = (element: Element) => {
      const ariaLabel = element.getAttribute("aria-label");
      if (ariaLabel?.trim()) return ariaLabel.trim();
      const labelledBy = element.getAttribute("aria-labelledby");
      if (labelledBy) {
        const labelText = labelledBy
          .split(/\s+/)
          .map((id) => document.getElementById(id)?.textContent ?? "")
          .join(" ")
          .trim();
        if (labelText) return labelText;
      }
      if (
        element instanceof HTMLInputElement ||
        element instanceof HTMLSelectElement ||
        element instanceof HTMLTextAreaElement
      ) {
        if (element.labels) {
          const labels = Array.from(element.labels)
            .map((label) => label.textContent ?? "")
            .join(" ")
            .trim();
          if (labels) return labels;
        }
        const placeholder = element.getAttribute("placeholder");
        if (placeholder?.trim()) return placeholder.trim();
        const title = element.getAttribute("title");
        if (title?.trim()) return title.trim();
        if (
          element instanceof HTMLInputElement &&
          element.type === "file"
        ) {
          return "file-input";
        }
        return "";
      }
      const text = (
        (element as HTMLElement).innerText ??
        element.textContent ??
        ""
      ).trim();
      if (text) return text;
      const title = element.getAttribute("title");
      if (title?.trim()) return title.trim();
      const image = element.querySelector("img[alt]");
      if (image?.getAttribute("alt")?.trim()) {
        return image.getAttribute("alt")?.trim() ?? "";
      }
      return "";
    };

    const unnamed: A11yReport["unnamed"] = [];
    const interactiveSelector =
      "a[href], button, input:not([type='hidden']), select, textarea, summary, [role='tab'], [role='button']";
    for (const element of document.querySelectorAll(interactiveSelector)) {
      const style = getComputedStyle(element);
      if (style.display === "none" || style.visibility === "hidden") continue;
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if (!nameFor(element)) {
        unnamed.push({
          tag: element.tagName.toLowerCase(),
          id: element.id,
          className: (element.getAttribute("class") ?? "").slice(0, 90),
        });
      }
    }

    const missingAlt: string[] = [];
    for (const image of document.querySelectorAll("img")) {
      if (!image.hasAttribute("alt")) {
        missingAlt.push(image.getAttribute("src")?.slice(0, 80) ?? "");
      }
    }

    const idCounts = new Map<string, number>();
    for (const element of document.querySelectorAll("[id]")) {
      idCounts.set(element.id, (idCounts.get(element.id) ?? 0) + 1);
    }
    const duplicateIds = [...idCounts.entries()]
      .filter(([, count]) => count > 1)
      .map(([id, count]) => `${id}×${count}`);

    const headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map(
      (heading) => ({
        level: Number(heading.tagName[1]),
        text: (heading.textContent ?? "")
          .trim()
          .replace(/\s+/g, " ")
          .slice(0, 60),
      }),
    );
    let headingJump: string | null = null;
    for (let index = 1; index < headings.length; index += 1) {
      if (headings[index].level > headings[index - 1].level + 1) {
        headingJump = `h${headings[index - 1].level}→h${headings[index].level} pada "${headings[index].text}"`;
        break;
      }
    }

    const skipLinks = [...document.querySelectorAll("a")]
      .filter((link) => (link.textContent ?? "").includes("Lewati ke konten"))
      .map((link) => {
        const href = link.getAttribute("href") ?? "";
        return {
          href,
          exists: href ? Boolean(document.querySelector(href)) : false,
        };
      });

    return {
      viewportWidth,
      docOverflowPx:
        Math.max(
          document.documentElement.scrollWidth,
          document.body.scrollWidth,
        ) - viewportWidth,
      elementOverflow: elementOverflow.slice(0, 10),
      duplicateIds,
      unnamed: unnamed.slice(0, 10),
      missingAlt,
      skipLinks,
      mainIds: [...document.querySelectorAll("main")].map(
        (main) => main.id,
      ),
      headingJump,
    };
  });
}

/** Assert halaman lolos baseline a11y/ARIA + reflow horizontal. */
export function expectA11yClean(report: A11yReport, label: string) {
  expect(report.docOverflowPx, `${label}: overflow dokumen`).toBeLessThanOrEqual(
    1,
  );
  expect(
    report.elementOverflow,
    `${label}: elemen keluar viewport`,
  ).toEqual([]);
  expect(report.duplicateIds, `${label}: id duplikat`).toEqual([]);
  expect(report.unnamed, `${label}: kontrol tanpa nama`).toEqual([]);
  expect(report.missingAlt, `${label}: gambar tanpa alt`).toEqual([]);
  expect(report.headingJump, `${label}: lompatan level heading`).toBeNull();
  expect(report.mainIds, `${label}: landmark main`).toEqual(["konten"]);
  expect(report.skipLinks, `${label}: skip link`).toEqual([
    { href: "#konten", exists: true },
  ]);
}
