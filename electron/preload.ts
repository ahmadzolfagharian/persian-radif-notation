import { contextBridge, ipcRenderer } from "electron";
import type { Note } from "./types";

const api = {
  openXlsx: (): Promise<{ filePath: string; notes: Note[]; scoreName: string } | null> =>
    ipcRenderer.invoke("dialog:open-xlsx"),
  saveXlsx: (payload: {
    filePath: string | null;
    notes: Note[];
    scoreName: string;
  }): Promise<{ filePath: string } | null> => ipcRenderer.invoke("dialog:save-xlsx", payload),
  saveXlsxAs: (payload: {
    notes: Note[];
    scoreName: string;
  }): Promise<{ filePath: string } | null> => ipcRenderer.invoke("dialog:save-xlsx-as", payload),
  onMenu: (channel: "menu:new" | "menu:open" | "menu:save" | "menu:save-as", cb: () => void) => {
    const listener = () => cb();
    ipcRenderer.on(channel, listener);
    return () => ipcRenderer.removeListener(channel, listener);
  },
};

contextBridge.exposeInMainWorld("radifAPI", api);

export type RadifAPI = typeof api;
