'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const context = { module: { exports: {} } };
vm.runInNewContext(fs.readFileSync(__dirname + '/../app/core.js', 'utf8'), context);
const core = context.module.exports;

assert.equal(core.normalizeServerUrl('https://panel.example'), 'https://panel.example');
assert.equal(core.normalizeServerUrl('https://panel.example/'), 'https://panel.example');
assert.equal(core.normalizeServerUrl('http://iptv.example:8080/player'), 'http://iptv.example:8080/player');
assert.equal(core.normalizeServerUrl('  https://panel.example/base/  '), 'https://panel.example/base');
assert.throws(() => core.normalizeServerUrl('panel.example'), /server/i);
assert.throws(() => core.normalizeServerUrl('javascript:alert(1)'), /server/i);
assert.throws(() => core.normalizeServerUrl('https://user:pass@panel.example'), /server/i);
assert.throws(() => core.normalizeServerUrl('https://panel.example/?token=x'), /server/i);
assert.throws(() => core.normalizeServerUrl('https://panel.example/#fragment'), /server/i);
console.log('STARLINK Samsung server configuration: PASS');
