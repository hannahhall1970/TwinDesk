// TwinDesk — GPL-3.0, see LICENSE. Actual IPC handlers; Electron dialog is mocked.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const { EventEmitter } = require('node:events');
const I18n = require('../i18n');
const root = path.resolve(__dirname, '../..');
(async () => {
  for (const mode of ['mac','mac/mesh','windows','windows/mesh','linux','linux/mesh']) {
    const filename = path.join(root, mode, 'ipc.js'), local = createRequire(filename);
    const handlers = new Map(), dialogs = [];
    let canceled = false, locale = 'vi';
    const electron = {
      ipcMain: { handle: (k, fn) => handlers.set(k, fn), on() {} },
      BrowserWindow: { getFocusedWindow: () => undefined },
      dialog: { showOpenDialog: async (_win, opts) => {
        dialogs.push(opts); return { canceled, filePaths: canceled ? [] : ['/tmp/tập lệnh {name}.sh'] };
      } }
    };
    const mod = { exports: {} };
    vm.runInNewContext(fs.readFileSync(filename, 'utf8'), {
      require: n => n === 'electron' ? electron : local(n),
      module: mod, __dirname: path.dirname(filename), console, process
    }, { filename });
    const t = (...args) => I18n.create(locale).t(...args);
    if (mode.startsWith('mac')) {
      mod.exports.setupIpc({ settings: {}, state: {connect:{}}, pushState(){}, t,
        discovery:{}, pairing:{}, server:Object.assign(new EventEmitter(),{current:null,server:{current:null}}),
        link:{hosts:[]}, proximityLock:{cancel(){}} });
    } else {
      mod.exports({ settings: local('./settings').normalize({}), save(){}, push(){}, t,
        proximityLock:{supported:false,cancel(){}} });
    }
    const pick=handlers.get('deckPick');
    assert.equal(typeof pick,'function',mode);
    assert.equal(await pick({}, {kind:'script'}),'/tmp/tập lệnh {name}.sh');
    assert.equal(dialogs.at(-1).title,'Chọn tập lệnh',mode);
    assert.equal(dialogs.at(-1).buttonLabel,'Chọn',mode);
    assert.equal(Array.from(dialogs.at(-1).properties).join(','),'openFile',mode);
    locale='en';
    await pick({}, {kind:'script'});
    assert.equal(dialogs.at(-1).title,'Choose a script',mode);
    canceled=true;
    assert.equal(await pick({}, {kind:'folder'}),'',mode);
    assert.equal(Array.from(dialogs.at(-1).properties).join(','),'openDirectory',mode);
    assert.equal(dialogs.at(-1).title,undefined,mode);
  }
  console.log('i18n-deck-picker: 6 IPC modes, EN/VI labels, literal path and cancel PASS');
})().catch(e=>{console.error(e);process.exitCode=1});
