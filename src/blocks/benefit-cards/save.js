import { useBlockProps, RichText } from '@wordpress/block-editor';
import { buildSectionStyle, buildRel } from './utils';

const ARROW_SVG = (
	<svg className="lpb-btn-arrow" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
		<path d="M2 8h9M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
	</svg>
);

export default function save( { attributes } ) {
	const { sectionId, items } = attributes;

	return (
		<section
			{ ...useBlockProps.save( {
				className: 'lpb-benefit-cards',
				style: buildSectionStyle( attributes ),
				id: sectionId || undefined,
			} ) }
		>
			<div className="lpb-benefit-cards__inner">
				<div className="lpb-benefit-cards__grid">
					{ items.map( ( item, index ) => (
						<div
							key={ item.id || index }
							className={ `lpb-benefit-cards__card lpb-benefit-cards__card--${ item.layout } lpb-benefit-cards__card--span-${ item.columnSpan }` }
							style={ {
								'--lbc-item-border-color': item.borderColor || '#ebebeb',
								'--lbc-item-bg': item.bgColor || '',
							} }
						>
							<div className="lpb-benefit-cards__icon-wrap" aria-hidden="true">
								{ item.iconType === 'image' && item.iconImageUrl ? (
									<img
										src={ item.iconImageUrl }
										className="lpb-benefit-cards__icon-img"
										alt=""
										loading="lazy"
										decoding="async"
									/>
								) : (
									<span className="lpb-benefit-cards__icon-emoji">{ item.icon }</span>
								) }
							</div>
							<div className="lpb-benefit-cards__content">
								<RichText.Content
									tagName="h3"
									className="lpb-benefit-cards__title"
									value={ item.title }
								/>
								<RichText.Content
									tagName="p"
									className="lpb-benefit-cards__desc"
									value={ item.description }
								/>
								{ item.btnShow && item.btnText && (
									item.btnFreemiusEnable ? (
										<button
											type="button"
											className="lpb-benefit-cards__card-link lpb-benefit-cards__card-link--freemius"
											data-fs-plugin-id={ item.btnFreemiusPluginId || undefined }
											data-fs-public-key={ item.btnFreemiusPublicKey || undefined }
											data-fs-plan-id={ item.btnFreemiusPlanId || undefined }
											data-fs-billing-cycle={ item.btnFreemiusBillingCycle || 'annual' }
											data-fs-licenses={ item.btnFreemiusLicenses || 1 }
											data-fs-currency={ item.btnFreemiusCurrency || 'usd' }
											{ ...( item.btnFreemiusSandbox ? { 'data-fs-sandbox': 'true' } : {} ) }
											{ ...( item.btnFreemiusTrial   ? { 'data-fs-trial':   'true' } : {} ) }
										>
											<RichText.Content tagName="span" value={ item.btnText } />
											{ ARROW_SVG }
										</button>
									) : (
										<a
											href={ item.btnUrl || '#' }
											className="lpb-benefit-cards__card-link"
											{ ...( item.btnNewTab ? { target: '_blank' } : {} ) }
											{ ...( buildRel( item.btnNewTab, item.btnNofollow )
												? { rel: buildRel( item.btnNewTab, item.btnNofollow ) }
												: {} ) }
										>
											<RichText.Content tagName="span" value={ item.btnText } />
											{ ARROW_SVG }
										</a>
									)
								) }
							</div>
						</div>
					) ) }
				</div>
			</div>
		</section>
	);
}
