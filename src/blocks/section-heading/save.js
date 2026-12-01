import { useBlockProps, useInnerBlocksProps, RichText } from '@wordpress/block-editor';
import { buildSectionStyle } from './utils';

export default function save( { attributes } ) {
	const {
		sectionId,
		eyebrowShow, eyebrow, eyebrowMono,
		headingLevel, heading,
		descriptionShow, description,
		longContentShow, longContent, longContentBlocks,
	} = attributes;

	const innerBlocksProps = useInnerBlocksProps.save( {
		className: 'lpb-section-heading__long-content is-blocks',
	} );

	return (
		<section
			{ ...useBlockProps.save( {
				className: 'lpb-section-heading',
				style: buildSectionStyle( attributes ),
				id: sectionId || undefined,
			} ) }
		>
			<div className="lpb-section-heading__inner">
				{ eyebrowShow && (
					<RichText.Content
						tagName="p"
						className={ `lpb-section-heading__eyebrow${ eyebrowMono ? ' is-mono' : '' }` }
						value={ eyebrow }
					/>
				) }
				<RichText.Content
					tagName={ headingLevel }
					className="lpb-section-heading__heading"
					value={ heading }
				/>
				{ descriptionShow && (
					<RichText.Content
						tagName="p"
						className="lpb-section-heading__description"
						value={ description }
					/>
				) }
				{ longContentShow && longContentBlocks && (
					<div { ...innerBlocksProps } />
				) }
				{ longContentShow && ! longContentBlocks && (
					<RichText.Content
						tagName="p"
						className="lpb-section-heading__long-content"
						value={ longContent }
					/>
				) }
			</div>
		</section>
	);
}
