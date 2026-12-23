const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('apiaryBridge', {
  loadData: () => ipcRenderer.invoke('data:load'),
  saveData: (data) => ipcRenderer.invoke('data:save', data),
  resetData: () => ipcRenderer.invoke('data:reset'),
  exportBackup: (data) => ipcRenderer.invoke('data:export', data),
  importBackup: () => ipcRenderer.invoke('data:import'),
  exportPdfReport: (htmlContent) => ipcRenderer.invoke('report:pdf', htmlContent),
  printReport: () => ipcRenderer.invoke('report:print'),
  getAppInfo: () => ipcRenderer.invoke('app:info'),
  setBadgeCount: (payload) => ipcRenderer.invoke('app:setBadgeCount', payload),
  getMobileInfo: () => ipcRenderer.invoke('mobile:info'),
  cloudSync: (payload) => ipcRenderer.invoke('mobile:cloudSync', payload),
  pickMusicFiles: () => ipcRenderer.invoke('music:pickFiles'),
  openBackupFolder: () => ipcRenderer.invoke('backup:openFolder'),
  runAutoBackupNow: () => ipcRenderer.invoke('backup:runNow'),
  checkForUpdates: () => ipcRenderer.invoke('updater:check'),
  installUpdate: () => ipcRenderer.invoke('updater:install'),
  toggleYoutubeWindow: () => ipcRenderer.invoke('youtube:toggle'),
  onUpdateStatus: (cb) => {
    const listener = (_event, payload) => cb(payload);
    ipcRenderer.on('updater:status', listener);
    return () => ipcRenderer.removeListener('updater:status', listener);
  },
  onDataSynced: (cb) => {
    const listener = (_event, data) => cb(data);
    ipcRenderer.on('mobile:data-updated', listener);
    return () => ipcRenderer.removeListener('mobile:data-updated', listener);
  },
  fetchWeather: (loc) => ipcRenderer.invoke('net:weather', loc),
  fetchInternetTime: () => ipcRenderer.invoke('net:time'),
  fetchNews: () => ipcRenderer.invoke('net:news'),
  fetchLegalUpdates: () => ipcRenderer.invoke('net:legal'),
  fetchGrants: () => ipcRenderer.invoke('net:grants'),
  fetchScience: (query) => ipcRenderer.invoke('net:science', query),
  translateToTr: (text) => ipcRenderer.invoke('net:translate', text),
  askAiAdvice: (promptText) => ipcRenderer.invoke('net:ai-advice', promptText),
  transcribeAudio: (dataUrl) => ipcRenderer.invoke('net:transcribe-audio', dataUrl),
  searchWeb: (payload) => ipcRenderer.invoke('net:search', payload),
  fetchFloraYield: (payload) => ipcRenderer.invoke('net:flora-yield', payload),
  researchFlora: (payload) => ipcRenderer.invoke('net:research-flora', payload),
  openExternal: (url) => ipcRenderer.invoke('net:openExternal', url)
});
