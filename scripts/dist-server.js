const packageConfig = require('../package.json').config || {};

process.env.DIST_FOLDER = process.env.DIST_FOLDER || packageConfig.DIST_FOLDER;

require('../local-server');
