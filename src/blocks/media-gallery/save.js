import { useBlockProps, RichText } from '@wordpress/block-editor';
import { SHADOW_MAP } from './utils';

export default function save( { attributes } ) {
	const {
		mediaItems,
		enableLightbox,
		showBrowserChrome,
		mediaShadow,
		showIndex,
		sectionBgColor,
		paddingTop,
		paddingBottom,
		paddingLeft,
		paddingRight,
		maxWidth,
		rowGap,
	} = attributes;

	if ( ! mediaItems || mediaItems.length === 0 ) {
		return null;
	}

	return (
		<section
			{ ...useBlockProps.save( {
				className: 'lpb-media-gallery',
				style: {
					backgroundColor: sectionBgColor,
					paddingTop:    `${ paddingTop }px`,
					paddingBottom: `${ paddingBottom }px`,
					paddingLeft:   `${ paddingLeft }px`,
					paddingRight:  `${ paddingRight }px`,
				},
			} ) }
		>
			<div
				className="lpb-media-gallery__inner"
				style={ { maxWidth: `${ maxWidth }px`, gap: `${ rowGap }px` } }
			>
				{ mediaItems.map( ( item, index ) => {
					const isReversed = index % 2 === 1;

					return (
						<div
							key={ item.id }
							className={ `lpb-media-gallery__item${ isReversed ? ' is-reversed' : '' }` }
						>
							{ /* ── Media column ── */ }
							<div className="lpb-media-gallery__media">
								<div
									className={ `lpb-media-gallery__media-panel${ showBrowserChrome ? ' has-chrome' : '' }` }
									style={ { boxShadow: SHADOW_MAP[ mediaShadow ] ?? SHADOW_MAP.large } }
								>
									{ showBrowserChrome && (
										<div className="lpb-media-gallery__browser-chrome" aria-hidden="true">
											<span className="lpb-media-gallery__browser-dot is-red" />
											<span className="lpb-media-gallery__browser-dot is-amber" />
											<span className="lpb-media-gallery__browser-dot is-green" />
										</div>
									) }

									{ item.imageUrl && (
										enableLightbox ? (
											<button
												className="lpb-media-gallery__lightbox-btn"
												type="button"
												data-lpb-lightbox-trigger=""
												data-lpb-lightbox-src={ item.imageUrl }
												data-lpb-lightbox-alt={ item.imageAlt || '' }
												data-lpb-lightbox-caption={ item.attachmentCaption || '' }
												aria-label={
													item.imageAlt
														? `Enlarge: ${ item.imageAlt }`
														: 'Enlarge image'
												}
											>
												<img
													src={ item.imageUrl }
													alt={ item.imageAlt || '' }
													className="lpb-media-gallery__img"
													loading="lazy"
													decoding="async"
												/>
											</button>
										) : (
											<img
												src={ item.imageUrl }
												alt={ item.imageAlt || '' }
												className="lpb-media-gallery__img"
												loading="lazy"
												decoding="async"
											/>
										)
									) }
								</div>
							</div>

							{ /* ── Content column ── */ }
							<div className="lpb-media-gallery__content">
								{ showIndex && (
									<RichText.Content
										tagName="span"
										className="lpb-media-gallery__index"
										value={ item.indexText ?? String( index + 1 ).padStart( 2, '0' ) }
									/>
								) }
								<RichText.Content
									tagName="h3"
									className="lpb-media-gallery__caption"
									value={ item.caption }
								/>
								<RichText.Content
									tagName="p"
									className="lpb-media-gallery__description"
									value={ item.description }
								/>
							</div>
						</div>
					);
				} ) }
			</div>
		</section>
	);
}
