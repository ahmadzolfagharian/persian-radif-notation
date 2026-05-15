import type { Note } from "./data/types";

declare global {
  interface RadifAPI {
    openXlsx: () => Promise<{ filePath: string; notes: Note[]; scoreName: string } | null>;
    saveXlsx: (payload: {
      filePath: string | null;
      notes: Note[];
      scoreName: string;
    }) => Promise<{ filePath: string } | null>;
    saveXlsxAs: (payload: {
      notes: Note[];
      scoreName: string;
    }) => Promise<{ filePath: string } | null>;
    onMenu: (
      channel: "menu:new" | "menu:open" | "menu:save" | "menu:save-as",
      cb: () => void,
    ) => () => void;
  }
  interface Window {
    radifAPI?: RadifAPI;
  }
}

export {};
