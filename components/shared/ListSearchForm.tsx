import Link from "next/link";
import { SEARCH_PARAM } from "@/utils/text-search";

type ListSearchFormProps = {
  action: string;
  query?: string;
  placeholder?: string;
  preserveParams?: Record<string, string | undefined>;
  totalCount?: number;
};

function buildClearHref(
  action: string,
  preserveParams: Record<string, string | undefined>,
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(preserveParams)) {
    if (key === SEARCH_PARAM || value === undefined || value === "") continue;
    params.set(key, value);
  }
  const qs = params.toString();
  return qs ? `${action}?${qs}` : action;
}

export function ListSearchForm({
  action,
  query,
  placeholder = "Search…",
  preserveParams = {},
  totalCount,
}: ListSearchFormProps) {
  const hiddenFields = Object.entries(preserveParams).filter(
    ([key, value]) => key !== SEARCH_PARAM && value !== undefined && value !== "",
  );

  return (
    <div className="space-y-2">
      <form method="get" action={action} className="flex flex-wrap items-center gap-2">
        {hiddenFields.map(([key, value]) => (
          <input key={key} type="hidden" name={key} value={value} />
        ))}

        <div className="relative w-full sm:w-auto sm:min-w-ui-200 flex-1 max-w-md">
          <input
            type="search"
            name={SEARCH_PARAM}
            defaultValue={query ?? ""}
            placeholder={placeholder}
            className="field-input"
            aria-label="Search"
          />
        </div>

        <button
          type="submit"
          className="min-h-11 w-full rounded-lg bg-primary-solid px-5 text-sm font-semibold text-white transition-colors hover:bg-primary-solid-hover sm:w-auto"
        >
          Search
        </button>

        {query && (
          <Link
            href={buildClearHref(action, preserveParams)}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-surface px-4 text-sm font-medium text-muted transition-colors hover:bg-accent-muted/50 hover:text-foreground"
          >
            Clear
          </Link>
        )}
      </form>

      {query && totalCount !== undefined && (
        <p className="text-sm text-muted">
          {totalCount === 0
            ? `No results for "${query}"`
            : `${totalCount} result${totalCount === 1 ? "" : "s"} for "${query}"`}
        </p>
      )}
    </div>
  );
}
