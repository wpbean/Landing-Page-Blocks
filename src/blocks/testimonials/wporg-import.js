import { __, sprintf } from '@wordpress/i18n';
import { useState, useMemo } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';
import {
	PanelBody,
	TextControl,
	SelectControl,
	RangeControl,
	BaseControl,
	Button,
	Notice,
	Spinner,
	Flex,
	FlexBlock,
} from '@wordpress/components';

const MAX_ITEMS = 12;

function escapeHtml( str ) {
	return str
		.replace( /&/g, '&amp;' )
		.replace( /</g, '&lt;' )
		.replace( />/g, '&gt;' );
}

// Usernames get an @ (matching the card style); display names with spaces do not.
function formatAuthor( author ) {
	if ( ! author ) {
		return '';
	}
	return /\s/.test( author ) ? author : `@${ author }`;
}

function reviewToItem( review, index ) {
	const body = review.text.split( '\n' ).map( escapeHtml ).join( '<br>' );
	return {
		id: `t-wporg-${ Date.now() }-${ index }`,
		rating: review.rating,
		quote: `"${ body }"`,
		authorName: formatAuthor( review.author ),
		authorSource: 'WordPress.org',
		avatarUrl: '',
		avatarId: 0,
	};
}

// Parses a number field: empty or invalid means "no value" (0).
function toLength( val ) {
	const n = parseInt( val, 10 );
	return Number.isFinite( n ) && n > 0 ? n : 0;
}

const noticeStyle = { margin: '12px 0 0' };

/**
 * Sidebar panel: fetch a plugin's reviews from WordPress.org page by page,
 * filter them (rating, length range, count, order), skip any you don't want
 * and add the rest as items. Fetched reviews live in component state only;
 * the filter settings are block attributes so they are remembered.
 *
 * @param {Object}   props               Component props.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Block attribute setter.
 */
