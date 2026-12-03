"use client";

import { formatNumber } from "@/lib/format";
import type { ModelMetrics, ModelMetricsResponse } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { Panel } from "@/components/ui/Panel";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/States";

const METRIC_COLUMNS: Array<{ key: keyof Pick<ModelMetrics, "accuracy" | "precision" | "recall" | "f1" | "roc_auc">; label: string }> = [
  { key: "accuracy", label: "Exactitud" },
  { key: "precision", label: "Precisión" },
  { key: "recall", label: "Sensibilidad" },
  { key: "f1", label: "F1" },
  { key: "roc_auc", label: "ROC-AUC" },
];

const FEATURES = {
  categoricas: ["tipo_delito", "barrio", "comuna", "zona_tipo", "mes", "dia_semana", "hora"],
  numericas: ["densidad_eventos_30d", "tasa_crimen_1000", "poblacion_total", "movilidad_intensidad"],
};

const metric = (value: number) => value.toFixed(3).replace(".", ",");

function ConfusionMatrix({ model }: { model: ModelMetrics }) {
  const { tn, fp, fn, tp } = model.confusion_matrix;
  const cells = [
    { label: "Verdaderos negativos", value: tn, good: true },
    { label: "Falsos positivos", value: fp, good: false },
    { label: "Falsos negativos", value: fn, good: false },
    { label: "Verdaderos positivos", value: tp, good: true },
  ];
  return (
    <figure>
      <figcaption className="mb-2 text-sm font-medium text-ink">{model.nombre}</figcaption>
      <div className="grid grid-cols-2 gap-1.5">
        {cells.map((cell) => (
          <div key={cell.label} className={`p-3 ${cell.good ? "bg-tint" : "border border-rule"}`}>
            <p className="text-[0.7rem] text-ink-faint">{cell.label}</p>
            <p className={`tabular mt-1 font-mono text-lg ${cell.good ? "text-ink" : cell.value === 0 ? "text-ink-faint" : "text-risk-high"}`}>{formatNumber(cell.value)}</p>
          </div>
        ))}
      </div>
    </figure>
  );
}

export function ModelReport() {
  const { state, reload } = useApi<ModelMetricsResponse>("/api/v1/models/metrics");

  if (state.status === "error") return <ErrorState message={state.error} onRetry={reload} />;
  if (state.status !== "success") return <Skeleton className="h-96 w-full" />;

  const { models, leakage_warning: hasLeakage } = state.data;
  if (models.length === 0) {
    return <EmptyState title="No hay métricas de entrenamiento">Ejecuta <code className="font-mono text-xs text-ink">training/train.py</code> para generar los archivos de métricas.</EmptyState>;
  }

  return (
    <div className="space-y-5">
      {hasLeakage && (
        <section className="border-l-4 border-risk-mid bg-sheet px-5 py-4">
          <div className="max-w-3xl">
            <h2 className="font-serif text-xl font-semibold">Las métricas perfectas indican fuga de datos</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              La variable objetivo <code className="font-mono text-xs text-ink">es_riesgo_alto</code> se define a partir de{" "}
              <code className="font-mono text-xs text-ink">densidad_eventos_30d</code>, que también se usa como predictora. El modelo &ldquo;ve&rdquo; la
              respuesta. Para obtener métricas válidas, excluye esa variable o define el objetivo con un dato independiente (por ejemplo, eventos del
              periodo siguiente).
            </p>
          </div>
        </section>
      )}

      <Panel title="Comparación de clasificadores" description="Conjunto de prueba estratificado 80/20, random_state=42.">
        <div className="-mx-5 overflow-x-auto px-5">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-rule text-left">
                <th scope="col" className="py-2.5 pr-4 font-medium text-ink-faint">Modelo</th>
                {METRIC_COLUMNS.map((column) => (
                  <th key={column.key} scope="col" className="py-2.5 pl-4 text-right font-medium text-ink-faint">{column.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {models.map((model) => (
                <tr key={model.id} className="border-b border-rule last:border-0">
                  <th scope="row" className="py-3 pr-4 text-left font-medium text-ink">{model.nombre}</th>
                  {METRIC_COLUMNS.map((column) => (
                    <td key={column.key} className="tabular py-3 pl-4 text-right font-mono text-ink-soft">{metric(model[column.key])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-12">
        <Panel title="Matrices de confusión" className="lg:col-span-8">
          <div className="grid gap-5 sm:grid-cols-2">
            {models.map((model) => <ConfusionMatrix key={model.id} model={model} />)}
          </div>
        </Panel>
        <Panel title="Variables predictoras" description="Selección dinámica según disponibilidad en el dataset." className="lg:col-span-4">
          {(["categoricas", "numericas"] as const).map((group) => (
            <div key={group} className="mt-4 first:mt-0">
              <p className="label">{group === "categoricas" ? "Categóricas · one-hot" : "Numéricas · mediana"}</p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {FEATURES[group].map((feature) => (
                  <li
                    key={feature}
                    className={` border px-2 py-1 font-mono text-xs ${feature === "densidad_eventos_30d" && hasLeakage ? "border-risk-mid/50 text-risk-mid" : "border-rule-strong text-ink-soft"}`}
                  >
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Panel>
      </div>
    </div>
  );
}
