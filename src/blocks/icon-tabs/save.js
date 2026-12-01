import { useBlockProps, RichText } from '@wordpress/block-editor';
import { buildSectionStyle } from './utils';

function buildRel( newTab, nofollow ) {
	const parts = [];
	if ( newTab ) parts.push( 'noopener', 'noreferrer' );
	if ( nofollow ) parts.push( 'nofollow' );
	return parts.join( ' ' ) || undefined;
}

export default function save( { attributes } ) {
	const {
		sectionId,
		sectionTitleShow, sectionTitle, sectionTitleColor,
		sectionDescShow, sectionDesc, sectionDescColor,
		tabs,
		tabNavStyle,
		tabImageBrowserMockup, tabImageLightbox,
		ctaShow, ctaSize, ctaText, ctaUrl, ctaNewTab, ctaNofollow, ctaArrow,
	} = attributes;

	const rel = buildRel( ctaNewTab, ctaNofollow );

	return (
		<section
			{ ...useBlockProps.save( {
				className: 'lpb-icon-tabs',
				style: buildSectionStyle( attributes ),
				id: sectionId || undefined,
			} ) }
		>
			<div className="lpb-icon-tabs__inner">

				{ ( sectionTitleShow || sectionDescShow ) && (
					<div className="lpb-icon-tabs__header">
						{ sectionTitleShow && (
							<RichText.Content
								tagName="h2"
								className="lpb-icon-tabs__heading"
								value={ sectionTitle }
								style={ { color: sectionTitleColor } }
							/>
						) }
						{ sectionDescShow && (
							<RichText.Content
								tagName="p"
								className="lpb-icon-tabs__section-desc"
								value={ sectionDesc }
								style={ { color: sectionDescColor } }
							/>
						) }
					</div>
				) }

				{ /* Tab navigation — view.js wires up click handlers */ }
				<div className={ `lpb-icon-tabs__nav${ tabNavStyle === 'text' ? ' lpb-icon-tabs__nav--text-only' : '' }` } role="tablist">
					{ tabs.map( ( tab, index ) => (
						<button
							key={ tab.id || index }
							className={ `lpb-icon-tabs__tab${ index === 0 ? ' lpb-icon-tabs__tab--active' : '' }` }
							role="tab"
							aria-selected={ index === 0 ? 'true' : 'false' }
							tabIndex={ index === 0 ? 0 : -1 }
							type="button"
						>
							{ tabNavStyle !== 'text' && (
								<span className="lpb-icon-tabs__tab-icon-wrap">
									{ tab.iconImageUrl && (
										<img
											src={ tab.iconImageUrl }
											alt=""
											className="lpb-icon-tabs__tab-img"
											loading="lazy"
											decoding="async"
										/>
									) }
								</span>
							) }
							<span className="lpb-icon-tabs__tab-label">{ tab.label }</span>
						</button>
					) ) }
				</div>

				{ /* Tab panels */ }
				{ tabs.map( ( tab, index ) => {
					const layout  = tab.contentLayout || 'side-by-side';
					const isFirst = index === 0;

					return (
						<div
							key={ tab.id || index }
							className={ `lpb-icon-tabs__panel lpb-icon-tabs__panel--${ layout }${ isFirst ? ' lpb-icon-tabs__panel--active' : '' }` }
							role="tabpanel"
							hidden={ ! isFirst }
						>
							{ layout !== 'image-only' && (
								<div className="lpb-icon-tabs__panel-content">
									<RichText.Content
										tagName="h3"
										className="lpb-icon-tabs__panel-heading"
										value={ tab.heading }
									/>
									<RichText.Content
										tagName="p"
										className="lpb-icon-tabs__panel-body"
										value={ tab.body }
									/>
									{ tab.bullets && tab.bullets.length > 0 && (
										<ul className="lpb-icon-tabs__bullets">
											{ tab.bullets.map( ( bullet, i ) => (
												<RichText.Content
													key={ i }
													tagName="li"
													className="lpb-icon-tabs__bullet"
													value={ bullet }
												/>
											) ) }
										</ul>
									) }
								</div>
							) }

							{ layout !== 'content-only' && tab.imageUrl && (
								<div className={ `lpb-icon-tabs__panel-image-wrap${ tabImageBrowserMockup ? ' lpb-icon-tabs__panel-image-wrap--mockup' : '' }` }>
									{ tabImageBrowserMockup && (
										<div className="lpb-icon-tabs__browser-bar" aria-hidden="true">
											<span className="lpb-icon-tabs__browser-dots">
												<span /><span /><span />
											</span>
											<span className="lpb-icon-tabs__browser-address" />
										</div>
									) }
									{ tabImageLightbox ? (
										<button
											className="lpb-icon-tabs__panel-img-lightbox-btn"
											type="button"
											data-lpb-lightbox-trigger=""
											data-lpb-lightbox-src={ tab.imageUrl }
											data-lpb-lightbox-alt={ tab.imageAlt || '' }
											aria-label={ tab.imageAlt ? `Enlarge: ${ tab.imageAlt }` : 'Enlarge image' }
										>
											<img
												src={ tab.imageUrl }
												alt={ tab.imageAlt || '' }
												className="lpb-icon-tabs__panel-img"
												loading="lazy"
												decoding="async"
											/>
										</button>
									) : (
										<img
											src={ tab.imageUrl }
											alt={ tab.imageAlt || '' }
											className="lpb-icon-tabs__panel-img"
											loading="lazy"
											decoding="async"
										/>
									) }
								</div>
							) }
						</div>
					);
				} ) }

			{ ctaShow && ctaText && (
				<div className={ `lpb-icon-tabs__cta-wrap is-${ ctaSize || 'md' }` }>
					<a
						href={ ctaUrl || '#' }
						className={ `lpb-icon-tabs__cta${ ctaArrow ? ' has-arrow' : '' }` }
						{ ...( ctaNewTab ? { target: '_blank' } : {} ) }
						{ ...( rel ? { rel } : {} ) }
					>
						<RichText.Content tagName="span" value={ ctaText } />
						{ ctaArrow && (
							<svg className="lpb-btn-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M2 8h9M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
						) }
					</a>
				</div>
			) }

			</div>
		</section>
	);
}
