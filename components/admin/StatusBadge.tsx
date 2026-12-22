export function StatusBadge({ published }: { published: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        published
          ? "border-success-text/15 bg-success-bg text-success-text"
          : "border-border bg-surface-muted text-muted"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${published ? "bg-success-text" : "bg-muted"}`}
        aria-hidden
      />
      {published ? "Published" : "Not published"}
    </span>
  );
}