import type { ReactNode } from "react";

type PanelProps = {
  title?: string;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  as?: "section" | "article" | "aside" | "div";
};

/** Bloque de contenido separado por una regla superior, al estilo de una página impresa. */
export function Panel({ title, description, actions, children, className = "", as: Tag = "section" }: PanelProps) {
  return (
    <Tag className={`border-t-2 border-ink pt-3 ${className}`}>
      {(title || actions) && (
        <header className="mb-4 flex items-baseline justify-between gap-4">
          <div className="min-w-0">
            {title && <h2 className="text-base font-bold">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-ink-soft">{description}</p>}
          </div>
          {actions && <div className="shrink-0 text-sm">{actions}</div>}
        </header>
      )}
      {children}
    </Tag>
  );
}

type PageHeaderProps = {
  eyebrow: string;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
};

export function PageHeader({ eyebrow, title, children, actions }: PageHeaderProps) {
  return (
    <header className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="label">{eyebrow}</p>
        <h1 className="mt-2 font-serif text-[2rem] font-semibold leading-[1.1] tracking-[-0.015em] md:text-[2.6rem]">{title}</h1>
        {children && <p className="mt-3 text-base leading-relaxed text-ink-soft">{children}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
