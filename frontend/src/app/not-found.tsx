import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-md py-16">
      <p className="label">Error 404</p>
      <h1 className="mt-2 font-serif text-3xl font-semibold">Esta página no existe</h1>
      <p className="mt-3 text-ink-soft">Puede que el enlace esté incompleto o que la sección se haya movido.</p>
      <Link href="/" className="btn btn-ink mt-6">Volver al mapa</Link>
    </div>
  );
}
