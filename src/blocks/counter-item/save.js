import { useBlockProps, RichText } from '@wordpress/block-editor';
import { buildSectionStyle } from './utils';

export default function save( { attributes } ) {
	const {
		sectionTitleShow, sectionTitle, sectionTitleColor,
		sectionDescShow, sectionDesc, sectionDescColor,
		layout,
		animateCount, animateDuration,
		items,
	} = attributes;

	return (
		<section
			{ ...useBlockProps.save( {
				className: 'lpb-counter',
				style: buildSectionStyle( attributes ),
			} ) }
		>
			<div className="lpb-counter__inner">
				{ sectionTitleShow && (
					<div className="lpb-counter__header">
						<RichText.Content
							tagName="h2"
							className="lpb-counter__heading"
							value={ sectionTitle }
							style={ { color: sectionTitleColor } }
						/>
						{ sectionDescShow && (
							<RichText.Content
								tagName="p"
								className="lpb-counter__section-desc"
								value={ sectionDesc }
								style={ { color: sectionDescColor } }
							/>
						) }
					</div>
				) }

				<div className="lpb-counter__grid">
					{ items.map( ( item, index ) => (
						<div
							key={ item.id || index }
							className={ `lpb-counter-item lpb-counter-item--${ layout }` }
						>
							<div className="lpb-counter-item__icon-wrap">
								{ item.iconType === 'image' && item.iconImageUrl ? (
									<img
										src={ item.iconImageUrl }
										alt={ item.iconImageAlt || '' }
										className="lpb-counter-item__icon-img"
										loading="lazy"
									/>
								) : (
									<span className="lpb-counter-item__icon-emoji" aria-hidden="true">
										{ item.icon }
									</span>
								) }
							</div>
							<div className="lpb-counter-item__content">
								<RichText.Content
									tagName="span"
									className="lpb-counter-item__number"
									value={ item.number }
									{ ...( animateCount ? {
										'data-target': item.number,
										'data-duration': String( animateDuration ),
									} : {} ) }
								/>
								<RichText.Content
									tagName="span"
									className="lpb-counter-item__label"
									value={ item.label }
								/>
							</div>
						</div>
					) ) }
				</div>
			</div>
		</section>
	);
}
