import { useBlockProps, RichText } from '@wordpress/block-editor';
import { buildSectionStyle, deriveGroups } from './utils';

function stripHtml( html ) {
	if ( ! html ) return '';
	return html
		.replace( /<[^>]*>/g, ' ' )
		.replace( /&amp;/g, '&' )
		.replace( /&lt;/g, '<' )
		.replace( /&gt;/g, '>' )
		.replace( /&quot;/g, '"' )
		.replace( /&#0?39;/g, "'" )
		.replace( /\s+/g, ' ' )
		.trim();
}

export default function save( { attributes } ) {
	const {
		sectionId,
		sectionTitleShow, sectionTitle, sectionTitleColor, sectionTitleWeight,
		sectionDescShow, sectionDesc, sectionDescColor,
		showTabs, showAllTab, allTabLabel,
		allowMultiple,
		items,
	} = attributes;

	const groups = deriveGroups( items );
	const firstTab = showAllTab ? 'all' : ( groups[ 0 ] ?? 'all' );

	const schema = {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: items.map( ( item ) => ( {
			'@type': 'Question',
			name: stripHtml( item.question ),
			acceptedAnswer: {
				'@type': 'Answer',
				text: stripHtml( item.answer ),
			},
		} ) ),
	};

	return (
		<section
			{ ...useBlockProps.save( {
				className: 'lpb-faq',
				style: buildSectionStyle( attributes ),
				'data-allow-multiple': allowMultiple ? 'true' : 'false',
				id: sectionId || undefined,
			} ) }
		>
			{ /* eslint-disable-next-line react/no-danger */ }
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={ { __html: JSON.stringify( schema ) } }
			/>
			<div className="lpb-faq__inner">

				{ sectionTitleShow && (
					<div className="lpb-faq__header">
						<RichText.Content
							tagName="h2"
							className="lpb-faq__heading"
							value={ sectionTitle }
							style={ { color: sectionTitleColor, ...( sectionTitleWeight === 'normal' && { fontWeight: 400 } ) } }
						/>
						{ sectionDescShow && (
							<RichText.Content
								tagName="p"
								className="lpb-faq__section-desc"
								value={ sectionDesc }
								style={ { color: sectionDescColor } }
							/>
						) }
					</div>
				) }

				{ showTabs && groups.length > 0 && (
					<div className="lpb-faq__tabs" role="tablist">
						{ showAllTab && (
							<button
								type="button"
								role="tab"
								className={ `lpb-faq__tab${ firstTab === 'all' ? ' is-active' : '' }` }
								aria-selected={ firstTab === 'all' ? 'true' : 'false' }
								data-group="all"
							>
								{ allTabLabel || 'All' }
							</button>
						) }
						{ groups.map( ( group, i ) => {
							const isActive = firstTab !== 'all' && i === 0;
							return (
								<button
									key={ group }
									type="button"
									role="tab"
									className={ `lpb-faq__tab${ isActive ? ' is-active' : '' }` }
									aria-selected={ isActive ? 'true' : 'false' }
									data-group={ group }
								>
									{ group }
								</button>
							);
						} ) }
					</div>
				) }

				<div className="lpb-faq__list">
					{ items.map( ( item, index ) => (
						<details
							key={ item.id || index }
							className="lpb-faq__item"
							data-group={ ( item.group || 'General' ).trim() }
						>
							<summary className="lpb-faq__question">
								<RichText.Content
									tagName="span"
									className="lpb-faq__question-text"
									value={ item.question }
								/>
								<span className="lpb-faq__chevron" aria-hidden="true"></span>
							</summary>
							<div className="lpb-faq__answer-body">
								<RichText.Content tagName="p" value={ item.answer } />
							</div>
						</details>
					) ) }
				</div>

			</div>
		</section>
	);
}
