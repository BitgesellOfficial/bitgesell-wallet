const assert = require('assert');
const fs = require('fs');
const vm = require('vm');

const source = fs.readFileSync('src/transactions/transactions.js', 'utf8');
const context = {
	window: {},
	document: { addEventListener: () => {} },
};

vm.createContext(context);
vm.runInContext(source, context);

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
