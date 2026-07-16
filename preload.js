// Electron preload 스크립트 - 보안을 위해 API를 제한적으로 노출

const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  platform: process.platform,
  appVersion: require('electron').app.getVersion(),
});
