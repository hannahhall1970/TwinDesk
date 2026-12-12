// TwinDesk — GPL-3.0, see LICENSE.
// Catalog coverage is a mechanical gate, not linguistic or device acceptance.
// Usage: node shared/tools/vi-coverage.js [--strict] [--json] [--missing]
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../..');
const desktopSource = require('../lang/en');
const desktopVi = require('../lang/vi');
const desktopExtended = Object.fromEntries(require('../lang/vi-extra-source.json').map(k => [k,k]));
const preserve = require('../lang/vi-preserve.json');
const loadJSON = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const loadWeb = lang => {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'web/lang', lang + '.js'), 'utf8'), sandbox);
  return sandbox.window.TwinDeskWeb.messages;
};
const own = (o,k) => Object.hasOwn(o,k);
const tokens = (s, regex) => (s.match(regex) || []).sort().join('\u001f');
function assess(source, target, allowed = {}) {
  const translated=[], preserved=[], missing=[], unchanged=[], invalid=[], extra=[];
  for(const [key,english] of Object.entries(source)) {
    if(!own(target,key) || typeof target[key] !== 'string' || !target[key].trim()) { missing.push(key); continue; }
    const v=target[key];
    if(tokens(v,/\{\w+\}/g)!==tokens(english,/\{\w+\}/g) ||
       tokens(v,/<\/?\w+>/g)!==tokens(english,/<\/?\w+>/g)) { invalid.push(key); continue; }
    const same=(v===english || v===key);
    if(same) {
      if(own(allowed,key) && typeof allowed[key]==='string' && allowed[key].trim()) preserved.push(key);
      else unchanged.push(key);
    } else translated.push(key);
  }
  for(const key of Object.keys(target)) if(!own(source,key)) extra.push(key);
  return { total:Object.keys(source).length, translated, preserved, missing, unchanged, invalid, extra };
}
const asEnglishKeys = catalog => Object.fromEntries(Object.keys(catalog).map(k=>[k,k.includes('|')?k.slice(k.indexOf('|')+1):k]));
function reports() {
  const androidPath='android/app/src/main/assets/i18n/';
  const androidSource=asEnglishKeys(loadJSON(androidPath+'de.json'));
  const webSource=asEnglishKeys(loadWeb('de'));
  return {
    desktop: assess(desktopSource, Object.fromEntries(Object.entries(desktopVi).filter(([k])=>!own(desktopExtended,k))), preserve),
    desktopExtended: assess(desktopExtended, Object.fromEntries(Object.entries(desktopVi).filter(([k])=>own(desktopExtended,k))), preserve),
    android: assess(androidSource,loadJSON(androidPath+'vi.json'),preserve),
    web: assess(webSource,loadWeb('vi'),preserve),
  };
}
function summarize(r) {
  return { total:r.total, translated:r.translated.length, preserved:r.preserved.length,
    missing:r.missing.length, unchanged:r.unchanged.length, invalid:r.invalid.length, extra:r.extra.length,
    coverage: Math.round(10000*(r.translated.length+r.preserved.length)/r.total)/100,
    translationPercent: Math.round(10000*r.translated.length/r.total)/100,
    complete: !r.missing.length&&!r.unchanged.length&&!r.invalid.length&&!r.extra.length };
}
if(require.main===module) {
  const r=reports(), summary=Object.fromEntries(Object.entries(r).map(([k,v])=>[k,summarize(v)]));
  if(process.argv.includes('--json')) console.log(JSON.stringify(process.argv.includes('--missing')?r:summary,null,2));
  else for(const [name,s] of Object.entries(summary)) {
    console.log(name+': '+s.translated+' translated, '+s.preserved+' explicitly preserved, '+s.missing+' missing, '+s.unchanged+' unchanged, '+s.invalid+' invalid, '+s.extra+' extra / '+s.total+' ('+s.coverage+'% catalog coverage)');
    if(process.argv.includes('--missing')) console.log(JSON.stringify({missing:r[name].missing,unchanged:r[name].unchanged,invalid:r[name].invalid,extra:r[name].extra},null,2));
  }
  const strict=process.argv.includes('--strict');
  if(Object.values(summary).some(s=>s.invalid||s.extra||(strict&&!s.complete))) {
    console.error(strict?'VI RELEASE BLOCKED: catalog coverage is incomplete or invalid.':'VI CATALOG INVALID');
    process.exitCode=1;
  }
}
module.exports={assess,reports,summarize};
