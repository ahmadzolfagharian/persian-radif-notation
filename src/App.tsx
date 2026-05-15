import { useCallback, useEffect, useMemo, useState } from "react";
import { DataGrid } from "./components/DataGrid";
import { NOTE_COLUMNS, type ColumnId, type Note } from "./data/types";
import { INTEGER_COLUMNS } from "./data/constants";
import { validateAll, type ValidationIssue } from "./data/validation";
import { emptyNote } from "./lib/notes";

function applyChange(note: Note, column: ColumnId, raw: string): Note {
  if (INTEGER_COLUMNS.includes(column)) {
    const trimmed = raw.trim();
    if (trimmed === "") return { ...note, [column]: null };
    const n = Number(trimmed);
    if (!Number.isFinite(n)) return note;
    return { ...note, [column]: Math.trunc(n) };
  }
  if (column === "jomleh") {
    return { ...note, jomleh: raw === "1" ? 1 : 0 };
  }
  return { ...note, [column]: raw };
}

export function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [scoreName, setScoreName] = useState<string>("");
  const [filePath, setFilePath] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<string>("Ready.");

  const issues: ValidationIssue[] = useMemo(() => validateAll(notes), [notes]);
  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warningCount = issues.filter((i) => i.severity === "warning").length;

  const handleChange = useCallback((rowIndex: number, column: ColumnId, value: string) => {
    setNotes((prev) => {
      const next = [...prev];
      next[rowIndex] = applyChange(next[rowIndex], column, value);
      return next;
    });
    setDirty(true);
  }, []);

  const handleAddRow = useCallback(() => {
    setNotes((prev) => {
      const last = prev[prev.length - 1];
      const newNote = emptyNote(scoreName);
      if (last) {
        newNote.bahr = last.bahr;
        newNote.khat = last.khat;
      }
      return [...prev, newNote];
    });
    setDirty(true);
  }, [scoreName]);

  const handleDeleteRow = useCallback((rowIndex: number) => {
    setNotes((prev) => prev.filter((_, i) => i !== rowIndex));
    setDirty(true);
  }, []);

  const handleScoreNameChange = useCallback((next: string) => {
    setScoreName(next);
    setNotes((prev) => prev.map((n) => ({ ...n, name: next })));
    setDirty(true);
  }, []);

  const handleNew = useCallback(() => {
    if (dirty && !confirm("Discard unsaved changes and start a new score?")) return;
    setNotes([]);
    setScoreName("");
    setFilePath(null);
    setDirty(false);
    setStatus("New score.");
  }, [dirty]);

  const handleOpen = useCallback(async () => {
    const api = window.radifAPI;
    if (!api) {
      setStatus("File I/O is only available in the desktop app.");
      return;
    }
    try {
      const result = await api.openXlsx();
      if (!result) return;
      setNotes(result.notes);
      setScoreName(result.scoreName || "");
      setFilePath(result.filePath);
      setDirty(false);
      setStatus(`Opened ${result.filePath} (${result.notes.length} rows).`);
    } catch (err) {
      setStatus(`Failed to open: ${err instanceof Error ? err.message : String(err)}`);
    }
  }, []);

  const handleSave = useCallback(
    async (forceAs = false) => {
      const api = window.radifAPI;
      if (!api) {
        setStatus("File I/O is only available in the desktop app.");
        return;
      }
      if (errorCount > 0) {
        if (
          !confirm(
            `The score has ${errorCount} validation error${errorCount === 1 ? "" : "s"}. Save anyway?`,
          )
        )
          return;
      }
      try {
        const payload = { notes, scoreName };
        const result = forceAs
          ? await api.saveXlsxAs(payload)
          : await api.saveXlsx({ ...payload, filePath });
        if (!result) return;
        setFilePath(result.filePath);
        setDirty(false);
        setStatus(`Saved to ${result.filePath}.`);
      } catch (err) {
        setStatus(`Failed to save: ${err instanceof Error ? err.message : String(err)}`);
      }
    },
    [filePath, notes, scoreName, errorCount],
  );

  useEffect(() => {
    const api = window.radifAPI;
    if (!api) return;
    const offNew = api.onMenu("menu:new", handleNew);
    const offOpen = api.onMenu("menu:open", () => void handleOpen());
    const offSave = api.onMenu("menu:save", () => void handleSave(false));
    const offSaveAs = api.onMenu("menu:save-as", () => void handleSave(true));
    return () => {
      offNew();
      offOpen();
      offSave();
      offSaveAs();
    };
  }, [handleNew, handleOpen, handleSave]);

  const title = useMemo(() => {
    const base = scoreName || "(untitled score)";
    return `${base}${dirty ? " •" : ""}`;
  }, [scoreName, dirty]);

  return (
    <div className="app">
      <header className="app-header">
        <div className="title-row">
          <h1>Persian Radif Notation</h1>
          <span className="phase-badge">Phase 1 MVP — Mode B</span>
        </div>
        <div className="toolbar" role="toolbar" aria-label="Main toolbar">
          <button type="button" onClick={handleNew}>
            New
          </button>
          <button type="button" onClick={() => void handleOpen()}>
            Open…
          </button>
          <button type="button" onClick={() => void handleSave(false)} disabled={!dirty && !!filePath}>
            Save
          </button>
          <button type="button" onClick={() => void handleSave(true)}>
            Save As…
          </button>
          <div className="toolbar-spacer" />
          <label className="score-name-field">
            <span>Score name</span>
            <input
              type="text"
              value={scoreName}
              placeholder="e.g. Dastgah Shur - Daramad"
              onChange={(e) => handleScoreNameChange(e.target.value)}
              aria-label="Score name"
            />
          </label>
        </div>
        <div className="subtitle">
          <span className="filename">{filePath ?? "(unsaved)"}</span>
          <span className="title-state">{title}</span>
        </div>
      </header>

      <main className="app-main">
        <DataGrid
          notes={notes}
          scoreName={scoreName}
          issues={issues}
          onChange={handleChange}
          onAddRow={handleAddRow}
          onDeleteRow={handleDeleteRow}
        />
      </main>

      <footer className="app-footer" role="status" aria-live="polite">
        <span className="status-text">{status}</span>
        <span className="validation-summary">
          {errorCount > 0 && (
            <span className="error-count">
              {errorCount} error{errorCount === 1 ? "" : "s"}
            </span>
          )}
          {warningCount > 0 && (
            <span className="warning-count">
              {warningCount} warning{warningCount === 1 ? "" : "s"}
            </span>
          )}
          {errorCount === 0 && warningCount === 0 && notes.length > 0 && (
            <span className="ok-count">no issues</span>
          )}
          <span className="columns-hint">columns: {NOTE_COLUMNS.length}</span>
        </span>
      </footer>
    </div>
  );
}
