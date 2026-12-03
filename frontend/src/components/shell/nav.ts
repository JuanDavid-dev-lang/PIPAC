export type NavItem = { href: string; label: string };

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Mapa" },
  { href: "/denuncias", label: "Reportes" },
  { href: "/modelo", label: "Modelo" },
  { href: "/canales", label: "Ayuda" },
];

export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
