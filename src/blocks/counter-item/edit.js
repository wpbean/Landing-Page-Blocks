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
	RadioControl,
	ColorPalette,
	BaseControl,
	Button,
	TextControl,
} from '@wordpress/components';

import { buildSectionStyle } from './utils';

export default function Edit( { attributes, setAttributes } ) {
	const {
		sectionTitleShow, sectionTitle, sectionTitleColor,
		sectionDescShow, sectionDesc, sectionDescColor,
		sectionBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		columns, columnGap, rowGap,
		layout,
		cardBgColor, cardBorderRadius,
		cardPaddingTop, cardPaddingBottom, cardPaddingLeft, cardPaddingRight,
		cardBorderEnable, cardBorderColor, cardBorderWidth, cardBorderStyle,
		cardShadowLevel,
		iconBgColor, iconSize, iconBorderRadius, iconFontSize, iconColor,
		numberColor, numberFontSize, numberFontWeight, numberLetterSpacing,
		labelColor, labelFontSize,
		animateCount, animateDuration,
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
				{
					id: `c-${ Date.now() }`,
					iconType: 'emoji',
					icon: '✨',
					iconImageUrl: '',
					iconImageId: 0,
					iconImageAlt: '',
					number: '100+',
					label: 'New Metric',
				},
			],
		} );
	}

	function removeItem( index ) {
		setAttributes( { items: items.filter( ( _, i ) => i !== index ) } );
	}

	const blockProps = useBlockProps( {
		className: 'lpb-counter',
		style: buildSectionStyle( attributes ),
	} );

	return (
		<>
			<InspectorControls>
				{ /* ── Section Header ───────────────────────────────────────── */ }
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

				{ /* ── Grid ────────────────────────────────────────────────── */ }
				<PanelBody title={ __( 'Grid', 'landing-page-blocks' ) } initialOpen={ false }>
					<SelectControl
						label={ __( 'Columns', 'landing-page-blocks' ) }
						value={ String( columns ) }
						options={ [
							{ label: __( '1 column',  'landing-page-blocks' ), value: '1' },
							{ label: __( '2 columns', 'landing-page-blocks' ), value: '2' },
							{ label: __( '3 columns', 'landing-page-blocks' ), value: '3' },
							{ label: __( '4 columns', 'landing-page-blocks' ), value: '4' },
							{ label: __( '5 columns', 'landing-page-blocks' ), value: '5' },
							{ label: __( '6 columns', 'landing-page-blocks' ), value: '6' },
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
					<RadioControl
						label={ __( 'Card direction', 'landing-page-blocks' ) }
						selected={ layout }
						options={ [
							{ label: __( 'Horizontal — icon left', 'landing-page-blocks' ), value: 'horizontal' },
							{ label: __( 'Vertical — icon top',    'landing-page-blocks' ), value: 'vertical' },
						] }
						onChange={ ( val ) => setAttributes( { layout: val } ) }
					/>
				</PanelBody>

				{ /* ── Counter Items ─────────────────────────────────────────── */ }
				<PanelBody title={ __( 'Counter Items', 'landing-page-blocks' ) } initialOpen={ false }>
					{ items.map( ( item, index ) => (
						<PanelBody
							key={ item.id || index }
							title={ `${ __( 'Item', 'landing-page-blocks' ) } ${ index + 1 }${
								item.label ? ` — ${ item.label.slice( 0, 20 ) }` : ''
							}` }
							initialOpen={ false }
						>
							<RadioControl
								label={ __( 'Icon type', 'landing-page-blocks' ) }
								selected={ item.iconType || 'emoji' }
								options={ [
									{ label: __( 'Emoji', 'landing-page-blocks' ), value: 'emoji' },
									{ label: __( 'Image', 'landing-page-blocks' ), value: 'image' },
								] }
								onChange={ ( val ) => updateItem( index, 'iconType', val ) }
							/>

							{ ( item.iconType || 'emoji' ) === 'emoji' && (
								<TextControl
									label={ __( 'Emoji character', 'landing-page-blocks' ) }
									value={ item.icon }
									onChange={ ( val ) => updateItem( index, 'icon', val ) }
									__nextHasNoMarginBottom
								/>
							) }

							{ item.iconType === 'image' && (
								<BaseControl label={ __( 'Icon image', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
									<MediaUploadCheck>
										<MediaUpload
											onSelect={ ( media ) =>
												setAttributes( {
													items: items.map( ( it, i ) =>
														i === index
															? { ...it, iconImageUrl: media.url, iconImageId: media.id, iconImageAlt: media.alt || '' }
															: it
													),
												} )
											}
											allowedTypes={ [ 'image' ] }
											value={ item.iconImageId }
											render={ ( { open } ) => (
												<div style={ { display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' } }>
													{ item.iconImageUrl && (
														<img src={ item.iconImageUrl } alt={ item.iconImageAlt } style={ { maxWidth: '64px', borderRadius: '8px' } } />
													) }
													<div style={ { display: 'flex', gap: '8px' } }>
														<Button onClick={ open } variant="secondary" size="compact">
															{ item.iconImageUrl
																? __( 'Replace', 'landing-page-blocks' )
																: __( 'Choose Image', 'landing-page-blocks' ) }
														</Button>
														{ item.iconImageUrl && (
															<Button
																onClick={ () =>
																	setAttributes( {
																		items: items.map( ( it, i ) =>
																			i === index
																				? { ...it, iconImageUrl: '', iconImageId: 0, iconImageAlt: '' }
																				: it
																		),
																	} )
																}
																variant="secondary"
																size="compact"
																isDestructive
															>
																{ __( 'Remove', 'landing-page-blocks' ) }
															</Button>
														) }
													</div>
												</div>
											) }
										/>
									</MediaUploadCheck>
								</BaseControl>
							) }

							<TextControl
								label={ __( 'Number / value', 'landing-page-blocks' ) }
								value={ item.number }
								onChange={ ( val ) => updateItem( index, 'number', val ) }
								placeholder="30000+"
								__nextHasNoMarginBottom
							/>
							<TextControl
								label={ __( 'Label', 'landing-page-blocks' ) }
								value={ item.label }
								onChange={ ( val ) => updateItem( index, 'label', val ) }
								placeholder="Happy Store Owners"
								__nextHasNoMarginBottom
							/>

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

				{ /* ── Animation ───────────────────────────────────────────── */ }
				<PanelBody title={ __( 'Animation', 'landing-page-blocks' ) } initialOpen={ false }>
					<ToggleControl
						label={ __( 'Count-up animation', 'landing-page-blocks' ) }
						help={ __( 'Animates numbers from 0 when scrolled into view.', 'landing-page-blocks' ) }
						checked={ animateCount }
						onChange={ ( val ) => setAttributes( { animateCount: val } ) }
						__nextHasNoMarginBottom
					/>
					{ animateCount && (
						<RangeControl
							label={ __( 'Duration (ms)', 'landing-page-blocks' ) }
							value={ animateDuration }
							onChange={ ( val ) => setAttributes( { animateDuration: val } ) }
							min={ 500 } max={ 5000 } step={ 100 }
							__nextHasNoMarginBottom
						/>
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
						min={ 0 } max={ 48 }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Shadow / elevation', 'landing-page-blocks' ) }
						value={ cardShadowLevel }
						options={ [
							{ label: __( 'None',                   'landing-page-blocks' ), value: 'none' },
							{ label: __( 'Subtle — Level 2',       'landing-page-blocks' ), value: 'subtle' },
							{ label: __( 'Medium — Level 3 (default)', 'landing-page-blocks' ), value: 'medium' },
							{ label: __( 'Float — Level 4',        'landing-page-blocks' ), value: 'float' },
						] }
						onChange={ ( val ) => setAttributes( { cardShadowLevel: val } ) }
						__nextHasNoMarginBottom
					/>
					<RangeControl label={ __( 'Padding top (px)',    'landing-page-blocks' ) } value={ cardPaddingTop }    onChange={ ( val ) => setAttributes( { cardPaddingTop: val } ) }    min={ 0 } max={ 96 } step={ 4 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Padding bottom (px)', 'landing-page-blocks' ) } value={ cardPaddingBottom } onChange={ ( val ) => setAttributes( { cardPaddingBottom: val } ) } min={ 0 } max={ 96 } step={ 4 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Padding left (px)',   'landing-page-blocks' ) } value={ cardPaddingLeft }   onChange={ ( val ) => setAttributes( { cardPaddingLeft: val } ) }   min={ 0 } max={ 96 } step={ 4 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Padding right (px)',  'landing-page-blocks' ) } value={ cardPaddingRight }  onChange={ ( val ) => setAttributes( { cardPaddingRight: val } ) }  min={ 0 } max={ 96 } step={ 4 } __nextHasNoMarginBottom />
					<ToggleControl
						label={ __( 'Show border', 'landing-page-blocks' ) }
						checked={ cardBorderEnable }
						onChange={ ( val ) => setAttributes( { cardBorderEnable: val } ) }
						__nextHasNoMarginBottom
					/>
					{ cardBorderEnable && (
						<>
							<RangeControl
								label={ __( 'Border width (px)', 'landing-page-blocks' ) }
								value={ cardBorderWidth }
								onChange={ ( val ) => setAttributes( { cardBorderWidth: val } ) }
								min={ 1 } max={ 8 }
								__nextHasNoMarginBottom
							/>
							<SelectControl
								label={ __( 'Border style', 'landing-page-blocks' ) }
								value={ cardBorderStyle }
								options={ [
									{ label: 'Solid',  value: 'solid' },
									{ label: 'Dashed', value: 'dashed' },
									{ label: 'Dotted', value: 'dotted' },
								] }
								onChange={ ( val ) => setAttributes( { cardBorderStyle: val } ) }
								__nextHasNoMarginBottom
							/>
							<BaseControl label={ __( 'Border colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
								<ColorPalette
									value={ cardBorderColor }
									onChange={ ( val ) => setAttributes( { cardBorderColor: val || '#ebebeb' } ) }
								/>
							</BaseControl>
						</>
					) }
				</PanelBody>

				<PanelBody title={ __( 'Icon Style', 'landing-page-blocks' ) } initialOpen={ false }>
					<BaseControl label={ __( 'Background colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ iconBgColor }
							onChange={ ( val ) => setAttributes( { iconBgColor: val || '#171717' } ) }
						/>
					</BaseControl>
					<RangeControl
						label={ __( 'Container size (px)', 'landing-page-blocks' ) }
						value={ iconSize }
						onChange={ ( val ) => setAttributes( { iconSize: val } ) }
						min={ 32 } max={ 120 } step={ 4 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Container border radius (px)', 'landing-page-blocks' ) }
						value={ iconBorderRadius }
						onChange={ ( val ) => setAttributes( { iconBorderRadius: val } ) }
						min={ 0 } max={ 64 } step={ 2 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Emoji size (px)', 'landing-page-blocks' ) }
						value={ iconFontSize }
						onChange={ ( val ) => setAttributes( { iconFontSize: val } ) }
						min={ 12 } max={ 72 } step={ 2 }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Number Style', 'landing-page-blocks' ) } initialOpen={ false }>
					<BaseControl label={ __( 'Colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ numberColor }
							onChange={ ( val ) => setAttributes( { numberColor: val || '#171717' } ) }
						/>
					</BaseControl>
					<RangeControl
						label={ __( 'Font size (px)', 'landing-page-blocks' ) }
						value={ numberFontSize }
						onChange={ ( val ) => setAttributes( { numberFontSize: val } ) }
						min={ 16 } max={ 80 }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Font weight', 'landing-page-blocks' ) }
						value={ numberFontWeight }
						options={ [
							{ label: __( 'Regular (400)',                  'landing-page-blocks' ), value: '400' },
							{ label: __( 'Medium (500)',                   'landing-page-blocks' ), value: '500' },
							{ label: __( 'SemiBold (600) — display ceiling', 'landing-page-blocks' ), value: '600' },
						] }
						onChange={ ( val ) => setAttributes( { numberFontWeight: val } ) }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Letter spacing (px)', 'landing-page-blocks' ) }
						value={ numberLetterSpacing }
						onChange={ ( val ) => setAttributes( { numberLetterSpacing: val } ) }
						min={ -5 } max={ 5 } step={ 0.01 }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Label Style', 'landing-page-blocks' ) } initialOpen={ false }>
					<BaseControl label={ __( 'Colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ labelColor }
							onChange={ ( val ) => setAttributes( { labelColor: val || '#888888' } ) }
						/>
					</BaseControl>
					<RangeControl
						label={ __( 'Font size (px)', 'landing-page-blocks' ) }
						value={ labelFontSize }
						onChange={ ( val ) => setAttributes( { labelFontSize: val } ) }
						min={ 10 } max={ 32 }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Section Padding', 'landing-page-blocks' ) } initialOpen={ false }>
					<RangeControl label={ __( 'Top (px)',    'landing-page-blocks' ) } value={ paddingTop }    onChange={ ( val ) => setAttributes( { paddingTop: val } ) }    min={ 0 } max={ 300 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Bottom (px)', 'landing-page-blocks' ) } value={ paddingBottom } onChange={ ( val ) => setAttributes( { paddingBottom: val } ) } min={ 0 } max={ 300 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Left (px)',   'landing-page-blocks' ) } value={ paddingLeft }   onChange={ ( val ) => setAttributes( { paddingLeft: val } ) }   min={ 0 } max={ 150 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Right (px)',  'landing-page-blocks' ) } value={ paddingRight }  onChange={ ( val ) => setAttributes( { paddingRight: val } ) }  min={ 0 } max={ 150 } __nextHasNoMarginBottom />
				</PanelBody>
			</InspectorControls>

			{ /* ── Canvas ──────────────────────────────────────────────────── */ }
			<section { ...blockProps }>
				<div className="lpb-counter__inner">
					{ sectionTitleShow && (
						<div className="lpb-counter__header">
							<RichText
								tagName="h2"
								className="lpb-counter__heading"
								value={ sectionTitle }
								onChange={ ( val ) => setAttributes( { sectionTitle: val } ) }
								allowedFormats={ [] }
								placeholder={ __( 'Section title.', 'landing-page-blocks' ) }
								style={ { color: sectionTitleColor } }
							/>
							{ sectionDescShow && (
								<RichText
									tagName="p"
									className="lpb-counter__section-desc"
									value={ sectionDesc }
									onChange={ ( val ) => setAttributes( { sectionDesc: val } ) }
									allowedFormats={ [ 'core/bold', 'core/italic' ] }
									placeholder={ __( 'Section description…', 'landing-page-blocks' ) }
									style={ { color: sectionDescColor } }
								/>
							) }
						</div>
					) }

					<div className="lpb-counter__grid">
						{ items.map( ( item, index ) => (
							<div
								key={ item.id || index }
								className={ `lpb-counter-item lpb-counter-item--${ layout }` }
							>
								<div className="lpb-counter-item__icon-wrap">
									{ item.iconType === 'image' && item.iconImageUrl ? (
										<img
											src={ item.iconImageUrl }
											alt={ item.iconImageAlt || '' }
											className="lpb-counter-item__icon-img"
										/>
									) : (
										<span className="lpb-counter-item__icon-emoji" aria-hidden="true">
											{ item.icon }
										</span>
									) }
								</div>
								<div className="lpb-counter-item__content">
									<RichText
										tagName="span"
										className="lpb-counter-item__number"
										value={ item.number }
										onChange={ ( val ) => updateItem( index, 'number', val ) }
										placeholder="100+"
										allowedFormats={ [] }
									/>
									<RichText
										tagName="span"
										className="lpb-counter-item__label"
										value={ item.label }
										onChange={ ( val ) => updateItem( index, 'label', val ) }
										placeholder={ __( 'Label text', 'landing-page-blocks' ) }
										allowedFormats={ [] }
									/>
								</div>
							</div>
						) ) }
					</div>
				</div>
			</section>
		</>
	);
}
