"use client";

import Link from "next/link";
import { RISK_STYLES } from "@/lib/catalog";
import { formatNumber, formatPercent, placeName } from "@/lib/format";
import type { AdvisorAlertsResponse, ModelMetricsResponse, PredictionsResponse, StatsResponse } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import type { ApiState } from "@/lib/useApi";
import { ErrorState, Skeleton } from "@/components/ui/States";

const RANKING_SIZE = 12;

export function Summary() {
  const { state } = useApi<StatsResponse>("/api/v1/stats");
  const total = state.status === "success" ? state.data.kpis.delitos_totales : null;

  return (
    <header className="border-b border-rule px-5 pb-5 pt-6">
      <h1 className="font-serif text-[1.65rem] font-semibold leading-[1.15] tracking-[-0.01em]">Dónde se concentra el hurto en Colombia</h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        {total === null ? (
          "Cargando registros…"
        ) : (
          <>
            <span className="tabular font-mono text-ink">{formatNumber(total)}</span> hurtos registrados por la Policía Nacional, ponderados por densidad
            reciente. Toca el mapa para ver reportes cercanos.
          </>
        )}
      </p>
    </header>
  );
}

type RankingProps = {
  state: ApiState<PredictionsResponse>;
  onRetry: () => void;
  locatable: Set<string>;
  highlighted: string | null;
  onSelect: (name: string) => void;
};

export function Ranking({ state, onRetry, locatable, highlighted, onSelect }: RankingProps) {
  let body: React.ReactNode;
  if (state.status === "error") body = <ErrorState message={state.error} onRetry={onRetry} compact />;
  else if (state.status !== "success") body = <Skeleton className="h-64 w-full" />;
  else if (state.data.predictions.length === 0) {
    body = (
      <p className="text-sm text-ink-soft">
        No hay predicciones aún. Ejecuta el ETL (<code className="font-mono text-xs">POST /api/v1/datasets/refresh/local</code>) y recarga.
      </p>
    );
  } else {
    body = (
      <ol className="-mx-2">
        {state.data.predictions.slice(0, RANKING_SIZE).map((item, index) => {
          const style = RISK_STYLES[item.risk_level] ?? RISK_STYLES.BAJO;
          const canLocate = locatable.has(item.barrio);
          const isCurrent = highlighted === item.barrio;
          return (
            <li key={`${index}-${item.barrio}`}>
              <button
                type="button"
                disabled={!canLocate}
                onClick={() => onSelect(item.barrio)}
                aria-pressed={isCurrent}
                title={canLocate ? "Ver en el mapa" : "Sin coordenadas para ubicarlo"}
                className={`grid w-full grid-cols-[1.75rem_1fr_3.5rem] items-center gap-x-2 px-2 py-2 text-left disabled:cursor-default ${isCurrent ? "bg-tint" : "enabled:hover:bg-tint/70"}`}
              >
                <span className="tabular font-mono text-xs text-ink-faint">{index + 1}</span>
                <span className="min-w-0">
                  <span className={`block truncate text-sm ${canLocate ? "font-medium text-ink" : "text-ink-soft"}`}>{placeName(item.barrio)}</span>
                  <span className="mt-1 block h-[3px] bg-rule">
                    <span className="block h-full" style={{ width: `${Math.max(item.risk_probability * 100, 2)}%`, background: style.hex }} />
                  </span>
                </span>
                <span className="tabular text-right font-mono text-sm">{formatPercent(item.risk_probability)}</span>
              </button>
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <section aria-labelledby="ranking-titulo" className="border-b border-rule px-5 py-5">
      <div className="flex items-baseline justify-between">
        <h2 id="ranking-titulo" className="label text-ink">Municipios con mayor índice</h2>
        <span className="text-xs text-ink-faint">100 % = el más alto</span>
      </div>
      <div className="mt-3">{body}</div>
    </section>
  );
}

function cleanAlert(raw: string): { title: string; text: string } {
  const cleaned = raw.replace(/^\s*\d+\.\s*/, "");
  const match = cleaned.match(/^([^:]{3,60}):\s*(.+)$/);
  if (!match) return { title: "", text: cleaned };
  const title = match[1].toLocaleLowerCase("es-CO");
  return { title: title.charAt(0).toLocaleUpperCase("es-CO") + title.slice(1), text: match[2] };
}

export function Advisor() {
  const { state } = useApi<AdvisorAlertsResponse>("/api/v1/alerts");
  if (state.status !== "success" || state.data.alerts.length === 0) return null;

  return (
    <details className="group border-b border-rule px-5 py-4">
      <summary className="flex cursor-pointer list-none items-baseline justify-between">
        <span className="label text-ink">Recomendaciones del asesor</span>
        <span aria-hidden className="font-mono text-xs text-ink-faint group-open:hidden">+</span>
        <span aria-hidden className="hidden font-mono text-xs text-ink-faint group-open:inline">–</span>
      </summary>
      <ol className="mt-3 list-decimal space-y-3 pl-5 marker:font-mono marker:text-xs marker:text-ink-faint">
        {state.data.alerts.map(cleanAlert).map((alert, index) => (
          <li key={index} className="text-sm leading-relaxed text-ink-soft">
            {alert.title && <span className="font-semibold text-ink">{alert.title}. </span>}
            {alert.text}
          </li>
        ))}
      </ol>
    </details>
  );
}

export function MethodNote() {
  const { state } = useApi<ModelMetricsResponse>("/api/v1/models/metrics");
  const hasLeakage = state.status === "success" && state.data.leakage_warning;

  return (
    <section className="px-5 py-5 text-sm leading-relaxed text-ink-soft">
      <p>
        El índice combina la densidad de hurtos de los últimos 30 días y la tasa por 1.000 habitantes, relativo al municipio más alto. Los círculos se ubican
        en la cabecera municipal.
      </p>
      {hasLeakage && (
        <p className="mt-3 border-l-2 border-risk-mid pl-3">
          Los clasificadores aún tienen fuga de datos: sus métricas no son confiables.
        </p>
      )}
      <p className="mt-3">
        <Link href="/modelo" className="link">Cómo funciona el modelo</Link>
        <span className="mx-2 text-rule-strong">/</span>
        <Link href="/canales" className="link">Canales oficiales de denuncia</Link>
      </p>
    </section>
  );
}
