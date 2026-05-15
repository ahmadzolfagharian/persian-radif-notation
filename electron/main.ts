import { app, BrowserWindow, ipcMain, dialog, Menu } from "electron";
import * as path from "path";
import * as fs from "fs/promises";
import { serializeScoreToXlsx, parseScoreFromXlsx } from "./excel";
import type { Note } from "./types";

const isDev = !!process.env.VITE_DEV_SERVER_URL;

function createWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    title: "Persian Radif Notation",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
    win.webContents.openDevTools({ mode: "detach" });
  } else {
    win.loadFile(path.join(__dirname, "..", "dist", "index.html"));
  }

  return win;
}

function buildMenu(getWin: () => BrowserWindow | null): Menu {
  const send = (channel: string) => {
    const w = getWin();
    if (w) w.webContents.send(channel);
  };

  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: "File",
      submenu: [
        {
          label: "New Score",
          accelerator: "CmdOrCtrl+N",
          click: () => send("menu:new"),
        },
        {
          label: "Open...",
          accelerator: "CmdOrCtrl+O",
          click: () => send("menu:open"),
        },
        { type: "separator" },
        {
          label: "Save",
          accelerator: "CmdOrCtrl+S",
          click: () => send("menu:save"),
        },
        {
          label: "Save As...",
          accelerator: "CmdOrCtrl+Shift+S",
          click: () => send("menu:save-as"),
        },
        { type: "separator" },
        { role: "quit" },
      ],
    },
    {
      label: "Edit",
      submenu: [
        { role: "undo" },
        { role: "redo" },
        { type: "separator" },
        { role: "cut" },
        { role: "copy" },
        { role: "paste" },
      ],
    },
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "toggleDevTools" },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
      ],
    },
  ];

  return Menu.buildFromTemplate(template);
}

app.whenReady().then(() => {
  const win = createWindow();
  Menu.setApplicationMenu(buildMenu(() => BrowserWindow.getFocusedWindow() ?? win));

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

ipcMain.handle(
  "dialog:open-xlsx",
  async (): Promise<{ filePath: string; notes: Note[]; scoreName: string } | null> => {
    const result = await dialog.showOpenDialog({
      title: "Open Score",
      properties: ["openFile"],
      filters: [{ name: "Excel Workbook", extensions: ["xlsx"] }],
    });
    if (result.canceled || result.filePaths.length === 0) return null;
    const filePath = result.filePaths[0];
    const buf = await fs.readFile(filePath);
    const { notes, scoreName } = await parseScoreFromXlsx(buf);
    return { filePath, notes, scoreName };
  },
);

ipcMain.handle(
  "dialog:save-xlsx",
  async (
    _evt,
    payload: { filePath: string | null; notes: Note[]; scoreName: string },
  ): Promise<{ filePath: string } | null> => {
    let target = payload.filePath;
    if (!target) {
      const result = await dialog.showSaveDialog({
        title: "Save Score",
        defaultPath: `${payload.scoreName || "score"}.xlsx`,
        filters: [{ name: "Excel Workbook", extensions: ["xlsx"] }],
      });
      if (result.canceled || !result.filePath) return null;
      target = result.filePath;
    }
    const buf = await serializeScoreToXlsx(payload.notes, payload.scoreName);
    await fs.writeFile(target, buf);
    return { filePath: target };
  },
);

ipcMain.handle(
  "dialog:save-xlsx-as",
  async (
    _evt,
    payload: { notes: Note[]; scoreName: string },
  ): Promise<{ filePath: string } | null> => {
    const result = await dialog.showSaveDialog({
      title: "Save Score As",
      defaultPath: `${payload.scoreName || "score"}.xlsx`,
      filters: [{ name: "Excel Workbook", extensions: ["xlsx"] }],
    });
    if (result.canceled || !result.filePath) return null;
    const buf = await serializeScoreToXlsx(payload.notes, payload.scoreName);
    await fs.writeFile(result.filePath, buf);
    return { filePath: result.filePath };
  },
);
