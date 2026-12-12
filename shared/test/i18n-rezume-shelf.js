// TwinDesk — GPL-3.0, see LICENSE. Real notification owner with native Electron boundaries faked.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createRequire}=require('node:module'),{EventEmitter}=require('node:events');
const filename=path.resolve(__dirname,'../rezume-shelf.js'),local=createRequire(filename);
for(const locale of ['en','vi']){
  const notes=[],windows=[];
  class Note extends EventEmitter{
    static isSupported(){return true}
    constructor(options){super();this.options=options;notes.push(this)}
    show(){} close(){}
  }
  class Win extends EventEmitter{
    constructor(options){super();this.options=options;this.webContents=new EventEmitter();windows.push(this)}
    loadURL(url){this.url=url} isDestroyed(){return false}
  }
  const m={exports:{}};
  vm.runInNewContext(fs.readFileSync(filename,'utf8'),{module:m,require:n=>n==='electron'?{BrowserWindow:Win,Notification:Note,nativeImage:{}}:local(n),process:{platform:'linux'},setTimeout,setImmediate});
  const rz=new EventEmitter();let taken=0;rz.take=()=>taken++;rz.dismiss=()=>{};
  const peer='Mac {title} $& <test>',title='Doc {name} $& <tag>';
  new m.exports.ReZumeShelf({rezume:rz,cfg:()=>({notify:true,taskbar:true}),peerName:()=>peer,t:local('./i18n').create(locale).t});
  rz.incoming={id:'1',kind:'doc',title,name:'report.pdf'};
  rz.emit('offer',rz.incoming);
  assert.equal(notes[0].options.title,(locale==='vi'?'Tiếp tục từ ':'Continue from ')+peer);
  assert.equal(notes[0].options.body,title+'\nreport.pdf');
  assert.equal(windows[0].options.title,(locale==='vi'?'Tiếp tục ':'Continue ')+title+(locale==='vi'?' từ ':' from ')+peer);
  const html=decodeURIComponent(windows[0].url.split(',')[1]);
  assert.ok(html.includes('&lt;tag&gt;')&&!html.includes('<tag>'),'literal title remains escaped');
  notes[0].emit('click');assert.equal(taken,1);
}
console.log('i18n-rezume-shelf: EN/VI notification, window labels, escaped literal data and click PASS');
