<?php
/**
 * WordPress.org plugin reviews fetcher for the Testimonials block.
 *
 * REST endpoint: GET /wp-json/lpb/v1/wporg-reviews?slug=<plugin-slug>&min_rating=<1-5>&page=<n>
 *
 * WordPress.org lists a plugin's reviews 30 per page, newest first, and takes
 * a server-side star filter (?filter=N). We request one list per star level
 * at or above min_rating and merge them, so a page holds up to 30 reviews per
 * star level.
 *
 * - Page 1 comes from the review RSS feed, which carries the review text, so
 *   it is one request per star level.
 * - The feed cannot be paged, so pages 2+ read the HTML review listing
 *   (/reviews/page/N/?filter=S), which has no review text, then fetch each
 *   review's own topic feed in parallel batches.
 *
 * Length / count / order filtering happens in the editor, so changing those
 * filters never refetches.
 *
 * @package LandingPageBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'LPB_WPORG_PER_PAGE', 30 );
define( 'LPB_WPORG_BATCH', 10 );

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
					'required' => true,
					'type'     => 'string',
				),
				'min_rating' => array(
					'required' => false,
					'type'     => 'integer',
					'default'  => 5,
					'minimum'  => 1,
					'maximum'  => 5,
				),
				'page'       => array(
					'required' => false,
					'type'     => 'integer',
					'default'  => 1,
					'minimum'  => 1,
					'maximum'  => 100,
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
	$page       = max( 1, (int) $request->get_param( 'page' ) );

	if ( '' === $slug ) {
		return new WP_Error( 'missing_slug', __( 'Enter the plugin slug from its wordpress.org URL.', 'landing-page-blocks' ), array( 'status' => 400 ) );
	}

	if ( ! function_exists( 'simplexml_load_string' ) ) {
		return new WP_Error( 'no_simplexml', __( 'The PHP SimpleXML extension is required to read WordPress.org reviews.', 'landing-page-blocks' ), array( 'status' => 500 ) );
	}

	$reviews  = array();
	$has_more = false;

	for ( $stars = 5; $stars >= $min_rating; $stars-- ) {
		$result = 1 === $page
			? lpb_wporg_fetch_feed_page( $slug, $stars )
			: lpb_wporg_fetch_listing_page( $slug, $stars, $page );

		if ( is_wp_error( $result ) ) {
			return $result;
		}

		$has_more = $has_more || $result['has_more'];
		foreach ( $result['reviews'] as $review ) {
			if ( ! isset( $reviews[ $review['link'] ] ) ) {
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
			'slug'     => $slug,
			'page'     => $page,
			'has_more' => $has_more,
			'reviews'  => $reviews,
		)
	);
}

/**
 * Page 1: the 30 newest reviews at one star level, from the review RSS feed.
 */
function lpb_wporg_fetch_feed_page( $slug, $stars ) {
	$url      = 'https://wordpress.org/support/plugin/' . rawurlencode( $slug ) . '/reviews/feed/?filter=' . $stars;
	$response = wp_remote_get( $url, array( 'timeout' => 15, 'user-agent' => 'WordPress-LPB-Plugin' ) );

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

	$xml = lpb_wporg_parse_xml( wp_remote_retrieve_body( $response ) );
	if ( ! $xml ) {
		return new WP_Error( 'parse_error', __( 'Could not read the WordPress.org reviews feed.', 'landing-page-blocks' ), array( 'status' => 502 ) );
	}

	$reviews = array();
	foreach ( $xml->channel->item as $item ) {
		$review = lpb_wporg_parse_review_item( $item, $stars );
		if ( $review ) {
			$reviews[] = $review;
		}
	}

	return array(
		'reviews'  => $reviews,
		'has_more' => count( $xml->channel->item ) >= LPB_WPORG_PER_PAGE,
	);
}

/**
 * Page 2+: read the HTML review listing for one star level, then fetch each
 * listed review's topic feed (in parallel batches) to get its text.
 */
