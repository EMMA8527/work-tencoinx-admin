export function PageHeader({
  title,
  description,
  actions,
  className,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={
        className ||
        "mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between animate-fade-in"
      }
    >
      <div className="min-w-0">
        <div className="mb-1.5 h-1 w-10 rounded-full bg-gradient-to-r from-[color:var(--brand-gold)] to-[color:var(--brand-orange)]" />
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-[1.65rem] sm:leading-tight">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-3xl text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
