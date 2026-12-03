import { CANALES_OFICIALES } from "@/lib/catalog";

export function ChannelList({ isCompact = false }: { isCompact?: boolean }) {
  return (
    <ul className="divide-y divide-rule border-y border-rule">
      {CANALES_OFICIALES.map((canal) => {
        const isWeb = canal.tipo === "web";
        return (
          <li key={canal.id}>
            <a
              href={canal.href}
              {...(isWeb ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group grid grid-cols-[4.5rem_1fr] items-baseline gap-x-4 py-3"
            >
              <span className={`tabular font-mono ${isWeb ? "text-xs text-ink-faint" : `text-2xl font-medium ${canal.urgente ? "text-brand" : "text-ink"}`}`}>
                {isWeb ? "Web ↗" : canal.contacto}
              </span>
              <span className="min-w-0">
                <span className="block font-semibold group-hover:underline">{canal.titulo}</span>
                {!isCompact && <span className="mt-0.5 block text-sm text-ink-soft">{canal.descripcion}</span>}
                {isWeb && <span className="mt-0.5 block truncate font-mono text-xs text-ink-faint">{canal.contacto}</span>}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
