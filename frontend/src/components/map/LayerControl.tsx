"use client";

import { useState } from "react";
import { RISK_STYLES } from "@/lib/catalog";
import type { Layers } from "./RiskMap";

const LAYER_LABELS: Array<{ key: keyof Layers; label: string }> = [
  { key: "territorios", label: "Índice por municipio" },
  { key: "heat", label: "Mancha de calor" },
  { key: "denuncias", label: "Reportes ciudadanos" },
  { key: "puntos", label: "Puntos de atención" },
];

type Props = { layers: Layers; onToggle: (key: keyof Layers) => void };

export function LayerControl({ layers, onToggle }: Props) {
  const [isOpen, setOpen] = useState(true);

  return (
    <div className="w-56 border border-ink bg-sheet text-sm">
      <button
        type="button"
        onClick={() => setOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls="capas-lista"
        className="flex w-full items-center justify-between px-3 py-2 font-semibold"
      >
        Capas
        <span aria-hidden className="font-mono text-xs text-ink-faint">{isOpen ? "–" : "+"}</span>
      </button>
      <div id="capas-lista" hidden={!isOpen} className="border-t border-rule px-3 pb-3 pt-2">
        <ul className="space-y-0.5">
          {LAYER_LABELS.map(({ key, label }) => (
            <li key={key}>
              <label className="flex min-h-8 cursor-pointer items-center gap-2.5">
                <input type="checkbox" checked={layers[key]} onChange={() => onToggle(key)} className="size-3.5 accent-[var(--color-ink)]" />
                {label}
              </label>
            </li>
          ))}
        </ul>
        <p className="label mt-3">Índice de riesgo</p>
        <div className="mt-1.5 flex items-end gap-3" aria-label="Leyenda: el tamaño y el color del círculo indican el índice">
          {(["BAJO", "MEDIO", "ALTO"] as const).map((level, index) => {
            const size = 8 + index * 5;
            return (
              <span key={level} className="flex flex-col items-center gap-1">
                <span aria-hidden className="rounded-full border" style={{ width: size, height: size, borderColor: RISK_STYLES[level].hex, background: `${RISK_STYLES[level].hex}55` }} />
                <span className="text-xs text-ink-soft">{RISK_STYLES[level].label}</span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
