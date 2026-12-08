import { __, sprintf } from '@wordpress/i18n';
import { useState, useMemo } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';
import {
	PanelBody,
	TextControl,
	SelectControl,
	RangeControl,
	Button,
	Notice,
	Spinner,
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
	return ! author || /\s/.test( author ) ? author || '' : `@${ author }`;
}

function reviewToItem( review, index ) {
	const body = review.text.split( '\n' ).map( escapeHtml ).join( '<br>' );
	return {
		id: `t-wporg-${ Date.now() }-${ index }`,
		rating: review.rating,
		quote: `"${ body }"`,
		authorName: review.author ? `@${ review.author }` : '',
		authorSource: 'WordPress.org',
		avatarUrl: '',
		avatarId: 0,
	};
}

/**
 * Sidebar panel: fetch a plugin's reviews from WordPress.org, filter them
 * (rating, minimum length, count, order) and add the matches as items.
 * Fetched reviews live in component state only; the filter settings are
 * block attributes so they are remembered for the next import.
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
		wporgCount,
		wporgOrder,
	} = attributes;

	const [ reviews, setReviews ] = useState( null );
	const [ fetchedRating, setFetchedRating ] = useState( null );
	const [ skipped, setSkipped ] = useState( [] );
	const [ status, setStatus ] = useState( {
		loading: false,
		error: null,
		notice: null,
	} );

	async function fetchReviews() {
		if ( ! wporgSlug.trim() ) {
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
		setStatus( { loading: true, error: null, notice: null } );
		try {
			const data = await apiFetch( {
				path: `/lpb/v1/wporg-reviews?slug=${ encodeURIComponent(
					wporgSlug.trim()
				) }&min_rating=${ wporgMinRating }`,
			} );
			setReviews( data?.reviews || [] );
			setFetchedRating( wporgMinRating );
			setSkipped( [] );
			if ( data?.slug && data.slug !== wporgSlug ) {
				setAttributes( { wporgSlug: data.slug } );
			}
			setStatus( {
				loading: false,
				error: data?.reviews?.length
					? null
					: __(
							'No reviews found. Check the plugin slug.',
							'landing-page-blocks'
					  ),
				notice: null,
			} );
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
			.sort( ( a, b ) =>
				wporgOrder === 'oldest'
					? a.timestamp - b.timestamp
					: b.timestamp - a.timestamp
			);
	}, [ reviews, wporgMinRating, wporgMinLength, wporgOrder ] );

	const selected = matched
		.filter( ( r ) => ! skipped.includes( r.link ) )
		.slice( 0, wporgCount );

	// Lowering the rating below what was fetched needs a refetch: the
	// lower-star feeds were never requested.
	const needsRefetch =
		reviews && fetchedRating !== null && wporgMinRating < fetchedRating;

	function addItems( mode ) {
		const base = mode === 'replace' ? [] : items;
		const room = MAX_ITEMS - base.length;
		const toAdd = selected
			.slice( 0, Math.max( 0, room ) )
			.map( reviewToItem );
		if ( ! toAdd.length ) {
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
		setAttributes( { items: [ ...base, ...toAdd ] } );
		setStatus( {
			loading: false,
			error: null,
			notice: sprintf(
				/* translators: %d: number of reviews added */
				__( 'Added %d reviews.', 'landing-page-blocks' ),
				toAdd.length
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

			<RangeControl
				label={ __(
					'Minimum review length (characters)',
					'landing-page-blocks'
				) }
				value={ wporgMinLength }
				onChange={ ( val ) =>
					setAttributes( { wporgMinLength: val ?? 0 } )
				}
				min={ 0 }
				max={ 600 }
				step={ 10 }
				__nextHasNoMarginBottom
			/>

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
				onClick={ fetchReviews }
				disabled={ status.loading }
				style={ {
					width: '100%',
					justifyContent: 'center',
					marginTop: '8px',
				} }
				__next40pxDefaultSize
			>
				{ status.loading && <Spinner /> }
				{ reviews
					? __( 'Refetch reviews', 'landing-page-blocks' )
					: __( 'Fetch reviews', 'landing-page-blocks' ) }
			</Button>

			{ status.error && (
				<Notice
					status="error"
					isDismissible={ false }
					style={ { margin: '12px 0 0' } }
				>
					{ status.error }
				</Notice>
			) }
			{ status.notice && (
				<Notice
					status="success"
					isDismissible={ false }
					style={ { margin: '12px 0 0' } }
				>
					{ status.notice }
				</Notice>
			) }
			{ needsRefetch && (
				<Notice
					status="warning"
					isDismissible={ false }
					style={ { margin: '12px 0 0' } }
				>
					{ __(
						'Refetch to include lower-rated reviews.',
						'landing-page-blocks'
					) }
				</Notice>
			) }

			{ reviews && reviews.length > 0 && (
				<div style={ { marginTop: '16px' } }>
					<p style={ { margin: '0 0 8px', color: '#4d4d4d' } }>
						{ sprintf(
							/* translators: 1: matching reviews, 2: fetched reviews, 3: reviews selected */
							__(
								'%1$d of %2$d fetched reviews match. %3$d selected:',
								'landing-page-blocks'
							),
							matched.length,
							reviews.length,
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
								<strong>{ `${ '★'.repeat(
									r.rating
								) } ${ formatAuthor( r.author ) }` }</strong>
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

					{ selected.length > 0 && (
						<div style={ { display: 'flex', gap: '8px' } }>
							<Button
								variant="primary"
								onClick={ () => addItems( 'replace' ) }
								__next40pxDefaultSize
							>
								{ __( 'Replace items', 'landing-page-blocks' ) }
							</Button>
							<Button
								variant="secondary"
								onClick={ () => addItems( 'append' ) }
								disabled={ items.length >= MAX_ITEMS }
								__next40pxDefaultSize
							>
								{ __( 'Append', 'landing-page-blocks' ) }
							</Button>
						</div>
					) }
				</div>
			) }
		</PanelBody>
	);
}
