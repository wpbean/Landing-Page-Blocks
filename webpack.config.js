const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );

// @wordpress/scripts v26+ auto-discovers blocks via block.json files in src/.
// Extend here only when custom loaders or aliases are needed.
module.exports = {
	...defaultConfig,
};
