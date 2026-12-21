import type { ReactNode } from "react";

/** Honest empty state — never fake data. */
export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className="grid place-items-center rounded-lg border border-dashed border-line bg-surface-alt/40 px-6 py-10 text-center">
      <span aria-hidden className="mb-3 grid size-12 place-items-center rounded-full bg-surface-alt text-2xl text-ink-muted">
        ✦
      </span>
      <p className="text-lg font-bold">{title}</p>
      {body && <p className="mt-1 max-w-md text-base text-ink-muted">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
