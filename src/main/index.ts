import { app, BrowserWindow } from "electron";
import { join, resolve } from "node:path";
import { HarnessRuntime } from "./agents/runtime";
import { registerIpcHandlers } from "./ipc";

let mainWindow: BrowserWindow | null = null;
let runtime: HarnessRuntime | null = null;

function createWindow() {
  const preloadPath = join(__dirname, "preload.js");

  mainWindow = new BrowserWindow({
    width: 1600,
    height: 980,
    minWidth: 1200,
    minHeight: 820,
    backgroundColor: "#08111f",
    titleBarStyle: process.platform === "darwin" ? "hiddenInset" : "default",
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  registerIpcHandlers(mainWindow, runtime!);

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;

  if (devServerUrl) {
    void mainWindow.loadURL(devServerUrl);
    mainWindow.webContents.openDevTools({ mode: "detach" });
    return;
  }

  void mainWindow.loadFile(resolve(__dirname, "../dist/index.html"));
}

app.whenReady().then(() => {
  runtime = new HarnessRuntime({
    databasePath: join(app.getPath("userData"), "foreman.db"),
    projectPath: process.cwd()
  });

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
