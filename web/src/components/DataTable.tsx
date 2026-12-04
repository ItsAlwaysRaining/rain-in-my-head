import { useMemo, useState, type ReactNode } from "react";
import { formatCount } from "../format";
import type { Selection } from "./AddBar";
import styles from "./DataTable.module.css";

export type ColumnKind = "text" | "number" | "percent" | "progress" | "image" | "year";

export interface Column<T> {
  key: keyof T & string;
  label: string;
  kind?: ColumnKind;
  /** Fixed width, e.g. "56px" for thumbnails. */
  width?: string;
  /** Right-align a column whose kind isn't numeric (e.g. numbers drawn with `render`). */
  align?: "right";
  /** Tooltip on the header. */
  help?: string;
  render?: (row: T) => ReactNode;
}

interface Props<T> {
  rows: T[];
  columns: Column<T>[];
  maxHeight?: number;
  /** Clicking anywhere on a row calls this (constitution VI: the whole row is the target). */
  onRowClick?: (row: T, index: number) => void;
  selectedIndex?: number | null;
  sortable?: boolean;
  /** Row checkboxes for adding to the in-app playlist (Figma 7v2). */
  selection?: Selection;
  /** The row's name for its checkbox's label, e.g. the song title. */
  rowLabel?: (row: T) => string;
}

const percentFormat = new Intl.NumberFormat("en-GB", { style: "percent", maximumFractionDigits: 0 });

function cell<T>(row: T, column: Column<T>): ReactNode {
  if (column.render) return column.render(row);
  const value = row[column.key] as unknown;
  if (value === null || value === undefined) return "";
  switch (column.kind) {
    case "number":
      return formatCount(value as number);
    case "year":
      return String(value);
    case "percent":
      return percentFormat.format(value as number);
    case "progress":
      return (
        <span className={styles.progress}>
          <span className={styles.bar}>
            <span style={{ width: `${Math.max(0, Math.min(1, value as number)) * 100}%` }} />
          </span>
          <span className={styles.progressLabel}>{percentFormat.format(value as number)}</span>
        </span>
      );
    case "image":
      return <img className={styles.thumb} src={value as string} alt="" loading="lazy" />;
    default:
      return String(value);
  }
}

export function DataTable<T>({ rows, columns, maxHeight, onRowClick, selectedIndex, sortable, selection, rowLabel }: Props<T>) {
  const [sort, setSort] = useState<{ key: string; desc: boolean } | null>(null);
  const shown = useMemo(() => {
    if (!sort) return rows.map((row, index) => ({ row, index }));
    const key = sort.key as keyof T;
    return rows
      .map((row, index) => ({ row, index }))
      .sort((a, b) => {
        const x = a.row[key] as unknown as number | string;
        const y = b.row[key] as unknown as number | string;
        const order = x < y ? -1 : x > y ? 1 : 0;
        return sort.desc ? -order : order;
      });
  }, [rows, sort]);

  const toggleSort = (key: string) =>
    setSort((s) => (s?.key === key ? (s.desc ? { key, desc: false } : null) : { key, desc: true }));

  return (
    <div className={styles.wrap} style={{ maxHeight }}>
      <table className={styles.table}>
        <thead>
          <tr>
            {selection && (
              <th className={styles.check}>
                <input
                  type="checkbox"
                  aria-label="Select all rows"
                  checked={selection.size === selection.count && selection.count > 0}
                  ref={(el) => {
                    if (el) el.indeterminate = selection.size > 0 && selection.size < selection.count;
                  }}
                  onChange={() => (selection.size === selection.count ? selection.none() : selection.all())}
                />
              </th>
            )}
            {columns.map((c) => (
              <th
                key={c.key}
                style={{ width: c.width }}
                title={c.help}
                className={[isNumeric(c) ? styles.num : "", sortable ? styles.sortable : ""].join(" ")}
                onClick={sortable ? () => toggleSort(c.key) : undefined}
              >
                {c.label}
                {sort?.key === c.key ? (sort.desc ? " ↓" : " ↑") : ""}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map(({ row, index }) => (
            <tr
              key={index}
              className={[
                onRowClick ? styles.clickable : "",
                selectedIndex === index ? styles.selected : "",
                selection?.isOn(index) ? styles.ticked : "",
              ].join(" ")}
              onClick={onRowClick ? () => onRowClick(row, index) : undefined}
            >
              {selection && (
                // The checkbox doesn't open the row.
                <td className={styles.check} onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    aria-label={`Select ${rowLabel ? rowLabel(row) : `row ${index + 1}`}`}
                    checked={selection.isOn(index)}
                    onChange={() => selection.toggle(index)}
                  />
                </td>
              )}
              {columns.map((c) => (
                <td key={c.key} className={isNumeric(c) ? styles.num : ""}>
                  {cell(row, c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const isNumeric = <T,>(c: Column<T>) => c.align === "right" || c.kind === "number" || c.kind === "percent";
