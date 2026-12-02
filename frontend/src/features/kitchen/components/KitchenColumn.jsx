export default function KitchenColumn({ id, title, dotClass, count, emptyText, children }) {
  return (
    <section
      aria-labelledby={id}
      className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border-soft bg-panel-muted p-4"
    >
      <h2
        id={id}
        className="flex items-center gap-2 text-small font-semibold uppercase tracking-wide text-text-secondary"
      >
        <span aria-hidden="true" className={`size-2.5 rounded-full ${dotClass}`} />
        {title}
        <span className="ml-auto rounded-full bg-panel px-2.5 py-0.5 text-small text-text-primary">
          {count}
        </span>
      </h2>

      {count > 0 ? (
        <ul className="flex flex-col gap-3">{children}</ul>
      ) : (
        <p className="py-6 text-center text-medium text-text-muted">{emptyText}</p>
      )}
    </section>
  );
}
