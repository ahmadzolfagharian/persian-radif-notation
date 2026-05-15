import { useMemo } from "react";
import type { Note, ColumnId } from "../data/types";
import { NOTE_COLUMNS } from "../data/types";
import {
  COLUMN_LABELS,
  COLUMN_OPTIONS,
  INTEGER_COLUMNS,
  AUTOCOMPLETE_COLUMNS,
} from "../data/constants";
import type { ValidationIssue } from "../data/validation";
import { AutocompleteInput } from "./AutocompleteInput";

interface Props {
  notes: Note[];
  scoreName: string;
  issues: ValidationIssue[];
  onChange: (rowIndex: number, column: ColumnId, value: string) => void;
  onAddRow: () => void;
  onDeleteRow: (rowIndex: number) => void;
}

/** Returns a map of row -> column -> issue list, for fast lookup. */
function indexIssues(issues: ValidationIssue[]): Map<number, Map<ColumnId, ValidationIssue[]>> {
  const out = new Map<number, Map<ColumnId, ValidationIssue[]>>();
  for (const issue of issues) {
    let row = out.get(issue.rowIndex);
    if (!row) {
      row = new Map();
      out.set(issue.rowIndex, row);
    }
    const list = row.get(issue.column) ?? [];
    list.push(issue);
    row.set(issue.column, list);
  }
  return out;
}

export function DataGrid({
  notes,
  scoreName,
  issues,
  onChange,
  onAddRow,
  onDeleteRow,
}: Props) {
  const issueIndex = useMemo(() => indexIssues(issues), [issues]);

  const bahrSuggestions = useMemo(() => {
    const set = new Set<string>();
    for (const n of notes) if (n.bahr) set.add(n.bahr);
    return [...set];
  }, [notes]);

  return (
    <div className="grid-wrap">
      <table className="data-grid" role="grid" aria-label="Score data grid">
        <thead>
          <tr>
            <th className="row-num-header" scope="col">
              #
            </th>
            {NOTE_COLUMNS.map((col) => (
              <th key={col} scope="col">
                {COLUMN_LABELS[col]}
              </th>
            ))}
            <th className="actions-header" scope="col">
              {""}
            </th>
          </tr>
        </thead>
        <tbody>
          {notes.length === 0 && (
            <tr>
              <td colSpan={NOTE_COLUMNS.length + 2} className="empty-state">
                No rows yet. Click <strong>Add Row</strong> below to start.
              </td>
            </tr>
          )}
          {notes.map((note, rowIndex) => (
            <tr key={rowIndex}>
              <th className="row-num" scope="row">
                {rowIndex + 1}
              </th>
              {NOTE_COLUMNS.map((col) => {
                const rowIssues = issueIndex.get(rowIndex)?.get(col) ?? [];
                const errorMsg = rowIssues
                  .filter((i) => i.severity === "error")
                  .map((i) => i.message)
                  .join(" ");
                const warnMsg = rowIssues
                  .filter((i) => i.severity === "warning")
                  .map((i) => i.message)
                  .join(" ");
                const cellClass = [
                  "cell",
                  errorMsg ? "cell-error" : "",
                  !errorMsg && warnMsg ? "cell-warning" : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <td
                    key={col}
                    className={cellClass}
                    title={errorMsg || warnMsg || undefined}
                  >
                    {renderCell({ note, col, rowIndex, onChange, scoreName, bahrSuggestions })}
                  </td>
                );
              })}
              <td className="actions-cell">
                <button
                  className="delete-row"
                  type="button"
                  aria-label={`Delete row ${rowIndex + 1}`}
                  onClick={() => onDeleteRow(rowIndex)}
                  title="Delete row"
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="grid-footer">
        <button type="button" className="primary" onClick={onAddRow}>
          + Add Row
        </button>
        <span className="row-count">
          {notes.length} row{notes.length === 1 ? "" : "s"}
        </span>
      </div>
    </div>
  );
}

interface RenderCellArgs {
  note: Note;
  col: ColumnId;
  rowIndex: number;
  scoreName: string;
  bahrSuggestions: string[];
  onChange: (rowIndex: number, column: ColumnId, value: string) => void;
}

function renderCell({ note, col, rowIndex, scoreName, bahrSuggestions, onChange }: RenderCellArgs) {
  const opts = COLUMN_OPTIONS[col];
  const raw = note[col];

  if (opts) {
    const current = raw == null ? "" : String(raw);
    return (
      <select
        className="cell-select"
        value={current}
        aria-label={`${col} for row ${rowIndex + 1}`}
        onChange={(e) => onChange(rowIndex, col, e.target.value)}
      >
        <option value="">—</option>
        {opts.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  }

  if (INTEGER_COLUMNS.includes(col)) {
    const v = raw == null ? "" : String(raw);
    return (
      <input
        className="cell-input"
        type="number"
        inputMode="numeric"
        step={1}
        value={v}
        aria-label={`${col} for row ${rowIndex + 1}`}
        onChange={(e) => onChange(rowIndex, col, e.target.value)}
      />
    );
  }

  if (AUTOCOMPLETE_COLUMNS.includes(col)) {
    return (
      <AutocompleteInput
        value={String(raw ?? "")}
        suggestions={bahrSuggestions}
        onChange={(next) => onChange(rowIndex, col, next)}
        ariaLabel={`${col} for row ${rowIndex + 1}`}
      />
    );
  }

  if (col === "name") {
    const placeholder = scoreName ? scoreName : "(score name)";
    return (
      <input
        className="cell-input"
        type="text"
        value={String(raw ?? "")}
        placeholder={placeholder}
        aria-label={`${col} for row ${rowIndex + 1}`}
        onChange={(e) => onChange(rowIndex, col, e.target.value)}
      />
    );
  }

  return (
    <input
      className="cell-input"
      type="text"
      value={String(raw ?? "")}
      aria-label={`${col} for row ${rowIndex + 1}`}
      onChange={(e) => onChange(rowIndex, col, e.target.value)}
    />
  );
}
