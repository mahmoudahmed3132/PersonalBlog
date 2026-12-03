"use client";

import { Check, Palette as PaletteIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PALETTE_EVENT, PALETTES, getPalette, setPalette, type Palette } from "@/lib/theme";

export function PalettePicker() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<Palette>("sumi");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => setCurrent(getPalette());
    sync();
    window.addEventListener(PALETTE_EVENT, sync);
    return () => window.removeEventListener(PALETTE_EVENT, sync);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex size-9 items-center justify-center text-muted transition-colors hover:text-foreground"
        aria-label="Choose a palette"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <PaletteIcon className="size-4" aria-hidden />
      </button>
      {open ? (
        <div
          role="menu"
          aria-label="Palette"
          className="absolute right-0 top-full z-50 mt-2 w-60 border border-rule bg-background p-1.5 shadow-xl"
        >
          {PALETTES.map((palette) => {
            const active = palette.id === current;
            return (
              <button
                key={palette.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setPalette(palette.id);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-3 px-2.5 py-2 text-left transition-colors hover:bg-subtle"
              >
                <span className="flex shrink-0 border border-border" aria-hidden>
                  {palette.swatch.map((color) => (
                    <span key={color} className="block size-3.5" style={{ background: color }} />
                  ))}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm">{palette.label}</span>
                  <span className="block text-xs text-muted">{palette.note}</span>
                </span>
                {active ? <Check className="size-4 text-accent" aria-hidden /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
