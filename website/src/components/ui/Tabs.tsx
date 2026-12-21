"use client";

export interface TabItem {
  id: string;
  label: string;
}

/** RTL tab bar — controlled by the parent. */
export function Tabs({
  tabs,
  active,
  onChange,
  ariaLabel,
}: {
  tabs: readonly TabItem[];
  active: string;
  onChange: (id: string) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex flex-wrap gap-1 border-b border-line"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`-mb-px rounded-t-md border border-b-0 px-4 py-2 text-base transition-colors ${
              isActive
                ? "border-line bg-surface-raised font-bold text-primary"
                : "border-transparent text-ink-muted hover:bg-surface-alt/60 hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