function lpb_wporg_fetch_listing_page( $slug, $stars, $page ) {
	$url      = 'https://wordpress.org/support/plugin/' . rawurlencode( $slug ) . '/reviews/page/' . (int) $page . '/?filter=' . $stars;
	$response = wp_remote_get( $url, array( 'timeout' => 15, 'user-agent' => 'WordPress-LPB-Plugin' ) );

	if ( is_wp_error( $response ) ) {
		return new WP_Error( 'wporg_error', $response->get_error_message(), array( 'status' => 502 ) );
	}

	$code = wp_remote_retrieve_response_code( $response );
	if ( 404 === $code ) {
		// Past the last page for this star level.
		return array( 'reviews' => array(), 'has_more' => false );
	}
	if ( 200 !== $code ) {
		return new WP_Error(
			'wporg_error',
			/* translators: %d: HTTP status code */
			sprintf( __( 'WordPress.org returned HTTP %d.', 'landing-page-blocks' ), $code ),
			array( 'status' => 502 )
		);
	}

	$html = wp_remote_retrieve_body( $response );

	// Each row: <ul id="bbp-topic-123" ...> ... <a class="bbp-topic-permalink" href="URL">Title <div ... aria-label='5 out of 5 stars'
	preg_match_all(
		'#id="bbp-topic-(\d+)".*?class="bbp-topic-permalink" href="([^"]+)".*?aria-label=\'(\d) out of 5 stars\'#s',
		$html,
		$rows,
		PREG_SET_ORDER
	);

	$topics = array();
	foreach ( $rows as $row ) {
		$link = esc_url_raw( $row[2] );
		if ( 0 !== strpos( $link, 'https://wordpress.org/support/topic/' ) ) {
			continue;
		}
		$topics[] = array(
			'id'     => $row[1],
			'feed'   => trailingslashit( $link ) . 'feed/',
			'rating' => (int) $row[3],
		);
	}

	$reviews = array();
	foreach ( array_chunk( $topics, LPB_WPORG_BATCH ) as $batch ) {
		$bodies = lpb_wporg_get_many( wp_list_pluck( $batch, 'feed' ) );
		foreach ( $batch as $i => $topic ) {
			$xml = isset( $bodies[ $i ] ) ? lpb_wporg_parse_xml( $bodies[ $i ] ) : null;
			if ( ! $xml ) {
				continue;
			}
			// The topic feed lists the review itself (#post-<topic id>) plus any replies.
			foreach ( $xml->channel->item as $item ) {
				if ( false !== strpos( (string) $item->link, '#post-' . $topic['id'] ) ) {
					$review = lpb_wporg_parse_review_item( $item, $topic['rating'] );
					if ( $review ) {
						$review['rating'] = $topic['rating'];
						$reviews[]        = $review;
					}
					break;
				}
			}
		}
	}

	return array(
		'reviews'  => $reviews,
		'has_more' => false !== strpos( $html, 'class="next page-numbers"' ),
	);
}

/**
 * GETs several URLs in parallel. Returns bodies keyed like $urls; failed
 * requests are left out.
 */
function lpb_wporg_get_many( array $urls ) {
	$bodies = array();

	if ( class_exists( '\WpOrg\Requests\Requests' ) ) {
		$requests = array();
		foreach ( $urls as $i => $url ) {
			$requests[ $i ] = array( 'url' => $url, 'type' => 'GET' );
		}
		$responses = \WpOrg\Requests\Requests::request_multiple(
			$requests,
			array( 'timeout' => 15, 'useragent' => 'WordPress-LPB-Plugin' )
		);
		foreach ( $responses as $i => $response ) {
			if ( $response instanceof \WpOrg\Requests\Response && 200 === $response->status_code ) {
				$bodies[ $i ] = $response->body;
			}
		}
		return $bodies;
	}

	foreach ( $urls as $i => $url ) {
		$response = wp_remote_get( $url, array( 'timeout' => 15, 'user-agent' => 'WordPress-LPB-Plugin' ) );
		if ( ! is_wp_error( $response ) && 200 === wp_remote_retrieve_response_code( $response ) ) {
			$bodies[ $i ] = wp_remote_retrieve_body( $response );
		}
	}
	return $bodies;
}

function lpb_wporg_parse_xml( $body ) {
	$prev = libxml_use_internal_errors( true );
	$xml  = simplexml_load_string( $body, 'SimpleXMLElement', LIBXML_NOCDATA );
	libxml_clear_errors();
	libxml_use_internal_errors( $prev );

	return ( false === $xml || ! isset( $xml->channel ) ) ? null : $xml;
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

	// Drop the "Replies: N" and "Rating: N stars" meta paragraphs the review feed prepends.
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

	// Strip the "#post-123" fragment so the same review dedupes across sources.
	$link = preg_replace( '/#.*$/', '', (string) $item->link );

	return array(
		'title'     => $review_title,
		'author'    => $author,
		'rating'    => $rating,
		'text'      => $text,
		'length'    => function_exists( 'mb_strlen' ) ? mb_strlen( $text ) : strlen( $text ),
		'date'      => $timestamp ? gmdate( 'Y-m-d', $timestamp ) : '',
		'timestamp' => $timestamp ? $timestamp : 0,
		'link'      => esc_url_raw( $link ),
	);
}
