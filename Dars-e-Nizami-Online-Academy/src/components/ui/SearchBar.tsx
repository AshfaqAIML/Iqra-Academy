/** Search form — a plain GET form so search works without JavaScript. */
export function SearchBar({
  defaultValue = "",
  autoFocus = false,
  size = "md",
  className = "",
}: {
  defaultValue?: string;
  autoFocus?: boolean;
  size?: "md" | "lg";
  className?: string;
}) {
  const box =
    size === "lg"
      ? "px-4 py-3 text-lg"
      : "px-3 py-2 text-base";
  return (
    <form action="/search" role="search" className={`flex w-full gap-2 ${className}`}>
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        autoFocus={autoFocus}
        required
        aria-label="تلاش کا لفظ"
        placeholder="کتاب، علم، سبق یا اصطلاح تلاش کیجیے…"
        className={`min-w-0 flex-1 rounded-md border border-line bg-surface-raised text-ink placeholder:text-ink-muted/60 focus:border-primary focus:outline-none ${box}`}
      />
      <button
        type="submit"
        className={`shrink-0 rounded-md bg-primary text-on-primary transition-colors hover:bg-primary-soft ${box}`}
      >
        تلاش
      </button>
    </form>
  );
}
