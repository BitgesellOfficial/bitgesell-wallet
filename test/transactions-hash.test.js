const assert = require('assert');
const fs = require('fs');
const vm = require('vm');

const source = fs.readFileSync('src/transactions/transactions.js', 'utf8');
let domReady;
let capturedAddress = null;
let drawCalls = 0;
const dataTable = {
	clear: () => {},
	draw: () => {
		drawCalls++;
	},
	rows: {
		add: () => {},
	},
	on: () => dataTable,
};
const $ = () => ({
	DataTable: () => dataTable,
});
$.extend = (...objects) => Object.assign({}, ...objects);
const context = {
	window: { location: { hash: '' } },
	document: {
		addEventListener: (event, callback) => {
			if (event === 'DOMContentLoaded') domReady = callback;
		},
	},
	$: $,
	dataTableParams: {},
	initHtmlElements: () => {},
	$transactionsTable: { querySelectorAll: () => [] },
	copyToBuffer: () => {},
	dateTimeFormat: (value) => value,
	humanAmountFormat: (value) => value,
	getAddressUnconfirmedInfo: (address, callback) => {
		capturedAddress = address;
		callback({ list: [] });
	},
	getAddressInfo: (address, callback) => {
		callback({ list: [] });
	},
	hide: () => {},
	show: () => {},
	locationDefault: '#dashboard',
	$welcome: {},
	$dashboard: {},
	$newAddress: {},
	$send: {},
	$myAddresses: {},
	$setPassword: {},
	$mobileMenu: {},
	$main: {},
	$transactions: {},
};

vm.createContext(context);
vm.runInContext(source, context);
domReady();

const parseAddress = context.window.getTransactionsAddressFromHash;

assert.strictEqual(typeof parseAddress, 'function');

assert.strictEqual(
	parseAddress('#transactions/bgl1qw508d6qejxtdg4y5r3zarvary0c5xw7k0fy5a3#reload'),
	'bgl1qw508d6qejxtdg4y5r3zarvary0c5xw7k0fy5a3'
);

assert.strictEqual(
	parseAddress('#transactions/bgl1qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq#reload'),
	'bgl1qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq'
);

assert.strictEqual(parseAddress('#send/bgl1qw508d6qejxtdg4y5r3zarvary0c5xw7k0fy5a3'), '');

context.window.location.hash = '#transactions/bgl1qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq';
context.window.transactionsTableDraw();
assert.strictEqual(
	capturedAddress,
	'bgl1qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq'
);
assert.ok(drawCalls > 0);

capturedAddress = null;
context.window.navigateTransactions();
assert.strictEqual(
	capturedAddress,
	'bgl1qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq'
);
