export interface Note {
  name: string;
  octave: number | null;
  notes: string;
  Accident: string;
  duration: string;
  Mezrab: string;
  teknik: string;
  motif: string;
  khat: number | null;
  jomleh: 0 | 1;
  bahr: string;
  tozih: string;
}

export const NOTE_COLUMNS: ReadonlyArray<keyof Note> = [
  "name",
  "octave",
  "notes",
  "Accident",
  "duration",
  "Mezrab",
  "teknik",
  "motif",
  "khat",
  "jomleh",
  "bahr",
  "tozih",
];
