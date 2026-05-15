import type { ColumnId } from "./types";

export interface OptionDef {
  /** Stored value (abbreviation as defined in the spec) */
  value: string;
  /** Human-readable label (full Persian/transliterated name) */
  label: string;
}

/** Persian note names (do, re, mi, ...) */
export const NOTE_OPTIONS: OptionDef[] = [
  { value: "do", label: "do" },
  { value: "re", label: "re" },
  { value: "mi", label: "mi" },
  { value: "fa", label: "fa" },
  { value: "sol", label: "sol" },
  { value: "la", label: "la" },
  { value: "si", label: "si" },
];

/** Accidentals */
export const ACCIDENT_OPTIONS: OptionDef[] = [
  { value: "0", label: "— (none)" },
  { value: "koron", label: "koron" },
  { value: "sori", label: "sori" },
  { value: "bemol", label: "bemol" },
  { value: "diez", label: "diez" },
  { value: "bekar", label: "bekar" },
];

/** Note durations */
export const DURATION_OPTIONS: OptionDef[] = [
  { value: "ch", label: "chang (ch)" },
  { value: "chn", label: "chang noghte dar (chn)" },
  { value: "sy", label: "siyah (sy)" },
  { value: "syn", label: "siyah noghte dar (syn)" },
  { value: "se", label: "sefid (se)" },
  { value: "sen", label: "sefid noghte dar (sen)" },
  { value: "tu", label: "tudo (tu)" },
  { value: "tun", label: "tudo noghte dar (tun)" },
  { value: "me", label: "meshki (me)" },
  { value: "men", label: "meshki noghte dar (men)" },
];

/** Mezrab (stroke technique) */
export const MEZRAB_OPTIONS: OptionDef[] = [
  { value: "0", label: "— (none)" },
  { value: "r2", label: "dorrab (r2)" },
  { value: "r3", label: "serab (r3)" },
  { value: "r4", label: "chaharrab (r4)" },
];

/** Teknik (initial set; user-extensible in Phase 4) */
export const TEKNIK_OPTIONS: OptionDef[] = [
  { value: "0", label: "— (none)" },
  { value: "eb", label: "eshare be bala (eb)" },
  { value: "ep", label: "eshare be payin (ep)" },
  { value: "ke", label: "kereshme (ke)" },
];

/** Motif boundary markers */
export const MOTIF_OPTIONS: OptionDef[] = [
  { value: "0", label: "— (none)" },
  { value: "[", label: "[ (open)" },
  { value: "]", label: "] (close)" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
];

/** Jomleh (phrase boundary toggle) */
export const JOMLEH_OPTIONS: OptionDef[] = [
  { value: "0", label: "0" },
  { value: "1", label: "1" },
];

/** Map column id -> its option set (for cells with a fixed dropdown). */
export const COLUMN_OPTIONS: Partial<Record<ColumnId, OptionDef[]>> = {
  notes: NOTE_OPTIONS,
  Accident: ACCIDENT_OPTIONS,
  duration: DURATION_OPTIONS,
  Mezrab: MEZRAB_OPTIONS,
  teknik: TEKNIK_OPTIONS,
  motif: MOTIF_OPTIONS,
  jomleh: JOMLEH_OPTIONS,
};

/** Columns that store integers. */
export const INTEGER_COLUMNS: ReadonlyArray<ColumnId> = ["octave", "khat"];

/** Columns that use freeform text with autocomplete from previously-used values. */
export const AUTOCOMPLETE_COLUMNS: ReadonlyArray<ColumnId> = ["bahr"];

/** Columns whose values are required (must be non-empty on save). */
export const REQUIRED_COLUMNS: ReadonlyArray<ColumnId> = ["notes", "duration"];

/** Human-readable column headers shown in the grid. */
export const COLUMN_LABELS: Record<ColumnId, string> = {
  name: "name",
  octave: "octave",
  notes: "notes",
  Accident: "Accident",
  duration: "duration",
  Mezrab: "Mezrab",
  teknik: "teknik",
  motif: "motif / vazheh",
  khat: "khat",
  jomleh: "jomleh",
  bahr: "bahr / bakhsh",
  tozih: "tozih",
};
