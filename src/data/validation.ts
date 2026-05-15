import type { Note, ColumnId } from "./types";
import { COLUMN_OPTIONS, INTEGER_COLUMNS, REQUIRED_COLUMNS } from "./constants";

export interface ValidationIssue {
  rowIndex: number;
  column: ColumnId;
  message: string;
  severity: "error" | "warning";
}

export function validateNote(note: Note, rowIndex: number): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  for (const col of REQUIRED_COLUMNS) {
    const v = note[col];
    if (v === "" || v == null) {
      issues.push({
        rowIndex,
        column: col,
        message: `"${col}" is required.`,
        severity: "error",
      });
    }
  }

  for (const col of INTEGER_COLUMNS) {
    const v = note[col];
    if (v != null && !Number.isInteger(v)) {
      issues.push({
        rowIndex,
        column: col,
        message: `"${col}" must be an integer.`,
        severity: "error",
      });
    }
  }

  for (const [col, opts] of Object.entries(COLUMN_OPTIONS)) {
    if (!opts) continue;
    const v = note[col as ColumnId];
    if (v === "" || v == null) continue;
    const allowed = opts.map((o) => o.value);
    if (!allowed.includes(String(v))) {
      issues.push({
        rowIndex,
        column: col as ColumnId,
        message: `"${v}" is not a valid value for "${col}".`,
        severity: "warning",
      });
    }
  }

  return issues;
}

export function validateAll(notes: Note[]): ValidationIssue[] {
  return notes.flatMap((n, i) => validateNote(n, i));
}
