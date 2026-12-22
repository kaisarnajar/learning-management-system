import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description: ReactNode;
};

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <span className="mx-auto mb-4 block h-1 w-14 rounded-full bg-gold" aria-hidden />
      <h1 className="font-serif text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-4xl md:text-5xl">
        {title}
      </h1>
      <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
        {description}
      </p>
    </div>
  );
}