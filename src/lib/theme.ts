/** Client-side theme state. The pre-paint script in app/layout.tsx applies the same keys. */

export const PALETTES = [
  { id: "sumi", label: "Sumi Paper", note: "Paper, ink, one seal red", swatch: ["#f2ede2", "#141210", "#b8321f"] },
  { id: "casefile", label: "Case File", note: "Report headers, amber", swatch: ["#f4f3ef", "#16181a", "#a85a00"] },
  { id: "mono", label: "Editorial Mono", note: "Black on off-white", swatch: ["#fafaf7", "#111111", "#6e6e73"] },
] as const;

export type Palette = (typeof PALETTES)[number]["id"];

export const PALETTE_EVENT = "palette-change";

export function isPalette(value: unknown): value is Palette {
  return PALETTES.some((p) => p.id === value);
}

export function getPalette(): Palette {
  const current = document.documentElement.dataset.theme;
  return isPalette(current) ? current : "sumi";
}

export function setPalette(palette: Palette) {
  document.documentElement.dataset.theme = palette;
  try {
    window.localStorage.setItem("palette", palette);
  } catch {}
  window.dispatchEvent(new Event(PALETTE_EVENT));
}

export function setMode(mode: "light" | "dark") {
  document.documentElement.classList.toggle("dark", mode === "dark");
  try {
    window.localStorage.setItem("theme", mode);
  } catch {}
}
