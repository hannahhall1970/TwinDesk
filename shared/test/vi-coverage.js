// TwinDesk — GPL-3.0, see LICENSE.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {assess,reports,summarize}=require('../tools/vi-coverage');
const en={hello:'Hello {name}',save:'Save',brand:'TwinDesk',markup:'<b>Close</b>'};
const bad=assess(en,{hello:'Xin chào',save:'Save',brand:'TwinDesk',markup:'Đóng',extra:'Dư'},{brand:'product name'});
assert.deepEqual(bad.invalid,['hello','markup']);
assert.deepEqual(bad.unchanged,['save']);
assert.deepEqual(bad.preserved,['brand']);
assert.deepEqual(bad.extra,['extra']);
assert.equal(summarize(bad).complete,false);
const good=assess(en,{hello:'Xin chào {name}',save:'Lưu',brand:'TwinDesk',markup:'<b>Đóng</b>'},{brand:'product name'});
assert.equal(summarize(good).complete,true);
assert.equal(summarize(good).coverage,100);
assert.equal(summarize(good).translationPercent,75);
assert.deepEqual(assess({hello:'Hello'},{}).missing,['hello']);
const root=path.resolve(__dirname,'../..');
const pick=fs.readFileSync(path.join(root,'web/lang/pick.js'),'utf8');
function selectedWebLanguage(saved,language){
  const scripts=[];
  vm.runInNewContext(pick,{localStorage:{getItem:()=>saved},navigator:{languages:[language]},document:{write:s=>scripts.push(s)}});
  return scripts.join('');
}
assert.match(selectedWebLanguage('', 'vi-VN'), /\/lang\/vi\.js/);
assert.match(selectedWebLanguage('vi','en-US'), /\/lang\/vi\.js/);
assert.equal(selectedWebLanguage('en','vi-VN'),'');
assert.match(fs.readFileSync(path.join(root,'web/app.js'),'utf8'),/\['vi', 'Tiếng Việt \(beta\)', '🇻🇳'\]/u);
const r=reports();
for(const [name,report] of Object.entries(r)){
  assert.deepEqual(report.invalid,[],name+' placeholder/markup parity');
  assert.deepEqual(report.extra,[],name+' no unknown keys');
  assert.deepEqual(report.unchanged,[],name+' no fake translation via unchanged source');
}
assert.equal(summarize(r.desktop).complete,true,'Desktop must retain complete catalog coverage');
assert.ok(r.desktop.translated.length>=2786,'desktop translation regression floor');
assert.equal(summarize(r.android).complete,true,'Android must retain complete catalog coverage');
assert.ok(r.android.translated.length>=1443,'Android translation regression floor');
assert.equal(summarize(r.web).complete,true,'Web must retain complete catalog coverage');
assert.ok(r.web.translated.length>=616,'Web translation regression floor');
// Static markup keys must exist in the English source catalog. This catches
// orphaned tooltip/label keys even when every catalog has full coverage.
const base = require('../lang/en');
const extended = require('../lang/vi-extra-source.json');
assert.equal(new Set(extended).size,extended.length,'no duplicate extension keys');
assert.ok(extended.every(k=>!Object.hasOwn(base,k)),'base and extension are disjoint');
for(const locale of ['pt-BR','he']){
  for(const key of Object.keys(require('../lang/'+locale))){
    if(!Object.hasOwn(base,key)) assert.ok(extended.includes(key),'untracked upstream extension: '+key);
  }
}
const source={...base,...Object.fromEntries(extended.map(k=>[k,k]))};
function verifyMarkup(dir){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
    const file=path.join(dir,entry.name);
    if(entry.isDirectory()){
      if(!['node_modules','vendor','dist','build','.git'].includes(entry.name)) verifyMarkup(file);
    }else if(entry.name.endsWith('.html')){
      const html=fs.readFileSync(file,'utf8');
      for(const match of html.matchAll(/data-i18n(?:-title|-label|-placeholder)?="([^"]+)"/g)){
        const key=match[1].replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#39;',"'");
        assert.ok(Object.hasOwn(source,key),path.relative(root,file)+': missing static i18n key '+key);
      }
    }
  }
}
for(const dir of ['mac','windows','linux','shared']) verifyMarkup(path.join(root,dir));
assert.equal(summarize(r.desktopExtended).complete,true,'Extended desktop must retain complete catalog coverage');
assert.ok(r.desktopExtended.translated.length>=914,'extended desktop translation regression floor');
console.log('vi-coverage: all four catalog groups complete, extended catalog integrity and static HTML key parity PASS');
