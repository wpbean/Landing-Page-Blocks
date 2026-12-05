import { __ } from '@wordpress/i18n';
import { useRef, useState } from '@wordpress/element';
import {
	useBlockProps,
	RichText,
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
	__experimentalLinkControl as LinkControl,
} from '@wordpress/block-editor';
import {
	PanelBody,
	ToggleControl,
	SelectControl,
	RangeControl,
	RadioControl,
	ColorPalette,
	BaseControl,
	Popover,
	GradientPicker,
	TextControl,
	TextareaControl,
	Button,
} from '@wordpress/components';

import { buildSectionStyle, buildContainerBg } from './utils';

const MAX_CHECK_ITEMS = 20;

function ImageUploadPlaceholderIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" xmlns="http://www.w3.org/2000/svg" width="32" height="32">
			<rect x="3" y="3" width="18" height="18" rx="2"/>
			<circle cx="8.5" cy="8.5" r="1.5"/>
			<polyline points="21 15 16 10 5 21"/>
		</svg>
	);
}

function CheckIcon( { color = 'currentColor' } ) {
	return (
		<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
			<circle cx="9" cy="9" r="8" stroke={ color } strokeWidth="1.5" />
			<path d="M5.5 9l2.5 2.5 4.5-4.5" stroke={ color } strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
}

function LinkPopover( { anchor, value, onChange, onClose, nofollow, onNofollowChange } ) {
	if ( ! anchor ) return null;
	return (
		<Popover
			anchor={ anchor }
			onClose={ onClose }
			placement="bottom-start"
			flip={ true }
			shift={ true }
			focusOnMount="firstElement"
			__unstableSlotName="__unstable-block-tools-after"
		>
			<div style={ { minWidth: '260px', overflow: 'visible' } }>
				<LinkControl
					value={ value }
					onChange={ onChange }
					onRemove={ () => { onChange( { url: '', opensInNewTab: false } ); onClose(); } }
					settings={ [ { id: 'opensInNewTab', title: __( 'Open in new tab', 'landing-page-blocks' ) } ] }
				/>
				<div style={ { padding: '4px 16px 12px', borderTop: '1px solid #f0f0f0' } }>
					<ToggleControl
						label={ __( 'Add nofollow', 'landing-page-blocks' ) }
						checked={ nofollow }
						onChange={ onNofollowChange }
						__nextHasNoMarginBottom
					/>
				</div>
			</div>
		</Popover>
	);
}

export default function Edit( { attributes, setAttributes } ) {
	const {
		sectionId,
		sectionBgColor, paddingTop, paddingBottom, paddingLeft, paddingRight,
		containerBgType, containerBgColor, containerGradient,
		containerBorderRadius,
		containerPaddingTop, containerPaddingBottom, containerPaddingLeft, containerPaddingRight,
		containerShadowLevel, containerMaxWidth,
		mediaPosition, columnGap, contentWidth,
		headingLevel, heading, headingColor, headingFontSize, headingLetterSpacing, headingLineHeight,
		description, descriptionColor, descriptionFontSize,
		showChecklist, checklistColumns, checkIconColor, checkTextColor, checkTextSize, checkItems,
		primaryButtonShow, primaryButtonText, primaryButtonUrl, primaryButtonNewTab, primaryButtonNofollow,
		primaryBtnBgColor, primaryBtnTextColor, primaryBtnRadius, primaryBtnArrow,
		secondaryButtonShow, secondaryButtonText, secondaryButtonUrl, secondaryButtonNewTab, secondaryButtonNofollow,
		secondaryBtnBgColor, secondaryBtnTextColor, secondaryBtnBorderColor, secondaryBtnRadius, secondaryBtnArrow,
		buttonSize,
		mediaImageUrl, mediaImageId, mediaImageAlt,
		mediaBorderRadius, mediaShowBrowserChrome, mediaPanelBgColor, mediaPanelShadow, mediaLightbox,
	} = attributes;

	const [ activeLinkBtn, setActiveLinkBtn ] = useState( null );
	const primaryBtnRef   = useRef( null );
	const secondaryBtnRef = useRef( null );

	function updateCheckItem( index, value ) {
		setAttributes( {
			checkItems: checkItems.map( ( item, i ) =>
				i === index ? { ...item, text: value } : item
			),
		} );
	}
	function addCheckItem() {
		setAttributes( {
			checkItems: [ ...checkItems, { id: `ci-${ Date.now() }`, text: 'New feature item' } ],
		} );
	}
	function removeCheckItem( index ) {
		setAttributes( { checkItems: checkItems.filter( ( _, i ) => i !== index ) } );
	}

	// ── Bulk add: one item per line; strips leading bullets / numbering ──
	const [ isBulkOpen, setIsBulkOpen ] = useState( false );
	const [ bulkText, setBulkText ]     = useState( '' );

	function parseBulkLines( text ) {
		return text
			.split( /\r?\n/ )
			.map( ( line ) =>
				line
					.replace( /^\s*(?:[-*+•·▪◦–—✓✔☐☑]|\d+[.)]|\[[ xX]?\])\s*/, '' )
					.trim()
			)
			.filter( Boolean )
			.map( ( line ) =>
				line.replace( /&/g, '&amp;' ).replace( /</g, '&lt;' ).replace( />/g, '&gt;' )
			);
	}
	function applyBulkItems( replace ) {
		const lines = parseBulkLines( bulkText );
		if ( ! lines.length ) {
			return;
		}
		const base  = replace ? [] : checkItems;
		const stamp = Date.now();
		const added = lines
			.slice( 0, Math.max( 0, MAX_CHECK_ITEMS - base.length ) )
			.map( ( text, i ) => ( { id: `ci-${ stamp }-${ i }`, text } ) );
		setAttributes( { checkItems: [ ...base, ...added ] } );
		setBulkText( '' );
		setIsBulkOpen( false );
	}

	const containerStyle = {
		background:   buildContainerBg( attributes ),
		borderRadius: `${ containerBorderRadius }px`,
		padding:      `${ containerPaddingTop }px ${ containerPaddingRight }px ${ containerPaddingBottom }px ${ containerPaddingLeft }px`,
	};

	const blockProps = useBlockProps( {
		className: 'lpb-feature-callout',
		style: buildSectionStyle( attributes ),
	} );

	const mediaWidth = 100 - contentWidth;

	return (
		<>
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
				<PanelBody title={ __( 'Layout', 'landing-page-blocks' ) } initialOpen={ true }>
					<RadioControl
						label={ __( 'Media position', 'landing-page-blocks' ) }
						selected={ mediaPosition }
						options={ [
							{ label: __( 'Right', 'landing-page-blocks' ), value: 'right' },
							{ label: __( 'Left',  'landing-page-blocks' ), value: 'left' },
						] }
						onChange={ ( val ) => setAttributes( { mediaPosition: val } ) }
					/>
					<RangeControl
						label={ __( `Content width: ${ contentWidth }% / Media: ${ mediaWidth }%`, 'landing-page-blocks' ) }
						value={ contentWidth }
						onChange={ ( val ) => setAttributes( { contentWidth: val } ) }
						min={ 20 } max={ 80 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Column gap (px)', 'landing-page-blocks' ) }
						value={ columnGap }
						onChange={ ( val ) => setAttributes( { columnGap: val } ) }
						min={ 0 } max={ 120 }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Heading level', 'landing-page-blocks' ) }
						value={ headingLevel }
						options={ [
							{ label: 'H1', value: 'h1' },
							{ label: 'H2', value: 'h2' },
							{ label: 'H3', value: 'h3' },
							{ label: 'H4', value: 'h4' },
						] }
						onChange={ ( val ) => setAttributes( { headingLevel: val } ) }
						__nextHasNoMarginBottom
					/>
					<BaseControl label={ __( 'Section background', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ sectionBgColor }
							onChange={ ( val ) => setAttributes( { sectionBgColor: val || '#fafafa' } ) }
						/>
					</BaseControl>
				</PanelBody>

				<PanelBody title={ __( 'Container Card', 'landing-page-blocks' ) } initialOpen={ false }>
					<RadioControl
						label={ __( 'Background type', 'landing-page-blocks' ) }
						selected={ containerBgType }
						options={ [
							{ label: __( 'Solid',    'landing-page-blocks' ), value: 'solid' },
							{ label: __( 'Gradient', 'landing-page-blocks' ), value: 'gradient' },
						] }
						onChange={ ( val ) => setAttributes( { containerBgType: val } ) }
					/>
					{ containerBgType === 'solid' ? (
						<BaseControl label={ __( 'Background colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
							<ColorPalette
								value={ containerBgColor }
								onChange={ ( val ) => setAttributes( { containerBgColor: val || '#f3e8ff' } ) }
							/>
						</BaseControl>
					) : (
						<GradientPicker
							value={ containerGradient || null }
							onChange={ ( val ) =>
								setAttributes( { containerGradient: val ?? 'linear-gradient(135deg, #f3e8ff, #fce7f3)' } )
							}
						/>
					) }
					<RangeControl
						label={ __( 'Max width (px)', 'landing-page-blocks' ) }
						value={ containerMaxWidth }
						onChange={ ( val ) => setAttributes( { containerMaxWidth: val } ) }
						min={ 400 } max={ 1600 }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Shadow', 'landing-page-blocks' ) }
						value={ containerShadowLevel }
						options={ [
							{ label: __( 'None',   'landing-page-blocks' ), value: 'none' },
							{ label: __( 'Subtle', 'landing-page-blocks' ), value: 'subtle' },
							{ label: __( 'Medium', 'landing-page-blocks' ), value: 'medium' },
							{ label: __( 'Large',  'landing-page-blocks' ), value: 'large' },
						] }
						onChange={ ( val ) => setAttributes( { containerShadowLevel: val } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Buttons', 'landing-page-blocks' ) } initialOpen={ false }>
					<SelectControl
						label={ __( 'Button size', 'landing-page-blocks' ) }
						value={ buttonSize }
						options={ [
							{ label: __( 'Medium (14 px)', 'landing-page-blocks' ), value: 'md' },
							{ label: __( 'Large (16 px)',  'landing-page-blocks' ), value: 'lg' },
						] }
						onChange={ ( val ) => setAttributes( { buttonSize: val } ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Show primary button', 'landing-page-blocks' ) }
						checked={ primaryButtonShow }
						onChange={ ( val ) => setAttributes( { primaryButtonShow: val } ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Show secondary button', 'landing-page-blocks' ) }
						checked={ secondaryButtonShow }
						onChange={ ( val ) => setAttributes( { secondaryButtonShow: val } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Media', 'landing-page-blocks' ) } initialOpen={ false }>
					<ToggleControl
						label={ __( 'Enable lightbox', 'landing-page-blocks' ) }
						help={ __( 'Opens the image full-screen when clicked on the frontend.', 'landing-page-blocks' ) }
						checked={ mediaLightbox }
						onChange={ ( val ) => setAttributes( { mediaLightbox: val } ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Show browser chrome', 'landing-page-blocks' ) }
						checked={ mediaShowBrowserChrome }
						onChange={ ( val ) => setAttributes( { mediaShowBrowserChrome: val } ) }
						__nextHasNoMarginBottom
					/>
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
						min={ 14 } max={ 64 }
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
				</PanelBody>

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
						min={ 12 } max={ 24 }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Checklist', 'landing-page-blocks' ) } initialOpen={ false }>
					<ToggleControl
						label={ __( 'Show checklist', 'landing-page-blocks' ) }
						checked={ showChecklist }
						onChange={ ( val ) => setAttributes( { showChecklist: val } ) }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Columns', 'landing-page-blocks' ) }
						value={ String( checklistColumns ) }
						options={ [
							{ label: __( '1 column',  'landing-page-blocks' ), value: '1' },
							{ label: __( '2 columns', 'landing-page-blocks' ), value: '2' },
						] }
						onChange={ ( val ) => setAttributes( { checklistColumns: Number( val ) } ) }
						__nextHasNoMarginBottom
					/>
					<BaseControl label={ __( 'Check icon colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ checkIconColor }
							onChange={ ( val ) => setAttributes( { checkIconColor: val || '#7928ca' } ) }
						/>
					</BaseControl>
					<BaseControl label={ __( 'Text colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ checkTextColor }
							onChange={ ( val ) => setAttributes( { checkTextColor: val || '#171717' } ) }
						/>
					</BaseControl>
					<RangeControl
						label={ __( 'Text size (px)', 'landing-page-blocks' ) }
						value={ checkTextSize }
						onChange={ ( val ) => setAttributes( { checkTextSize: val } ) }
						min={ 12 } max={ 20 }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Primary Button', 'landing-page-blocks' ) } initialOpen={ false }>
					<BaseControl label={ __( 'Background', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ primaryBtnBgColor }
							onChange={ ( val ) => setAttributes( { primaryBtnBgColor: val || '#171717' } ) }
						/>
					</BaseControl>
					<BaseControl label={ __( 'Text colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ primaryBtnTextColor }
							onChange={ ( val ) => setAttributes( { primaryBtnTextColor: val || '#ffffff' } ) }
						/>
					</BaseControl>
					<RangeControl
						label={ __( 'Border radius (px)', 'landing-page-blocks' ) }
						value={ primaryBtnRadius }
						onChange={ ( val ) => setAttributes( { primaryBtnRadius: val } ) }
						min={ 0 } max={ 100 }
					/>
					<ToggleControl
						label={ __( 'Show arrow icon', 'landing-page-blocks' ) }
						help={ __( 'Appends an animated → arrow after the button text.', 'landing-page-blocks' ) }
						checked={ primaryBtnArrow }
						onChange={ ( val ) => setAttributes( { primaryBtnArrow: val } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Secondary Button', 'landing-page-blocks' ) } initialOpen={ false }>
					<BaseControl label={ __( 'Background', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ secondaryBtnBgColor === 'transparent' ? '' : secondaryBtnBgColor }
							onChange={ ( val ) => setAttributes( { secondaryBtnBgColor: val || 'transparent' } ) }
						/>
					</BaseControl>
					<BaseControl label={ __( 'Text colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ secondaryBtnTextColor }
							onChange={ ( val ) => setAttributes( { secondaryBtnTextColor: val || '#171717' } ) }
						/>
					</BaseControl>
					<BaseControl label={ __( 'Border colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ secondaryBtnBorderColor }
							onChange={ ( val ) => setAttributes( { secondaryBtnBorderColor: val || '#171717' } ) }
						/>
					</BaseControl>
					<RangeControl
						label={ __( 'Border radius (px)', 'landing-page-blocks' ) }
						value={ secondaryBtnRadius }
						onChange={ ( val ) => setAttributes( { secondaryBtnRadius: val } ) }
						min={ 0 } max={ 100 }
					/>
					<ToggleControl
						label={ __( 'Show arrow icon', 'landing-page-blocks' ) }
						help={ __( 'Appends an animated → arrow after the button text.', 'landing-page-blocks' ) }
						checked={ secondaryBtnArrow }
						onChange={ ( val ) => setAttributes( { secondaryBtnArrow: val } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Media Panel', 'landing-page-blocks' ) } initialOpen={ false }>
					<BaseControl label={ __( 'Panel background', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ mediaPanelBgColor }
							onChange={ ( val ) => setAttributes( { mediaPanelBgColor: val || '#ffffff' } ) }
						/>
					</BaseControl>
					<SelectControl
						label={ __( 'Panel shadow', 'landing-page-blocks' ) }
						value={ mediaPanelShadow }
						options={ [
							{ label: __( 'None',   'landing-page-blocks' ), value: 'none' },
							{ label: __( 'Subtle', 'landing-page-blocks' ), value: 'subtle' },
							{ label: __( 'Medium', 'landing-page-blocks' ), value: 'medium' },
							{ label: __( 'Large',  'landing-page-blocks' ), value: 'large' },
						] }
						onChange={ ( val ) => setAttributes( { mediaPanelShadow: val } ) }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Border radius (px)', 'landing-page-blocks' ) }
						value={ mediaBorderRadius }
						onChange={ ( val ) => setAttributes( { mediaBorderRadius: val } ) }
						min={ 0 } max={ 32 }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Container Padding', 'landing-page-blocks' ) } initialOpen={ false }>
					<RangeControl label={ __( 'Top (px)',    'landing-page-blocks' ) } value={ containerPaddingTop }    onChange={ ( val ) => setAttributes( { containerPaddingTop: val } ) }    min={ 0 } max={ 120 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Bottom (px)', 'landing-page-blocks' ) } value={ containerPaddingBottom } onChange={ ( val ) => setAttributes( { containerPaddingBottom: val } ) } min={ 0 } max={ 120 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Left (px)',   'landing-page-blocks' ) } value={ containerPaddingLeft }   onChange={ ( val ) => setAttributes( { containerPaddingLeft: val } ) }   min={ 0 } max={ 120 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Right (px)',  'landing-page-blocks' ) } value={ containerPaddingRight }  onChange={ ( val ) => setAttributes( { containerPaddingRight: val } ) }  min={ 0 } max={ 120 } __nextHasNoMarginBottom />
				</PanelBody>

				<PanelBody title={ __( 'Section Padding', 'landing-page-blocks' ) } initialOpen={ false }>
					<RangeControl label={ __( 'Top (px)',    'landing-page-blocks' ) } value={ paddingTop }    onChange={ ( val ) => setAttributes( { paddingTop: val } ) }    min={ 0 } max={ 300 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Bottom (px)', 'landing-page-blocks' ) } value={ paddingBottom } onChange={ ( val ) => setAttributes( { paddingBottom: val } ) } min={ 0 } max={ 300 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Left (px)',   'landing-page-blocks' ) } value={ paddingLeft }   onChange={ ( val ) => setAttributes( { paddingLeft: val } ) }   min={ 0 } max={ 150 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Right (px)',  'landing-page-blocks' ) } value={ paddingRight }  onChange={ ( val ) => setAttributes( { paddingRight: val } ) }  min={ 0 } max={ 150 } __nextHasNoMarginBottom />
				</PanelBody>
			</InspectorControls>

			{ /* ── Link popovers ── */ }
			{ activeLinkBtn === 'primary' && (
				<LinkPopover
					anchor={ primaryBtnRef.current }
					value={ { url: primaryButtonUrl, opensInNewTab: primaryButtonNewTab } }
					onChange={ ( { url = '', opensInNewTab = false } ) =>
						setAttributes( { primaryButtonUrl: url, primaryButtonNewTab: opensInNewTab } )
					}
					onClose={ () => setActiveLinkBtn( null ) }
					nofollow={ primaryButtonNofollow }
					onNofollowChange={ ( val ) => setAttributes( { primaryButtonNofollow: val } ) }
				/>
			) }
			{ activeLinkBtn === 'secondary' && (
				<LinkPopover
					anchor={ secondaryBtnRef.current }
					value={ { url: secondaryButtonUrl, opensInNewTab: secondaryButtonNewTab } }
					onChange={ ( { url = '', opensInNewTab = false } ) =>
						setAttributes( { secondaryButtonUrl: url, secondaryButtonNewTab: opensInNewTab } )
					}
					onClose={ () => setActiveLinkBtn( null ) }
					nofollow={ secondaryButtonNofollow }
					onNofollowChange={ ( val ) => setAttributes( { secondaryButtonNofollow: val } ) }
				/>
			) }

			{ /* ── Block canvas ── */ }
			<section { ...blockProps }>
				<div className="lpb-feature-callout__outer">
					<div className="lpb-feature-callout__container" style={ containerStyle }>
						<div className={ `lpb-feature-callout__cols${ mediaPosition === 'left' ? ' is-media-left' : '' }` }>

							{ /* ── Content column ── */ }
							<div className="lpb-feature-callout__content">
								<RichText
									tagName={ headingLevel }
									className="lpb-feature-callout__heading"
									value={ heading }
									onChange={ ( val ) => setAttributes( { heading: val } ) }
									allowedFormats={ [ 'core/bold', 'core/italic' ] }
									placeholder={ __( 'Feature callout heading.', 'landing-page-blocks' ) }
								/>
								<RichText
									tagName="p"
									className="lpb-feature-callout__description"
									value={ description }
									onChange={ ( val ) => setAttributes( { description: val } ) }
									allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
									placeholder={ __( 'Supporting description…', 'landing-page-blocks' ) }
								/>

								{ /* ── Checklist — inline editable ── */ }
								{ showChecklist && (
									<>
										{ checkItems.length > 0 && (
											<ul className="lpb-feature-callout__checklist">
												{ checkItems.map( ( item, index ) => (
													<li key={ item.id } className="lpb-feature-callout__check-item">
														<span className="lpb-feature-callout__check-icon">
															<CheckIcon color={ checkIconColor } />
														</span>
														<RichText
															tagName="span"
															className="lpb-feature-callout__check-text"
															value={ item.text }
															onChange={ ( val ) => updateCheckItem( index, val ) }
															allowedFormats={ [ 'core/bold' ] }
															placeholder={ __( 'Feature item…', 'landing-page-blocks' ) }
														/>
														<button
															className="lpb-feature-callout__check-remove"
															onClick={ () => removeCheckItem( index ) }
															aria-label={ __( 'Remove item', 'landing-page-blocks' ) }
															type="button"
														>
															✕
														</button>
													</li>
												) ) }
											</ul>
										) }
										<div className="lpb-feature-callout__check-actions">
											{ checkItems.length < MAX_CHECK_ITEMS && (
												<button
													className="lpb-feature-callout__check-add"
													onClick={ addCheckItem }
													type="button"
												>
													+ { __( 'Add item', 'landing-page-blocks' ) }
												</button>
											) }
											<button
												className="lpb-feature-callout__check-add"
												onClick={ () => setIsBulkOpen( ! isBulkOpen ) }
												type="button"
												aria-expanded={ isBulkOpen }
											>
												{ isBulkOpen
													? __( 'Close bulk add', 'landing-page-blocks' )
													: __( 'Bulk add', 'landing-page-blocks' ) }
											</button>
										</div>
										{ isBulkOpen && (
											<div className="lpb-feature-callout__check-bulk">
												<TextareaControl
													label={ __( 'Paste items — one per line', 'landing-page-blocks' ) }
													help={ __( 'Bullets and numbering ("•", "-", "1.") are removed automatically. Max 20 items.', 'landing-page-blocks' ) }
													value={ bulkText }
													onChange={ setBulkText }
													rows={ 6 }
													__nextHasNoMarginBottom
												/>
												<div className="lpb-feature-callout__check-bulk-actions">
													<Button
														variant="primary"
														onClick={ () => applyBulkItems( false ) }
														disabled={ ! parseBulkLines( bulkText ).length || checkItems.length >= MAX_CHECK_ITEMS }
													>
														{ __( 'Add to list', 'landing-page-blocks' ) }
													</Button>
													<Button
														variant="secondary"
														onClick={ () => applyBulkItems( true ) }
														disabled={ ! parseBulkLines( bulkText ).length }
													>
														{ __( 'Replace all', 'landing-page-blocks' ) }
													</Button>
												</div>
											</div>
										) }
									</>
								) }

								{ /* ── CTA row ── */ }
								{ ( primaryButtonShow || secondaryButtonShow ) && (
									<div className={ `lpb-feature-callout__cta-row is-${ buttonSize }` }>
										{ primaryButtonShow && (
											<span className="lpb-feature-callout__btn-wrap">
												{ primaryBtnArrow ? (
													<span className="lpb-feature-callout__btn is-primary has-arrow">
														<RichText
															tagName="span"
															value={ primaryButtonText }
															onChange={ ( val ) => setAttributes( { primaryButtonText: val } ) }
															allowedFormats={ [] }
															placeholder={ __( 'Primary CTA', 'landing-page-blocks' ) }
														/>
														<svg className="lpb-btn-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M2 8h9M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
													</span>
												) : (
													<RichText
														tagName="span"
														className="lpb-feature-callout__btn is-primary"
														value={ primaryButtonText }
														onChange={ ( val ) => setAttributes( { primaryButtonText: val } ) }
														allowedFormats={ [] }
														placeholder={ __( 'Primary CTA', 'landing-page-blocks' ) }
													/>
												) }
												<button
													ref={ primaryBtnRef }
													className="lpb-feature-callout__link-btn"
													onClick={ () => setActiveLinkBtn( activeLinkBtn === 'primary' ? null : 'primary' ) }
													aria-label={ __( 'Edit primary button link', 'landing-page-blocks' ) }
													type="button"
												>
													🔗
												</button>
											</span>
										) }
										{ secondaryButtonShow && (
											<span className="lpb-feature-callout__btn-wrap">
												{ secondaryBtnArrow ? (
													<span className="lpb-feature-callout__btn is-secondary has-arrow">
														<RichText
															tagName="span"
															value={ secondaryButtonText }
															onChange={ ( val ) => setAttributes( { secondaryButtonText: val } ) }
															allowedFormats={ [] }
															placeholder={ __( 'Secondary CTA', 'landing-page-blocks' ) }
														/>
														<svg className="lpb-btn-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M2 8h9M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
													</span>
												) : (
													<RichText
														tagName="span"
														className="lpb-feature-callout__btn is-secondary"
														value={ secondaryButtonText }
														onChange={ ( val ) => setAttributes( { secondaryButtonText: val } ) }
														allowedFormats={ [] }
														placeholder={ __( 'Secondary CTA', 'landing-page-blocks' ) }
													/>
												) }
												<button
													ref={ secondaryBtnRef }
													className="lpb-feature-callout__link-btn"
													onClick={ () => setActiveLinkBtn( activeLinkBtn === 'secondary' ? null : 'secondary' ) }
													aria-label={ __( 'Edit secondary button link', 'landing-page-blocks' ) }
													type="button"
												>
													🔗
												</button>
											</span>
										) }
									</div>
								) }
							</div>

							{ /* ── Media column ── */ }
							<div className="lpb-feature-callout__media">
								<div className={ `lpb-feature-callout__media-panel${ mediaShowBrowserChrome ? ' has-chrome' : '' }` }>
									{ mediaShowBrowserChrome && (
										<div className="lpb-feature-callout__browser-chrome" aria-hidden="true">
											<span className="lpb-feature-callout__browser-dot is-red" />
											<span className="lpb-feature-callout__browser-dot is-amber" />
											<span className="lpb-feature-callout__browser-dot is-green" />
										</div>
									) }
									<div className="lpb-feature-callout__media-img-wrap">
										<MediaUploadCheck>
											<MediaUpload
												onSelect={ ( media ) => setAttributes( {
													mediaImageUrl: media.url,
													mediaImageId:  media.id,
													mediaImageAlt: media.alt || '',
												} ) }
												allowedTypes={ [ 'image' ] }
												value={ mediaImageId }
												render={ ( { open } ) => (
													<div
														className={ `lpb-feature-callout__media-img-area${ ! mediaImageUrl ? ' lpb-feature-callout__media-img-area--empty' : '' }` }
														onClick={ open }
														role="button"
														tabIndex={ 0 }
														onKeyDown={ ( e ) => { if ( e.key === 'Enter' ) open(); } }
														title={ mediaImageUrl
															? __( 'Click to change image', 'landing-page-blocks' )
															: __( 'Click to upload image', 'landing-page-blocks' ) }
													>
														{ mediaImageUrl ? (
															<>
																<img
																	src={ mediaImageUrl }
																	alt={ mediaImageAlt }
																	className="lpb-feature-callout__media-img"
																/>
																<span className="lpb-feature-callout__media-img-hint" aria-hidden="true">
																	✏ { __( 'Change image', 'landing-page-blocks' ) }
																</span>
															</>
														) : (
															<div className="lpb-feature-callout__media-img-placeholder">
																<ImageUploadPlaceholderIcon />
																<span>{ __( 'Click to upload image', 'landing-page-blocks' ) }</span>
															</div>
														) }
													</div>
												) }
											/>
										</MediaUploadCheck>
									</div>
									{ mediaImageUrl && (
										<button
											type="button"
											className="lpb-feature-callout__media-img-remove"
											onClick={ () => setAttributes( { mediaImageUrl: '', mediaImageId: 0, mediaImageAlt: '' } ) }
										>
											{ __( 'Remove image', 'landing-page-blocks' ) }
										</button>
									) }
								</div>
							</div>

						</div>
					</div>
				</div>
			</section>
		</>
	);
}
