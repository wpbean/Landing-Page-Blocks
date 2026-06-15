import { useBlockProps, RichText } from '@wordpress/block-editor';
import { buildSectionStyle } from './utils';

export default function save( { attributes } ) {
	const {
		sectionId,
		sectionTitleShow, sectionTitle, sectionTitleColor,
		sectionDescShow, sectionDesc, sectionDescColor,
		logoGrayscale,
		items,
	} = attributes;

	return (
		<section
			{ ...useBlockProps.save( {
				className: `lpb-logo-strip${ logoGrayscale ? ' has-grayscale' : '' }`,
				style: buildSectionStyle( attributes ),
				id: sectionId || undefined,
			} ) }
		>
			<div className="lpb-logo-strip__inner">
				{ sectionTitleShow && (
					<div className="lpb-logo-strip__header">
						<RichText.Content
							tagName="h2"
							className="lpb-logo-strip__heading"
							value={ sectionTitle }
							style={ { color: sectionTitleColor } }
						/>
						{ sectionDescShow && (
							<RichText.Content
								tagName="p"
								className="lpb-logo-strip__section-desc"
								value={ sectionDesc }
								style={ { color: sectionDescColor } }
							/>
						) }
					</div>
				) }

				<div className="lpb-logo-strip__grid">
					{ items
						.filter( ( item ) => item.imageUrl )
						.map( ( item, index ) => {
							const img = (
								<img
									src={ item.imageUrl }
									alt={ item.alt || '' }
									className="lpb-logo-strip__logo"
									loading="lazy"
								/>
							);

							return item.linkUrl ? (
								<a
									key={ item.id || index }
									href={ item.linkUrl }
									className="lpb-logo-strip__item lpb-logo-strip__item--link"
									{ ...( item.linkNewTab
										? { target: '_blank', rel: 'noopener noreferrer' }
										: {} ) }
									{ ...( ! item.alt ? { 'aria-label': 'Partner logo' } : {} ) }
								>
									{ img }
								</a>
							) : (
								<div
									key={ item.id || index }
									className="lpb-logo-strip__item"
								>
									{ img }
								</div>
							);
						} ) }
				</div>
			</div>
		</section>
	);
}
