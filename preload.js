const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('centralRadioDesktop', {
  getShortcuts: () => ipcRenderer.invoke('get-shortcuts'),
  saveShortcuts: value => ipcRenderer.invoke('save-shortcuts', value)
});
