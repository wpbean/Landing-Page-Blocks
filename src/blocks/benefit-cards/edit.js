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
	SelectControl,
	RangeControl,
	ColorPalette,
	BaseControl,
	Button,
	ToggleControl,
	TextControl,
} from '@wordpress/components';

import { buildSectionStyle } from './utils';

const ARROW_SVG = (
	<svg className="lpb-btn-arrow" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
		<path d="M2 8h9M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
	</svg>
);

export default function Edit( { attributes, setAttributes } ) {
	const {
		sectionId,
		sectionBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		columns, columnGap, rowGap,
		cardBgColor, cardBorderRadius,
		cardPaddingTop, cardPaddingBottom, cardPaddingLeft, cardPaddingRight,
		cardBorderStyle, cardBorderWidth, cardShadowLevel,
		iconSizeVertical, iconSizeHorizontal, iconBorderRadius, iconBgShow, iconBgColor,
		titleSize, titleColor,
		descSize, descColor,
		cardLinkColor, cardLinkSize,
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
					id: `bc-${ Date.now() }`,
					layout: 'vertical',
					columnSpan: 1,
					iconType: 'emoji',
					icon: '⭐',
					iconImageUrl: '',
					iconImageId: 0,
					borderColor: '#ebebeb',
					bgColor: '',
					title: 'New Benefit',
					description: 'Describe this benefit here.',
					btnShow: false,
					btnText: 'Learn more',
					btnUrl: '',
					btnNewTab: false,
					btnNofollow: false,
					btnFreemiusEnable: false,
					btnFreemiusPluginIndex: -1,
					btnFreemiusPluginId: '',
					btnFreemiusPublicKey: '',
					btnFreemiusPlanId: '',
					btnFreemiusBillingCycle: 'annual',
					btnFreemiusLicenses: 1,
					btnFreemiusCurrency: 'usd',
					btnFreemiusSandbox: false,
					btnFreemiusTrial: false,
				},
			],
		} );
	}

	function removeItem( index ) {
		setAttributes( { items: items.filter( ( _, i ) => i !== index ) } );
	}

	const blockProps = useBlockProps( {
		className: 'lpb-benefit-cards',
		style: buildSectionStyle( attributes ),
	} );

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
				<PanelBody title={ __( 'Grid', 'landing-page-blocks' ) } initialOpen={ true }>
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

				<PanelBody title={ __( 'Cards', 'landing-page-blocks' ) } initialOpen={ false }>
					{ items.map( ( item, index ) => (
						<PanelBody
							key={ item.id || index }
							title={ `${ __( 'Card', 'landing-page-blocks' ) } ${ index + 1 }${
								item.title
									? ` — ${ item.title.replace( /<[^>]+>/g, '' ).slice( 0, 22 ) }`
									: ''
							}` }
							initialOpen={ false }
						>
							{ /* Layout */ }
							<SelectControl
								label={ __( 'Layout', 'landing-page-blocks' ) }
								value={ item.layout }
								options={ [
									{ label: __( 'Vertical (icon top, centred)', 'landing-page-blocks' ),   value: 'vertical' },
									{ label: __( 'Horizontal (icon left, text right)', 'landing-page-blocks' ), value: 'horizontal' },
								] }
								onChange={ ( val ) => updateItem( index, 'layout', val ) }
								__nextHasNoMarginBottom
							/>
							<SelectControl
								label={ __( 'Column span', 'landing-page-blocks' ) }
								value={ String( item.columnSpan ) }
								options={ [
									{ label: __( '1 column', 'landing-page-blocks' ), value: '1' },
									{ label: __( '2 columns', 'landing-page-blocks' ), value: '2' },
								] }
								onChange={ ( val ) => updateItem( index, 'columnSpan', Number( val ) ) }
								__nextHasNoMarginBottom
							/>

							{ /* Icon type */ }
							<SelectControl
								label={ __( 'Icon type', 'landing-page-blocks' ) }
								value={ item.iconType }
								options={ [
									{ label: __( 'Image / SVG', 'landing-page-blocks' ), value: 'image' },
									{ label: __( 'Emoji / text', 'landing-page-blocks' ), value: 'emoji' },
								] }
								onChange={ ( val ) => updateItem( index, 'iconType', val ) }
								__nextHasNoMarginBottom
							/>

							{ item.iconType === 'image' && (
								<BaseControl label={ __( 'Icon image (SVG or PNG)', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
									<MediaUploadCheck>
										<MediaUpload
											onSelect={ ( media ) =>
												setAttributes( {
													items: items.map( ( it, i ) =>
														i === index
															? { ...it, iconImageUrl: media.url, iconImageId: media.id }
															: it
													),
												} )
											}
											allowedTypes={ [ 'image' ] }
											value={ item.iconImageId }
											render={ ( { open } ) => (
												<div style={ { display: 'flex', flexDirection: 'column', gap: '6px' } }>
													{ item.iconImageUrl && (
														<img
															src={ item.iconImageUrl }
															alt=""
															style={ { height: '48px', width: 'auto', objectFit: 'contain', borderRadius: '6px' } }
														/>
													) }
													<Button variant="secondary" onClick={ open } __next40pxDefaultSize>
														{ item.iconImageUrl
															? __( 'Change image', 'landing-page-blocks' )
															: __( 'Select image', 'landing-page-blocks' ) }
													</Button>
													{ item.iconImageUrl && (
														<Button
															variant="link"
															isDestructive
															onClick={ () =>
																setAttributes( {
																	items: items.map( ( it, i ) =>
																		i === index
																			? { ...it, iconImageUrl: '', iconImageId: 0 }
																			: it
																	),
																} )
															}
														>
															{ __( 'Remove image', 'landing-page-blocks' ) }
														</Button>
													) }
												</div>
											) }
										/>
									</MediaUploadCheck>
								</BaseControl>
							) }

							{ item.iconType === 'emoji' && (
								<BaseControl label={ __( 'Emoji / text icon', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
									<input
										type="text"
										value={ item.icon }
										onChange={ ( e ) => updateItem( index, 'icon', e.target.value ) }
										placeholder="🚀"
										style={ { fontSize: '20px', width: '64px', textAlign: 'center', border: '1px solid #ddd', borderRadius: '4px', padding: '4px' } }
									/>
								</BaseControl>
							) }

							{ /* Border colour */ }
							<BaseControl label={ __( 'Border colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
								<ColorPalette
									value={ item.borderColor }
									onChange={ ( val ) => updateItem( index, 'borderColor', val || '#ebebeb' ) }
								/>
							</BaseControl>

							{ /* Per-card background colour */ }
							<BaseControl label={ __( 'Card background (leave blank to use global)', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
								<ColorPalette
									value={ item.bgColor || '' }
									onChange={ ( val ) => updateItem( index, 'bgColor', val || '' ) }
								/>
							</BaseControl>

							{ /* Text button */ }
							<ToggleControl
								label={ __( 'Show text button', 'landing-page-blocks' ) }
								checked={ !! item.btnShow }
								onChange={ ( val ) => updateItem( index, 'btnShow', val ) }
								__nextHasNoMarginBottom={ ! item.btnShow }
							/>
							{ item.btnShow && (
								<>
									<TextControl
										label={ __( 'Button text', 'landing-page-blocks' ) }
										value={ item.btnText || '' }
										onChange={ ( val ) => updateItem( index, 'btnText', val ) }
										placeholder={ __( 'Learn more', 'landing-page-blocks' ) }
										__nextHasNoMarginBottom
									/>
									<ToggleControl
										label={ __( 'Open Freemius checkout popup', 'landing-page-blocks' ) }
										help={ item.btnFreemiusEnable
											? __( 'Button opens the Freemius overlay checkout. URL is ignored.', 'landing-page-blocks' )
											: __( 'Enable to trigger a Freemius checkout popup instead of a URL.', 'landing-page-blocks' ) }
										checked={ !! item.btnFreemiusEnable }
										onChange={ ( val ) => updateItem( index, 'btnFreemiusEnable', val ) }
										__nextHasNoMarginBottom
									/>
									{ item.btnFreemiusEnable ? (
										<>
											{ ( window.lpbData?.freemiusPlugins || [] ).length > 0 ? (
												<SelectControl
													label={ __( 'Plugin', 'landing-page-blocks' ) }
													help={ __( 'Select a plugin to load its Freemius credentials.', 'landing-page-blocks' ) }
													value={ String( item.btnFreemiusPluginIndex ?? -1 ) }
													options={ [
														{ label: __( '— Select plugin —', 'landing-page-blocks' ), value: '-1' },
														...( window.lpbData?.freemiusPlugins || [] ).map( ( p, pi ) => ( {
															label: p.name || `Plugin ${ pi + 1 }`,
															value: String( pi ),
														} ) ),
													] }
													onChange={ ( val ) => {
														const idx = parseInt( val, 10 );
														const p   = ( window.lpbData?.freemiusPlugins || [] )[ idx ] || {};
														const patch = { btnFreemiusPluginIndex: idx };
														if ( idx >= 0 ) {
															patch.btnFreemiusPluginId  = p.pluginId  || '';
															patch.btnFreemiusPublicKey = p.publicKey || '';
															patch.btnFreemiusPlanId    = p.planId    || '';
															patch.btnFreemiusCurrency  = p.currency  || 'usd';
															patch.btnFreemiusSandbox   = !! p.sandbox;
														}
														setAttributes( {
															items: items.map( ( it, i ) =>
																i === index ? { ...it, ...patch } : it
															),
														} );
													} }
													__nextHasNoMarginBottom
												/>
											) : (
												window.lpbData?.settingsUrl && (
													<p style={ { fontSize: '11px', color: '#d63638', marginBottom: '8px' } }>
														{ __( 'No plugins configured. ', 'landing-page-blocks' ) }
														<a href={ window.lpbData.settingsUrl } target="_blank" rel="noreferrer">
															{ __( 'Open LPB Settings → Freemius →', 'landing-page-blocks' ) }
														</a>
													</p>
												)
											) }
											<TextControl
												label={ __( 'Plugin ID', 'landing-page-blocks' ) }
												value={ item.btnFreemiusPluginId || '' }
												onChange={ ( val ) => updateItem( index, 'btnFreemiusPluginId', val ) }
												placeholder="1234"
												help={ __( 'Dashboard → Plugin → Settings → Plugin ID.', 'landing-page-blocks' ) }
												__nextHasNoMarginBottom
											/>
											<TextControl
												label={ __( 'Public Key', 'landing-page-blocks' ) }
												value={ item.btnFreemiusPublicKey || '' }
												onChange={ ( val ) => updateItem( index, 'btnFreemiusPublicKey', val ) }
												placeholder="pk_…"
												__nextHasNoMarginBottom
											/>
											<TextControl
												label={ __( 'Plan ID', 'landing-page-blocks' ) }
												value={ item.btnFreemiusPlanId || '' }
												onChange={ ( val ) => updateItem( index, 'btnFreemiusPlanId', val ) }
												placeholder="5678"
												help={ __( 'Dashboard → Plugin → Plans → Plan ID.', 'landing-page-blocks' ) }
												__nextHasNoMarginBottom
											/>
											<SelectControl
												label={ __( 'Billing cycle', 'landing-page-blocks' ) }
												value={ item.btnFreemiusBillingCycle || 'annual' }
												options={ [
													{ label: __( 'Annual',   'landing-page-blocks' ), value: 'annual' },
													{ label: __( 'Monthly',  'landing-page-blocks' ), value: 'monthly' },
													{ label: __( 'Lifetime', 'landing-page-blocks' ), value: 'lifetime' },
												] }
												onChange={ ( val ) => updateItem( index, 'btnFreemiusBillingCycle', val ) }
												__nextHasNoMarginBottom
											/>
											<RangeControl
												label={ __( 'Licences', 'landing-page-blocks' ) }
												value={ item.btnFreemiusLicenses ?? 1 }
												onChange={ ( val ) => updateItem( index, 'btnFreemiusLicenses', val ) }
												min={ 1 } max={ 100 } step={ 1 }
												help={ __( 'Number of site licences to pre-select.', 'landing-page-blocks' ) }
											/>
											<SelectControl
												label={ __( 'Currency', 'landing-page-blocks' ) }
												value={ item.btnFreemiusCurrency || 'usd' }
												options={ [
													{ label: 'USD ($)', value: 'usd' },
													{ label: 'EUR (€)', value: 'eur' },
													{ label: 'GBP (£)', value: 'gbp' },
												] }
												onChange={ ( val ) => updateItem( index, 'btnFreemiusCurrency', val ) }
												__nextHasNoMarginBottom
											/>
											<ToggleControl
												label={ __( 'Sandbox / test mode', 'landing-page-blocks' ) }
												help={ __( 'Enable when testing with a sandbox public key.', 'landing-page-blocks' ) }
												checked={ !! item.btnFreemiusSandbox }
												onChange={ ( val ) => updateItem( index, 'btnFreemiusSandbox', val ) }
												__nextHasNoMarginBottom
											/>
											<ToggleControl
												label={ __( 'Free trial (no payment required)', 'landing-page-blocks' ) }
												help={ __( 'Opens the trial checkout — no credit card required.', 'landing-page-blocks' ) }
												checked={ !! item.btnFreemiusTrial }
												onChange={ ( val ) => updateItem( index, 'btnFreemiusTrial', val ) }
												__nextHasNoMarginBottom
											/>
										</>
									) : (
										<>
											<TextControl
												label={ __( 'URL', 'landing-page-blocks' ) }
												value={ item.btnUrl || '' }
												onChange={ ( val ) => updateItem( index, 'btnUrl', val ) }
												placeholder="https://"
												type="url"
												__nextHasNoMarginBottom
											/>
											<ToggleControl
												label={ __( 'Open in new tab', 'landing-page-blocks' ) }
												checked={ !! item.btnNewTab }
												onChange={ ( val ) => updateItem( index, 'btnNewTab', val ) }
												__nextHasNoMarginBottom
											/>
											<ToggleControl
												label={ __( 'Add nofollow', 'landing-page-blocks' ) }
												checked={ !! item.btnNofollow }
												onChange={ ( val ) => updateItem( index, 'btnNofollow', val ) }
												__nextHasNoMarginBottom
											/>
										</>
									) }
								</>
							) }

							{ items.length > 1 && (
								<Button
									variant="link"
									isDestructive
									onClick={ () => removeItem( index ) }
									style={ { marginTop: '8px' } }
								>
									{ __( '✕ Remove card', 'landing-page-blocks' ) }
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
							{ __( '+ Add card', 'landing-page-blocks' ) }
						</Button>
					) }
				</PanelBody>
			</InspectorControls>

			{ /* ── Styles panel ── */ }
			<InspectorControls group="styles">
				<PanelBody title={ __( 'Section Background', 'landing-page-blocks' ) } initialOpen={ true }>
					<BaseControl label={ __( 'Background colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ sectionBgColor }
							onChange={ ( val ) => setAttributes( { sectionBgColor: val || '#fafafa' } ) }
						/>
					</BaseControl>
				</PanelBody>

				<PanelBody title={ __( 'Card Style', 'landing-page-blocks' ) } initialOpen={ true }>
					<BaseControl label={ __( 'Card background', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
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
							{ label: __( 'None',                        'landing-page-blocks' ), value: 'none' },
							{ label: __( 'Hairline only (L1)',           'landing-page-blocks' ), value: 'hairline' },
							{ label: __( 'Subtle drop (L2)',             'landing-page-blocks' ), value: 'subtle' },
							{ label: __( 'Soft stack — card-marketing (L3)', 'landing-page-blocks' ), value: 'medium' },
							{ label: __( 'Float stack — large card (L4)', 'landing-page-blocks' ), value: 'large' },
						] }
						onChange={ ( val ) => setAttributes( { cardShadowLevel: val } ) }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Border style', 'landing-page-blocks' ) }
						value={ cardBorderStyle }
						options={ [
							{ label: __( 'None',    'landing-page-blocks' ), value: 'none' },
							{ label: __( 'Dashed',  'landing-page-blocks' ), value: 'dashed' },
							{ label: __( 'Solid',   'landing-page-blocks' ), value: 'solid' },
							{ label: __( 'Dotted',  'landing-page-blocks' ), value: 'dotted' },
						] }
						onChange={ ( val ) => setAttributes( { cardBorderStyle: val } ) }
						__nextHasNoMarginBottom
					/>
					{ cardBorderStyle !== 'none' && (
						<RangeControl
							label={ __( 'Border width (px)', 'landing-page-blocks' ) }
							value={ cardBorderWidth }
							onChange={ ( val ) => setAttributes( { cardBorderWidth: val } ) }
							min={ 1 } max={ 6 }
							__nextHasNoMarginBottom
						/>
					) }
					<RangeControl label={ __( 'Padding top (px)',    'landing-page-blocks' ) } value={ cardPaddingTop }    onChange={ ( val ) => setAttributes( { cardPaddingTop: val } ) }    min={ 0 } max={ 80 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Padding bottom (px)', 'landing-page-blocks' ) } value={ cardPaddingBottom } onChange={ ( val ) => setAttributes( { cardPaddingBottom: val } ) } min={ 0 } max={ 80 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Padding left (px)',   'landing-page-blocks' ) } value={ cardPaddingLeft }   onChange={ ( val ) => setAttributes( { cardPaddingLeft: val } ) }   min={ 0 } max={ 80 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Padding right (px)',  'landing-page-blocks' ) } value={ cardPaddingRight }  onChange={ ( val ) => setAttributes( { cardPaddingRight: val } ) }  min={ 0 } max={ 80 } __nextHasNoMarginBottom />
				</PanelBody>

				<PanelBody title={ __( 'Icon Style', 'landing-page-blocks' ) } initialOpen={ false }>
					<RangeControl
						label={ __( 'Icon size — vertical layout (px)', 'landing-page-blocks' ) }
						value={ iconSizeVertical }
						onChange={ ( val ) => setAttributes( { iconSizeVertical: val } ) }
						min={ 24 } max={ 150 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Icon size — horizontal layout (px)', 'landing-page-blocks' ) }
						value={ iconSizeHorizontal }
						onChange={ ( val ) => setAttributes( { iconSizeHorizontal: val } ) }
						min={ 24 } max={ 150 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Icon border radius (px)', 'landing-page-blocks' ) }
						value={ iconBorderRadius }
						onChange={ ( val ) => setAttributes( { iconBorderRadius: val } ) }
						min={ 0 } max={ 60 }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Show icon background', 'landing-page-blocks' ) }
						checked={ iconBgShow }
						onChange={ ( val ) => setAttributes( { iconBgShow: val } ) }
						__nextHasNoMarginBottom
					/>
					{ iconBgShow && (
						<BaseControl label={ __( 'Icon background colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
							<ColorPalette
								value={ iconBgColor }
								onChange={ ( val ) => setAttributes( { iconBgColor: val || '#f0f0f0' } ) }
							/>
						</BaseControl>
					) }
				</PanelBody>

				<PanelBody title={ __( 'Typography', 'landing-page-blocks' ) } initialOpen={ false }>
					<RangeControl
						label={ __( 'Title size (px)', 'landing-page-blocks' ) }
						value={ titleSize }
						onChange={ ( val ) => setAttributes( { titleSize: val } ) }
						min={ 12 } max={ 36 }
						__nextHasNoMarginBottom
					/>
					<BaseControl label={ __( 'Title colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ titleColor }
							onChange={ ( val ) => setAttributes( { titleColor: val || '#171717' } ) }
						/>
					</BaseControl>
					<RangeControl
						label={ __( 'Description size (px)', 'landing-page-blocks' ) }
						value={ descSize }
						onChange={ ( val ) => setAttributes( { descSize: val } ) }
						min={ 12 } max={ 24 }
						__nextHasNoMarginBottom
					/>
					<BaseControl label={ __( 'Description colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ descColor }
							onChange={ ( val ) => setAttributes( { descColor: val || '#4d4d4d' } ) }
						/>
					</BaseControl>
					<RangeControl
						label={ __( 'Text button size (px)', 'landing-page-blocks' ) }
						value={ cardLinkSize }
						onChange={ ( val ) => setAttributes( { cardLinkSize: val } ) }
						min={ 11 } max={ 20 }
						__nextHasNoMarginBottom
					/>
					<BaseControl label={ __( 'Text button colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ cardLinkColor }
							onChange={ ( val ) => setAttributes( { cardLinkColor: val || '#171717' } ) }
						/>
					</BaseControl>
				</PanelBody>

				<PanelBody title={ __( 'Section Padding', 'landing-page-blocks' ) } initialOpen={ false }>
					<RangeControl label={ __( 'Top (px)',    'landing-page-blocks' ) } value={ paddingTop }    onChange={ ( val ) => setAttributes( { paddingTop: val } ) }    min={ 0 } max={ 300 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Bottom (px)', 'landing-page-blocks' ) } value={ paddingBottom } onChange={ ( val ) => setAttributes( { paddingBottom: val } ) } min={ 0 } max={ 300 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Left (px)',   'landing-page-blocks' ) } value={ paddingLeft }   onChange={ ( val ) => setAttributes( { paddingLeft: val } ) }   min={ 0 } max={ 150 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Right (px)',  'landing-page-blocks' ) } value={ paddingRight }  onChange={ ( val ) => setAttributes( { paddingRight: val } ) }  min={ 0 } max={ 150 } __nextHasNoMarginBottom />
				</PanelBody>
			</InspectorControls>

			{ /* ── Block canvas ── */ }
			<section { ...blockProps }>
				<div className="lpb-benefit-cards__inner">
					<div className="lpb-benefit-cards__grid">
						{ items.map( ( item, index ) => (
							<div
								key={ item.id || index }
								className={ `lpb-benefit-cards__card lpb-benefit-cards__card--${ item.layout } lpb-benefit-cards__card--span-${ item.columnSpan }` }
								style={ {
									'--lbc-item-border-color': item.borderColor || '#ebebeb',
									'--lbc-item-bg': item.bgColor || '',
								} }
							>
								<div className="lpb-benefit-cards__icon-wrap" aria-hidden="true">
									{ item.iconType === 'image' && item.iconImageUrl ? (
										<img
											src={ item.iconImageUrl }
											className="lpb-benefit-cards__icon-img"
											alt=""
										/>
									) : (
										<span className="lpb-benefit-cards__icon-emoji">{ item.icon }</span>
									) }
								</div>
								<div className="lpb-benefit-cards__content">
									<RichText
										tagName="h3"
										className="lpb-benefit-cards__title"
										value={ item.title }
										onChange={ ( val ) => updateItem( index, 'title', val ) }
										allowedFormats={ [] }
										placeholder={ __( 'Card title', 'landing-page-blocks' ) }
									/>
									<RichText
										tagName="p"
										className="lpb-benefit-cards__desc"
										value={ item.description }
										onChange={ ( val ) => updateItem( index, 'description', val ) }
										allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
										placeholder={ __( 'Card description…', 'landing-page-blocks' ) }
									/>
									{ item.btnShow && (
										<span className="lpb-benefit-cards__card-link">
											<RichText
												tagName="span"
												value={ item.btnText || '' }
												onChange={ ( val ) => updateItem( index, 'btnText', val ) }
												allowedFormats={ [] }
												placeholder={ __( 'Link text…', 'landing-page-blocks' ) }
											/>
											{ ARROW_SVG }
										</span>
									) }
								</div>
							</div>
						) ) }
					</div>
				</div>
			</section>
		</>
	);
}
