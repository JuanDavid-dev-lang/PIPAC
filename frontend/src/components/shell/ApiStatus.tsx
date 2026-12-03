"use client";

import { useApi } from "@/lib/useApi";

export function ApiStatus() {
  const { state, reload } = useApi<{ status: string }>("/health");
  const isOnline = state.status === "success" && state.data.status === "ok";
  const isChecking = state.status === "loading";

  const label = isChecking ? "Conectando…" : isOnline ? "Datos en línea" : "Sin conexión";
  const dot = isChecking ? "bg-ink-faint" : isOnline ? "bg-risk-low" : "bg-brand";

  return (
    <button
      type="button"
      onClick={reload}
      title="Volver a verificar la conexión con la API"
      className="inline-flex h-9 items-center gap-2 px-2 text-xs text-ink-soft hover:text-ink"
    >
      <span aria-hidden className={`size-1.5 rounded-full ${dot}`} />
      {label}
    </button>
  );
}
