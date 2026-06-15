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
							style={ { color: sectionTitleColor } }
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
						<div key={ item.id || index } className="lpb-testimonials__card">
							<div
								className="lpb-testimonials__stars"
								aria-label={ `${ item.rating } out of 5 stars` }
							>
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
							/>

							<div className="lpb-testimonials__author">
								<div className="lpb-testimonials__avatar">
									{ item.avatarUrl ? (
										<img
											src={ item.avatarUrl }
											className="lpb-testimonials__avatar-img"
											alt={ item.authorName || '' }
											loading="lazy"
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
									<span className="lpb-testimonials__author-name">
										{ item.authorName }
									</span>
									<span className="lpb-testimonials__author-source">
										{ item.authorSource }
									</span>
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
