import type { Metadata } from "next";
import { ChannelList } from "@/components/denuncias/ChannelList";
import { ReportForm } from "@/components/denuncias/ReportForm";
import type { ReportDefaults } from "@/components/denuncias/ReportForm";
import { PageHeader, Panel } from "@/components/ui/Panel";

export const metadata: Metadata = { title: "Reportar un hecho" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (value: string | string[] | undefined): string | undefined => (Array.isArray(value) ? value[0] : value);

export default async function DenunciarPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const defaults: ReportDefaults = { lat: first(params.lat), lon: first(params.lon), ciudad: first(params.ciudad) };

  return (
    <>
      <PageHeader eyebrow="Reporte ciudadano" title="Reporta un hecho en tu zona">
        Tu reporte ayuda a ubicar dónde se concentra el delito. Toma unos dos minutos y puede ser anónimo.
      </PageHeader>

      <div className="grid items-start gap-x-12 gap-y-10 lg:grid-cols-[1fr_20rem]">
        <ReportForm defaults={defaults} />
        <aside className="space-y-8 lg:sticky lg:top-20">
          <p className="border-l-4 border-brand bg-sheet px-4 py-3 text-sm leading-relaxed">
            <strong>¿Está pasando ahora?</strong> No uses este formulario. Llama al{" "}
            <a href="tel:123" className="font-mono text-base font-semibold text-brand underline underline-offset-2">123</a>.
          </p>
          <Panel title="Denuncia formal" description="Para abrir un proceso penal, usa un canal oficial." as="div">
            <ChannelList isCompact />
          </Panel>
        </aside>
      </div>
    </>
  );
}
