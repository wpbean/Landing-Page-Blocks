<?php

/**
 * Plugin Name:       Landing Page Blocks
 * Description:       A collection of blocks for building landing pages — hero, video, counter, features and more.
 * Requires at least: 6.5
 * Requires PHP:      7.4
 * Version:           0.1.0
 * Author:            Imran Khan
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       landing-page-blocks
 *
 * @package LandingPageBlocks
 */

if (! defined('ABSPATH')) {
	exit;
}

require_once plugin_dir_path( __FILE__ ) . 'includes/freemius-settings.php';
require_once plugin_dir_path( __FILE__ ) . 'includes/wporg-reviews.php';

/**
 * Register all blocks found in the build directory.
 * Each block sub-folder must contain a block.json file.
 */
function lpb_register_blocks()
{
	$build_dir = __DIR__ . '/build/blocks';

	if (! is_dir($build_dir)) {
		return;
	}

	foreach (glob($build_dir . '/*/block.json') as $block_json) {
		register_block_type(dirname($block_json));
	}
}
add_action('init', 'lpb_register_blocks');

/**
 * Add a "Landing Page Blocks" section to the block inserter.
 */
function lpb_register_block_category($categories)
{
	return array_merge(
		array(
			array(
				'slug'  => 'landing-page-blocks-wpbean',
				'title' => __('Landing Page Blocks by WPBean', 'landing-page-blocks'),
				'icon'  => 'layout',
			),
		),
		$categories
	);
}
add_filter('block_categories_all', 'lpb_register_block_category');

/**
 * Enqueue the shared lightbox script + styles on pages that contain any block
 * using the LPB lightbox feature.
 */
function lpb_enqueue_lightbox() {
	$lightbox_blocks = [ 'lpb/feature-callout', 'lpb/icon-tabs', 'lpb/media-gallery' ];
	$needed = false;
	foreach ( $lightbox_blocks as $block_name ) {
		if ( has_block( $block_name ) ) {
			$needed = true;
			break;
		}
	}
	if ( ! $needed ) {
		return;
	}

	$asset_file = plugin_dir_path( __FILE__ ) . 'build/lightbox/index.asset.php';
	if ( ! file_exists( $asset_file ) ) {
		return;
	}
	$asset = require $asset_file;

	wp_enqueue_script(
		'lpb-lightbox',
		plugins_url( 'build/lightbox/index.js', __FILE__ ),
		$asset['dependencies'],
		$asset['version'],
		[ 'in_footer' => true ]
	);

	wp_enqueue_style(
		'lpb-lightbox',
		plugins_url( 'build/lightbox/style-index.css', __FILE__ ),
		[],
		$asset['version']
	);
}
add_action( 'wp_enqueue_scripts', 'lpb_enqueue_lightbox' );

/**
 * Ensure jQuery is loaded on the frontend before the hero-section view script,
 * because the Freemius checkout.min.js depends on jQuery.
 * The view script is only enqueued when the block appears on the page.
 */
function lpb_hero_view_script_deps()
{
	global $wp_scripts;
	$handle = 'lpb-hero-section-view-script';
	if (
		isset($wp_scripts->registered[$handle]) &&
		! in_array('jquery', $wp_scripts->registered[$handle]->deps, true)
	) {
		$wp_scripts->registered[$handle]->deps[] = 'jquery';
	}
}
add_action('wp_enqueue_scripts', 'lpb_hero_view_script_deps', 20);

/**
 * Ensure jQuery is loaded on the frontend before the pricing-table view script,
 * because the Freemius checkout.min.js depends on jQuery.
 * The view script is only enqueued when the block appears on the page.
 */
function lpb_pricing_view_script_deps()
{
	global $wp_scripts;
	$handle = 'lpb-pricing-table-view-script';
	if (
		isset($wp_scripts->registered[$handle]) &&
		! in_array('jquery', $wp_scripts->registered[$handle]->deps, true)
	) {
		$wp_scripts->registered[$handle]->deps[] = 'jquery';
	}
}
add_action('wp_enqueue_scripts', 'lpb_pricing_view_script_deps', 20);

/**
 * Inject a REST nonce + Freemius plugin list into every block editor script.
 * API tokens stay server-side — only a boolean hasApiToken flag is sent so
 * the editor can show a status hint. Data is attached before wp-blocks so
 * both the hero-section and pricing-table editor scripts can read it.
 */
