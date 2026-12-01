import { useBlockProps, InnerBlocks } from '@wordpress/block-editor';
import { buildSectionStyle } from './utils';

export default function save( { attributes } ) {
	const { sectionId } = attributes;

	return (
		<section
			{ ...useBlockProps.save( {
				className: 'lpb-container',
				style: buildSectionStyle( attributes ),
				id: sectionId || undefined,
			} ) }
		>
			<div className="lpb-container__inner">
				<InnerBlocks.Content />
			</div>
		</section>
	);
}
