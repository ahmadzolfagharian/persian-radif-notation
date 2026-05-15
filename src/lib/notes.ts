import type { Note } from "../data/types";

export function emptyNote(scoreName = ""): Note {
  return {
    name: scoreName,
    octave: null,
    notes: "",
    Accident: "0",
    duration: "",
    Mezrab: "0",
    teknik: "0",
    motif: "0",
    khat: null,
    jomleh: 0,
    bahr: "",
    tozih: "",
  };
}
