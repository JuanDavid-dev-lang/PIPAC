"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { apiGet, errorMessage } from "@/lib/api";
import { placeName } from "@/lib/format";
import type { SearchResponse, SearchResult } from "@/lib/types";

const MIN_QUERY = 2;
const DEBOUNCE_MS = 220;

type Settled =
  | { query: string; status: "done"; results: SearchResult[] }
  | { query: string; status: "error"; message: string };

type Props = { open: boolean; onClose: () => void };

function destinationFor(result: SearchResult): string {
  const municipio = result.municipio?.trim();
  if (!municipio || municipio.toUpperCase() === "NACIONAL") return "/canales";
  return `/denuncias?ciudad=${encodeURIComponent(placeName(municipio))}`;
}

/**
 * Búsqueda global en un <dialog> nativo: showModal() aporta foco atrapado, fondo inerte,
 * cierre con Escape y devolución del foco al disparador.
 */
export function SearchDialog({ open, onClose }: Props) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [settled, setSettled] = useState<Settled | null>(null);
  const [active, setActive] = useState(0);

  const trimmed = query.trim();
  const isShort = trimmed.length < MIN_QUERY;
  // Los resultados sólo cuentan si corresponden a la consulta actual: evita elegir uno obsoleto.
  const current = !isShort && settled?.query === trimmed ? settled : null;
  const results = current?.status === "done" ? current.results : [];
  const activeIndex = Math.min(active, Math.max(results.length - 1, 0));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (isShort) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      apiGet<SearchResponse>(`/api/v1/buscador/?q=${encodeURIComponent(trimmed)}&limit=8`, controller.signal)
        .then((payload) => {
          setActive(0);
          setSettled({ query: trimmed, status: "done", results: payload.resultados ?? [] });
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) setSettled({ query: trimmed, status: "error", message: errorMessage(error) });
        });
    }, DEBOUNCE_MS);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed, isShort]);

  const choose = (result: SearchResult) => {
    onClose();
    router.push(destinationFor(result));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((activeIndex + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((activeIndex - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(results[activeIndex]);
    }
  };

  let statusMessage = "";
  if (isShort) statusMessage = "Escribe al menos dos letras. Ejemplo: «Bucaramanga», «Antioquia», «Fiscalía».";
  else if (!current) statusMessage = "Buscando…";
  else if (current.status === "error") statusMessage = current.message;
  else if (results.length === 0) statusMessage = `Sin resultados para «${trimmed}».`;
  else statusMessage = `${results.length} resultado${results.length === 1 ? "" : "s"}.`;

  return (
    <dialog
      ref={dialogRef}
      aria-label="Buscar en PIPAC"
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && onClose()}
      className="border border-ink bg-sheet mx-auto mt-[12vh] w-[calc(100%-2rem)] max-w-xl overflow-hidden p-0 text-ink backdrop:bg-ink/40"
    >
      <div className="flex items-center gap-3 border-b border-rule px-4">
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Municipio, departamento o entidad…"
          role="combobox"
          aria-label="Buscar territorio o entidad"
          aria-expanded={results.length > 0}
          aria-controls={listId}
          aria-activedescendant={results.length > 0 ? `${listId}-${activeIndex}` : undefined}
          aria-autocomplete="list"
          className="h-14 flex-1 bg-transparent text-base text-ink placeholder:text-ink-faint focus:outline-none"
        />
        <button type="button" onClick={onClose} aria-label="Cerrar búsqueda" className="link text-sm text-ink-soft">
          Cerrar
        </button>
      </div>

      <div className="max-h-[50vh] overflow-y-auto p-2">
        <p role="status" className={results.length > 0 ? "sr-only" : `px-3 py-6 text-sm ${current?.status === "error" ? "text-risk-high" : "text-ink-faint"}`}>
          {statusMessage}
        </p>
        <ul id={listId} role="listbox" aria-label="Resultados">
          {results.map((result, index) => {
            const isCurrent = index === activeIndex;
            return (
              <li
                key={result.id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={isCurrent}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(result)}
                className={`flex cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors ${isCurrent ? "bg-tint" : ""}`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">{placeName(result.titulo)}</span>
                  <span className="block truncate text-xs text-ink-soft">{result.subtitulo}</span>
                </span>
                <span className="label">{result.categoria}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </dialog>
  );
}
