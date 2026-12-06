'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

function walletContext() {
  const context = vm.createContext({
    Swal: { mixin: () => ({}) },
    jsbtc: { asyncInit: () => {} },
    sb: { toBitcoin: (satoshis) => satoshis / 100000000 },
    window: { location: { hash: '' } },
    document: {
      addEventListener: () => {},
      querySelectorAll: () => [],
    },
    localStorage: { convertPrice: '1' },
  });
  const src = path.join(__dirname, '..', 'src');
  for (const file of ['utils.js', 'app.js']) {
    vm.runInContext(fs.readFileSync(path.join(src, file), 'utf8'), context, { filename: file });
  }
  return context;
}

test('accepts a valid quote with its 24h change', () => {
  const context = walletContext();
  assert.equal(vm.runInContext('parseCoinPrice({bitgesell:{usd:1.25,usd_24h_change:2.5}}).price', context), 1.25);
  assert.equal(vm.runInContext('parseCoinPrice({bitgesell:{usd:1.25,usd_24h_change:2.5}}).change', context), 2.5);
});

test('a missing optional 24h change does not discard a valid quote', () => {
  const context = walletContext();
  assert.equal(vm.runInContext('parseCoinPrice({bitgesell:{usd:1.25}}).price', context), 1.25);
  assert.equal(vm.runInContext('parseCoinPrice({bitgesell:{usd:1.25}}).change', context), null);
});

test('missing or invalid USD quotes fail closed', () => {
  const context = walletContext();
  for (const expr of [
    'parseCoinPrice(null)',
    'parseCoinPrice({})',
    'parseCoinPrice({bitgesell:null})',
    'parseCoinPrice({bitgesell:{usd:null}})',
    'parseCoinPrice({bitgesell:{usd:"not available"}})',
    'parseCoinPrice({bitgesell:{usd:0}})',
    'parseCoinPrice({bitgesell:{usd:-1}})',
    'parseCoinPrice({bitgesell:{usd:Infinity}})',
  ]) {
    assert.equal(vm.runInContext(expr, context), null, expr);
  }
});

test('before a real price arrives, choosing USD never renders a fabricated $0', () => {
  const context = walletContext();
  const html = vm.runInContext('humanAmountFormat(100000000)', context);
  assert.match(html, />1<\/span> BGL/);
  assert.doesNotMatch(html, /USD/);
});

test('valid price with missing change displays USD without pretending a decline', () => {
  const context = walletContext();
  const html = vm.runInContext('coinPrice.price=0.5;coinPrice.change=null;humanAmountFormat(100000000)', context);
  assert.match(html, /0\.50/);
  assert.match(html, /USD/);
  assert.match(html, /text-secondary/);
  assert.doesNotMatch(html, /24 Hour Change: null%/);
});

test('normal positive and negative changes retain green and red indicators', () => {
  const context = walletContext();
  const up = vm.runInContext('coinPrice.price=0.5;coinPrice.change=2.4;humanAmountFormat(100000000)', context);
  const down = vm.runInContext('coinPrice.change=-1.1;humanAmountFormat(100000000)', context);
  assert.match(up, /text-success/);
  assert.match(down, /text-danger/);
});
