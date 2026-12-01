import { useBlockProps, RichText } from '@wordpress/block-editor';
import { buildSectionStyle, buildContainerBg, SHADOW_MAP } from './utils';

function stripHtml( html ) {
	return html ? html.replace( /<[^>]*>/g, '' ).replace( /&amp;/g, '&' ).replace( /&lt;/g, '<' ).replace( /&gt;/g, '>' ).replace( /&quot;/g, '"' ).replace( /&#039;/g, "'" ).trim() : '';
}

function buildSchema( attributes ) {
	const { heading, description, showChecklist, checkItems, primaryButtonUrl } = attributes;
	const schema = {
		'@context': 'https://schema.org',
		'@type': 'ItemList',
		name: stripHtml( heading ),
		description: stripHtml( description ),
		itemListElement: showChecklist
			? checkItems.map( ( item, index ) => ( {
					'@type': 'ListItem',
					position: index + 1,
					name: stripHtml( item.text ),
			  } ) )
			: [],
	};
	if ( primaryButtonUrl ) {
		schema.url = primaryButtonUrl;
	}
	return JSON.stringify( schema );
}

function CheckIcon( { color = 'currentColor' } ) {
	return (
		<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
			<circle cx="9" cy="9" r="8" stroke={ color } strokeWidth="1.5" />
			<path d="M5.5 9l2.5 2.5 4.5-4.5" stroke={ color } strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
}

function buildRel( newTab, nofollow ) {
	const parts = [];
	if ( newTab )   parts.push( 'noopener', 'noreferrer' );
	if ( nofollow ) parts.push( 'nofollow' );
	return parts.length ? parts.join( ' ' ) : undefined;
}

export default function save( { attributes } ) {
	const {
		sectionId,
		containerBorderRadius,
		containerPaddingTop, containerPaddingBottom, containerPaddingLeft, containerPaddingRight,
		containerShadowLevel,
		mediaPosition,
		headingLevel, heading,
		description,
		showChecklist, checkItems, checkIconColor,
		primaryButtonShow, primaryButtonText, primaryButtonUrl, primaryButtonNewTab, primaryButtonNofollow, primaryBtnArrow,
		secondaryButtonShow, secondaryButtonText, secondaryButtonUrl, secondaryButtonNewTab, secondaryButtonNofollow, secondaryBtnArrow,
		buttonSize,
		mediaImageUrl, mediaImageAlt, mediaShowBrowserChrome, mediaLightbox,
	} = attributes;

	const containerStyle = {
		background:   buildContainerBg( attributes ),
		borderRadius: `${ containerBorderRadius }px`,
		padding:      `${ containerPaddingTop }px ${ containerPaddingRight }px ${ containerPaddingBottom }px ${ containerPaddingLeft }px`,
		boxShadow:    SHADOW_MAP[ containerShadowLevel ] ?? 'none',
	};

	return (
		<section
			{ ...useBlockProps.save( {
				className: 'lpb-feature-callout',
				style: buildSectionStyle( attributes ),
				id: sectionId || undefined,
			} ) }
		>
			{ /* eslint-disable-next-line react/no-danger */ }
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={ { __html: buildSchema( attributes ) } }
			/>
			<div className="lpb-feature-callout__outer">
				<div className="lpb-feature-callout__container" style={ containerStyle }>
					<div className={ `lpb-feature-callout__cols${ mediaPosition === 'left' ? ' is-media-left' : '' }` }>

						{ /* ── Content column ── */ }
						<div className="lpb-feature-callout__content">
							<RichText.Content
								tagName={ headingLevel }
								className="lpb-feature-callout__heading"
								value={ heading }
							/>
							<RichText.Content
								tagName="p"
								className="lpb-feature-callout__description"
								value={ description }
							/>

							{ showChecklist && checkItems.length > 0 && (
								<ul className="lpb-feature-callout__checklist">
									{ checkItems.map( ( item ) => (
										<li key={ item.id } className="lpb-feature-callout__check-item">
											<span className="lpb-feature-callout__check-icon">
												<CheckIcon color={ checkIconColor } />
											</span>
											<RichText.Content
												tagName="span"
												className="lpb-feature-callout__check-text"
												value={ item.text }
											/>
										</li>
									) ) }
								</ul>
							) }

							{ ( primaryButtonShow || secondaryButtonShow ) && (
								<div className={ `lpb-feature-callout__cta-row is-${ buttonSize }` }>
									{ primaryButtonShow && primaryButtonText && (
										<a
											href={ primaryButtonUrl || '#' }
											className={ `lpb-feature-callout__btn is-primary${ primaryBtnArrow ? ' has-arrow' : '' }` }
											{ ...( primaryButtonNewTab ? { target: '_blank' } : {} ) }
											{ ...( buildRel( primaryButtonNewTab, primaryButtonNofollow )
												? { rel: buildRel( primaryButtonNewTab, primaryButtonNofollow ) }
												: {} ) }
										>
											<RichText.Content value={ primaryButtonText } />
											{ primaryBtnArrow && (
												<svg className="lpb-btn-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M2 8h9M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
											) }
										</a>
									) }
									{ secondaryButtonShow && secondaryButtonText && (
										<a
											href={ secondaryButtonUrl || '#' }
											className={ `lpb-feature-callout__btn is-secondary${ secondaryBtnArrow ? ' has-arrow' : '' }` }
											{ ...( secondaryButtonNewTab ? { target: '_blank' } : {} ) }
											{ ...( buildRel( secondaryButtonNewTab, secondaryButtonNofollow )
												? { rel: buildRel( secondaryButtonNewTab, secondaryButtonNofollow ) }
												: {} ) }
										>
											<RichText.Content value={ secondaryButtonText } />
											{ secondaryBtnArrow && (
												<svg className="lpb-btn-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M2 8h9M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
											) }
										</a>
									) }
								</div>
							) }
						</div>

						{ /* ── Media column ── */ }
						<div className="lpb-feature-callout__media">
							<div className={ `lpb-feature-callout__media-panel${ mediaShowBrowserChrome ? ' has-chrome' : '' }` }>
								{ mediaShowBrowserChrome && (
									<div className="lpb-feature-callout__browser-chrome" aria-hidden="true">
										<span className="lpb-feature-callout__browser-dot is-red" />
										<span className="lpb-feature-callout__browser-dot is-amber" />
										<span className="lpb-feature-callout__browser-dot is-green" />
									</div>
								) }
								<div className="lpb-feature-callout__media-img-wrap">
									{ mediaImageUrl ? (
										mediaLightbox ? (
											<button
												className="lpb-feature-callout__media-lightbox-btn"
												type="button"
												data-lpb-lightbox-trigger=""
												data-lpb-lightbox-src={ mediaImageUrl }
												data-lpb-lightbox-alt={ mediaImageAlt || '' }
												aria-label={ mediaImageAlt ? `Enlarge: ${ mediaImageAlt }` : 'Enlarge image' }
											>
												<img
													src={ mediaImageUrl }
													alt={ mediaImageAlt || '' }
													className="lpb-feature-callout__media-img"
													loading="lazy"
												/>
											</button>
										) : (
											<img
												src={ mediaImageUrl }
												alt={ mediaImageAlt || '' }
												className="lpb-feature-callout__media-img"
												loading="lazy"
											/>
										)
									) : (
										<div className="lpb-feature-callout__media-empty" aria-hidden="true" />
									) }
								</div>
							</div>
						</div>

					</div>
				</div>
			</div>
		</section>
	);
}
