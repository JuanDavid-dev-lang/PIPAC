import type { Metadata } from "next";
import { ModelReport } from "@/components/modelo/ModelReport";
import { PageHeader } from "@/components/ui/Panel";

export const metadata: Metadata = { title: "Transparencia del modelo" };

export default function ModeloPage() {
  return (
    <div>
      <PageHeader eyebrow="Transparencia" title="Cómo predice PIPAC y qué tan confiable es">
        Clasificación binaria supervisada: ¿un territorio será de riesgo alto? Se comparan cinco algoritmos sobre el mismo preprocesamiento.
      </PageHeader>
      <ModelReport />
    </div>
  );
}
