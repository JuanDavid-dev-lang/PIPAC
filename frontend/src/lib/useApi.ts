"use client";

import { useCallback, useEffect, useState } from "react";
import { apiGet, errorMessage } from "./api";

export type ApiState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: string };

type Settled<T> = { key: string; state: ApiState<T> };

/**
 * Consulta un endpoint GET y expone su estado (cargando, éxito, error).
 * Pasar `null` como ruta deja la consulta en reposo.
 */
export function useApi<T>(path: string | null): { state: ApiState<T>; reload: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const key = path ? `${path}#${attempt}` : null;

  useEffect(() => {
    if (!path || !key) return;
    const controller = new AbortController();
    apiGet<T>(path, controller.signal)
      .then((data) => setSettled({ key, state: { status: "success", data } }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setSettled({ key, state: { status: "error", error: errorMessage(error) } });
      });
    return () => controller.abort();
  }, [path, key]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  if (!key) return { state: { status: "idle" }, reload };
  if (settled?.key === key) return { state: settled.state, reload };
  return { state: { status: "loading" }, reload };
}
