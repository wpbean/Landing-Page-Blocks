import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	RichText,
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import {
	PanelBody,
	ToggleControl,
	SelectControl,
	RangeControl,
	ColorPalette,
	BaseControl,
	Button,
	TextControl,
} from '@wordpress/components';

import { buildSectionStyle } from './utils';

export default function Edit( { attributes, setAttributes } ) {
	const {
		sectionId,
		sectionTitleShow, sectionTitle, sectionTitleColor,
		sectionDescShow, sectionDesc, sectionDescColor,
		sectionBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		logoHeight, columnGap, rowGap,
		logoAlign, logoGrayscale, logoOpacity,
		items,
	} = attributes;

	function updateItem( index, key, value ) {
		setAttributes( {
			items: items.map( ( item, i ) =>
				i === index ? { ...item, [ key ]: value } : item
			),
		} );
	}

	function addItem() {
		setAttributes( {
			items: [
				...items,
				{ id: `ls-${ Date.now() }`, imageUrl: '', imageId: 0, alt: '', linkUrl: '', linkNewTab: false },
			],
		} );
	}

	function removeItem( index ) {
		setAttributes( { items: items.filter( ( _, i ) => i !== index ) } );
	}

	const blockProps = useBlockProps( {
		className: `lpb-logo-strip${ logoGrayscale ? ' has-grayscale' : '' }`,
		style: buildSectionStyle( attributes ),
	} );

	return (
		<>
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
				<PanelBody title={ __( 'Section Header', 'landing-page-blocks' ) } initialOpen={ true }>
					<ToggleControl
						label={ __( 'Show section title', 'landing-page-blocks' ) }
						checked={ sectionTitleShow }
						onChange={ ( val ) => setAttributes( { sectionTitleShow: val } ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Show section description', 'landing-page-blocks' ) }
						checked={ sectionDescShow }
						onChange={ ( val ) => setAttributes( { sectionDescShow: val } ) }
						__nextHasNoMarginBottom
					/>
					<BaseControl label={ __( 'Section background', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ sectionBgColor }
							onChange={ ( val ) => setAttributes( { sectionBgColor: val || '#ffffff' } ) }
						/>
					</BaseControl>
				</PanelBody>

				<PanelBody title={ __( 'Logo Items', 'landing-page-blocks' ) } initialOpen={ false }>
					{ items.map( ( item, index ) => (
						<PanelBody
							key={ item.id || index }
							title={ `${ __( 'Logo', 'landing-page-blocks' ) } ${ index + 1 }${
								item.alt ? ` — ${ item.alt.slice( 0, 20 ) }` : ''
							}` }
							initialOpen={ false }
						>
							<BaseControl label={ __( 'Image', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
								<MediaUploadCheck>
									<MediaUpload
										onSelect={ ( media ) =>
											setAttributes( {
												items: items.map( ( it, i ) =>
													i === index
														? { ...it, imageUrl: media.url, imageId: media.id }
														: it
												),
											} )
										}
										allowedTypes={ [ 'image' ] }
										value={ item.imageId }
										render={ ( { open } ) => (
											<div style={ { display: 'flex', flexDirection: 'column', gap: '6px' } }>
												{ item.imageUrl && (
													<img
														src={ item.imageUrl }
														alt=""
														style={ { height: '32px', width: 'auto', objectFit: 'contain' } }
													/>
												) }
												<Button variant="secondary" onClick={ open } __next40pxDefaultSize>
													{ item.imageUrl
														? __( 'Change image', 'landing-page-blocks' )
														: __( 'Select image', 'landing-page-blocks' ) }
												</Button>
												{ item.imageUrl && (
													<Button
														variant="link"
														isDestructive
														onClick={ () =>
															setAttributes( {
																items: items.map( ( it, i ) =>
																	i === index
																		? { ...it, imageUrl: '', imageId: 0 }
																		: it
																),
															} )
														}
													>
														{ __( 'Remove', 'landing-page-blocks' ) }
													</Button>
												) }
											</div>
										) }
									/>
								</MediaUploadCheck>
							</BaseControl>

							<TextControl
								label={ __( 'Alt text', 'landing-page-blocks' ) }
								value={ item.alt }
								onChange={ ( val ) => updateItem( index, 'alt', val ) }
								placeholder={ __( 'e.g. Cloudways logo', 'landing-page-blocks' ) }
								__nextHasNoMarginBottom
							/>
							<TextControl
								label={ __( 'Link URL (optional)', 'landing-page-blocks' ) }
								value={ item.linkUrl }
								onChange={ ( val ) => updateItem( index, 'linkUrl', val ) }
								placeholder="https://"
								type="url"
								__nextHasNoMarginBottom
							/>
							{ item.linkUrl && (
								<ToggleControl
									label={ __( 'Open in new tab', 'landing-page-blocks' ) }
									checked={ item.linkNewTab }
									onChange={ ( val ) => updateItem( index, 'linkNewTab', val ) }
									__nextHasNoMarginBottom
								/>
							) }

							{ items.length > 1 && (
								<Button
									variant="link"
									isDestructive
									onClick={ () => removeItem( index ) }
									style={ { marginTop: '8px' } }
								>
									{ __( '✕ Remove logo', 'landing-page-blocks' ) }
								</Button>
							) }
						</PanelBody>
					) ) }

					<Button
						variant="secondary"
						onClick={ addItem }
						style={ { marginTop: '8px', width: '100%', justifyContent: 'center' } }
						__next40pxDefaultSize
					>
						{ __( '+ Add logo', 'landing-page-blocks' ) }
					</Button>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				{ sectionTitleShow && (
					<PanelBody title={ __( 'Section Title', 'landing-page-blocks' ) } initialOpen={ true }>
						<BaseControl label={ __( 'Title colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
							<ColorPalette
								value={ sectionTitleColor }
								onChange={ ( val ) => setAttributes( { sectionTitleColor: val || '#171717' } ) }
							/>
						</BaseControl>
						{ sectionDescShow && (
							<BaseControl label={ __( 'Description colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
								<ColorPalette
									value={ sectionDescColor }
									onChange={ ( val ) => setAttributes( { sectionDescColor: val || '#4d4d4d' } ) }
								/>
							</BaseControl>
						) }
					</PanelBody>
				) }

				<PanelBody title={ __( 'Logo Style', 'landing-page-blocks' ) } initialOpen={ true }>
					<RangeControl
						label={ __( 'Logo height (px)', 'landing-page-blocks' ) }
						value={ logoHeight }
						onChange={ ( val ) => setAttributes( { logoHeight: val } ) }
						min={ 16 } max={ 96 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Column gap (px)', 'landing-page-blocks' ) }
						value={ columnGap }
						onChange={ ( val ) => setAttributes( { columnGap: val } ) }
						min={ 0 } max={ 128 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Row gap (px)', 'landing-page-blocks' ) }
						value={ rowGap }
						onChange={ ( val ) => setAttributes( { rowGap: val } ) }
						min={ 0 } max={ 80 }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Alignment', 'landing-page-blocks' ) }
						value={ logoAlign }
						options={ [
							{ label: __( 'Left',   'landing-page-blocks' ), value: 'left' },
							{ label: __( 'Center', 'landing-page-blocks' ), value: 'center' },
							{ label: __( 'Right',  'landing-page-blocks' ), value: 'right' },
						] }
						onChange={ ( val ) => setAttributes( { logoAlign: val } ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Greyscale logos', 'landing-page-blocks' ) }
						checked={ logoGrayscale }
						onChange={ ( val ) => setAttributes( { logoGrayscale: val } ) }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Opacity (%)', 'landing-page-blocks' ) }
						value={ logoOpacity }
						onChange={ ( val ) => setAttributes( { logoOpacity: val } ) }
						min={ 10 } max={ 100 }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Section Padding', 'landing-page-blocks' ) } initialOpen={ false }>
					<RangeControl label={ __( 'Top (px)',    'landing-page-blocks' ) } value={ paddingTop }    onChange={ ( val ) => setAttributes( { paddingTop: val } ) }    min={ 0 } max={ 200 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Bottom (px)', 'landing-page-blocks' ) } value={ paddingBottom } onChange={ ( val ) => setAttributes( { paddingBottom: val } ) } min={ 0 } max={ 200 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Left (px)',   'landing-page-blocks' ) } value={ paddingLeft }   onChange={ ( val ) => setAttributes( { paddingLeft: val } ) }   min={ 0 } max={ 150 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Right (px)',  'landing-page-blocks' ) } value={ paddingRight }  onChange={ ( val ) => setAttributes( { paddingRight: val } ) }  min={ 0 } max={ 150 } __nextHasNoMarginBottom />
				</PanelBody>
			</InspectorControls>

			<section { ...blockProps }>
				<div className="lpb-logo-strip__inner">
					{ sectionTitleShow && (
						<div className="lpb-logo-strip__header">
							<RichText
								tagName="h2"
								className="lpb-logo-strip__heading"
								value={ sectionTitle }
								onChange={ ( val ) => setAttributes( { sectionTitle: val } ) }
								allowedFormats={ [] }
								placeholder={ __( 'Section title.', 'landing-page-blocks' ) }
								style={ { color: sectionTitleColor } }
							/>
							{ sectionDescShow && (
								<RichText
									tagName="p"
									className="lpb-logo-strip__section-desc"
									value={ sectionDesc }
									onChange={ ( val ) => setAttributes( { sectionDesc: val } ) }
									allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
									placeholder={ __( 'Section description…', 'landing-page-blocks' ) }
									style={ { color: sectionDescColor } }
								/>
							) }
						</div>
					) }

					<div className="lpb-logo-strip__grid">
						{ items.map( ( item, index ) => (
							<div key={ item.id || index } className="lpb-logo-strip__item">
								<MediaUploadCheck>
									<MediaUpload
										onSelect={ ( media ) =>
											setAttributes( {
												items: items.map( ( it, i ) =>
													i === index
														? { ...it, imageUrl: media.url, imageId: media.id }
														: it
												),
											} )
										}
										allowedTypes={ [ 'image' ] }
										value={ item.imageId }
										render={ ( { open } ) => (
											item.imageUrl ? (
												<button
													type="button"
													className="lpb-logo-strip__img-btn"
													onClick={ open }
													title={ __( 'Click to change logo', 'landing-page-blocks' ) }
												>
													<img
														src={ item.imageUrl }
														alt={ item.alt || '' }
														className="lpb-logo-strip__logo"
													/>
												</button>
											) : (
												<button
													type="button"
													className="lpb-logo-strip__placeholder-btn"
													onClick={ open }
													aria-label={ __( 'Add logo image', 'landing-page-blocks' ) }
												>
													<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
														<path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
													</svg>
													<span>{ __( 'Add logo', 'landing-page-blocks' ) }</span>
												</button>
											)
										) }
									/>
								</MediaUploadCheck>
							</div>
						) ) }

						<button
							type="button"
							className="lpb-logo-strip__add-item-btn"
							onClick={ addItem }
							aria-label={ __( 'Add another logo', 'landing-page-blocks' ) }
						>
							<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
								<path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
							</svg>
						</button>
					</div>
				</div>
			</section>
		</>
	);
}
