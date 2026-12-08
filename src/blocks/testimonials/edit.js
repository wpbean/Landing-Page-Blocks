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

import { buildSectionStyle, SHADOW_MAP } from './utils';
import WporgImportPanel from './wporg-import';

function StarRow( { rating, onChange } ) {
	return (
		<div className="lpb-testimonials__stars" aria-hidden="true">
			{ Array.from( { length: 5 } ).map( ( _, i ) => (
				<span
					key={ i }
					className={ `lpb-testimonials__star${ i < rating ? ' lpb-testimonials__star--filled' : '' }` }
					onClick={ onChange ? () => onChange( i + 1 ) : undefined }
					style={ onChange ? { cursor: 'pointer' } : undefined }
				>
					★
				</span>
			) ) }
		</div>
	);
}

export default function Edit( { attributes, setAttributes } ) {
	const {
		sectionId,
		sectionTitleShow, sectionTitle, sectionTitleColor, sectionTitleWeight,
		sectionDescShow, sectionDesc, sectionDescColor,
		sectionBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		columns, columnGap, rowGap,
		cardBgColor, cardBorderRadius,
		cardPaddingTop, cardPaddingBottom, cardPaddingLeft, cardPaddingRight,
		cardShadowLevel,
		items,
		ctaShow, ctaSize, ctaShadow, ctaBorderStyle, ctaText, ctaUrl, ctaNewTab, ctaNofollow,
		ctaBgColor, ctaTextColor, ctaBorderColor, ctaRadius, ctaArrow,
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
				{
					id: `t-${ Date.now() }`,
					rating: 5,
					quote: '"Add a testimonial quote here."',
					authorName: '@username',
					authorSource: 'Source',
					avatarUrl: '',
					avatarId: 0,
				},
			],
		} );
	}

	function removeItem( index ) {
		setAttributes( { items: items.filter( ( _, i ) => i !== index ) } );
	}

	const blockProps = useBlockProps( {
		className: 'lpb-testimonials',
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
							onChange={ ( val ) => setAttributes( { sectionBgColor: val || '#fafafa' } ) }
						/>
					</BaseControl>
				</PanelBody>

				<PanelBody title={ __( 'Grid', 'landing-page-blocks' ) } initialOpen={ false }>
					<SelectControl
						label={ __( 'Columns', 'landing-page-blocks' ) }
						value={ String( columns ) }
						options={ [
							{ label: __( '1 column',  'landing-page-blocks' ), value: '1' },
							{ label: __( '2 columns', 'landing-page-blocks' ), value: '2' },
							{ label: __( '3 columns', 'landing-page-blocks' ), value: '3' },
							{ label: __( '4 columns', 'landing-page-blocks' ), value: '4' },
						] }
						onChange={ ( val ) => setAttributes( { columns: Number( val ) } ) }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Column gap (px)', 'landing-page-blocks' ) }
						value={ columnGap }
						onChange={ ( val ) => setAttributes( { columnGap: val } ) }
						min={ 0 } max={ 80 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Row gap (px)', 'landing-page-blocks' ) }
						value={ rowGap }
						onChange={ ( val ) => setAttributes( { rowGap: val } ) }
						min={ 0 } max={ 80 }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Testimonial Items', 'landing-page-blocks' ) } initialOpen={ false }>
					{ items.map( ( item, index ) => (
						<PanelBody
							key={ item.id || index }
							title={ `${ __( 'Item', 'landing-page-blocks' ) } ${ index + 1 }${
								item.authorName
									? ` — ${ item.authorName.slice( 0, 20 ) }`
									: ''
							}` }
							initialOpen={ false }
						>
							<RangeControl
								label={ __( 'Star rating', 'landing-page-blocks' ) }
								value={ item.rating }
								onChange={ ( val ) => updateItem( index, 'rating', val ) }
								min={ 1 } max={ 5 }
								__nextHasNoMarginBottom
							/>

							<TextControl
								label={ __( 'Author name', 'landing-page-blocks' ) }
								value={ item.authorName }
								onChange={ ( val ) => updateItem( index, 'authorName', val ) }
								placeholder="@username"
								__nextHasNoMarginBottom
							/>

							<TextControl
								label={ __( 'Author source / role', 'landing-page-blocks' ) }
								value={ item.authorSource }
								onChange={ ( val ) => updateItem( index, 'authorSource', val ) }
								placeholder="WordPress.org"
								__nextHasNoMarginBottom
							/>

							<BaseControl label={ __( 'Avatar image', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
								<MediaUploadCheck>
									<MediaUpload
										onSelect={ ( media ) =>
											setAttributes( {
												items: items.map( ( it, i ) =>
													i === index
														? { ...it, avatarUrl: media.url, avatarId: media.id }
														: it
												),
											} )
										}
										allowedTypes={ [ 'image' ] }
										value={ item.avatarId }
										render={ ( { open } ) => (
											<div style={ { display: 'flex', flexDirection: 'column', gap: '6px' } }>
												{ item.avatarUrl && (
													<img
														src={ item.avatarUrl }
														alt=""
														style={ { height: '40px', width: '40px', objectFit: 'cover', borderRadius: '9999px' } }
													/>
												) }
												<Button variant="secondary" onClick={ open } __next40pxDefaultSize>
													{ item.avatarUrl
														? __( 'Change avatar', 'landing-page-blocks' )
														: __( 'Select avatar', 'landing-page-blocks' ) }
												</Button>
												{ item.avatarUrl && (
													<Button
														variant="link"
														isDestructive
														onClick={ () =>
															setAttributes( {
																items: items.map( ( it, i ) =>
																	i === index
																		? { ...it, avatarUrl: '', avatarId: 0 }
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

							{ items.length > 1 && (
								<Button
									variant="link"
									isDestructive
									onClick={ () => removeItem( index ) }
									style={ { marginTop: '8px' } }
								>
									{ __( '✕ Remove item', 'landing-page-blocks' ) }
								</Button>
							) }
						</PanelBody>
					) ) }

					{ items.length < 12 && (
						<Button
							variant="secondary"
							onClick={ addItem }
							style={ { marginTop: '8px', width: '100%', justifyContent: 'center' } }
							__next40pxDefaultSize
						>
							{ __( '+ Add item', 'landing-page-blocks' ) }
						</Button>
					) }
				</PanelBody>

				<WporgImportPanel attributes={ attributes } setAttributes={ setAttributes } />

				<PanelBody title={ __( 'CTA Button', 'landing-page-blocks' ) } initialOpen={ false }>
					<ToggleControl
						label={ __( 'Show CTA button', 'landing-page-blocks' ) }
						checked={ ctaShow }
						onChange={ ( val ) => setAttributes( { ctaShow: val } ) }
						__nextHasNoMarginBottom
					/>
					{ ctaShow && (
						<SelectControl
							label={ __( 'Button size', 'landing-page-blocks' ) }
							value={ ctaSize }
							options={ [
								{ label: __( 'Large (16 px)', 'landing-page-blocks' ), value: 'lg' },
								{ label: __( 'Medium (14 px)', 'landing-page-blocks' ), value: 'md' },
							] }
							onChange={ ( val ) => setAttributes( { ctaSize: val } ) }
							__nextHasNoMarginBottom
						/>
					) }
					{ ctaShow && (
						<ToggleControl
							label={ __( 'Show box shadow', 'landing-page-blocks' ) }
							checked={ ctaShadow }
							onChange={ ( val ) => setAttributes( { ctaShadow: val } ) }
							__nextHasNoMarginBottom
						/>
					) }
					{ ctaShow && (
						<>
							<TextControl
								label={ __( 'Button URL', 'landing-page-blocks' ) }
								value={ ctaUrl }
								onChange={ ( val ) => setAttributes( { ctaUrl: val } ) }
								placeholder="https://"
								type="url"
								__nextHasNoMarginBottom
							/>
							<ToggleControl
								label={ __( 'Open in new tab', 'landing-page-blocks' ) }
								checked={ ctaNewTab }
								onChange={ ( val ) => setAttributes( { ctaNewTab: val } ) }
								__nextHasNoMarginBottom
							/>
							<ToggleControl
								label={ __( 'Add nofollow', 'landing-page-blocks' ) }
								checked={ ctaNofollow }
								onChange={ ( val ) => setAttributes( { ctaNofollow: val } ) }
								__nextHasNoMarginBottom
							/>
						</>
					) }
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
						<SelectControl
							label={ __( 'Title weight', 'landing-page-blocks' ) }
							value={ sectionTitleWeight }
							options={ [
								{ label: __( 'Bold', 'landing-page-blocks' ),   value: 'bold' },
								{ label: __( 'Normal', 'landing-page-blocks' ), value: 'normal' },
							] }
							onChange={ ( val ) => setAttributes( { sectionTitleWeight: val } ) }
							__nextHasNoMarginBottom
						/>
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

				<PanelBody title={ __( 'Card Style', 'landing-page-blocks' ) } initialOpen={ true }>
					<BaseControl label={ __( 'Background', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ cardBgColor }
							onChange={ ( val ) => setAttributes( { cardBgColor: val || '#ffffff' } ) }
						/>
					</BaseControl>
					<RangeControl
						label={ __( 'Border radius (px)', 'landing-page-blocks' ) }
						value={ cardBorderRadius }
						onChange={ ( val ) => setAttributes( { cardBorderRadius: val } ) }
						min={ 0 } max={ 32 }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Shadow', 'landing-page-blocks' ) }
						value={ cardShadowLevel }
						options={ [
							{ label: __( 'None',        'landing-page-blocks' ), value: 'none' },
							{ label: __( 'Subtle (L1)', 'landing-page-blocks' ), value: 'subtle' },
							{ label: __( 'Medium (L2)', 'landing-page-blocks' ), value: 'medium' },
							{ label: __( 'Large (L3)',  'landing-page-blocks' ), value: 'large' },
						] }
						onChange={ ( val ) => setAttributes( { cardShadowLevel: val } ) }
						__nextHasNoMarginBottom
					/>
					<RangeControl label={ __( 'Padding top (px)',    'landing-page-blocks' ) } value={ cardPaddingTop }    onChange={ ( val ) => setAttributes( { cardPaddingTop: val } ) }    min={ 0 } max={ 80 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Padding bottom (px)', 'landing-page-blocks' ) } value={ cardPaddingBottom } onChange={ ( val ) => setAttributes( { cardPaddingBottom: val } ) } min={ 0 } max={ 80 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Padding left (px)',   'landing-page-blocks' ) } value={ cardPaddingLeft }   onChange={ ( val ) => setAttributes( { cardPaddingLeft: val } ) }   min={ 0 } max={ 80 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Padding right (px)',  'landing-page-blocks' ) } value={ cardPaddingRight }  onChange={ ( val ) => setAttributes( { cardPaddingRight: val } ) }  min={ 0 } max={ 80 } __nextHasNoMarginBottom />
				</PanelBody>

				{ ctaShow && (
					<PanelBody title={ __( 'CTA Button Style', 'landing-page-blocks' ) } initialOpen={ false }>
						<BaseControl label={ __( 'Background', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
							<ColorPalette
								value={ ctaBgColor }
								onChange={ ( val ) => setAttributes( { ctaBgColor: val || '#ffffff' } ) }
							/>
						</BaseControl>
						<BaseControl label={ __( 'Text colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
							<ColorPalette
								value={ ctaTextColor }
								onChange={ ( val ) => setAttributes( { ctaTextColor: val || '#171717' } ) }
							/>
						</BaseControl>
						<BaseControl label={ __( 'Border colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
							<ColorPalette
								value={ ctaBorderColor }
								onChange={ ( val ) => setAttributes( { ctaBorderColor: val || '#ebebeb' } ) }
							/>
						</BaseControl>
						<SelectControl
							label={ __( 'Border style', 'landing-page-blocks' ) }
							value={ ctaBorderStyle }
							options={ [
								{ label: __( 'Solid',  'landing-page-blocks' ), value: 'solid'  },
								{ label: __( 'Dashed', 'landing-page-blocks' ), value: 'dashed' },
								{ label: __( 'Dotted', 'landing-page-blocks' ), value: 'dotted' },
								{ label: __( 'None',   'landing-page-blocks' ), value: 'none'   },
							] }
							onChange={ ( val ) => setAttributes( { ctaBorderStyle: val } ) }
							__nextHasNoMarginBottom
						/>
						<RangeControl
							label={ __( 'Border radius (px)', 'landing-page-blocks' ) }
							value={ ctaRadius }
							onChange={ ( val ) => setAttributes( { ctaRadius: val } ) }
							min={ 0 } max={ 100 }
						/>
						<ToggleControl
							label={ __( 'Show arrow icon', 'landing-page-blocks' ) }
							help={ __( 'Appends an animated → arrow after the button text.', 'landing-page-blocks' ) }
							checked={ ctaArrow }
							onChange={ ( val ) => setAttributes( { ctaArrow: val } ) }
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

			<section { ...blockProps }>
				<div className="lpb-testimonials__inner">
					{ sectionTitleShow && (
						<div className="lpb-testimonials__header">
							<RichText
								tagName="h2"
								className="lpb-testimonials__heading"
								value={ sectionTitle }
								onChange={ ( val ) => setAttributes( { sectionTitle: val } ) }
								allowedFormats={ [] }
								placeholder={ __( 'Section title.', 'landing-page-blocks' ) }
								style={ { color: sectionTitleColor, ...( sectionTitleWeight === 'normal' && { fontWeight: 400 } ) } }
							/>
							{ sectionDescShow && (
								<RichText
									tagName="p"
									className="lpb-testimonials__section-desc"
									value={ sectionDesc }
									onChange={ ( val ) => setAttributes( { sectionDesc: val } ) }
									allowedFormats={ [ 'core/bold', 'core/italic' ] }
									placeholder={ __( 'Section description…', 'landing-page-blocks' ) }
									style={ { color: sectionDescColor } }
								/>
							) }
						</div>
					) }

					<div className="lpb-testimonials__grid">
						{ items.map( ( item, index ) => (
							<div key={ item.id || index } className="lpb-testimonials__card">
								<StarRow rating={ item.rating } onChange={ ( val ) => updateItem( index, 'rating', val ) } />

								<RichText
									tagName="p"
									className="lpb-testimonials__quote"
									value={ item.quote }
									onChange={ ( val ) => updateItem( index, 'quote', val ) }
									allowedFormats={ [ 'core/bold', 'core/italic' ] }
									placeholder={ __( '"Add a testimonial quote here."', 'landing-page-blocks' ) }
								/>

								<div className="lpb-testimonials__author">
									<MediaUploadCheck>
										<MediaUpload
											onSelect={ ( media ) =>
												setAttributes( {
													items: items.map( ( it, i ) =>
														i === index
															? { ...it, avatarUrl: media.url, avatarId: media.id }
															: it
													),
												} )
											}
											allowedTypes={ [ 'image' ] }
											value={ item.avatarId }
											render={ ( { open } ) => (
												<button
													type="button"
													onClick={ open }
													className="lpb-testimonials__avatar"
													style={ { border: 'none', padding: 0, cursor: 'pointer' } }
													title={ __( 'Click to change avatar', 'landing-page-blocks' ) }
												>
													{ item.avatarUrl ? (
														<img
															src={ item.avatarUrl }
															className="lpb-testimonials__avatar-img"
															alt=""
														/>
													) : (
														<span className="lpb-testimonials__avatar-placeholder">
															{ ( item.authorName || 'A' ).replace( /^@/, '' ).charAt( 0 ).toUpperCase() }
														</span>
													) }
												</button>
											) }
										/>
									</MediaUploadCheck>
									<div className="lpb-testimonials__author-info">
										<RichText
											tagName="span"
											className="lpb-testimonials__author-name"
											value={ item.authorName }
											onChange={ ( val ) => updateItem( index, 'authorName', val ) }
											allowedFormats={ [] }
											placeholder={ __( '@username', 'landing-page-blocks' ) }
										/>
										<RichText
											tagName="span"
											className="lpb-testimonials__author-source"
											value={ item.authorSource }
											onChange={ ( val ) => updateItem( index, 'authorSource', val ) }
											allowedFormats={ [] }
											placeholder={ __( 'Source', 'landing-page-blocks' ) }
										/>
									</div>
								</div>
							</div>
						) ) }
					</div>

					{ ctaShow && (
						<div className={ `lpb-testimonials__cta-wrap is-${ ctaSize }` }>
							<span className={ `lpb-testimonials__cta${ ctaArrow ? ' has-arrow' : '' }` }>
								<RichText
									tagName="span"
									value={ ctaText }
									onChange={ ( val ) => setAttributes( { ctaText: val } ) }
									allowedFormats={ [] }
									placeholder={ __( 'Button text…', 'landing-page-blocks' ) }
								/>
								{ ctaArrow && (
									<svg className="lpb-btn-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M2 8h9M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
								) }
							</span>
						</div>
					) }
				</div>
			</section>
		</>
	);
}
