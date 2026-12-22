const { app, BrowserWindow, Menu, Tray, ipcMain, nativeImage, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { uIOhook, UiohookKey } = require('uiohook-napi');
const RADIO_URL = 'https://radiocat.patitogamerp2-0.workers.dev';
let win, tray, settingsWin;
let shortcuts = { frequency: { key: 'CapsLock', ctrl: false, alt: false, shift: false, meta: false }, corporation: { key: 'F6', ctrl: false, alt: false, shift: false, meta: false } };
const down = new Map();
const settingsPath = () => path.join(app.getPath('userData'), 'ptt-shortcuts.json');
function loadSettings(){ try { shortcuts = { ...shortcuts, ...JSON.parse(fs.readFileSync(settingsPath(),'utf8')) }; } catch {} }
function saveSettings(){ fs.writeFileSync(settingsPath(), JSON.stringify(shortcuts,null,2)); }
function createWindow(){
  win = new BrowserWindow({ width: 1280, height: 850, minWidth: 900, minHeight: 600, title: 'CENTRAL RADIO CAT', webPreferences: { preload: path.join(__dirname,'preload.js'), contextIsolation: true, nodeIntegration: false } });
  win.loadURL(RADIO_URL);
  win.on('close', e => { if (!app.isQuitting) { e.preventDefault(); win.hide(); } });
  win.webContents.setWindowOpenHandler(({url}) => { shell.openExternal(url); return {action:'deny'}; });
}
function showSettings(){
  if(settingsWin && !settingsWin.isDestroyed()){settingsWin.focus();return;}
  settingsWin = new BrowserWindow({width:520,height:570,resizable:false,parent:win||undefined,webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false}});
  settingsWin.loadFile(path.join(__dirname,'settings.html'));
  settingsWin.on('closed',()=>settingsWin=null);
}
function comboMatches(e, s){
  if(!s || !s.key) return false;
  const keyName = Object.keys(UiohookKey).find(k => UiohookKey[k] === e.keycode);
  return keyName === s.key && !!e.ctrlKey===!!s.ctrl && !!e.altKey===!!s.alt && !!e.shiftKey===!!s.shift && !!e.metaKey===!!s.meta;
}
function sendPTT(source,on){ if(win && !win.isDestroyed() && !win.webContents.isLoading()) win.webContents.executeJavaScript(`if(typeof window.ptt==='function') window.ptt(${on}, ${JSON.stringify(source)});`).catch(()=>{}); }
function keydown(e){ for(const source of ['frequency','corporation']) if(comboMatches(e,shortcuts[source])) { if(!down.has(source)){down.set(source,e.keycode);sendPTT(source,true);} } }
function keyup(e){ for(const [source,keycode] of down) if(keycode===e.keycode){down.delete(source);sendPTT(source,false);} }
function setupTray(){ tray = new Tray(nativeImage.createEmpty()); tray.setToolTip('CENTRAL RADIO CAT'); tray.setContextMenu(Menu.buildFromTemplate([{label:'Abrir CENTRAL RADIO CAT',click:()=>win.show()},{label:'Configurar atajos PTT…',click:showSettings},{type:'separator'},{label:'Salir',click:()=>{app.isQuitting=true;app.quit();}}])); tray.on('double-click',()=>win.show()); }
app.whenReady().then(()=>{loadSettings();createWindow();setupTray();uIOhook.on('keydown',keydown);uIOhook.on('keyup',keyup);uIOhook.start();});
app.on('before-quit',()=>{app.isQuitting=true;try{uIOhook.stop()}catch{}});
app.on('window-all-closed',e=>e.preventDefault());
ipcMain.handle('get-shortcuts',()=>shortcuts);
ipcMain.handle('save-shortcuts',(_,next)=>{if(next.frequency.key===next.corporation.key && JSON.stringify(next.frequency)===JSON.stringify(next.corporation)) throw new Error('Los dos atajos no pueden ser iguales.');shortcuts=next;saveSettings();return shortcuts;});
