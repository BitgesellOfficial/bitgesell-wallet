const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const packageConfig = require('../package.json').config || {};
const distFolder = path.resolve(
	rootDir,
	process.argv[2] ||
		process.env.DIST_FOLDER ||
		process.env.npm_package_config_DIST_FOLDER ||
		packageConfig.DIST_FOLDER ||
		'../bitgesell-wallet-dist',
);

const packageBin = (packageName, binName) => {
	const packagePath = require.resolve(`${packageName}/package.json`);
	const packageJson = require(packagePath);
	const binConfig = packageJson.bin;
	const binPath = typeof binConfig === 'string' ? binConfig : binConfig[binName];
	return path.join(path.dirname(packagePath), binPath);
};

const bins = {
	babel: packageBin('@babel/cli', 'babel'),
	uglifyjs: packageBin('uglify-js', 'uglifyjs'),
	'html-minifier': packageBin('html-minifier', 'html-minifier'),
	cleancss: packageBin('clean-css-cli', 'cleancss'),
};

const run = (name, args) => {
	execFileSync(process.execPath, [ bins[name], ...args ], {
		cwd: rootDir,
		stdio: 'inherit',
	});
};

const copyRecursive = (from, to) => {
	fs.mkdirSync(to, { recursive: true });
	for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
		const source = path.join(from, entry.name);
		const target = path.join(to, entry.name);
		if (entry.isDirectory()) copyRecursive(source, target);
		else fs.copyFileSync(source, target);
	}
};

const src = (...parts) => path.join(rootDir, ...parts);
const dist = (...parts) => path.join(distFolder, ...parts);

fs.mkdirSync(distFolder, { recursive: true });
copyRecursive(src('public'), distFolder);

const appJs = dist('app.js');
run('babel', [
	src('src', 'utils.js'),
	src('src', 'api.js'),
	src('src', 'app.js'),
	src('src', 'login', 'login.js'),
	src('src', 'welcome', 'welcome.js'),
	src('src', 'create-wallet', 'create-wallet.js'),
	src('src', 'set-password', 'set-password.js'),
	src('src', 'restore', 'restore.js'),
	src('src', 'my-addresses', 'my-addresses.js'),
	src('src', 'new-address', 'new-address.js'),
	src('src', 'transactions', 'transactions.js'),
	src('src', 'dashboard', 'dashboard.js'),
	src('src', 'send', 'send.js'),
	'-o',
	appJs,
]);

run('uglifyjs', [
	src('lib', '1-jquery.slim.min.js'),
	src('lib', '2-jquery.dataTables.min.js'),
	src('lib', '3-dataTables.bootstrap4.min.js'),
	src('lib', '4-dataTables.responsive.min.js'),
	src('lib', '5-responsive.bootstrap.min.js'),
	src('lib', 'bootstrap-native.min.js'),
	src('lib', 'sweetalert2.min.js'),
	src('lib', 'qrcode.js'),
	src('lib', 'satoshi-bitcoin.js'),
	src('lib', 'aes4js.min.js'),
	src('lib', 'dayjs.min.js'),
	appJs,
	'-c',
	'drop_console=true,toplevel=true',
	'-m',
	'toplevel=true',
	'-o',
	dist('app.min.js'),
]);

fs.unlinkSync(appJs);

run('html-minifier', [
	'--collapse-whitespace',
	'--remove-comments',
	src('src', 'header.html'),
	src('src', 'main.html'),
	src('src', 'my-addresses', 'my-addresses.html'),
	src('src', 'new-address', 'new-address.html'),
	src('src', 'transactions', 'transactions.html'),
	src('src', 'dashboard', 'dashboard.html'),
	src('src', 'send', 'send.html'),
	src('src', 'footer.html'),
	src('src', 'welcome', 'welcome.html'),
	src('src', 'create-wallet', 'create-wallet.html'),
	src('src', 'restore', 'restore.html'),
	src('src', 'set-password', 'set-password.html'),
	src('src', 'login', 'login.html'),
	'-o',
	dist('index.html'),
]);

run('cleancss', [
	src('lib', 'sweetalert2.min.css'),
	src('lib', 'dataTables.bootstrap4.min.css'),
	src('lib', 'responsive.bootstrap4.min.css'),
	src('lib', 'icomoon.css'),
	src('src', 'custom.css'),
	'-o',
	dist('custom.min.css'),
	'--skip-rebase',
]);

console.log(`Built wallet assets in ${distFolder}`);
