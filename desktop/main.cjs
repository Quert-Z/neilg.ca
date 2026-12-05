const { app, BrowserWindow, dialog, ipcMain, shell } = require("electron");
const { loadEnvFile } = require("node:process");
const { randomUUID } = require("node:crypto");
const { existsSync, mkdirSync, readFileSync, writeFileSync } = require("node:fs");
const { basename, isAbsolute, join } = require("node:path");
const { pathToFileURL } = require("node:url");
const { version } = require("../package.json");

let root = app.isPackaged ? null : join(__dirname, "..");
const page = pathToFileURL(join(__dirname, "index.html")).href;
const appId = "ca.neilg.MusicImporter";
const icon = join(__dirname, "music-importer.ico");
const isWindows = process.platform === "win32";
app.setName("neilg.ca Music Importer");
app.setPath("userData", join(app.getPath("appData"), app.name));
if (isWindows) app.setAppUserModelId(appId);
let window;
let busy = false;
const entries = new Map();
let importer;

function isProjectRoot(path) {
  return typeof path === "string" && existsSync(join(path, "scripts", "import-music.mjs")) &&
    existsSync(join(path, "data", "music-tracks.json"));
}

async function configureProjectRoot() {
  if (!app.isPackaged) return;
  const userData = app.getPath("userData");
  mkdirSync(userData, { recursive: true });
  const settingsPath = join(userData, "settings.json");
  try {
    const saved = JSON.parse(readFileSync(settingsPath, "utf8")).projectRoot;
    if (isProjectRoot(saved)) {
      root = saved;
      return;
    }
  } catch {}
  const result = await dialog.showOpenDialog({
    title: "Choose your neilg.ca project folder",
    buttonLabel: "Use this folder",
    properties: ["openDirectory"],
  });
  const selected = result.filePaths[0];
  if (result.canceled || !isProjectRoot(selected)) {
    dialog.showErrorBox("Project folder required", "Choose the neilg.ca folder that contains scripts/import-music.mjs and data/music-tracks.json.");
    app.quit();
    return;
  }
  root = selected;
  writeFileSync(settingsPath, JSON.stringify({ projectRoot: root }, null, 2));
}

function handle(channel, callback) {
  ipcMain.handle(channel, async (event, ...args) => {
    if (event.sender !== window?.webContents || event.senderFrame?.url !== page) {
      throw new Error("Unexpected window.");
    }
    if (busy) throw new Error("Please wait for publishing to finish.");
    return callback(...args);
  });
}

async function addFiles(paths) {
  const files = [];
  for (const path of paths) {
    if (typeof path !== "string" || !isAbsolute(path) || !/\.mp3$/i.test(path)) continue;
    const id = randomUUID();
    entries.set(id, { path });
    files.push({ id, filename: basename(path) });
  }
  return files;
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (window?.isMinimized()) window.restore();
    window?.focus();
  });
  app.whenReady().then(async () => {
    await configureProjectRoot();
    if (!root) return;
    try {
      loadEnvFile(join(root, ".env.music.local"));
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }

    handle("music:choose", async () => {
      const result = await dialog.showOpenDialog(window, {
        filters: [{ name: "MP3 audio", extensions: ["mp3"] }],
        properties: ["openFile", "multiSelections"],
      });
      return result.canceled ? [] : addFiles(result.filePaths);
    });
    handle("music:drop", addFiles);
    handle("music:cover", async (id) => {
      const entry = entries.get(id);
      if (!entry) throw new Error("Select a track first.");
      const result = await dialog.showOpenDialog(window, {
        filters: [{ name: "Cover image", extensions: ["jpg", "jpeg", "png", "webp"] }],
        properties: ["openFile"],
      });
      if (result.canceled) return null;
      entry.coverPath = result.filePaths[0];
      entry.override = null;
      return basename(entry.coverPath);
    });
    handle("music:preview", async (id, fields) => {
      const entry = entries.get(id);
      if (!entry) throw new Error("Select a track first.");
      entry.override = null;
      const override = {};
      if (["released", "leak", "single"].includes(fields.type)) override.type = fields.type;
      for (const key of ["title", "artist", "featured_artists", "album", "effect", "releaseLink"]) {
        if (typeof fields[key] === "string") override[key] = fields[key].trim();
      }
      if (fields.track_no) override.track_no = Number(fields.track_no);
      if (entry.coverPath && override.type !== "leak") override.coverPath = entry.coverPath;
      importer ??= import(pathToFileURL(join(root, "scripts", "import-music.mjs")).href);
      const result = await (await importer).previewDesktopTrack(entry.path, override);
      if (result.track) {
        entry.override = { ...override, track_no: result.track.tn };
      }
      return result;
    });
    handle("music:publish", async (ids) => {
      const selected = ids.map((id) => entries.get(id));
      if (!selected.length || selected.some((entry) => !entry?.override)) {
        throw new Error("Review each track before publishing.");
      }
      busy = true;
      try {
        await (await importer).publishDesktopTracks(selected, (message) => {
          window.webContents.send("music:progress", message);
        });
        ids.forEach((id) => entries.delete(id));
      } finally {
        busy = false;
      }
    });
    handle("music:remove", (id) => { entries.delete(id); });
    handle("music:site", () => shell.openExternal("https://neilg.ca/"));
    handle("music:version", () => version);

    window = new BrowserWindow({
      title: "Music Importer",
      show: false,
      ...(isWindows ? { icon } : {}),
      width: 960,
      height: 750,
      minWidth: 600,
      minHeight: 475,
      backgroundColor: "#101011",
      autoHideMenuBar: true,
      webPreferences: {
        preload: join(__dirname, "preload.cjs"),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    });
    if (isWindows) {
      window.setAppDetails({
        appId,
        appIconPath: icon,
        relaunchCommand: `"${process.execPath}" "${__filename}"`,
        relaunchDisplayName: "Music Importer",
      });
    }
    window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    window.webContents.on("will-navigate", (event) => event.preventDefault());
    window.on("close", (event) => { if (busy) event.preventDefault(); });
    window.once("ready-to-show", () => window.show());
    return window.loadURL(page);
  }).catch((error) => {
    dialog.showErrorBox("Music Importer", error.message);
    app.quit();
  });
  app.on("window-all-closed", () => app.quit());
}
