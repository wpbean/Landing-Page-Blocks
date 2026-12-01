import { useBlockProps, RichText } from '@wordpress/block-editor';
import { buildSectionStyle, buildRel } from './utils';

export default function save( { attributes } ) {
	const {
		sectionId,
		showTopImage, topImageUrl, topImageAlt,
		showEyebrow, eyebrow,
		headingLevel, heading,
		description,
		primaryButtonShow, primaryButtonText, primaryButtonUrl, primaryButtonNewTab, primaryButtonNofollow, primaryBtnArrow,
		primaryBtnFreemiusEnable, primaryBtnFreemiusPluginId, primaryBtnFreemiusPublicKey,
		primaryBtnFreemiusPlanId, primaryBtnFreemiusBillingCycle, primaryBtnFreemiusLicenses,
		primaryBtnFreemiusCurrency, primaryBtnFreemiusSandbox, primaryBtnFreemiusTrial,
		secondaryButtonShow, secondaryButtonText, secondaryButtonUrl, secondaryButtonNewTab, secondaryButtonNofollow, secondaryBtnArrow,
		secondaryBtnFreemiusEnable, secondaryBtnFreemiusPluginId, secondaryBtnFreemiusPublicKey,
		secondaryBtnFreemiusPlanId, secondaryBtnFreemiusBillingCycle, secondaryBtnFreemiusLicenses,
		secondaryBtnFreemiusCurrency, secondaryBtnFreemiusSandbox, secondaryBtnFreemiusTrial,
		buttonSize, buttonLayout, layoutMode,
	} = attributes;

	return (
		<section
			{ ...useBlockProps.save( {
				className: `lpb-cta-band is-${ layoutMode }`,
				style: buildSectionStyle( attributes ),
				id: sectionId || undefined,
			} ) }
		>
			<div className="lpb-cta-band__card">
			<div className="lpb-cta-band__inner">
				{ showTopImage && topImageUrl && (
					<img
						src={ topImageUrl }
						alt={ topImageAlt || '' }
						className="lpb-cta-band__top-image"
						loading="lazy"
						decoding="async"
					/>
				) }

				{ showEyebrow && eyebrow && (
					<RichText.Content
						tagName="p"
						className="lpb-cta-band__eyebrow"
						value={ eyebrow }
					/>
				) }

				<RichText.Content
					tagName={ headingLevel }
					className="lpb-cta-band__heading"
					value={ heading }
				/>

				<RichText.Content
					tagName="p"
					className="lpb-cta-band__description"
					value={ description }
				/>

				{ ( primaryButtonShow || secondaryButtonShow ) && (
					<div className={ `lpb-cta-band__cta-row is-${ buttonSize } is-${ buttonLayout }` }>
						{ primaryButtonShow && primaryButtonText && (
							primaryBtnFreemiusEnable ? (
								<button
									type="button"
									className={ `lpb-cta-band__btn is-primary lpb-cta-band__btn--freemius${ primaryBtnArrow ? ' has-arrow' : '' }` }
									data-fs-plugin-id={ primaryBtnFreemiusPluginId || undefined }
									data-fs-public-key={ primaryBtnFreemiusPublicKey || undefined }
									data-fs-plan-id={ primaryBtnFreemiusPlanId || undefined }
									data-fs-billing-cycle={ primaryBtnFreemiusBillingCycle }
									data-fs-licenses={ primaryBtnFreemiusLicenses }
									data-fs-currency={ primaryBtnFreemiusCurrency }
									{ ...( primaryBtnFreemiusSandbox ? { 'data-fs-sandbox': 'true' } : {} ) }
									{ ...( primaryBtnFreemiusTrial ? { 'data-fs-trial': 'true' } : {} ) }
								>
									<RichText.Content value={ primaryButtonText } />
									{ primaryBtnArrow && (
										<svg className="lpb-btn-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M2 8h9M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
									) }
								</button>
							) : (
								<a
									href={ primaryButtonUrl || '#' }
									className={ `lpb-cta-band__btn is-primary${ primaryBtnArrow ? ' has-arrow' : '' }` }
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
							)
						) }
						{ secondaryButtonShow && secondaryButtonText && (
							secondaryBtnFreemiusEnable ? (
								<button
									type="button"
									className={ `lpb-cta-band__btn is-secondary lpb-cta-band__btn--freemius${ secondaryBtnArrow ? ' has-arrow' : '' }` }
									data-fs-plugin-id={ secondaryBtnFreemiusPluginId || undefined }
									data-fs-public-key={ secondaryBtnFreemiusPublicKey || undefined }
									data-fs-plan-id={ secondaryBtnFreemiusPlanId || undefined }
									data-fs-billing-cycle={ secondaryBtnFreemiusBillingCycle }
									data-fs-licenses={ secondaryBtnFreemiusLicenses }
									data-fs-currency={ secondaryBtnFreemiusCurrency }
									{ ...( secondaryBtnFreemiusSandbox ? { 'data-fs-sandbox': 'true' } : {} ) }
									{ ...( secondaryBtnFreemiusTrial ? { 'data-fs-trial': 'true' } : {} ) }
								>
									<RichText.Content value={ secondaryButtonText } />
									{ secondaryBtnArrow && (
										<svg className="lpb-btn-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M2 8h9M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
									) }
								</button>
							) : (
								<a
									href={ secondaryButtonUrl || '#' }
									className={ `lpb-cta-band__btn is-secondary${ secondaryBtnArrow ? ' has-arrow' : '' }` }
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
							)
						) }
					</div>
				) }
			</div>
			</div>
		</section>
	);
}
