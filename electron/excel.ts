import ExcelJS from "exceljs";
import { NOTE_COLUMNS, type Note } from "./types";

function toStr(v: ExcelJS.CellValue): string {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (v instanceof Date) return v.toISOString();
  if (typeof v === "object" && "text" in v && typeof v.text === "string") return v.text;
  if (typeof v === "object" && "result" in v) return toStr(v.result as ExcelJS.CellValue);
  return String(v);
}

function toIntOrNull(v: ExcelJS.CellValue): number | null {
  const s = toStr(v).trim();
  if (s === "") return null;
  const n = Number(s);
  if (Number.isFinite(n)) return Math.trunc(n);
  return null;
}

export async function parseScoreFromXlsx(
  buffer: Buffer | ArrayBuffer,
): Promise<{ notes: Note[]; scoreName: string }> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer as ArrayBuffer);
  const sheet = wb.worksheets[0];
  if (!sheet) return { notes: [], scoreName: "" };

  const header = sheet.getRow(1).values as ExcelJS.CellValue[];
  // header is 1-indexed in exceljs (index 0 is empty)
  const colIndex = new Map<string, number>();
  for (let i = 1; i < header.length; i++) {
    const h = toStr(header[i]).trim();
    if (h) colIndex.set(h, i);
  }

  // Validate that at least required columns exist
  const required: Array<keyof Note> = ["name", "notes", "duration"];
  for (const r of required) {
    if (!colIndex.has(r)) {
      throw new Error(`Invalid file: missing required column "${r}"`);
    }
  }

  const notes: Note[] = [];
  let scoreName = "";
  const rowCount = sheet.rowCount;
  for (let r = 2; r <= rowCount; r++) {
    const row = sheet.getRow(r);
    if (row.values == null) continue;
    const get = (col: keyof Note): ExcelJS.CellValue => {
      const idx = colIndex.get(col as string);
      return idx ? row.getCell(idx).value : null;
    };

    const note: Note = {
      name: toStr(get("name")),
      octave: toIntOrNull(get("octave")),
      notes: toStr(get("notes")),
      Accident: toStr(get("Accident")) || "0",
      duration: toStr(get("duration")),
      Mezrab: toStr(get("Mezrab")) || "0",
      teknik: toStr(get("teknik")) || "0",
      motif: toStr(get("motif")) || "0",
      khat: toIntOrNull(get("khat")),
      jomleh: toStr(get("jomleh")) === "1" ? 1 : 0,
      bahr: toStr(get("bahr")),
      tozih: toStr(get("tozih")),
    };

    // Skip fully empty rows
    const hasContent =
      note.name ||
      note.notes ||
      note.duration ||
      note.bahr ||
      note.tozih ||
      note.octave != null ||
      note.khat != null;
    if (!hasContent) continue;

    if (!scoreName && note.name) scoreName = note.name;
    notes.push(note);
  }

  return { notes, scoreName };
}

export async function serializeScoreToXlsx(notes: Note[], scoreName: string): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Persian Radif Notation";
  wb.created = new Date();
  const sheet = wb.addWorksheet("Score");

  sheet.columns = NOTE_COLUMNS.map((c) => ({
    header: c,
    key: c,
    width: c === "tozih" ? 30 : c === "name" ? 24 : 12,
  }));

  for (const note of notes) {
    const filled: Note = { ...note, name: note.name || scoreName };
    sheet.addRow({
      ...filled,
      octave: filled.octave ?? "",
      khat: filled.khat ?? "",
    });
  }

  const arr = await wb.xlsx.writeBuffer();
  return Buffer.from(arr as ArrayBuffer);
}
