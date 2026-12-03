import type { Metadata } from "next";
import { ChannelList } from "@/components/denuncias/ChannelList";
import { PageHeader, Panel } from "@/components/ui/Panel";
import { RECOMENDACIONES } from "@/lib/catalog";

export const metadata: Metadata = { title: "Canales oficiales y prevención" };

export default function CanalesPage() {
  return (
    <>
      <PageHeader eyebrow="Ayuda" title="A quién acudir y cómo protegerte">
        PIPAC analiza datos, pero no tramita denuncias penales. Estos son los canales oficiales del Estado colombiano.
      </PageHeader>

      <div className="grid items-start gap-x-12 gap-y-10 lg:grid-cols-[1.3fr_1fr]">
        <Panel title="Canales oficiales de denuncia">
          <ChannelList />
        </Panel>

        <Panel title="Prevención">
          <ol className="list-decimal space-y-4 pl-5 marker:font-mono marker:text-sm marker:text-ink-faint">
            {RECOMENDACIONES.map((item) => (
              <li key={item.titulo} className="pl-1">
                <p className="font-semibold">{item.titulo}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{item.texto}</p>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </>
  );
}
