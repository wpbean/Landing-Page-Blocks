import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	RichText,
	InspectorControls,
	BlockControls,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import { createBlock } from '@wordpress/blocks';
import { useSelect, useDispatch } from '@wordpress/data';
import {
	PanelBody,
	ToggleControl,
	SelectControl,
	RangeControl,
	ColorPalette,
	BaseControl,
	ToolbarGroup,
	ToolbarDropdownMenu,
	TextControl,
} from '@wordpress/components';
import { alignLeft, alignCenter, alignRight } from '@wordpress/icons';

import { buildSectionStyle, HEADING_PRESETS } from './utils';

const ALIGN_OPTIONS = [
	{ label: __( 'Align left',   'landing-page-blocks' ), icon: alignLeft,   value: 'left' },
	{ label: __( 'Align center', 'landing-page-blocks' ), icon: alignCenter, value: 'center' },
	{ label: __( 'Align right',  'landing-page-blocks' ), icon: alignRight,  value: 'right' },
];

// Blocks allowed inside the long description (block mode).
const LONG_CONTENT_ALLOWED_BLOCKS = [
	'core/paragraph',
	'core/heading',
	'core/list',
	'core/quote',
	'core/image',
	'core/separator',
	'core/buttons',
];

const LONG_CONTENT_TEMPLATE = [
	[ 'core/paragraph', { placeholder: __( 'Add a long description or body content…', 'landing-page-blocks' ) } ],
];

function LongContentBlocks() {
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'lpb-section-heading__long-content is-blocks' },
		{
			allowedBlocks: LONG_CONTENT_ALLOWED_BLOCKS,
			template: LONG_CONTENT_TEMPLATE,
			templateLock: false,
		}
	);
	return <div { ...innerBlocksProps } />;
}