function lpb_editor_script_data()
{
	$plugins = get_option( 'lpb_freemius_plugins', array() );

	$plugins_data = array_values( array_map( function ( $p ) {
		return array(
			'name'        => $p['name']       ?? '',
			'pluginId'    => $p['plugin_id']  ?? '',
			'publicKey'   => $p['public_key'] ?? '',
			'planId'      => $p['plan_id']    ?? '',
			'currency'    => $p['currency']   ?? 'usd',
			'sandbox'     => ! empty( $p['sandbox'] ),
			'hasApiToken' => ! empty( $p['api_token'] ),
		);
	}, $plugins ) );

	// Backward-compat: expose first plugin as the legacy 'freemius' key.
	$first = $plugins_data[0] ?? array(
		'name' => '', 'pluginId' => '', 'publicKey' => '', 'planId' => '',
		'currency' => 'usd', 'sandbox' => false, 'hasApiToken' => false,
	);

	wp_add_inline_script(
		'wp-blocks',
		'window.lpbData = ' . wp_json_encode( array(
			'nonce'           => wp_create_nonce( 'wp_rest' ),
			'settingsUrl'     => admin_url( 'options-general.php?page=lpb-settings&tab=freemius' ),
			'freemius'        => $first,
			'freemiusPlugins' => $plugins_data,
		) ) . ';',
		'before'
	);
}
add_action( 'enqueue_block_editor_assets', 'lpb_editor_script_data' );

/**
 * REST endpoint: POST /wp-json/lpb/v1/freemius-pricing?_wpnonce=<nonce>
 * Body: { plan_id }  (optional — falls back to the global setting)
 *
 * The API Bearer token and plugin_id are read from WP options server-side
 * so they never reach the browser. Matches the FreemiusPricingTable pattern:
 *   Authorization: Bearer {api_token}
 */
function lpb_register_freemius_pricing_endpoint()
{
	register_rest_route(
		'lpb/v1',
		'/freemius-pricing',
		array(
			'methods'             => 'POST',
			'callback'            => 'lpb_fetch_freemius_pricing',
			'permission_callback' => function () {
				return current_user_can( 'edit_posts' );
			},
			'args' => array(
				'plan_id'      => array(
					'required'          => false,
					'type'              => 'string',
					'sanitize_callback' => 'sanitize_text_field',
				),
				'plugin_index' => array(
					'required' => false,
					'type'     => 'integer',
					'default'  => 0,
				),
			),
		)
	);
}
add_action( 'rest_api_init', 'lpb_register_freemius_pricing_endpoint' );

function lpb_fetch_freemius_pricing( WP_REST_Request $request )
{
	$plugins      = get_option( 'lpb_freemius_plugins', array() );
	$plugin_index = max( 0, (int) ( $request->get_param( 'plugin_index' ) ?? 0 ) );

	// Fall back to first plugin if the requested index doesn't exist.
	$plugin    = $plugins[ $plugin_index ] ?? ( $plugins[0] ?? array() );
	$plugin_id = $plugin['plugin_id'] ?? '';
	$api_token = $plugin['api_token'] ?? '';
	$plan_id   = sanitize_text_field( $request->get_param( 'plan_id' ) ?: ( $plugin['plan_id'] ?? '' ) );

	if ( empty( $plugin_id ) || empty( $api_token ) || empty( $plan_id ) ) {
		return new WP_Error(
			'missing_credentials',
			__( 'Plugin ID, API Bearer Token, and Plan ID must be configured in Settings → LPB Settings → Freemius.', 'landing-page-blocks' ),
			array( 'status' => 400 )
		);
	}

	// No caching: this endpoint is only hit by an explicit "Fetch" click in the
	// editor, so it must always reflect the live Freemius pricing. (A previous
	// 1-hour transient served stale results after tiers were added.)
	delete_transient( 'lpb_fs_pricing_' . md5( $plugin_id . '_' . $plan_id ) );

	$api_url  = "https://api.freemius.com/v1/products/{$plugin_id}/plans/{$plan_id}/pricing.json";
	$response = wp_remote_get(
		$api_url,
		array(
			'headers' => array(
				'Authorization' => 'Bearer ' . $api_token,
				'Content-Type'  => 'application/json',
				'User-Agent'    => 'WordPress-LPB-Plugin',
			),
			'timeout'   => 15,
			'sslverify' => true,
		)
	);

	if ( is_wp_error( $response ) ) {
		return new WP_Error( 'freemius_error', $response->get_error_message(), array( 'status' => 500 ) );
	}

	$code = wp_remote_retrieve_response_code( $response );
	$body = wp_remote_retrieve_body( $response );

	if ( 200 !== $code ) {
		$decoded = json_decode( $body, true );
		$msg     = isset( $decoded['error']['message'] ) ? $decoded['error']['message'] : "Freemius API returned HTTP {$code}";
		return new WP_Error( 'freemius_error', $msg, array( 'status' => $code ) );
	}

	$data = json_decode( $body, true );
	if ( JSON_ERROR_NONE !== json_last_error() ) {
		return new WP_Error( 'parse_error', 'Invalid JSON from Freemius API', array( 'status' => 500 ) );
	}

	return rest_ensure_response( $data );
}
