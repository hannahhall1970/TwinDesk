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
console.log('vi-coverage: negative/positive fixtures and catalog integrity PASS; release completeness separately enforced with --strict');
