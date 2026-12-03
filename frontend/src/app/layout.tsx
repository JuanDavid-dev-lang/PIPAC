import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono, Source_Serif_4 } from "next/font/google";
import { AppShell } from "@/components/shell/AppShell";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", axes: ["wdth"] });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], variable: "--font-source-serif" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono" });

export const metadata: Metadata = {
  title: {
    default: "PIPAC · Mapa de riesgo delictivo en Colombia",
    template: "%s · PIPAC",
  },
  description:
    "Mapa de riesgo delictivo de Colombia construido con datos abiertos y modelos de clasificación. Proyecto académico.",
  openGraph: {
    title: "PIPAC",
    description: "Mapa de riesgo delictivo de Colombia con datos abiertos.",
    locale: "es_CO",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f2efe8",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-CO" className={`${archivo.variable} ${sourceSerif.variable} ${plexMono.variable}`}>
      <body className="antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
