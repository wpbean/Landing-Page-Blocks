<?php
/**
 * WordPress.org plugin reviews fetcher for the Testimonials block.
 *
 * REST endpoint: GET /wp-json/lpb/v1/wporg-reviews?slug=<plugin-slug>&min_rating=<1-5>
 *
 * Reads the public bbPress review feed on wordpress.org. That feed returns the
 * 30 newest reviews and accepts a server-side star filter (?filter=N), so we
 * request one feed per star level at or above min_rating and merge them. This
 * gives up to 30 reviews per star level. Length / count / order filtering
 * happens in the editor, so changing those filters never refetches.
 *
 * @package LandingPageBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function lpb_register_wporg_reviews_endpoint() {
	register_rest_route(
		'lpb/v1',
		'/wporg-reviews',
		array(
			'methods'             => 'GET',
			'callback'            => 'lpb_fetch_wporg_reviews',
			'permission_callback' => function () {
				return current_user_can( 'edit_posts' );
			},
			'args'                => array(
				'slug'       => array(
					'required'          => true,
					'type'              => 'string',
					'sanitize_callback' => 'sanitize_title',
				),
				'min_rating' => array(
					'required' => false,
					'type'     => 'integer',
					'default'  => 5,
					'minimum'  => 1,
					'maximum'  => 5,
				),
			),
		)
	);
}
add_action( 'rest_api_init', 'lpb_register_wporg_reviews_endpoint' );

/**
 * Accepts either a bare slug or a wordpress.org plugin URL and returns the slug.
 */
function lpb_wporg_normalize_slug( $raw ) {
	$raw = trim( (string) $raw );
	if ( preg_match( '#wordpress\.org/(?:plugins|support/plugin)/([a-z0-9-]+)#i', $raw, $m ) ) {
		return sanitize_title( $m[1] );
	}
	return sanitize_title( $raw );
}

function lpb_fetch_wporg_reviews( WP_REST_Request $request ) {
	$slug       = lpb_wporg_normalize_slug( $request->get_param( 'slug' ) );
	$min_rating = min( 5, max( 1, (int) $request->get_param( 'min_rating' ) ) );

	if ( '' === $slug ) {
		return new WP_Error( 'missing_slug', __( 'Enter the plugin slug from its wordpress.org URL.', 'landing-page-blocks' ), array( 'status' => 400 ) );
	}

	if ( ! function_exists( 'simplexml_load_string' ) ) {
		return new WP_Error( 'no_simplexml', __( 'The PHP SimpleXML extension is required to read WordPress.org reviews.', 'landing-page-blocks' ), array( 'status' => 500 ) );
	}

	$reviews = array();

	for ( $stars = 5; $stars >= $min_rating; $stars-- ) {
		$url      = 'https://wordpress.org/support/plugin/' . rawurlencode( $slug ) . '/reviews/feed/?filter=' . $stars;
		$response = wp_remote_get(
			$url,
			array(
				'timeout'    => 15,
				'user-agent' => 'WordPress-LPB-Plugin',
			)
		);

		if ( is_wp_error( $response ) ) {
			return new WP_Error( 'wporg_error', $response->get_error_message(), array( 'status' => 502 ) );
		}

		$code = wp_remote_retrieve_response_code( $response );
		if ( 200 !== $code ) {
			return new WP_Error(
				'wporg_error',
				/* translators: %d: HTTP status code */
				sprintf( __( 'WordPress.org returned HTTP %d. Check the plugin slug.', 'landing-page-blocks' ), $code ),
				array( 'status' => 502 )
			);
		}

		$prev = libxml_use_internal_errors( true );
		$xml  = simplexml_load_string( wp_remote_retrieve_body( $response ), 'SimpleXMLElement', LIBXML_NOCDATA );
		libxml_clear_errors();
		libxml_use_internal_errors( $prev );

		if ( false === $xml || ! isset( $xml->channel ) ) {
			return new WP_Error( 'parse_error', __( 'Could not read the WordPress.org reviews feed.', 'landing-page-blocks' ), array( 'status' => 502 ) );
		}

		foreach ( $xml->channel->item as $item ) {
			$review = lpb_wporg_parse_review_item( $item, $stars );
			if ( $review && ! isset( $reviews[ $review['link'] ] ) ) {
				$reviews[ $review['link'] ] = $review;
			}
		}
	}

	$reviews = array_values( $reviews );
	usort(
		$reviews,
		function ( $a, $b ) {
			return $b['timestamp'] - $a['timestamp'];
		}
	);

	return rest_ensure_response(
		array(
			'slug'    => $slug,
			'reviews' => $reviews,
		)
	);
}

/**
 * Turns one feed <item> into a plain-text review array.
 */
function lpb_wporg_parse_review_item( SimpleXMLElement $item, $fallback_rating ) {
	$title = html_entity_decode( (string) $item->title, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
	$html  = (string) $item->description;

	$dc     = $item->children( 'http://purl.org/dc/elements/1.1/' );
	$author = trim( (string) $dc->creator );

	$rating = $fallback_rating;
	if ( preg_match( '/Rating:\s*(\d)\s*star/i', $html, $m ) ) {
		$rating = (int) $m[1];
	} elseif ( preg_match( '/\((\d) stars?\)\s*$/', $title, $m ) ) {
		$rating = (int) $m[1];
	}

	// Drop the "Replies: N" and "Rating: N stars" meta paragraphs bbPress prepends.
	$html = preg_replace( '#<p>\s*Replies:.*?</p>#is', '', $html );
	$html = preg_replace( '#<p>\s*Rating:.*?</p>#is', '', $html );

	// One paragraph per line, then strip all remaining markup.
	$html  = preg_replace( '#<br\s*/?>#i', "\n", $html );
	$html  = preg_replace( '#</(p|li|blockquote|h[1-6])>#i', "\n", $html );
	$text  = html_entity_decode( wp_strip_all_tags( $html ), ENT_QUOTES | ENT_HTML5, 'UTF-8' );
	$lines = array_values( array_filter( array_map( 'trim', preg_split( '/\R+/', $text ) ), 'strlen' ) );
	$text  = implode( "\n", $lines );

	if ( '' === $text ) {
		return null;
	}

	// Title is "[Plugin Name] Review title (5 stars)": keep just the review title.
	$review_title = trim( preg_replace( array( '/^\[[^\]]*\]\s*/', '/\s*\(\d stars?\)\s*$/' ), '', $title ) );

	$timestamp = strtotime( (string) $item->pubDate );

	return array(
		'title'     => $review_title,
		'author'    => $author,
		'rating'    => $rating,
		'text'      => $text,
		'length'    => function_exists( 'mb_strlen' ) ? mb_strlen( $text ) : strlen( $text ),
		'date'      => $timestamp ? gmdate( 'Y-m-d', $timestamp ) : '',
		'timestamp' => $timestamp ? $timestamp : 0,
		'link'      => esc_url_raw( (string) $item->link ),
	);
}
