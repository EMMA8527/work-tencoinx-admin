import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/shared/page-header";
import styles from "./desk-shell.module.css";

export function DeskShell({
  title,
  description,
  actions,
  chips,
  accent = "gold",
  children,
  className,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  chips?: string[];
  accent?: "gold" | "blue" | "orange";
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn(styles.shell, className)}>
      <div
        className={cn(
          styles.hero,
          accent === "blue" && styles.heroAccentBlue,
          accent === "orange" && styles.heroAccentOrange,
        )}
      >
        <PageHeader
          title={title}
          description={description}
          actions={actions}
          className="mb-0 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between animate-fade-in"
        />
        {chips && chips.length > 0 ? (
          <div className={styles.chips}>
            {chips.map((chip) => (
              <span key={chip} className={styles.chip}>
                {chip}
              </span>
            ))}
          </div>
        ) : null}
      </div>
      {children}
    </div>
  );
}

export function DeskPanel({
  title,
  meta,
  actions,
  children,
  className,
}: {
  title?: string;
  meta?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn(styles.panel, className)}>
      {title ? (
        <div className={styles.panelHead}>
          <div>
            <h2 className={styles.panelTitle}>{title}</h2>
            {meta ? <p className={styles.panelMeta}>{meta}</p> : null}
          </div>
          {actions}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function DeskTileGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn(styles.tileGrid, className)}>{children}</div>;
}

export function DeskTile({
  icon,
  title,
  children,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <article className={cn(styles.tile, className)}>
      <div className="flex items-center gap-2.5">
        {icon ? <span className={styles.tileIcon}>{icon}</span> : null}
        <h3 className={styles.panelTitle}>{title}</h3>
      </div>
      {children}
    </article>
  );
}

export function DeskSectionLabel({ children }: { children: React.ReactNode }) {
  return <p className={styles.sectionLabel}>{children}</p>;
}
