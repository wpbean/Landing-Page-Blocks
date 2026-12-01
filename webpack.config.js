const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );
const path = require( 'path' );

// @wordpress/scripts v26+ auto-discovers blocks via block.json files in src/.
// The entry is an async function — wrap it to merge in the shared lightbox bundle.
const defaultEntry = defaultConfig.entry;

module.exports = {
	...defaultConfig,
	entry: async () => {
		const blockEntries = typeof defaultEntry === 'function'
			? await defaultEntry()
			: ( defaultEntry || {} );
		return {
			...blockEntries,
			'lightbox/index': path.resolve( __dirname, 'src/lightbox/index.js' ),
		};
	},
};
