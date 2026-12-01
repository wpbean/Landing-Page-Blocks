import { useBlockProps, RichText } from '@wordpress/block-editor';
import { buildSectionStyle } from './utils';

export default function save( { attributes } ) {
	const {
		sectionId,
		sectionTitleShow, sectionTitle, sectionTitleColor,
		sectionDescShow, sectionDesc, sectionDescColor,
		items,
	} = attributes;

	return (
		<section
			{ ...useBlockProps.save( {
				className: 'lpb-feature-grid',
				style: buildSectionStyle( attributes ),
				id: sectionId || undefined,
			} ) }
		>
			<div className="lpb-feature-grid__inner">
				{ sectionTitleShow && (
					<div className="lpb-feature-grid__header">
						<RichText.Content
							tagName="h2"
							className="lpb-feature-grid__heading"
							value={ sectionTitle }
							style={ { color: sectionTitleColor } }
						/>
						{ sectionDescShow && (
							<RichText.Content
								tagName="p"
								className="lpb-feature-grid__section-desc"
								value={ sectionDesc }
								style={ { color: sectionDescColor } }
							/>
						) }
					</div>
				) }

				<div className="lpb-feature-grid__grid">
					{ items.map( ( item, index ) => (
						<div
							key={ item.id || index }
							className="lpb-feature-grid__card"
							style={ {
								'--lfg-item-icon-bg':    item.iconBgColor,
								'--lfg-item-icon-color': item.iconColor,
							} }
						>
							<div className="lpb-feature-grid__icon-wrap" aria-hidden="true">
								{ item.iconType === 'image' && item.iconImageUrl ? (
									<img
										src={ item.iconImageUrl }
										className="lpb-feature-grid__icon-img"
										alt=""
										loading="lazy"
										decoding="async"
									/>
								) : (
									<span className="lpb-feature-grid__icon">{ item.icon }</span>
								) }
							</div>
							<div className="lpb-feature-grid__content">
								<RichText.Content
									tagName="h3"
									className="lpb-feature-grid__title"
									value={ item.title }
								/>
								<RichText.Content
									tagName="p"
									className="lpb-feature-grid__desc"
									value={ item.description }
								/>
							</div>
						</div>
					) ) }
				</div>
			</div>
		</section>
	);
}
