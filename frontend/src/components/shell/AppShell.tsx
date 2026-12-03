"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ApiStatus } from "./ApiStatus";
import { SearchDialog } from "./SearchDialog";
import { NAV_ITEMS, isActive } from "./nav";


export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isMenuOpen, setMenuOpen] = useState(false);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const isMap = pathname === "/";

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-2 focus:z-(--z-dialog) focus:bg-ink focus:px-3 focus:py-2 focus:text-sheet">
        Saltar al contenido
      </a>

      <header className="sticky top-0 z-(--z-nav) h-13 border-b border-ink bg-sheet">
        <div className="flex h-full items-center gap-3 pl-4 pr-2 md:gap-6 md:pr-4">
          <Link href="/" className="flex items-baseline gap-2.5" onClick={() => setMenuOpen(false)}>
            <span className="text-[1.15rem] font-extrabold tracking-[-0.01em] [font-stretch:85%]">PIPAC</span>
            <span className="hidden font-serif text-[0.85rem] italic text-ink-soft sm:inline">riesgo delictivo en Colombia</span>
          </Link>

          <nav aria-label="Secciones" className="hidden h-full items-stretch md:flex">
            {NAV_ITEMS.map(({ href, label }) => {
              const current = isActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={current ? "page" : undefined}
                  className={`flex items-center border-b-2 px-3 text-sm font-medium ${current ? "border-brand text-ink" : "border-transparent text-ink-soft hover:text-ink"}`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden h-9 w-60 items-center justify-between border border-rule-strong bg-paper px-3 text-left text-sm text-ink-faint hover:border-ink lg:flex"
            >
              Buscar municipio o entidad
              <kbd className="font-mono text-[0.7rem]">Ctrl K</kbd>
            </button>
            <button type="button" onClick={() => setSearchOpen(true)} className="btn btn-line h-9 min-h-0 px-3 lg:hidden">
              Buscar
            </button>
            <div className="hidden xl:block">
              <ApiStatus />
            </div>
            <Link href="/denunciar" className="btn btn-brand h-9 min-h-0 px-3.5" onClick={() => setMenuOpen(false)}>
              Reportar
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={isMenuOpen}
              aria-controls="menu-movil"
              className="btn btn-line h-9 min-h-0 px-3 md:hidden"
            >
              {isMenuOpen ? "Cerrar" : "Menú"}
            </button>
          </div>
        </div>

        <nav id="menu-movil" aria-label="Secciones" hidden={!isMenuOpen} className="border-b border-ink bg-sheet md:hidden">
          <ul>
            {NAV_ITEMS.map(({ href, label }) => {
              const current = isActive(pathname, href);
              return (
                <li key={href} className="border-t border-rule">
                  <Link
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={current ? "page" : undefined}
                    className={`flex min-h-12 items-center justify-between px-4 text-base ${current ? "font-semibold text-ink" : "text-ink-soft"}`}
                  >
                    {label}
                    {current && <span aria-hidden className="size-2 bg-brand" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>

      <main id="contenido" className={isMap ? "flex flex-1 flex-col" : "mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-8 md:px-8"}>
        {children}
      </main>

      {!isMap && (
        <footer className="border-t border-rule">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-ink-faint md:px-8">
            <p>PIPAC es un proyecto académico con datos de datos.gov.co. No reemplaza los canales oficiales de denuncia.</p>
            <p>
              Emergencias <a href="tel:123" className="link font-mono font-medium">123</a>
            </p>
          </div>
        </footer>
      )}

      <SearchDialog open={isSearchOpen} onClose={closeSearch} />
    </div>
  );
}
