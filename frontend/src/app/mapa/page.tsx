import { redirect } from "next/navigation";

/** La ruta antigua /mapa ahora es el inicio. */
export default function MapaRedirect() {
  redirect("/");
}
