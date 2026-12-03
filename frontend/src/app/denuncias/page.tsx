import type { Metadata } from "next";
import Link from "next/link";
import { ReportsBrowser } from "@/components/denuncias/ReportsBrowser";
import { PageHeader } from "@/components/ui/Panel";

export const metadata: Metadata = { title: "Reportes ciudadanos" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (value: string | string[] | undefined): string => (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

export default async function DenunciasPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const ciudad = first(params.ciudad);
  const tipo = first(params.tipo);

  return (
    <>
      <PageHeader
        eyebrow="Reportes ciudadanos"
        title="Lo que la gente ha reportado"
        actions={<Link href="/denunciar" className="btn btn-brand">Nuevo reporte</Link>}
      >
        Hechos registrados directamente en PIPAC. No incluye denuncias radicadas ante Policía o Fiscalía.
      </PageHeader>
      <ReportsBrowser key={`${ciudad}|${tipo}`} ciudad={ciudad} tipo={tipo} />
    </>
  );
}
