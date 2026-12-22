/** Loading placeholder for admin list pages: a search box and a table block. */
export function TableSkeleton() {
  return (
    <>
      <div className="mt-6 h-11 w-full max-w-sm animate-pulse rounded-lg bg-border/40" />
      <div className="mt-5 h-ui-400 w-full animate-pulse rounded-xl bg-border/40" />
    </>
  );
}