export default function WporgImportPanel( { attributes, setAttributes } ) {
	const {
		items,
		wporgSlug,
		wporgMinRating,
		wporgMinLength,
		wporgMaxLength,
		wporgCount,
		wporgOrder,
	} = attributes;

	const [ reviews, setReviews ] = useState( null );
	const [ fetched, setFetched ] = useState( {
		slug: '',
		rating: null,
		page: 0,
		hasMore: false,
	} );
	// Links of reviews skipped by hand, and of reviews already added as items.
	const [ skipped, setSkipped ] = useState( [] );
	const [ added, setAdded ] = useState( [] );
	const [ status, setStatus ] = useState( {
		loading: false,
		error: null,
		notice: null,
	} );

	async function loadPage( page ) {
		const slug = page === 1 ? wporgSlug.trim() : fetched.slug;
		const rating = page === 1 ? wporgMinRating : fetched.rating;

		if ( ! slug ) {
			setStatus( {
				loading: false,
				error: __(
					'Enter the plugin slug first.',
					'landing-page-blocks'
				),
				notice: null,
			} );
			return;
		}

		setStatus( {
			loading: true,
			loadingPage: page,
			error: null,
			notice: null,
		} );
		try {
			const data = await apiFetch( {
				path: `/lpb/v1/wporg-reviews?slug=${ encodeURIComponent(
					slug
				) }&min_rating=${ rating }&page=${ page }`,
			} );
			const incoming = data?.reviews || [];

			if ( page === 1 ) {
				setReviews( incoming );
				setSkipped( [] );
				setAdded( [] );
				if ( data?.slug && data.slug !== wporgSlug ) {
					setAttributes( { wporgSlug: data.slug } );
				}
			} else {
				setReviews( ( prev ) => {
					const known = new Set( prev.map( ( r ) => r.link ) );
					return [
						...prev,
						...incoming.filter( ( r ) => ! known.has( r.link ) ),
					];
				} );
			}

			setFetched( {
				slug: data?.slug || slug,
				rating,
				page,
				hasMore: !! data?.has_more,
			} );

			let error = null;
			if ( page === 1 && ! incoming.length ) {
				error = __(
					'No reviews found. Check the plugin slug.',
					'landing-page-blocks'
				);
			}
			const notice =
				page > 1
					? sprintf(
							/* translators: %d: number of reviews loaded */
							__(
								'Loaded %d more reviews.',
								'landing-page-blocks'
							),
							incoming.length
					  )
					: null;
			setStatus( { loading: false, error, notice } );
		} catch ( err ) {
			setStatus( {
				loading: false,
				error:
					err?.message ||
					__( 'Could not fetch reviews.', 'landing-page-blocks' ),
				notice: null,
			} );
		}
	}

	const matched = useMemo( () => {
		if ( ! reviews ) {
			return [];
		}
		return reviews
			.filter( ( r ) => r.rating >= wporgMinRating )
			.filter( ( r ) => r.length >= wporgMinLength )
			.filter( ( r ) => ! wporgMaxLength || r.length <= wporgMaxLength )
			.sort( ( a, b ) =>
				wporgOrder === 'oldest'
					? a.timestamp - b.timestamp
					: b.timestamp - a.timestamp
			);
	}, [
		reviews,
		wporgMinRating,
		wporgMinLength,
		wporgMaxLength,
		wporgOrder,
	] );

	const available = matched.filter(
		( r ) => ! skipped.includes( r.link ) && ! added.includes( r.link )
	);
	const selected = available.slice( 0, wporgCount );

	// Lowering the rating below what was fetched needs a refetch: the
	// lower-star lists were never requested.
	const needsRefetch =
		reviews && fetched.rating !== null && wporgMinRating < fetched.rating;
	const rangeInvalid = wporgMaxLength > 0 && wporgMaxLength < wporgMinLength;

	function addItems( mode ) {
		const base = mode === 'replace' ? [] : items;
		const room = MAX_ITEMS - base.length;
		const picked = selected.slice( 0, Math.max( 0, room ) );
		if ( ! picked.length ) {
			setStatus( {
				...status,
				notice: null,
				error: __(
					'The block already has the maximum of 12 items.',
					'landing-page-blocks'
				),
			} );
			return;
		}
		setAttributes( {
			items: [ ...base, ...picked.map( reviewToItem ) ],
		} );
		const pickedLinks = picked.map( ( r ) => r.link );
		setAdded(
			mode === 'replace' ? pickedLinks : [ ...added, ...pickedLinks ]
		);
		setStatus( {
			loading: false,
			error: null,
			notice: sprintf(
				/* translators: 1: number of reviews added, 2: total items in the block */
				__(
					'Added %1$d reviews. The block now has %2$d items.',
					'landing-page-blocks'
				),
				picked.length,
				base.length + picked.length
			),
		} );
	}

	return (
		<PanelBody
			title={ __( 'Import from WordPress.org', 'landing-page-blocks' ) }
			initialOpen={ false }
		>
			<TextControl
				label={ __( 'Plugin slug', 'landing-page-blocks' ) }
				help={ __(
					'The slug from wordpress.org/plugins/<slug>/. A full plugin URL also works.',
					'landing-page-blocks'
				) }
				value={ wporgSlug }
				onChange={ ( val ) => setAttributes( { wporgSlug: val } ) }
				placeholder="my-plugin"
				__nextHasNoMarginBottom
			/>

			<SelectControl
				label={ __( 'Minimum rating', 'landing-page-blocks' ) }
				value={ String( wporgMinRating ) }
				options={ [
					{
						label: __( '5 stars only', 'landing-page-blocks' ),
						value: '5',
					},
					{
						label: __( '4 stars and up', 'landing-page-blocks' ),
						value: '4',
					},
					{
						label: __( '3 stars and up', 'landing-page-blocks' ),
						value: '3',
					},
					{
						label: __( 'Any rating', 'landing-page-blocks' ),
						value: '1',
					},
				] }
				onChange={ ( val ) =>
					setAttributes( { wporgMinRating: Number( val ) } )
				}
				__nextHasNoMarginBottom
			/>

			<BaseControl
				id="lpb-wporg-length"
				label={ __(
					'Review length (characters)',
					'landing-page-blocks'
				) }
				help={ __(
					'Leave Max empty for no upper limit.',
					'landing-page-blocks'
				) }
				__nextHasNoMarginBottom
			>
				<Flex align="flex-start">
					<FlexBlock>
						<TextControl
							label={ __( 'Min', 'landing-page-blocks' ) }
							type="number"
							min={ 0 }
							step={ 10 }
							value={
								wporgMinLength ? String( wporgMinLength ) : ''
							}
							placeholder="0"
							onChange={ ( val ) =>
								setAttributes( {
									wporgMinLength: toLength( val ),
								} )
							}
							__nextHasNoMarginBottom
						/>
					</FlexBlock>
					<FlexBlock>
						<TextControl
							label={ __( 'Max', 'landing-page-blocks' ) }
							type="number"
							min={ 0 }
							step={ 10 }
							value={
								wporgMaxLength ? String( wporgMaxLength ) : ''
							}
							placeholder={ __(
								'No limit',
								'landing-page-blocks'
							) }
							onChange={ ( val ) =>
								setAttributes( {
									wporgMaxLength: toLength( val ),
								} )
							}
							__nextHasNoMarginBottom
						/>
					</FlexBlock>
				</Flex>
			</BaseControl>
			{ rangeInvalid && (
				<Notice
					status="warning"
					isDismissible={ false }
					style={ noticeStyle }
				>
					{ __(
						'Max length is smaller than min length, so nothing can match.',
						'landing-page-blocks'
					) }
				</Notice>
			) }

			<RangeControl
				label={ __( 'Number of reviews', 'landing-page-blocks' ) }
				value={ wporgCount }
				onChange={ ( val ) =>
					setAttributes( { wporgCount: val ?? 6 } )
				}
				min={ 1 }
				max={ MAX_ITEMS }
				__nextHasNoMarginBottom
			/>

			<SelectControl
				label={ __( 'Order', 'landing-page-blocks' ) }
				value={ wporgOrder }
				options={ [
					{
						label: __( 'Newest first', 'landing-page-blocks' ),
						value: 'newest',
					},
					{
						label: __( 'Oldest first', 'landing-page-blocks' ),
						value: 'oldest',
					},
				] }
				onChange={ ( val ) => setAttributes( { wporgOrder: val } ) }
				__nextHasNoMarginBottom
			/>

			<Button
				variant="secondary"
				onClick={ () => loadPage( 1 ) }
				disabled={ status.loading }
				style={ {
					width: '100%',
					justifyContent: 'center',
					marginTop: '8px',
				} }
				__next40pxDefaultSize
			>
				{ status.loading && status.loadingPage === 1 && <Spinner /> }
				{ reviews
					? __( 'Start over (refetch)', 'landing-page-blocks' )
					: __( 'Fetch reviews', 'landing-page-blocks' ) }
			</Button>

			{ status.error && (
				<Notice
					status="error"
					isDismissible={ false }
					style={ noticeStyle }
				>
					{ status.error }
				</Notice>
			) }
			{ status.notice && (
				<Notice
					status="success"
					isDismissible={ false }
					style={ noticeStyle }
				>
					{ status.notice }
				</Notice>
			) }
			{ needsRefetch && (
				<Notice
					status="warning"
					isDismissible={ false }
					style={ noticeStyle }
				>
					{ __(
						'Start over to include lower-rated reviews.',
						'landing-page-blocks'
					) }
				</Notice>
			) }

			{ reviews && reviews.length > 0 && (
				<div style={ { marginTop: '16px' } }>
					<p style={ { margin: '0 0 8px', color: '#4d4d4d' } }>
						{ sprintf(
							/* translators: 1: matching reviews, 2: loaded reviews, 3: pages loaded, 4: reviews selected */
							__(
								'%1$d of %2$d loaded reviews match (%3$d pages). Next %4$d:',
								'landing-page-blocks'
							),
							matched.length,
							reviews.length,
							fetched.page,
							selected.length
						) }
					</p>

					{ selected.map( ( r ) => (
						<div
							key={ r.link }
							style={ {
								border: '1px solid #ebebeb',
								borderRadius: '6px',
								padding: '8px 10px',
								marginBottom: '8px',
								fontSize: '12px',
								lineHeight: '16px',
							} }
						>
							<div
								style={ {
									display: 'flex',
									justifyContent: 'space-between',
									gap: '8px',
									marginBottom: '4px',
								} }
							>
								<strong>
									{ `${ '★'.repeat(
										r.rating
									) } ${ formatAuthor( r.author ) }` }
								</strong>
								<span
									style={ {
										color: '#888888',
										whiteSpace: 'nowrap',
									} }
								>
									{ r.date }
								</span>
							</div>
							<div style={ { color: '#4d4d4d' } }>
								{ r.text.length > 140
									? `${ r.text.slice( 0, 140 ) }…`
									: r.text }
							</div>
							<div
								style={ {
									display: 'flex',
									justifyContent: 'space-between',
									marginTop: '4px',
								} }
							>
								<span style={ { color: '#888888' } }>
									{ sprintf(
										/* translators: %d: character count */
										__( '%d chars', 'landing-page-blocks' ),
										r.length
									) }
								</span>
								<Button
									variant="link"
									isDestructive
									onClick={ () =>
										setSkipped( [ ...skipped, r.link ] )
									}
								>
									{ __( 'Skip', 'landing-page-blocks' ) }
								</Button>
							</div>
						</div>
					) ) }

					{ selected.length < wporgCount && (
						<p style={ { margin: '0 0 8px', color: '#888888' } }>
							{ fetched.hasMore
								? __(
										'Not enough matches yet. Load more reviews to find more.',
										'landing-page-blocks'
								  )
								: __(
										'No more reviews on WordPress.org for these filters.',
										'landing-page-blocks'
								  ) }
						</p>
					) }

					{ skipped.length > 0 && (
						<Button
							variant="link"
							onClick={ () => setSkipped( [] ) }
							style={ { marginBottom: '8px' } }
						>
							{ sprintf(
								/* translators: %d: number of skipped reviews */
								__(
									'Restore %d skipped',
									'landing-page-blocks'
								),
								skipped.length
							) }
						</Button>
					) }

					{ fetched.hasMore && (
						<Button
							variant="secondary"
							onClick={ () => loadPage( fetched.page + 1 ) }
							disabled={ status.loading }
							style={ {
								width: '100%',
								justifyContent: 'center',
								marginBottom: '8px',
							} }
							__next40pxDefaultSize
						>
							{ status.loading && status.loadingPage > 1 && (
								<Spinner />
							) }
							{ status.loading && status.loadingPage > 1
								? __(
										'Loading… (older pages take a few seconds)',
										'landing-page-blocks'
								  )
								: __(
										'Load more reviews',
										'landing-page-blocks'
								  ) }
						</Button>
					) }

					{ selected.length > 0 && (
						<div style={ { display: 'flex', gap: '8px' } }>
							<Button
								variant="primary"
								onClick={ () => addItems( 'append' ) }
								disabled={ items.length >= MAX_ITEMS }
								__next40pxDefaultSize
							>
								{ __( 'Append', 'landing-page-blocks' ) }
							</Button>
							<Button
								variant="secondary"
								onClick={ () => addItems( 'replace' ) }
								__next40pxDefaultSize
							>
								{ __( 'Replace items', 'landing-page-blocks' ) }
							</Button>
						</div>
					) }
					{ items.length >= MAX_ITEMS && (
						<p style={ { margin: '8px 0 0', color: '#888888' } }>
							{ __(
								'The block has 12 items, the maximum. Remove some to append more.',
								'landing-page-blocks'
							) }
						</p>
					) }
				</div>
			) }
		</PanelBody>
	);
}
