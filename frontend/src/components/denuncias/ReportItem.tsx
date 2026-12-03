import { ESTADO_LABEL } from "@/lib/catalog";
import { formatRelative, parseApiDate } from "@/lib/format";
import type { Denuncia } from "@/lib/types";

type Props = { denuncia: Denuncia; isCompact?: boolean };

export function ReportItem({ denuncia, isCompact = false }: Props) {
  const place = [denuncia.barrio, denuncia.ciudad, denuncia.departamento].filter(Boolean).join(", ");
  const date = parseApiDate(denuncia.created_at);
  const dateTime = Number.isNaN(date.getTime()) ? undefined : date.toISOString();
  const estado = ESTADO_LABEL[denuncia.estado] ?? denuncia.estado;

  return (
    <article className="py-3 first:pt-1 last:pb-1">
      <p className="flex flex-wrap items-baseline gap-x-2 text-xs text-ink-faint">
        <span className="tabular font-mono">#{denuncia.id_denuncia}</span>
        <time dateTime={dateTime}>{formatRelative(denuncia.created_at)}</time>
        <span>· {estado}</span>
        {typeof denuncia.distancia_km === "number" && <span className="tabular font-mono">· {denuncia.distancia_km} km</span>}
      </p>
      <h3 className="mt-0.5 font-semibold">{denuncia.tipo_delito}</h3>
      <p className={`mt-0.5 text-sm leading-relaxed text-ink-soft ${isCompact ? "line-clamp-2" : ""}`}>{denuncia.descripcion}</p>
      {place && <p className="mt-1 text-xs text-ink-faint">{place}</p>}
    </article>
  );
}
