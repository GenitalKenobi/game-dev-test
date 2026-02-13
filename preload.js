const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getBackgroundsManifest: () => ipcRenderer.invoke('get-backgrounds-manifest'),
  loadBackgroundImage: (filename) => ipcRenderer.invoke('load-background-image', filename)
});
