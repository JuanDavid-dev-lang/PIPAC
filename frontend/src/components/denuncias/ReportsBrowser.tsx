"use client";

import Link from "next/link";
import { TIPOS_DELITO } from "@/lib/catalog";
import type { Denuncia } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { ReportItem } from "./ReportItem";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/States";

const PAGE_LIMIT = 50;

type Props = { ciudad: string; tipo: string };

export function ReportsBrowser({ ciudad, tipo }: Props) {
  const params = new URLSearchParams({ limit: String(PAGE_LIMIT) });
  if (ciudad) params.set("ciudad", ciudad);
  if (tipo) params.set("tipo", tipo);
  const { state, reload } = useApi<Denuncia[]>(`/api/v1/denuncias/?${params.toString()}`);
  const hasFilters = Boolean(ciudad || tipo);

  return (
    <div className="grid items-start gap-x-12 gap-y-8 lg:grid-cols-[16rem_1fr]">
      <form method="get" action="/denuncias" role="search" aria-label="Filtrar reportes" className="space-y-4 border-t-2 border-ink pt-3 lg:sticky lg:top-20">
        <p className="font-bold">Filtrar</p>
        <div>
          <label htmlFor="ciudad" className="mb-1 block text-sm font-medium">Municipio</label>
          <input id="ciudad" name="ciudad" defaultValue={ciudad} placeholder="Bucaramanga" className="field" />
        </div>
        <div>
          <label htmlFor="tipo" className="mb-1 block text-sm font-medium">Tipo de hecho</label>
          <select id="tipo" name="tipo" defaultValue={tipo} className="field">
            <option value="">Todos</option>
            {TIPOS_DELITO.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-4">
          <button type="submit" className="btn btn-ink">Aplicar</button>
          {hasFilters && <Link href="/denuncias" className="link text-sm">Quitar filtros</Link>}
        </div>
      </form>

      <section aria-live="polite" aria-busy={state.status === "loading"} className="border-t-2 border-ink pt-3">
        {state.status === "error" && <ErrorState message={state.error} onRetry={reload} />}
        {state.status === "loading" && (
          <div className="space-y-4">
            {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-16 w-full" />)}
          </div>
        )}
        {state.status === "success" && (
          <>
            <p className="mb-2 text-sm text-ink-soft">
              <span className="tabular font-mono text-ink">{state.data.length}</span> {state.data.length === 1 ? "reporte" : "reportes"}
              {state.data.length === PAGE_LIMIT && " (los más recientes)"}
              {ciudad && <> en <strong className="font-semibold text-ink">{ciudad}</strong></>}
              {tipo && <> · {tipo}</>}
            </p>
            {state.data.length === 0 ? (
              <EmptyState
                title={hasFilters ? "Ningún reporte coincide con los filtros" : "Aún no hay reportes ciudadanos"}
                action={<Link href="/denunciar" className="link text-sm font-medium">Registrar un reporte</Link>}
              >
                {hasFilters ? "Prueba con otro municipio o quita el tipo de hecho." : "Los reportes enviados desde PIPAC aparecerán aquí."}
              </EmptyState>
            ) : (
              <div className="divide-y divide-rule">
                {state.data.map((d) => <ReportItem key={d.id_denuncia} denuncia={d} />)}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
