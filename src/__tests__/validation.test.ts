import { describe, expect, it } from "vitest";
import { validateNote } from "../data/validation";
import { emptyNote } from "../lib/notes";

describe("validateNote", () => {
  it("flags missing required columns", () => {
    const note = emptyNote("Test");
    const issues = validateNote(note, 0);
    const required = issues.filter((i) => i.severity === "error").map((i) => i.column);
    expect(required).toContain("notes");
    expect(required).toContain("duration");
  });

  it("warns when a value is outside the predefined set", () => {
    const note = { ...emptyNote("Test"), notes: "do", duration: "ch", teknik: "not-real" };
    const issues = validateNote(note, 0);
    const warnings = issues.filter((i) => i.severity === "warning");
    expect(warnings.some((w) => w.column === "teknik")).toBe(true);
  });

  it("passes a fully-valid note", () => {
    const note = {
      ...emptyNote("Test"),
      notes: "do",
      duration: "ch",
      octave: 4,
      khat: 1,
      bahr: "Daramad",
    };
    expect(validateNote(note, 0)).toHaveLength(0);
  });

  it("treats '0' as valid for optional dropdown columns", () => {
    const note = {
      ...emptyNote("Test"),
      notes: "do",
      duration: "ch",
      teknik: "0",
      Mezrab: "0",
      motif: "0",
    };
    expect(validateNote(note, 0)).toHaveLength(0);
  });
});
