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
		sectionTitleShow, sectionTitle, sectionTitleColor, sectionTitleWeight,
		sectionDescShow, sectionDesc, sectionDescColor,
		items,
		ctaShow, ctaSize, ctaText, ctaUrl, ctaNewTab, ctaNofollow, ctaArrow,
	} = attributes;

	const rel = buildRel( ctaNewTab, ctaNofollow );

	return (
		<section
			{ ...useBlockProps.save( {
				className: 'lpb-testimonials',
				style: buildSectionStyle( attributes ),
				id: sectionId || undefined,
			} ) }
		>
			<div className="lpb-testimonials__inner">
				{ sectionTitleShow && (
					<div className="lpb-testimonials__header">
						<RichText.Content
							tagName="h2"
							className="lpb-testimonials__heading"
							value={ sectionTitle }
							style={ { color: sectionTitleColor, ...( sectionTitleWeight === 'normal' && { fontWeight: 400 } ) } }
						/>
						{ sectionDescShow && (
							<RichText.Content
								tagName="p"
								className="lpb-testimonials__section-desc"
								value={ sectionDesc }
								style={ { color: sectionDescColor } }
							/>
						) }
					</div>
				) }

				<div className="lpb-testimonials__grid">
					{ items.map( ( item, index ) => (
						<div
							key={ item.id || index }
							className="lpb-testimonials__card"
							itemScope
							itemType="https://schema.org/Review"
						>
							<div
								className="lpb-testimonials__stars"
								aria-label={ `${ item.rating } out of 5 stars` }
								itemProp="reviewRating"
								itemScope
								itemType="https://schema.org/Rating"
							>
								<meta itemProp="ratingValue" content={ String( item.rating ) } />
								<meta itemProp="bestRating" content="5" />
								{ Array.from( { length: 5 } ).map( ( _, i ) => (
									<span
										key={ i }
										className={ `lpb-testimonials__star${ i < item.rating ? ' lpb-testimonials__star--filled' : '' }` }
										aria-hidden="true"
									>
										★
									</span>
								) ) }
							</div>

							<RichText.Content
								tagName="p"
								className="lpb-testimonials__quote"
								value={ item.quote }
								itemProp="reviewBody"
							/>

							<div
								className="lpb-testimonials__author"
								itemProp="author"
								itemScope
								itemType="https://schema.org/Person"
							>
								<div className="lpb-testimonials__avatar">
									{ item.avatarUrl ? (
										<img
											src={ item.avatarUrl }
											className="lpb-testimonials__avatar-img"
											alt={ item.authorName || '' }
											loading="lazy"
											itemProp="image"
										/>
									) : (
										<span
											className="lpb-testimonials__avatar-placeholder"
											aria-hidden="true"
										>
											{ ( item.authorName || 'A' ).replace( /^@/, '' ).charAt( 0 ).toUpperCase() }
										</span>
									) }
								</div>
								<div className="lpb-testimonials__author-info">
									<RichText.Content
										tagName="span"
										className="lpb-testimonials__author-name"
										value={ item.authorName }
										itemProp="name"
									/>
									<RichText.Content
										tagName="span"
										className="lpb-testimonials__author-source"
										value={ item.authorSource }
									/>
								</div>
							</div>
						</div>
					) ) }
				</div>

				{ ctaShow && ctaText && (
					<div className={ `lpb-testimonials__cta-wrap is-${ ctaSize || 'lg' }` }>
						<a
							href={ ctaUrl || '#' }
							className={ `lpb-testimonials__cta${ ctaArrow ? ' has-arrow' : '' }` }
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
