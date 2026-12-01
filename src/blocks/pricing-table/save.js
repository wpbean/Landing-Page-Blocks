import { Fragment } from '@wordpress/element';
import { useBlockProps, RichText } from '@wordpress/block-editor';
import {
	buildSectionStyle,
	getPlanPrice,
	getPlanPeriod,
	getPlanOriginalPrice,
	getFreemiusPricingId,
	countEnabledCycles,
	getEnabledCycles,
} from './utils';

const CheckIcon = () => (
	<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
		<circle cx="8" cy="8" r="7.5" stroke="currentColor" />
		<path d="M5 8l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);

export default function save( { attributes } ) {
	const {
		sectionId,
		sectionEyebrowShow, sectionEyebrow,
		sectionHeadingLevel, sectionHeading, sectionDescription,
		headingColor, descriptionColor,
		socialProofShow, socialProofItems,
		showAnnual, showMonthly, showLifetime, defaultCycle,
		freemiusPluginId, freemiusPublicKey, freemiusPlanId,
		freemiusCurrency, freemiusSandbox,
		plans,
		cardBgColor, featuredCardBgColor, featuredCardTextColor,
		ctaBgColor, ctaTextColor, featuredCtaBgColor, featuredCtaTextColor,
		toggleActiveBgColor, toggleActiveTextColor,
	} = attributes;

	const sectionStyle = buildSectionStyle( attributes );
	const enabledCycles = getEnabledCycles( { showAnnual, showMonthly, showLifetime } );
	const showToggle = countEnabledCycles( { showAnnual, showMonthly, showLifetime } ) >= 2;
	const hasFreemius = !! ( freemiusPluginId && freemiusPublicKey );

	return (
		<section
			{ ...useBlockProps.save( { className: 'lpb-pricing' } ) }
			id={ sectionId || undefined }
			style={ sectionStyle }
			data-active-cycle={ defaultCycle }
			data-toggle-active-bg={ toggleActiveBgColor }
			data-toggle-active-color={ toggleActiveTextColor }
		>
			{ /* ── Section header ── */ }
			<div className="lpb-pricing__header">
				{ sectionEyebrowShow && sectionEyebrow && (
					<span className="lpb-pricing__eyebrow">{ sectionEyebrow }</span>
				) }
				<RichText.Content
					tagName={ sectionHeadingLevel }
					className="lpb-pricing__heading"
					value={ sectionHeading }
					style={ { color: headingColor } }
				/>
				<RichText.Content
					tagName="p"
					className="lpb-pricing__description"
					value={ sectionDescription }
					style={ { color: descriptionColor } }
				/>
			</div>

			{ /* ── Social proof ── */ }
			{ socialProofShow && socialProofItems && socialProofItems.length > 0 && (
				<div className="lpb-pricing__social-proof">
					{ socialProofItems.map( ( item, index ) => (
						<Fragment key={ item.id || index }>
							{ index > 0 && (
								<span className="lpb-pricing__sp-divider" aria-hidden="true" />
							) }
							<div className="lpb-pricing__sp-item">
								{ item.iconType === 'image' && item.iconImageUrl ? (
									<img
										src={ item.iconImageUrl }
										className="lpb-pricing__sp-icon-img"
										alt=""
										aria-hidden="true"
										loading="lazy"
										decoding="async"
									/>
								) : (
									<span
										className="lpb-pricing__sp-icon"
										style={ { color: item.accentColor } }
										aria-hidden="true"
									>
										{ item.icon }
									</span>
								) }
								<div className="lpb-pricing__sp-content">
									<RichText.Content
										tagName="span"
										className="lpb-pricing__sp-count"
										style={ { color: item.accentColor } }
										value={ item.count }
									/>
									<RichText.Content
										tagName="span"
										className="lpb-pricing__sp-label"
										value={ item.label }
									/>
								</div>
							</div>
						</Fragment>
					) ) }
				</div>
			) }

			{ /* ── Billing toggle ── */ }
			{ showToggle && (
				<div className="lpb-pricing__toggle" role="group" aria-label="Billing cycle">
					{ enabledCycles.map( ( cycle ) => {
						const isActive = cycle.key === defaultCycle;
						return (
							<button
								key={ cycle.key }
								type="button"
								className={ `lpb-pricing__toggle-btn${ isActive ? ' is-active' : '' }` }
								data-cycle={ cycle.key }
								style={ isActive
									? { background: toggleActiveBgColor, color: toggleActiveTextColor }
									: undefined
								}
							>
								{ cycle.label }
							</button>
						);
					} ) }
				</div>
			) }

			{ /* ── Plans grid ── */ }
			<div className={ `lpb-pricing__grid lpb-pricing__grid--${ plans.length }` }>
				{ plans.map( ( plan ) => {
					const isFeatured  = !! plan.isFeatured;
					const cardBg      = isFeatured ? featuredCardBgColor : cardBgColor;
					const cardColor   = isFeatured ? featuredCardTextColor : undefined;
					const btnBg       = isFeatured ? featuredCtaBgColor : ctaBgColor;
					const btnColor    = isFeatured ? featuredCtaTextColor : ctaTextColor;

					const currentPrice    = getPlanPrice( plan, defaultCycle );
					const currentPeriod   = getPlanPeriod( plan, defaultCycle );
					const currentOriginal = getPlanOriginalPrice( plan, defaultCycle );
					const hasOriginal     = !! currentOriginal;

					return (
						<div
							key={ plan.id }
							className={ `lpb-pricing__card${ isFeatured ? ' lpb-pricing__card--featured' : '' }` }
							style={ { background: cardBg, color: cardColor } }
						>
							{ plan.badge && (
								<div
									className="lpb-pricing__badge"
									style={ { background: plan.badgeColor } }
								>
									{ plan.badge }
								</div>
							) }

							<div className="lpb-pricing__plan-name">{ plan.name }</div>

							{ plan.description && (
								<div className="lpb-pricing__plan-desc">{ plan.description }</div>
							) }

							<div className="lpb-pricing__price-block">
								<div
									className="lpb-pricing__original-price"
									data-annual-price={ plan.originalAnnualPrice || '' }
									data-monthly-price={ plan.originalMonthlyPrice || '' }
									data-lifetime-price={ plan.originalLifetimePrice || '' }
									style={ { display: hasOriginal ? 'block' : 'none' } }
								>
									{ currentOriginal }
								</div>
								<div
									className="lpb-pricing__price"
									data-annual-price={ plan.annualPrice }
									data-monthly-price={ plan.monthlyPrice }
									data-lifetime-price={ plan.lifetimePrice }
								>
									{ currentPrice }
								</div>
								<div
									className="lpb-pricing__period"
									data-annual-period={ plan.annualPeriodLabel }
									data-monthly-period={ plan.monthlyPeriodLabel }
									data-lifetime-period={ plan.lifetimePeriodLabel }
								>
									{ currentPeriod }
								</div>
							</div>

							{ hasFreemius ? (
								<button
									type="button"
									className="lpb-pricing__cta lpb-pricing__cta--freemius"
									style={ { background: btnBg, color: btnColor } }
									data-fs-plugin-id={ freemiusPluginId }
									data-fs-public-key={ freemiusPublicKey }
									data-fs-plan-id={ freemiusPlanId || '' }
									data-fs-annual-pricing-id={ plan.freemiusAnnualPricingId || '' }
									data-fs-monthly-pricing-id={ plan.freemiusMonthlyPricingId || '' }
									data-fs-lifetime-pricing-id={ plan.freemiusLifetimePricingId || '' }
									data-fs-licenses={ plan.freemiusLicenses || 1 }
									data-fs-currency={ freemiusCurrency }
									{ ...( freemiusSandbox ? { 'data-fs-sandbox': 'true' } : {} ) }
									data-current-cycle={ defaultCycle }
								>
									{ plan.ctaText }
								</button>
							) : (
								<div
									className="lpb-pricing__cta"
									style={ { background: btnBg, color: btnColor } }
								>
									{ plan.ctaText }
								</div>
							) }

							{ plan.features && plan.features.length > 0 && (
								<ul className="lpb-pricing__features">
									{ plan.features.map( ( feature, fi ) => (
										<li key={ fi } className="lpb-pricing__feature">
											<span className="lpb-pricing__feature-icon" aria-hidden="true">
												<CheckIcon />
											</span>
											<span>{ feature }</span>
										</li>
									) ) }
								</ul>
							) }
						</div>
					);
				} ) }
			</div>
		</section>
	);
}
