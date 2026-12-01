import { Fragment } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { useBlockProps, RichText } from '@wordpress/block-editor';
import { buildSectionStyle, buildRel } from './utils';

export default function save( { attributes } ) {
	const {
		sectionId,
		badgeShow, badgeLabel, badgeCta, badgeCtaUrl, badgeCtaNewTab, badgeCtaNofollow,
		headingLevel, heading,
		description,
		primaryButtonShow,
		primaryButtonText, primaryButtonUrl, primaryButtonNewTab, primaryButtonNofollow,
		primaryBtnFreemiusEnable, primaryBtnFreemiusPluginId, primaryBtnFreemiusPublicKey,
		primaryBtnFreemiusPlanId, primaryBtnFreemiusBillingCycle, primaryBtnFreemiusLicenses,
		primaryBtnFreemiusCurrency, primaryBtnFreemiusSandbox,
		primaryBtnArrow,
		secondaryButtonShow,
		secondaryButtonText, secondaryButtonUrl, secondaryButtonNewTab, secondaryButtonNofollow,
		secondaryBtnArrow,
		overlayColor, overlayOpacity,
		socialProofShow, socialProofItems,
		heroMediaShow, heroMediaType,
		heroMediaImageUrl, heroMediaImageAlt, heroMediaVideoUrl,
		heroMediaAspectRatio, heroMediaBorderRadius, heroMediaMaxWidth, heroMediaMarginTop,
		heroMediaOverlayEnable, heroMediaOverlayColor, heroMediaOverlayOpacity,
	} = attributes;

	const sectionStyle = buildSectionStyle( attributes );

	return (
		<section { ...useBlockProps.save( { className: 'lpb-hero', style: sectionStyle, id: sectionId || undefined } ) }>
			{ overlayColor && overlayOpacity > 0 && (
				<div
					className="lpb-hero__overlay"
					aria-hidden="true"
					style={ { backgroundColor: overlayColor, opacity: overlayOpacity / 100 } }
				/>
			) }

			<div className="lpb-hero__inner">
				{ badgeShow && (
					<div className="lpb-hero__badge">
						<RichText.Content
							tagName="span"
							className="lpb-hero__badge-label"
							value={ badgeLabel }
						/>
						<span className="lpb-hero__badge-divider" aria-hidden="true" />
						<RichText.Content
							tagName="a"
							href={ badgeCtaUrl || undefined }
							className="lpb-hero__badge-cta"
							rel={ buildRel( badgeCtaNewTab, badgeCtaNofollow ) }
							target={ badgeCtaNewTab ? '_blank' : undefined }
							value={ badgeCta }
						/>
					</div>
				) }

				<RichText.Content
					tagName={ headingLevel }
					className="lpb-hero__heading"
					value={ heading }
				/>

				<RichText.Content
					tagName="p"
					className="lpb-hero__description"
					value={ description }
				/>

				<div className="lpb-hero__cta-row">
					{ primaryButtonShow && ( primaryBtnFreemiusEnable ? (
						primaryBtnArrow ? (
							<button
								type="button"
								className="lpb-hero__btn lpb-hero__btn--primary lpb-hero__btn--freemius has-arrow"
								data-fs-plugin-id={ primaryBtnFreemiusPluginId || undefined }
								data-fs-public-key={ primaryBtnFreemiusPublicKey || undefined }
								data-fs-plan-id={ primaryBtnFreemiusPlanId || undefined }
								data-fs-billing-cycle={ primaryBtnFreemiusBillingCycle }
								data-fs-licenses={ primaryBtnFreemiusLicenses }
								data-fs-currency={ primaryBtnFreemiusCurrency }
								{ ...( primaryBtnFreemiusSandbox ? { 'data-fs-sandbox': 'true' } : {} ) }
							>
								<RichText.Content tagName="span" value={ primaryButtonText } />
								<svg className="lpb-btn-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M2 8h9M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
							</button>
						) : (
							<RichText.Content
								tagName="button"
								type="button"
								className="lpb-hero__btn lpb-hero__btn--primary lpb-hero__btn--freemius"
								data-fs-plugin-id={ primaryBtnFreemiusPluginId || undefined }
								data-fs-public-key={ primaryBtnFreemiusPublicKey || undefined }
								data-fs-plan-id={ primaryBtnFreemiusPlanId || undefined }
								data-fs-billing-cycle={ primaryBtnFreemiusBillingCycle }
								data-fs-licenses={ primaryBtnFreemiusLicenses }
								data-fs-currency={ primaryBtnFreemiusCurrency }
								{ ...( primaryBtnFreemiusSandbox ? { 'data-fs-sandbox': 'true' } : {} ) }
								value={ primaryButtonText }
							/>
						)
					) : (
						primaryBtnArrow ? (
							<a
								href={ primaryButtonUrl || undefined }
								className="lpb-hero__btn lpb-hero__btn--primary has-arrow"
								rel={ buildRel( primaryButtonNewTab, primaryButtonNofollow ) }
								target={ primaryButtonNewTab ? '_blank' : undefined }
							>
								<RichText.Content tagName="span" value={ primaryButtonText } />
								<svg className="lpb-btn-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M2 8h9M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
							</a>
						) : (
							<RichText.Content
								tagName="a"
								href={ primaryButtonUrl || undefined }
								className="lpb-hero__btn lpb-hero__btn--primary"
								rel={ buildRel( primaryButtonNewTab, primaryButtonNofollow ) }
								target={ primaryButtonNewTab ? '_blank' : undefined }
								value={ primaryButtonText }
							/>
						)
					) ) }
					{ secondaryButtonShow && ( secondaryBtnArrow ? (
						<a
							href={ secondaryButtonUrl || undefined }
							className="lpb-hero__btn lpb-hero__btn--secondary has-arrow"
							rel={ buildRel( secondaryButtonNewTab, secondaryButtonNofollow ) }
							target={ secondaryButtonNewTab ? '_blank' : undefined }
						>
							<RichText.Content tagName="span" value={ secondaryButtonText } />
							<svg className="lpb-btn-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M2 8h9M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
						</a>
					) : (
						<RichText.Content
							tagName="a"
							href={ secondaryButtonUrl || undefined }
							className="lpb-hero__btn lpb-hero__btn--secondary"
							rel={ buildRel( secondaryButtonNewTab, secondaryButtonNofollow ) }
							target={ secondaryButtonNewTab ? '_blank' : undefined }
							value={ secondaryButtonText }
						/>
					) ) }
				</div>

				{ socialProofShow && socialProofItems && socialProofItems.length > 0 && (
					<div className="lpb-hero__social-proof">
						{ socialProofItems.map( ( item, index ) => (
							<Fragment key={ item.id || index }>
								{ index > 0 && (
									<span className="lpb-hero__sp-divider" aria-hidden="true" />
								) }
								<div className="lpb-hero__sp-item">
									{ item.iconType === 'image' && item.iconImageUrl ? (
										<img
											src={ item.iconImageUrl }
											className="lpb-hero__sp-icon-img"
											alt=""
											aria-hidden="true"
											loading="lazy"
											decoding="async"
										/>
									) : (
										<span
											className="lpb-hero__sp-icon"
											style={ { color: item.accentColor } }
											aria-hidden="true"
										>
											{ item.icon }
										</span>
									) }
									<div className="lpb-hero__sp-content">
										<RichText.Content
											tagName="span"
											className="lpb-hero__sp-count"
											style={ { color: item.accentColor } }
											value={ item.count }
										/>
										<RichText.Content
											tagName="span"
											className="lpb-hero__sp-label"
											value={ item.label }
										/>
									</div>
								</div>
							</Fragment>
						) ) }
					</div>
				) }
			</div>

			{ heroMediaShow && heroMediaImageUrl && (
				<div
					className="lpb-hero__media-wrap"
					style={ {
						marginTop: `${ heroMediaMarginTop }px`,
						maxWidth: `${ heroMediaMaxWidth }px`,
					} }
				>
					<div
						className={ `lpb-hero__media${ heroMediaType === 'video' ? ' lpb-hero__media--video' : '' }` }
						style={ {
							borderRadius: `${ heroMediaBorderRadius }px`,
							...( heroMediaAspectRatio !== 'auto' ? { aspectRatio: heroMediaAspectRatio } : {} ),
						} }
						{ ...( heroMediaType === 'video' && heroMediaVideoUrl
							? { 'data-video-url': heroMediaVideoUrl }
							: {} ) }
					>
						<img
							className="lpb-hero__media-img"
							src={ heroMediaImageUrl }
							alt={ heroMediaType === 'image' ? ( heroMediaImageAlt || '' ) : '' }
							fetchpriority="high"
							decoding="async"
						/>
						{ heroMediaOverlayEnable && (
							<div
								className="lpb-hero__media-overlay"
								aria-hidden="true"
								style={ { backgroundColor: heroMediaOverlayColor || 'transparent', opacity: heroMediaOverlayOpacity / 100 } }
							/>
						) }
						{ heroMediaType === 'video' && (
							<button className="lpb-hero__media-play" aria-label={ __( 'Play video', 'landing-page-blocks' ) }>
								<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
									<path d="M8 5v14l11-7z" />
								</svg>
							</button>
						) }
					</div>
				</div>
			) }
		</section>
	);
}
