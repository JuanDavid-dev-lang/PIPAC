"use client";

import Link from "next/link";
import type { Denuncia } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { ReportItem } from "@/components/denuncias/ReportItem";
import { Skeleton } from "@/components/ui/States";
import type { LatLon } from "./RiskMap";

const NEARBY_RADIUS_KM = 15;

type Props = { point: LatLon; onClear: () => void };

export function SelectedPoint({ point, onClear }: Props) {
  const lat = point.lat.toFixed(5);
  const lon = point.lon.toFixed(5);
  const { state } = useApi<Denuncia[]>(`/api/v1/denuncias/cercanas?lat=${lat}&lon=${lon}&radio_km=${NEARBY_RADIUS_KM}&limit=5`);

  return (
    <section aria-labelledby="punto-titulo" className="border-b border-ink bg-tint/60 px-5 py-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="punto-titulo" className="label text-ink">Punto seleccionado</h2>
        <button type="button" onClick={onClear} className="link text-xs text-ink-soft">Quitar</button>
      </div>
      <p className="tabular mt-1 font-mono text-sm">{point.lat.toFixed(4)}, {point.lon.toFixed(4)}</p>
      <Link href={`/denunciar?lat=${lat}&lon=${lon}`} className="btn btn-brand mt-3 w-full">
        Reportar un hecho en este punto
      </Link>
      <p className="mt-4 text-xs text-ink-faint">Reportes a menos de {NEARBY_RADIUS_KM} km</p>
      <div className="mt-2 divide-y divide-rule">
        {state.status === "loading" && <Skeleton className="h-12 w-full" />}
        {state.status === "error" && <p className="text-sm text-brand">{state.error}</p>}
        {state.status === "success" && state.data.length === 0 && <p className="text-sm text-ink-soft">Ninguno todavía.</p>}
        {state.status === "success" && state.data.map((d) => <ReportItem key={d.id_denuncia} denuncia={d} isCompact />)}
      </div>
    </section>
  );
}
