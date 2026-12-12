// TwinDesk — GPL-3.0, see LICENSE. Verify real Vietnamese entries and explicit beta fallback.
'use strict';
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const I18n = require('../i18n');
const en = require('../lang/en'), vi = require('../lang/vi');
assert.equal(I18n.resolveLanguage('', 'vi-VN'), 'vi');
assert.equal(I18n.resolveLanguage('en', 'vi-VN'), 'en');
assert.equal(I18n.create('vi').t('Settings'), 'Cài đặt');
assert.equal(I18n.create('vi').t('Connected to {name}', { name: 'Mac {test} $&' }), 'Đã kết nối với Mac {test} $&');
assert.equal(I18n.create('vi').t('An unknown test-only string'), 'An unknown test-only string');
assert.ok(Object.keys(vi).length >= 699);
const root = path.join(__dirname, '../../android/app/src/main');
const a = JSON.parse(fs.readFileSync(path.join(root,'assets/i18n/vi.json')));
const baseline = JSON.parse(fs.readFileSync(path.join(root,'assets/i18n/de.json')));
const vars = s => (s.match(/\{\w+\}/g)||[]).sort();
assert.equal(a.Settings,'Cài đặt');
assert.ok(Object.keys(a).length >= 383);
for (const [k,v] of Object.entries(a)) {
  assert.ok(Object.hasOwn(baseline,k));
  assert.ok(v.trim());
  assert.deepEqual(vars(v),vars(k));
}
const kt = fs.readFileSync(path.join(root,'java/com/twindesk/android/I18n.kt'),'utf8');
assert.ok(kt.includes('"vi" to "Tiếng Việt (beta)"'));
assert.ok(kt.includes('system.language == "vi" -> "vi"'));
const xml=fs.readFileSync(path.join(root,'res/values-vi/strings.xml'),'utf8');
for(const [,k] of fs.readFileSync(path.join(root,'res/values/strings.xml'),'utf8').matchAll(/<string name="([^"]+)"/g)) assert.ok(xml.includes('<string name="'+k+'">'));
console.log('vi-beta: desktop '+Object.keys(en).filter(k=>Object.hasOwn(vi,k)).length+'/'+Object.keys(en).length+', Android '+Object.keys(a).length+'/'+Object.keys(baseline).length+', placeholders and fallback PASS');
