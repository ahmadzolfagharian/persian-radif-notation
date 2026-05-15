import { describe, expect, it } from "vitest";
import { parseScoreFromXlsx, serializeScoreToXlsx } from "../excel";
import type { Note } from "../types";

function sampleNote(overrides: Partial<Note> = {}): Note {
  return {
    name: "Dastgah Shur - Daramad",
    octave: 4,
    notes: "re",
    Accident: "koron",
    duration: "ch",
    Mezrab: "r2",
    teknik: "eb",
    motif: "[",
    khat: 1,
    jomleh: 0,
    bahr: "Daramad",
    tozih: "first note",
    ...overrides,
  };
}

describe("xlsx roundtrip", () => {
  it("preserves all column values across serialize/parse", async () => {
    const original: Note[] = [
      sampleNote(),
      sampleNote({ notes: "mi", motif: "]", jomleh: 1, tozih: "phrase end" }),
      sampleNote({ notes: "fa", Accident: "sori", khat: 2, bahr: "Kereshmeh" }),
    ];
    const buf = await serializeScoreToXlsx(original, "Dastgah Shur - Daramad");
    const { notes, scoreName } = await parseScoreFromXlsx(buf);

    expect(scoreName).toBe("Dastgah Shur - Daramad");
    expect(notes).toHaveLength(3);
    for (let i = 0; i < original.length; i++) {
      expect(notes[i]).toEqual(original[i]);
    }
  });

  it("rejects files missing required columns", async () => {
    // Construct a workbook with only a 'name' column to trigger validation.
    const ExcelJS = (await import("exceljs")).default;
    const wb = new ExcelJS.Workbook();
    const sheet = wb.addWorksheet("Bad");
    sheet.columns = [{ header: "name", key: "name" }];
    sheet.addRow({ name: "x" });
    const arr = await wb.xlsx.writeBuffer();
    await expect(parseScoreFromXlsx(Buffer.from(arr as ArrayBuffer))).rejects.toThrow(
      /missing required column/,
    );
  });
});