export default function Edit( { attributes, setAttributes, clientId } ) {
	const {
		sectionId,
		eyebrowShow, eyebrow, eyebrowColor, eyebrowMono,
		headingLevel, heading, headingColor,
		headingFontSize, headingLetterSpacing, headingLineHeight, headingWeight,
		descriptionShow, description, descriptionColor, descriptionFontSize, descriptionMaxWidth,
		longContentShow, longContent, longContentBlocks, longContentColor, longContentFontSize, longContentMaxWidth,
		textAlign, contentMaxWidth,
		sectionBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
	} = attributes;

	function applyHeadingPreset( level ) {
		const preset = HEADING_PRESETS[ level ];
		setAttributes( {
			headingLevel:         level,
			headingFontSize:      preset.fontSize,
			headingLetterSpacing: preset.letterSpacing,
			headingLineHeight:    preset.lineHeight,
		} );
	}

	const hasInnerBlocks = useSelect(
		( select ) => select( blockEditorStore ).getBlockCount( clientId ) > 0,
		[ clientId ]
	);
	const { replaceInnerBlocks } = useDispatch( blockEditorStore );

	// Switching to block mode: carry the existing text over as a paragraph
	// so nothing typed into the plain long description is lost.
	function toggleLongContentBlocks( val ) {
		if ( val && ! hasInnerBlocks && longContent ) {
			replaceInnerBlocks( clientId, [
				createBlock( 'core/paragraph', { content: longContent } ),
			], false );
		}
		setAttributes( { longContentBlocks: val } );
	}

	const blockProps = useBlockProps( {
		className: 'lpb-section-heading',
		style: buildSectionStyle( attributes ),
	} );

	const currentAlignIcon = ALIGN_OPTIONS.find( ( o ) => o.value === textAlign )?.icon ?? alignCenter;

	return (
		<>
			{ /* ── Toolbar: text alignment ── */ }
			<BlockControls>
				<ToolbarGroup>
					<ToolbarDropdownMenu
						icon={ currentAlignIcon }
						label={ __( 'Text alignment', 'landing-page-blocks' ) }
						controls={ ALIGN_OPTIONS.map( ( opt ) => ( {
							title:    opt.label,
							icon:     opt.icon,
							isActive: textAlign === opt.value,
							onClick:  () => setAttributes( { textAlign: opt.value } ),
						} ) ) }
					/>
				</ToolbarGroup>
			</BlockControls>

			{ /* ── Settings panel ── */ }
			<InspectorControls>
				<PanelBody title={ __( 'Navigation', 'landing-page-blocks' ) } initialOpen={ false }>
					<TextControl
						label={ __( 'Section ID', 'landing-page-blocks' ) }
						help={ __( 'Used for anchor links, e.g. #features. Lowercase letters, numbers, hyphens only.', 'landing-page-blocks' ) }
						value={ sectionId }
						onChange={ ( val ) => setAttributes( { sectionId: val.replace( /[^a-z0-9-]/g, '' ) } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				<PanelBody title={ __( 'Content', 'landing-page-blocks' ) } initialOpen={ true }>
					<ToggleControl
						label={ __( 'Show eyebrow label', 'landing-page-blocks' ) }
						checked={ eyebrowShow }
						onChange={ ( val ) => setAttributes( { eyebrowShow: val } ) }
						__nextHasNoMarginBottom
					/>
					{ eyebrowShow && (
						<ToggleControl
							label={ __( 'Monospace eyebrow', 'landing-page-blocks' ) }
							checked={ eyebrowMono }
							onChange={ ( val ) => setAttributes( { eyebrowMono: val } ) }
							__nextHasNoMarginBottom
						/>
					) }
					<ToggleControl
						label={ __( 'Show description', 'landing-page-blocks' ) }
						checked={ descriptionShow }
						onChange={ ( val ) => setAttributes( { descriptionShow: val } ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Show long description', 'landing-page-blocks' ) }
						checked={ longContentShow }
						onChange={ ( val ) => setAttributes( { longContentShow: val } ) }
						__nextHasNoMarginBottom
					/>
					{ longContentShow && (
						<ToggleControl
							label={ __( 'Use blocks for long description', 'landing-page-blocks' ) }
							help={ __( 'Build the long description from paragraphs, headings, lists and more.', 'landing-page-blocks' ) }
							checked={ longContentBlocks }
							onChange={ toggleLongContentBlocks }
							__nextHasNoMarginBottom
						/>
					) }
					<SelectControl
						label={ __( 'Heading level', 'landing-page-blocks' ) }
						value={ headingLevel }
						options={ [
							{ label: 'H1 — 48 px hero',     value: 'h1' },
							{ label: 'H2 — 32 px section',  value: 'h2' },
							{ label: 'H3 — 24 px card',     value: 'h3' },
							{ label: 'H4 — 20 px sub-head', value: 'h4' },
						] }
						onChange={ applyHeadingPreset }
						__nextHasNoMarginBottom
					/>
					<BaseControl label={ __( 'Section background', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ sectionBgColor }
							onChange={ ( val ) => setAttributes( { sectionBgColor: val || '#ffffff' } ) }
						/>
					</BaseControl>
				</PanelBody>
			</InspectorControls>

			{ /* ── Styles panel ── */ }
			<InspectorControls group="styles">
				<PanelBody title={ __( 'Heading', 'landing-page-blocks' ) } initialOpen={ true }>
					<BaseControl label={ __( 'Colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ headingColor }
							onChange={ ( val ) => setAttributes( { headingColor: val || '#171717' } ) }
						/>
					</BaseControl>
					<RangeControl
						label={ __( 'Font size (px)', 'landing-page-blocks' ) }
						value={ headingFontSize }
						onChange={ ( val ) => setAttributes( { headingFontSize: val } ) }
						min={ 14 } max={ 80 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Font weight', 'landing-page-blocks' ) }
						value={ headingWeight }
						onChange={ ( val ) => setAttributes( { headingWeight: val } ) }
						min={ 400 } max={ 600 } step={ 100 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Letter spacing (px)', 'landing-page-blocks' ) }
						value={ headingLetterSpacing }
						onChange={ ( val ) => setAttributes( { headingLetterSpacing: val } ) }
						min={ -4 } max={ 2 } step={ 0.01 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Line height', 'landing-page-blocks' ) }
						value={ headingLineHeight }
						onChange={ ( val ) => setAttributes( { headingLineHeight: val } ) }
						min={ 0.9 } max={ 2 } step={ 0.05 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Content max-width (px)', 'landing-page-blocks' ) }
						value={ contentMaxWidth }
						onChange={ ( val ) => setAttributes( { contentMaxWidth: val } ) }
						min={ 320 } max={ 1400 }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				{ eyebrowShow && (
					<PanelBody title={ __( 'Eyebrow', 'landing-page-blocks' ) } initialOpen={ false }>
						<BaseControl label={ __( 'Colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
							<ColorPalette
								value={ eyebrowColor }
								onChange={ ( val ) => setAttributes( { eyebrowColor: val || '#888888' } ) }
							/>
						</BaseControl>
					</PanelBody>
				) }

				{ descriptionShow && (
					<PanelBody title={ __( 'Description', 'landing-page-blocks' ) } initialOpen={ false }>
						<BaseControl label={ __( 'Colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
							<ColorPalette
								value={ descriptionColor }
								onChange={ ( val ) => setAttributes( { descriptionColor: val || '#4d4d4d' } ) }
							/>
						</BaseControl>
						<RangeControl
							label={ __( 'Font size (px)', 'landing-page-blocks' ) }
							value={ descriptionFontSize }
							onChange={ ( val ) => setAttributes( { descriptionFontSize: val } ) }
							min={ 12 } max={ 28 }
							__nextHasNoMarginBottom
						/>
						<RangeControl
							label={ __( 'Max width (px)', 'landing-page-blocks' ) }
							value={ descriptionMaxWidth }
							onChange={ ( val ) => setAttributes( { descriptionMaxWidth: val } ) }
							min={ 200 } max={ 1200 }
							__nextHasNoMarginBottom
						/>
					</PanelBody>
				) }

				{ longContentShow && (
					<PanelBody title={ __( 'Long Description', 'landing-page-blocks' ) } initialOpen={ false }>
						<BaseControl label={ __( 'Colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
							<ColorPalette
								value={ longContentColor }
								onChange={ ( val ) => setAttributes( { longContentColor: val || '#4d4d4d' } ) }
							/>
						</BaseControl>
						<RangeControl
							label={ __( 'Font size (px)', 'landing-page-blocks' ) }
							value={ longContentFontSize }
							onChange={ ( val ) => setAttributes( { longContentFontSize: val } ) }
							min={ 12 } max={ 28 }
							__nextHasNoMarginBottom
						/>
						<RangeControl
							label={ __( 'Max width (px)', 'landing-page-blocks' ) }
							value={ longContentMaxWidth ?? undefined }
							onChange={ ( val ) => setAttributes( { longContentMaxWidth: typeof val === 'number' ? val : null } ) }
							help={ __( 'Leave empty to follow the container width.', 'landing-page-blocks' ) }
							allowReset
							resetFallbackValue={ undefined }
							min={ 200 } max={ 1200 }
							__nextHasNoMarginBottom
						/>
					</PanelBody>
				) }

				<PanelBody title={ __( 'Section Padding', 'landing-page-blocks' ) } initialOpen={ false }>
					<RangeControl label={ __( 'Top (px)',    'landing-page-blocks' ) } value={ paddingTop }    onChange={ ( val ) => setAttributes( { paddingTop: val } ) }    min={ 0 } max={ 300 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Bottom (px)', 'landing-page-blocks' ) } value={ paddingBottom } onChange={ ( val ) => setAttributes( { paddingBottom: val } ) } min={ 0 } max={ 300 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Left (px)',   'landing-page-blocks' ) } value={ paddingLeft }   onChange={ ( val ) => setAttributes( { paddingLeft: val } ) }   min={ 0 } max={ 150 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Right (px)',  'landing-page-blocks' ) } value={ paddingRight }  onChange={ ( val ) => setAttributes( { paddingRight: val } ) }  min={ 0 } max={ 150 } __nextHasNoMarginBottom />
				</PanelBody>
			</InspectorControls>

			{ /* ── Block canvas ── */ }
			<section { ...blockProps }>
				<div className="lpb-section-heading__inner">
					{ eyebrowShow && (
						<RichText
							tagName="p"
							className={ `lpb-section-heading__eyebrow${ eyebrowMono ? ' is-mono' : '' }` }
							value={ eyebrow }
							onChange={ ( val ) => setAttributes( { eyebrow: val } ) }
							allowedFormats={ [] }
							placeholder={ __( 'Eyebrow label', 'landing-page-blocks' ) }
						/>
					) }
					<RichText
						tagName={ headingLevel }
						className="lpb-section-heading__heading"
						value={ heading }
						onChange={ ( val ) => setAttributes( { heading: val } ) }
						allowedFormats={ [ 'core/bold', 'core/italic' ] }
						placeholder={ __( 'Section heading.', 'landing-page-blocks' ) }
					/>
					{ descriptionShow && (
						<RichText
							tagName="p"
							className="lpb-section-heading__description"
							value={ description }
							onChange={ ( val ) => setAttributes( { description: val } ) }
							allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
							placeholder={ __( 'Add a supporting description…', 'landing-page-blocks' ) }
						/>
					) }
					{ longContentShow && longContentBlocks && <LongContentBlocks /> }
					{ longContentShow && ! longContentBlocks && (
						<RichText
							tagName="p"
							className="lpb-section-heading__long-content"
							value={ longContent }
							onChange={ ( val ) => setAttributes( { longContent: val } ) }
							allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
							placeholder={ __( 'Add a long description or body content…', 'landing-page-blocks' ) }
						/>
					) }
				</div>
			</section>
		</>
	);
}
