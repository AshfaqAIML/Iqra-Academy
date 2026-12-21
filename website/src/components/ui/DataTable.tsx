import type { ReactNode } from "react";

export interface Column<T> {
  key: string;
  header: ReactNode;
  render?: (row: T) => ReactNode;
  /** Column width hint to keep wide tables readable */
  width?: string;
}

/**
 * RTL-safe data table. The wrapper scrolls horizontally on narrow screens
 * so Urdu/Arabic tables never overflow the page.
 */
export function DataTable<T extends Record<string, unknown>>({
  columns,
  rows,
  caption,
  empty,
}: {
  columns: readonly Column<T>[];
  rows: readonly T[];
  caption?: string;
  empty?: ReactNode;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-surface-raised shadow-card">
      <table className="w-full min-w-[36rem] text-base">
        {caption && <caption className="px-4 pt-3 text-start text-sm text-ink-muted">{caption}</caption>}
        <thead className="bg-surface-alt">
          <tr>
            {columns.map((col) => (
              <th key={col.key} scope="col" style={col.width ? { width: col.width } : undefined} className="px-4 py-2.5 text-start font-bold">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && empty ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-6 text-center text-ink-muted">
                {empty}
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr key={i} className="border-t border-line/80 hover:bg-surface-alt/50">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-2.5 align-top">
                    {col.render ? col.render(row) : (row[col.key] as ReactNode)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
