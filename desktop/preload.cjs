const { contextBridge, ipcRenderer, webUtils } = require("electron");

contextBridge.exposeInMainWorld("music", {
  choose: () => ipcRenderer.invoke("music:choose"),
  drop: (paths) => ipcRenderer.invoke("music:drop", paths),
  filePath: (file) => webUtils.getPathForFile(file),
  cover: (id) => ipcRenderer.invoke("music:cover", id),
  preview: (id, fields) => ipcRenderer.invoke("music:preview", id, fields),
  publish: (ids) => ipcRenderer.invoke("music:publish", ids),
  remove: (id) => ipcRenderer.invoke("music:remove", id),
  site: () => ipcRenderer.invoke("music:site"),
  version: () => ipcRenderer.invoke("music:version"),
  onProgress: (callback) => {
    ipcRenderer.on("music:progress", (_event, message) => callback(message));
  },
});
