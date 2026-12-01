import { __, sprintf } from '@wordpress/i18n';
import { useState, useRef, useEffect, Fragment } from '@wordpress/element';
import {
	useBlockProps,
	RichText,
	InspectorControls,
	BlockControls,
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
	Button,
	Popover,
	GradientPicker,
	TextControl,
	ToolbarGroup,
	ToolbarDropdownMenu,
} from '@wordpress/components';
import { link } from '@wordpress/icons';

import { buildSectionStyle } from './utils';

// ── Inline link popover (mirrors core/button UX) ─────────────────────────────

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
					onRemove={ () => {
						onChange( { url: '', opensInNewTab: false } );
						onClose();
					} }
					settings={ [
						{
							id: 'opensInNewTab',
							title: __( 'Open in new tab', 'landing-page-blocks' ),
						},
					] }
				/>
				{ /* Nofollow lives here, alongside the other link options */ }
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

// ── Edit component ────────────────────────────────────────────────────────────

export default function Edit( { attributes, setAttributes, isSelected } ) {
	const {
		sectionId,
		badgeShow, badgeLabel, badgeCta, badgeCtaUrl, badgeCtaNewTab, badgeCtaNofollow,
		badgeBgColor, badgeLabelColor, badgeCtaColor,
		badgeBorderColor, badgeBorderWidth, badgeBorderStyle, badgeBorderRadius, badgeBoxShadow,
		headingMaxWidth, headingLevel, heading, headingColor, headingFontSize, headingLetterSpacing, headingLineHeight,
		description, descriptionColor, descriptionFontSize, descriptionMaxWidth,
		primaryButtonShow,
		primaryButtonText, primaryButtonUrl, primaryButtonNewTab, primaryButtonNofollow,
		primaryBtnBgColor, primaryBtnTextColor,
		primaryBtnFreemiusEnable, primaryBtnFreemiusPluginIndex,
		primaryBtnFreemiusPluginId, primaryBtnFreemiusPublicKey,
		primaryBtnFreemiusPlanId, primaryBtnFreemiusBillingCycle, primaryBtnFreemiusLicenses,
		primaryBtnFreemiusCurrency, primaryBtnFreemiusSandbox,
		primaryBtnArrow,
		secondaryButtonShow,
		secondaryButtonText, secondaryButtonUrl, secondaryButtonNewTab, secondaryButtonNofollow,
		secondaryBtnBgColor, secondaryBtnTextColor,
		secondaryBtnBorderColor, secondaryBtnBorderWidth, secondaryBtnBorderStyle, secondaryBtnBoxShadow,
		secondaryBtnArrow,
		backgroundType, backgroundGradient,
		backgroundImageUrl, backgroundImageId,
		backgroundImagePosition, backgroundImageSize, backgroundImageRepeat, backgroundImageAttachment,
		solidBgColor, overlayColor, overlayOpacity,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		socialProofShow, socialProofItems,
		heroMediaShow, heroMediaType,
		heroMediaImageUrl, heroMediaImageId, heroMediaImageAlt, heroMediaVideoUrl,
		heroMediaAspectRatio, heroMediaBorderRadius, heroMediaMaxWidth, heroMediaMarginTop,
		heroMediaBoxShadow, heroMediaOverlayEnable, heroMediaOverlayColor, heroMediaOverlayOpacity,
	} = attributes;

	// ── Link popover state ──────────────────────────────────────────────────────
	const [ activeLink, setActiveLink ] = useState( null ); // 'badge' | 'primary' | 'secondary' | null
	const badgeRef     = useRef( null );
	const primaryRef   = useRef( null );
	const secondaryRef = useRef( null );

	const linkRefs = { badge: badgeRef, primary: primaryRef, secondary: secondaryRef };

	// Close popover when block loses focus
	useEffect( () => {
		if ( ! isSelected ) setActiveLink( null );
	}, [ isSelected ] );

	function getLinkValue( type ) {
		return {
			badge:     { url: badgeCtaUrl,      opensInNewTab: badgeCtaNewTab },
			primary:   { url: primaryButtonUrl, opensInNewTab: primaryButtonNewTab },
			secondary: { url: secondaryButtonUrl, opensInNewTab: secondaryButtonNewTab },
		}[ type ];
	}

	function handleLinkChange( type ) {
		return ( { url = '', opensInNewTab = false } = {} ) => {
			const map = {
				badge:     { urlKey: 'badgeCtaUrl',       tabKey: 'badgeCtaNewTab' },
				primary:   { urlKey: 'primaryButtonUrl',  tabKey: 'primaryButtonNewTab' },
				secondary: { urlKey: 'secondaryButtonUrl',tabKey: 'secondaryButtonNewTab' },
			};
			const { urlKey, tabKey } = map[ type ];
			setAttributes( { [ urlKey ]: url, [ tabKey ]: opensInNewTab } );
		};
	}

	function getNofollowValue( type ) {
		return {
			badge:     badgeCtaNofollow,
			primary:   primaryButtonNofollow,
			secondary: secondaryButtonNofollow,
		}[ type ];
	}

	function handleNofollowChange( type ) {
		return ( val ) => {
			const map = {
				badge:     'badgeCtaNofollow',
				primary:   'primaryButtonNofollow',
				secondary: 'secondaryButtonNofollow',
			};
			setAttributes( { [ map[ type ] ]: val } );
		};
	}

	// ── Social proof helpers ────────────────────────────────────────────────────
	function updateSpItem( index, key, value ) {
		const updated = socialProofItems.map( ( item, i ) =>
			i === index ? { ...item, [ key ]: value } : item
		);
		setAttributes( { socialProofItems: updated } );
	}

	function addSpItem() {
		setAttributes( {
			socialProofItems: [
				...socialProofItems,
				{
					id: `sp-${ Date.now() }`,
					iconType: 'emoji',
					icon: '✓',
					iconImageUrl: '',
					iconImageId: 0,
					count: 'New',
					label: 'Social proof',
					accentColor: '#171717',
				},
			],
		} );
	}

	function removeSpItem( index ) {
		setAttributes( {
			socialProofItems: socialProofItems.filter( ( _, i ) => i !== index ),
		} );
	}

	const blockProps = useBlockProps( {
		className: 'lpb-hero',
		style: buildSectionStyle( attributes ),
	} );

	return (
		<>
			{ /* ── Block toolbar — link controls ── */ }
			<BlockControls>
				<ToolbarGroup>
					<ToolbarDropdownMenu
						icon={ link }
						label={ __( 'Edit links', 'landing-page-blocks' ) }
						controls={ [
							{
								title: __( 'Badge CTA link', 'landing-page-blocks' ),
								onClick: () => setActiveLink( activeLink === 'badge' ? null : 'badge' ),
								isActive: activeLink === 'badge',
								info: badgeCtaUrl || __( 'Not set', 'landing-page-blocks' ),
							},
							{
								title: __( 'Primary button link', 'landing-page-blocks' ),
								onClick: () => setActiveLink( activeLink === 'primary' ? null : 'primary' ),
								isActive: activeLink === 'primary',
								info: primaryButtonUrl || __( 'Not set', 'landing-page-blocks' ),
							},
							{
								title: __( 'Secondary button link', 'landing-page-blocks' ),
								onClick: () => setActiveLink( activeLink === 'secondary' ? null : 'secondary' ),
								isActive: activeLink === 'secondary',
								info: secondaryButtonUrl || __( 'Not set', 'landing-page-blocks' ),
							},
						] }
					/>
				</ToolbarGroup>
			</BlockControls>

			{ /* ── Settings tab ── */ }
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

				{ /* Background */ }
				<PanelBody title={ __( 'Background', 'landing-page-blocks' ) } initialOpen={ true }>
					<RadioControl
						label={ __( 'Type', 'landing-page-blocks' ) }
						selected={ backgroundType }
						options={ [
							{ label: __( 'Mesh gradient', 'landing-page-blocks' ),   value: 'mesh' },
							{ label: __( 'Custom gradient', 'landing-page-blocks' ), value: 'custom-gradient' },
							{ label: __( 'Image', 'landing-page-blocks' ),           value: 'image' },
							{ label: __( 'Solid colour', 'landing-page-blocks' ),    value: 'solid' },
							{ label: __( 'None', 'landing-page-blocks' ),            value: 'none' },
						] }
						onChange={ ( val ) => setAttributes( { backgroundType: val } ) }
					/>

					{ backgroundType === 'custom-gradient' && (
						// Pass null (not "") so GradientPicker's internal parser
						// never receives an empty string and throws an orientation error.
						<GradientPicker
							value={ backgroundGradient || null }
							onChange={ ( val ) =>
								setAttributes( { backgroundGradient: val ?? '' } )
							}
						/>
					) }

					{ backgroundType === 'image' && (
						<>
							<BaseControl label={ __( 'Image', 'landing-page-blocks' ) }>
								<MediaUploadCheck>
									<MediaUpload
										onSelect={ ( media ) =>
											setAttributes( {
												backgroundImageUrl: media.url,
												backgroundImageId: media.id,
												backgroundImageAlt: media.alt || '',
											} )
										}
										allowedTypes={ [ 'image' ] }
										value={ backgroundImageId }
										render={ ( { open } ) => (
											<div style={ { display: 'flex', flexDirection: 'column', gap: '8px' } }>
												{ backgroundImageUrl && (
													<img
														src={ backgroundImageUrl }
														alt=""
														style={ { width: '100%', height: '80px', objectFit: 'cover', borderRadius: '4px' } }
													/>
												) }
												<Button variant="secondary" onClick={ open } __next40pxDefaultSize>
													{ backgroundImageUrl
														? __( 'Change image', 'landing-page-blocks' )
														: __( 'Select image', 'landing-page-blocks' ) }
												</Button>
												{ backgroundImageUrl && (
													<Button
														variant="link"
														isDestructive
														onClick={ () => setAttributes( { backgroundImageUrl: '', backgroundImageId: 0, backgroundImageAlt: '' } ) }
													>
														{ __( 'Remove image', 'landing-page-blocks' ) }
													</Button>
												) }
											</div>
										) }
									/>
								</MediaUploadCheck>
							</BaseControl>

							{ backgroundImageUrl && (
								<>
									<SelectControl
										label={ __( 'Position', 'landing-page-blocks' ) }
										value={ backgroundImagePosition }
										options={ [
											{ label: 'Center center', value: 'center center' },
											{ label: 'Center top',    value: 'center top' },
											{ label: 'Center bottom', value: 'center bottom' },
											{ label: 'Left center',   value: 'left center' },
											{ label: 'Left top',      value: 'left top' },
											{ label: 'Left bottom',   value: 'left bottom' },
											{ label: 'Right center',  value: 'right center' },
											{ label: 'Right top',     value: 'right top' },
											{ label: 'Right bottom',  value: 'right bottom' },
										] }
										onChange={ ( val ) => setAttributes( { backgroundImagePosition: val } ) }
									/>
									<SelectControl
										label={ __( 'Size', 'landing-page-blocks' ) }
										value={ backgroundImageSize }
										options={ [
											{ label: 'Cover',   value: 'cover' },
											{ label: 'Contain', value: 'contain' },
											{ label: 'Auto',    value: 'auto' },
											{ label: '100%',    value: '100%' },
										] }
										onChange={ ( val ) => setAttributes( { backgroundImageSize: val } ) }
									/>
									<SelectControl
										label={ __( 'Repeat', 'landing-page-blocks' ) }
										value={ backgroundImageRepeat }
										options={ [
											{ label: 'No repeat', value: 'no-repeat' },
											{ label: 'Repeat',    value: 'repeat' },
											{ label: 'Repeat X',  value: 'repeat-x' },
											{ label: 'Repeat Y',  value: 'repeat-y' },
										] }
										onChange={ ( val ) => setAttributes( { backgroundImageRepeat: val } ) }
									/>
									<SelectControl
										label={ __( 'Attachment', 'landing-page-blocks' ) }
										value={ backgroundImageAttachment }
										options={ [
											{ label: 'Scroll',          value: 'scroll' },
											{ label: 'Fixed (parallax)',value: 'fixed' },
											{ label: 'Local',           value: 'local' },
										] }
										onChange={ ( val ) => setAttributes( { backgroundImageAttachment: val } ) }
									/>
								</>
							) }
						</>
					) }

					{ backgroundType === 'solid' && (
						<BaseControl label={ __( 'Colour', 'landing-page-blocks' ) }>
							<ColorPalette
								value={ solidBgColor }
								onChange={ ( val ) => setAttributes( { solidBgColor: val || '#fafafa' } ) }
							/>
						</BaseControl>
					) }
				</PanelBody>

				{ /* Overlay */ }
				{ backgroundType !== 'none' && (
					<PanelBody title={ __( 'Overlay', 'landing-page-blocks' ) } initialOpen={ false }>
						<BaseControl
							label={ __( 'Colour', 'landing-page-blocks' ) }
							help={ __( 'Clear to remove overlay.', 'landing-page-blocks' ) }
						>
							<ColorPalette
								value={ overlayColor }
								onChange={ ( val ) => setAttributes( { overlayColor: val || '' } ) }
								clearable
							/>
						</BaseControl>
						<RangeControl
							label={ __( 'Opacity (%)', 'landing-page-blocks' ) }
							value={ overlayOpacity }
							onChange={ ( val ) => setAttributes( { overlayOpacity: val } ) }
							min={ 0 }
							max={ 100 }
							step={ 1 }
							disabled={ ! overlayColor }
							help={ ! overlayColor ? __( 'Select a colour first.', 'landing-page-blocks' ) : undefined }
						/>
					</PanelBody>
				) }

				{ /* Badge */ }
				<PanelBody title={ __( 'Announcement Badge', 'landing-page-blocks' ) } initialOpen={ false }>
					<ToggleControl
						label={ __( 'Show badge', 'landing-page-blocks' ) }
						checked={ badgeShow }
						onChange={ ( val ) => setAttributes( { badgeShow: val } ) }
					/>
					<p style={ { margin: '8px 0 0', fontSize: '12px', color: '#757575' } }>
						{ __( 'Edit badge link and nofollow via the "Edit links" toolbar button.', 'landing-page-blocks' ) }
					</p>
				</PanelBody>

				{ /* Primary Button */ }
				<PanelBody title={ __( 'Primary Button', 'landing-page-blocks' ) } initialOpen={ false }>
					<ToggleControl
						label={ __( 'Show primary button', 'landing-page-blocks' ) }
						checked={ primaryButtonShow }
						onChange={ ( val ) => setAttributes( { primaryButtonShow: val } ) }
					/>
					<ToggleControl
						label={ __( 'Open Freemius checkout popup', 'landing-page-blocks' ) }
						help={ primaryBtnFreemiusEnable
							? __( 'Button opens the Freemius overlay checkout. URL link is ignored.', 'landing-page-blocks' )
							: __( 'Enable to trigger a Freemius checkout popup instead of a URL.', 'landing-page-blocks' ) }
						checked={ primaryBtnFreemiusEnable }
						onChange={ ( val ) => setAttributes( { primaryBtnFreemiusEnable: val } ) }
						__nextHasNoMarginBottom={ ! primaryBtnFreemiusEnable }
					/>
					{ primaryBtnFreemiusEnable && (
						<>
							{ /* Plugin selector */ }
							{ ( window.lpbData?.freemiusPlugins || [] ).length > 0 ? (
								<SelectControl
									label={ __( 'Plugin', 'landing-page-blocks' ) }
									help={ __( 'Select a plugin to load its Freemius credentials.', 'landing-page-blocks' ) }
									value={ String( primaryBtnFreemiusPluginIndex ) }
									options={ [
										{ label: __( '— Select plugin —', 'landing-page-blocks' ), value: '-1' },
										...( window.lpbData?.freemiusPlugins || [] ).map( ( p, i ) => ( {
											label: p.name || `Plugin ${ i + 1 }`,
											value: String( i ),
										} ) ),
									] }
									onChange={ ( val ) => {
										const idx = parseInt( val, 10 );
										const p   = ( window.lpbData?.freemiusPlugins || [] )[ idx ] || {};
										setAttributes( {
											primaryBtnFreemiusPluginIndex: idx,
											...( idx >= 0 ? {
												primaryBtnFreemiusPluginId:  p.pluginId  || '',
												primaryBtnFreemiusPublicKey: p.publicKey || '',
												primaryBtnFreemiusPlanId:    p.planId    || '',
												primaryBtnFreemiusCurrency:  p.currency  || 'usd',
												primaryBtnFreemiusSandbox:   !! p.sandbox,
											} : {} ),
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
								value={ primaryBtnFreemiusPluginId }
								onChange={ ( val ) => setAttributes( { primaryBtnFreemiusPluginId: val } ) }
								placeholder="1234"
								help={ __( 'Dashboard → Plugin → Settings → Plugin ID.', 'landing-page-blocks' ) }
								__nextHasNoMarginBottom
							/>
							<TextControl
								label={ __( 'Public Key', 'landing-page-blocks' ) }
								value={ primaryBtnFreemiusPublicKey }
								onChange={ ( val ) => setAttributes( { primaryBtnFreemiusPublicKey: val } ) }
								placeholder="pk_…"
								__nextHasNoMarginBottom
							/>
							<TextControl
								label={ __( 'Plan ID', 'landing-page-blocks' ) }
								value={ primaryBtnFreemiusPlanId }
								onChange={ ( val ) => setAttributes( { primaryBtnFreemiusPlanId: val } ) }
								placeholder="5678"
								help={ __( 'Dashboard → Plugin → Plans → Plan ID.', 'landing-page-blocks' ) }
								__nextHasNoMarginBottom
							/>
							<SelectControl
								label={ __( 'Billing cycle', 'landing-page-blocks' ) }
								value={ primaryBtnFreemiusBillingCycle }
								options={ [
									{ label: __( 'Annual',    'landing-page-blocks' ), value: 'annual' },
									{ label: __( 'Monthly',   'landing-page-blocks' ), value: 'monthly' },
									{ label: __( 'Lifetime',  'landing-page-blocks' ), value: 'lifetime' },
								] }
								onChange={ ( val ) => setAttributes( { primaryBtnFreemiusBillingCycle: val } ) }
								__nextHasNoMarginBottom
							/>
							<RangeControl
								label={ __( 'Licences', 'landing-page-blocks' ) }
								value={ primaryBtnFreemiusLicenses }
								onChange={ ( val ) => setAttributes( { primaryBtnFreemiusLicenses: val } ) }
								min={ 1 }
								max={ 100 }
								step={ 1 }
								help={ __( 'Number of site licences to pre-select.', 'landing-page-blocks' ) }
							/>
							<SelectControl
								label={ __( 'Currency', 'landing-page-blocks' ) }
								value={ primaryBtnFreemiusCurrency }
								options={ [
									{ label: 'USD ($)', value: 'usd' },
									{ label: 'EUR (€)', value: 'eur' },
									{ label: 'GBP (£)', value: 'gbp' },
								] }
								onChange={ ( val ) => setAttributes( { primaryBtnFreemiusCurrency: val } ) }
								__nextHasNoMarginBottom
							/>
							<ToggleControl
								label={ __( 'Sandbox / test mode', 'landing-page-blocks' ) }
								help={ __( 'Enable when testing with a sandbox public key.', 'landing-page-blocks' ) }
								checked={ primaryBtnFreemiusSandbox }
								onChange={ ( val ) => setAttributes( { primaryBtnFreemiusSandbox: val } ) }
								__nextHasNoMarginBottom
							/>
						</>
					) }
				</PanelBody>

				{ /* Social Proof */ }
				<PanelBody title={ __( 'Social Proof', 'landing-page-blocks' ) } initialOpen={ false }>
					<ToggleControl
						label={ __( 'Show social proof strip', 'landing-page-blocks' ) }
						checked={ socialProofShow }
						onChange={ ( val ) => setAttributes( { socialProofShow: val } ) }
					/>

					{ socialProofShow && (
						<>
							{ socialProofItems.map( ( item, index ) => (
								<PanelBody
									key={ item.id || index }
									title={ `${ __( 'Item', 'landing-page-blocks' ) } ${ index + 1 }${ item.count ? ` — ${ item.count }` : '' }` }
									initialOpen={ false }
								>
									<SelectControl
										label={ __( 'Icon type', 'landing-page-blocks' ) }
										value={ item.iconType }
										options={ [
											{ label: __( 'Emoji / text', 'landing-page-blocks' ), value: 'emoji' },
											{ label: __( 'Image',        'landing-page-blocks' ), value: 'image' },
										] }
										onChange={ ( val ) => updateSpItem( index, 'iconType', val ) }
									/>

									{ item.iconType === 'emoji' && (
										<TextControl
											label={ __( 'Icon (emoji or text)', 'landing-page-blocks' ) }
											value={ item.icon }
											onChange={ ( val ) => updateSpItem( index, 'icon', val ) }
											placeholder="⭐"
										/>
									) }

									{ item.iconType === 'image' && (
										<BaseControl label={ __( 'Icon image', 'landing-page-blocks' ) }>
											<MediaUploadCheck>
												<MediaUpload
													onSelect={ ( media ) => {
														// Both fields in one call — two separate updateSpItem calls
														// read the same stale snapshot; the second overwrites the first.
														setAttributes( {
															socialProofItems: socialProofItems.map( ( it, i ) =>
																i === index
																	? { ...it, iconImageUrl: media.url, iconImageId: media.id }
																	: it
															),
														} );
													} }
													allowedTypes={ [ 'image' ] }
													value={ item.iconImageId }
													render={ ( { open } ) => (
														<div style={ { display: 'flex', flexDirection: 'column', gap: '6px' } }>
															{ item.iconImageUrl && (
																<img
																	src={ item.iconImageUrl }
																	alt=""
																	style={ { height: '32px', width: 'auto', objectFit: 'contain', borderRadius: '3px' } }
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
																			socialProofItems: socialProofItems.map( ( it, i ) =>
																				i === index
																					? { ...it, iconImageUrl: '', iconImageId: 0 }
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
									) }

									<BaseControl label={ __( 'Accent colour', 'landing-page-blocks' ) }>
										<ColorPalette
											value={ item.accentColor }
											onChange={ ( val ) => updateSpItem( index, 'accentColor', val || '#171717' ) }
										/>
									</BaseControl>

									{ socialProofItems.length > 1 && (
										<Button
											variant="link"
											isDestructive
											onClick={ () => removeSpItem( index ) }
											style={ { marginTop: '4px' } }
										>
											{ __( '✕ Remove item', 'landing-page-blocks' ) }
										</Button>
									) }
								</PanelBody>
							) ) }

							{ socialProofItems.length < 6 && (
								<Button
									variant="secondary"
									onClick={ addSpItem }
									style={ { marginTop: '8px', width: '100%', justifyContent: 'center' } }
									__next40pxDefaultSize
								>
									{ __( '+ Add item', 'landing-page-blocks' ) }
								</Button>
							) }
						</>
					) }
				</PanelBody>

				{ /* Hero Media */ }
				<PanelBody title={ __( 'Hero Media', 'landing-page-blocks' ) } initialOpen={ false }>
					<ToggleControl
						label={ __( 'Show media below social proof', 'landing-page-blocks' ) }
						checked={ heroMediaShow }
						onChange={ ( val ) => setAttributes( { heroMediaShow: val } ) }
					/>
					{ heroMediaShow && (
						<>
							<RadioControl
								label={ __( 'Type', 'landing-page-blocks' ) }
								selected={ heroMediaType }
								options={ [
									{ label: __( 'Image / GIF', 'landing-page-blocks' ), value: 'image' },
									{ label: __( 'Video (with thumbnail)', 'landing-page-blocks' ), value: 'video' },
								] }
								onChange={ ( val ) => setAttributes( { heroMediaType: val } ) }
							/>

							<BaseControl label={ heroMediaType === 'video' ? __( 'Thumbnail image', 'landing-page-blocks' ) : __( 'Image', 'landing-page-blocks' ) }>
								<MediaUploadCheck>
									<MediaUpload
										onSelect={ ( media ) =>
											setAttributes( {
												heroMediaImageUrl: media.url,
												heroMediaImageId: media.id,
												heroMediaImageAlt: media.alt || '',
											} )
										}
										allowedTypes={ [ 'image' ] }
										value={ heroMediaImageId }
										render={ ( { open } ) => (
											<div style={ { display: 'flex', flexDirection: 'column', gap: '8px' } }>
												{ heroMediaImageUrl && (
													<img
														src={ heroMediaImageUrl }
														alt=""
														style={ { width: '100%', height: '80px', objectFit: 'cover', borderRadius: '4px' } }
													/>
												) }
												<Button variant="secondary" onClick={ open } __next40pxDefaultSize>
													{ heroMediaImageUrl
														? __( 'Change image', 'landing-page-blocks' )
														: __( 'Select image', 'landing-page-blocks' ) }
												</Button>
												{ heroMediaImageUrl && (
													<Button variant="link" isDestructive
														onClick={ () => setAttributes( { heroMediaImageUrl: '', heroMediaImageId: 0, heroMediaImageAlt: '' } ) }
													>
														{ __( 'Remove', 'landing-page-blocks' ) }
													</Button>
												) }
											</div>
										) }
									/>
								</MediaUploadCheck>
							</BaseControl>

							{ heroMediaType === 'image' && (
								<TextControl
									label={ __( 'Alt text', 'landing-page-blocks' ) }
									value={ heroMediaImageAlt }
									onChange={ ( val ) => setAttributes( { heroMediaImageAlt: val } ) }
									placeholder={ __( 'Describe the image…', 'landing-page-blocks' ) }
								/>
							) }

							{ heroMediaType === 'video' && (
								<TextControl
									label={ __( 'Video URL', 'landing-page-blocks' ) }
									value={ heroMediaVideoUrl }
									onChange={ ( val ) => setAttributes( { heroMediaVideoUrl: val } ) }
									placeholder="https://youtube.com/watch?v=… or vimeo.com/…"
									help={ __( 'YouTube, Vimeo, or direct .mp4 URL. Click-to-play on frontend.', 'landing-page-blocks' ) }
								/>
							) }
						</>
					) }
				</PanelBody>
			</InspectorControls>

			{ /* ── Style tab ── */ }
			<InspectorControls group="styles">

				<PanelBody title={ __( 'Headline', 'landing-page-blocks' ) } initialOpen={ true }>
					<SelectControl
						label={ __( 'Heading level', 'landing-page-blocks' ) }
						value={ headingLevel }
						options={ [
							{ label: 'H1', value: 'h1' },
							{ label: 'H2', value: 'h2' },
							{ label: 'H3', value: 'h3' },
						] }
						onChange={ ( val ) => setAttributes( { headingLevel: val } ) }
					/>
					<RangeControl
						label={ __( 'Max width (px)', 'landing-page-blocks' ) }
						value={ headingMaxWidth || undefined }
						onChange={ ( val ) => setAttributes( { headingMaxWidth: val ?? 0 } ) }
						min={ 200 } max={ 1400 } step={ 10 }
						allowReset
						resetFallbackValue={ 0 }
						help={ __( 'Leave blank for no limit.', 'landing-page-blocks' ) }
					/>
					<RangeControl
						label={ __( 'Font size (px)', 'landing-page-blocks' ) }
						value={ headingFontSize }
						onChange={ ( val ) => setAttributes( { headingFontSize: val } ) }
						min={ 20 } max={ 96 } step={ 1 }
					/>
					<RangeControl
						label={ __( 'Letter spacing (px)', 'landing-page-blocks' ) }
						value={ headingLetterSpacing }
						onChange={ ( val ) => setAttributes( { headingLetterSpacing: val } ) }
						min={ -5 } max={ 5 } step={ 0.1 }
					/>
					<RangeControl
						label={ __( 'Line height', 'landing-page-blocks' ) }
						value={ headingLineHeight }
						onChange={ ( val ) => setAttributes( { headingLineHeight: val } ) }
						min={ 0.8 } max={ 2 } step={ 0.05 }
					/>
					<BaseControl label={ __( 'Colour', 'landing-page-blocks' ) }>
						<ColorPalette
							value={ headingColor }
							onChange={ ( val ) => setAttributes( { headingColor: val || '#171717' } ) }
						/>
					</BaseControl>
				</PanelBody>

				<PanelBody title={ __( 'Description', 'landing-page-blocks' ) } initialOpen={ false }>
					<RangeControl
						label={ __( 'Font size (px)', 'landing-page-blocks' ) }
						value={ descriptionFontSize }
						onChange={ ( val ) => setAttributes( { descriptionFontSize: val } ) }
						min={ 12 } max={ 32 }
					/>
					<RangeControl
						label={ __( 'Max width (px)', 'landing-page-blocks' ) }
						value={ descriptionMaxWidth }
						onChange={ ( val ) => setAttributes( { descriptionMaxWidth: val } ) }
						min={ 200 } max={ 1024 } step={ 10 }
					/>
					<BaseControl label={ __( 'Colour', 'landing-page-blocks' ) }>
						<ColorPalette
							value={ descriptionColor }
							onChange={ ( val ) => setAttributes( { descriptionColor: val || '#4d4d4d' } ) }
						/>
					</BaseControl>
				</PanelBody>

				<PanelBody title={ __( 'Badge Style', 'landing-page-blocks' ) } initialOpen={ false }>
					<BaseControl label={ __( 'Background', 'landing-page-blocks' ) }>
						<ColorPalette value={ badgeBgColor } onChange={ ( val ) => setAttributes( { badgeBgColor: val || '#ffffff' } ) } />
					</BaseControl>
					<BaseControl label={ __( 'Label text colour', 'landing-page-blocks' ) }>
						<ColorPalette value={ badgeLabelColor } onChange={ ( val ) => setAttributes( { badgeLabelColor: val || '#4d4d4d' } ) } />
					</BaseControl>
					<BaseControl label={ __( 'CTA text colour', 'landing-page-blocks' ) }>
						<ColorPalette value={ badgeCtaColor } onChange={ ( val ) => setAttributes( { badgeCtaColor: val || '#171717' } ) } />
					</BaseControl>
					<BaseControl label={ __( 'Border colour', 'landing-page-blocks' ) }>
						<ColorPalette value={ badgeBorderColor } onChange={ ( val ) => setAttributes( { badgeBorderColor: val || '#ebebeb' } ) } />
					</BaseControl>
					<RangeControl
						label={ __( 'Border width (px)', 'landing-page-blocks' ) }
						value={ badgeBorderWidth }
						onChange={ ( val ) => setAttributes( { badgeBorderWidth: val } ) }
						min={ 0 } max={ 8 } step={ 1 }
					/>
					<SelectControl
						label={ __( 'Border style', 'landing-page-blocks' ) }
						value={ badgeBorderStyle }
						options={ [
							{ label: 'Solid',  value: 'solid' },
							{ label: 'Dashed', value: 'dashed' },
							{ label: 'Dotted', value: 'dotted' },
							{ label: 'None',   value: 'none' },
						] }
						onChange={ ( val ) => setAttributes( { badgeBorderStyle: val } ) }
					/>
					<RangeControl
						label={ __( 'Border radius (px)', 'landing-page-blocks' ) }
						value={ badgeBorderRadius }
						onChange={ ( val ) => setAttributes( { badgeBorderRadius: val } ) }
						min={ 0 } max={ 9999 } step={ 1 }
					/>
					<ToggleControl
						label={ __( 'Box shadow', 'landing-page-blocks' ) }
						checked={ badgeBoxShadow }
						onChange={ ( val ) => setAttributes( { badgeBoxShadow: val } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Primary Button Colours', 'landing-page-blocks' ) } initialOpen={ false }>
					<BaseControl label={ __( 'Background', 'landing-page-blocks' ) }>
						<ColorPalette value={ primaryBtnBgColor } onChange={ ( val ) => setAttributes( { primaryBtnBgColor: val || '#171717' } ) } />
					</BaseControl>
					<BaseControl label={ __( 'Text', 'landing-page-blocks' ) }>
						<ColorPalette value={ primaryBtnTextColor } onChange={ ( val ) => setAttributes( { primaryBtnTextColor: val || '#ffffff' } ) } />
					</BaseControl>
					<ToggleControl
						label={ __( 'Show arrow icon', 'landing-page-blocks' ) }
						help={ __( 'Appends an animated → arrow after the button text.', 'landing-page-blocks' ) }
						checked={ primaryBtnArrow }
						onChange={ ( val ) => setAttributes( { primaryBtnArrow: val } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Secondary Button Style', 'landing-page-blocks' ) } initialOpen={ false }>
					<ToggleControl
						label={ __( 'Show secondary button', 'landing-page-blocks' ) }
						checked={ secondaryButtonShow }
						onChange={ ( val ) => setAttributes( { secondaryButtonShow: val } ) }
					/>
					<BaseControl label={ __( 'Background', 'landing-page-blocks' ) }>
						<ColorPalette value={ secondaryBtnBgColor } onChange={ ( val ) => setAttributes( { secondaryBtnBgColor: val || '#ffffff' } ) } />
					</BaseControl>
					<BaseControl label={ __( 'Text', 'landing-page-blocks' ) }>
						<ColorPalette value={ secondaryBtnTextColor } onChange={ ( val ) => setAttributes( { secondaryBtnTextColor: val || '#171717' } ) } />
					</BaseControl>
					<BaseControl label={ __( 'Border colour', 'landing-page-blocks' ) }>
						<ColorPalette value={ secondaryBtnBorderColor } onChange={ ( val ) => setAttributes( { secondaryBtnBorderColor: val || '#ebebeb' } ) } />
					</BaseControl>
					<RangeControl
						label={ __( 'Border width (px)', 'landing-page-blocks' ) }
						value={ secondaryBtnBorderWidth }
						onChange={ ( val ) => setAttributes( { secondaryBtnBorderWidth: val } ) }
						min={ 0 } max={ 8 } step={ 1 }
					/>
					<SelectControl
						label={ __( 'Border style', 'landing-page-blocks' ) }
						value={ secondaryBtnBorderStyle }
						options={ [
							{ label: 'Solid',  value: 'solid' },
							{ label: 'Dashed', value: 'dashed' },
							{ label: 'Dotted', value: 'dotted' },
							{ label: 'None',   value: 'none' },
						] }
						onChange={ ( val ) => setAttributes( { secondaryBtnBorderStyle: val } ) }
					/>
					<ToggleControl
						label={ __( 'Box shadow', 'landing-page-blocks' ) }
						checked={ secondaryBtnBoxShadow }
						onChange={ ( val ) => setAttributes( { secondaryBtnBoxShadow: val } ) }
					/>
					<ToggleControl
						label={ __( 'Show arrow icon', 'landing-page-blocks' ) }
						help={ __( 'Appends an animated → arrow after the button text.', 'landing-page-blocks' ) }
						checked={ secondaryBtnArrow }
						onChange={ ( val ) => setAttributes( { secondaryBtnArrow: val } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Section Padding', 'landing-page-blocks' ) } initialOpen={ false }>
					<RangeControl label={ __( 'Top (px)', 'landing-page-blocks' ) }    value={ paddingTop }    onChange={ ( val ) => setAttributes( { paddingTop: val } ) }    min={ 0 } max={ 300 } />
					<RangeControl label={ __( 'Bottom (px)', 'landing-page-blocks' ) } value={ paddingBottom } onChange={ ( val ) => setAttributes( { paddingBottom: val } ) } min={ 0 } max={ 300 } />
					<RangeControl label={ __( 'Left (px)', 'landing-page-blocks' ) }   value={ paddingLeft }   onChange={ ( val ) => setAttributes( { paddingLeft: val } ) }   min={ 0 } max={ 150 } />
					<RangeControl label={ __( 'Right (px)', 'landing-page-blocks' ) }  value={ paddingRight }  onChange={ ( val ) => setAttributes( { paddingRight: val } ) }  min={ 0 } max={ 150 } />
				</PanelBody>

				{ heroMediaShow && (
					<PanelBody title={ __( 'Hero Media', 'landing-page-blocks' ) } initialOpen={ false }>
						<SelectControl
							label={ __( 'Aspect ratio', 'landing-page-blocks' ) }
							value={ heroMediaAspectRatio }
							options={ [
								{ label: '16:9 — Widescreen',   value: '16/9' },
								{ label: '4:3 — Standard',      value: '4/3' },
								{ label: '21:9 — Cinema',       value: '21/9' },
								{ label: '3:2 — Photo',         value: '3/2' },
								{ label: '1:1 — Square',        value: '1/1' },
								{ label: 'Auto (image height)', value: 'auto' },
							] }
							onChange={ ( val ) => setAttributes( { heroMediaAspectRatio: val } ) }
						/>
						<RangeControl
							label={ __( 'Border radius (px)', 'landing-page-blocks' ) }
							value={ heroMediaBorderRadius }
							onChange={ ( val ) => setAttributes( { heroMediaBorderRadius: val } ) }
							min={ 0 } max={ 40 }
						/>
						<RangeControl
							label={ __( 'Max width (px)', 'landing-page-blocks' ) }
							value={ heroMediaMaxWidth }
							onChange={ ( val ) => setAttributes( { heroMediaMaxWidth: val } ) }
							min={ 300 } max={ 1400 } step={ 10 }
						/>
						<RangeControl
							label={ __( 'Margin top (px)', 'landing-page-blocks' ) }
							value={ heroMediaMarginTop }
							onChange={ ( val ) => setAttributes( { heroMediaMarginTop: val } ) }
							min={ 0 } max={ 160 }
						/>
						<ToggleControl
							label={ __( 'Box shadow', 'landing-page-blocks' ) }
							checked={ heroMediaBoxShadow }
							onChange={ ( val ) => setAttributes( { heroMediaBoxShadow: val } ) }
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __( 'Enable overlay', 'landing-page-blocks' ) }
							checked={ heroMediaOverlayEnable }
							onChange={ ( val ) => setAttributes( { heroMediaOverlayEnable: val } ) }
						/>
						{ heroMediaOverlayEnable && (
							<>
								<BaseControl label={ __( 'Overlay colour', 'landing-page-blocks' ) }>
									<ColorPalette
										value={ heroMediaOverlayColor }
										onChange={ ( val ) => setAttributes( { heroMediaOverlayColor: val || '#000000' } ) }
									/>
								</BaseControl>
								<RangeControl
									label={ __( 'Overlay opacity (%)', 'landing-page-blocks' ) }
									value={ heroMediaOverlayOpacity }
									onChange={ ( val ) => setAttributes( { heroMediaOverlayOpacity: val } ) }
									min={ 0 } max={ 100 } step={ 1 }
								/>
							</>
						) }
					</PanelBody>
				) }
			</InspectorControls>

			{ /* ── Block markup ── */ }
			<section { ...blockProps }>
				{ overlayColor && overlayOpacity > 0 && (
					<div
						className="lpb-hero__overlay"
						aria-hidden="true"
						style={ { backgroundColor: overlayColor, opacity: overlayOpacity / 100 } }
					/>
				) }

				<div className="lpb-hero__inner">
					{ badgeShow && (
						<div className="lpb-hero__badge" ref={ badgeRef }>
							<RichText
								tagName="span"
								className="lpb-hero__badge-label"
								value={ badgeLabel }
								onChange={ ( val ) => setAttributes( { badgeLabel: val } ) }
								allowedFormats={ [] }
								placeholder={ __( 'Badge label…', 'landing-page-blocks' ) }
							/>
							<span className="lpb-hero__badge-divider" aria-hidden="true" />
							<RichText
								tagName="span"
								className="lpb-hero__badge-cta"
								value={ badgeCta }
								onChange={ ( val ) => setAttributes( { badgeCta: val } ) }
								allowedFormats={ [] }
								placeholder={ __( 'CTA text →', 'landing-page-blocks' ) }
							/>
						</div>
					) }

					<RichText
						tagName={ headingLevel }
						className="lpb-hero__heading"
						value={ heading }
						onChange={ ( val ) => setAttributes( { heading: val } ) }
						allowedFormats={ [] }
						placeholder={ __( 'Your headline here.', 'landing-page-blocks' ) }
					/>

					<RichText
						tagName="p"
						className="lpb-hero__description"
						value={ description }
						onChange={ ( val ) => setAttributes( { description: val } ) }
						allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
						placeholder={ __( 'Enter your description…', 'landing-page-blocks' ) }
					/>

					<div className="lpb-hero__cta-row">
						{ primaryButtonShow && <span ref={ primaryRef } style={ { display: 'inline-flex' } }>
							{ primaryBtnArrow ? (
								<span className="lpb-hero__btn lpb-hero__btn--primary has-arrow">
									<RichText
										tagName="span"
										value={ primaryButtonText }
										onChange={ ( val ) => setAttributes( { primaryButtonText: val } ) }
										allowedFormats={ [] }
										placeholder={ __( 'Primary button', 'landing-page-blocks' ) }
									/>
									<svg className="lpb-btn-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M2 8h9M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
								</span>
							) : (
								<RichText
									tagName="span"
									className="lpb-hero__btn lpb-hero__btn--primary"
									value={ primaryButtonText }
									onChange={ ( val ) => setAttributes( { primaryButtonText: val } ) }
									allowedFormats={ [] }
									placeholder={ __( 'Primary button', 'landing-page-blocks' ) }
								/>
							) }
						</span> }
						{ secondaryButtonShow && <span ref={ secondaryRef } style={ { display: 'inline-flex' } }>
							{ secondaryBtnArrow ? (
								<span className="lpb-hero__btn lpb-hero__btn--secondary has-arrow">
									<RichText
										tagName="span"
										value={ secondaryButtonText }
										onChange={ ( val ) => setAttributes( { secondaryButtonText: val } ) }
										allowedFormats={ [] }
										placeholder={ __( 'Secondary button', 'landing-page-blocks' ) }
									/>
									<svg className="lpb-btn-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M2 8h9M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
								</span>
							) : (
								<RichText
									tagName="span"
									className="lpb-hero__btn lpb-hero__btn--secondary"
									value={ secondaryButtonText }
									onChange={ ( val ) => setAttributes( { secondaryButtonText: val } ) }
									allowedFormats={ [] }
									placeholder={ __( 'Secondary button', 'landing-page-blocks' ) }
								/>
							) }
						</span> }
					</div>

					{ /* Social proof strip */ }
					{ socialProofShow && socialProofItems.length > 0 && (
						<div className="lpb-hero__social-proof">
							{ socialProofItems.map( ( item, index ) => (
								<Fragment key={ item.id || index }>
									{ index > 0 && (
										<span className="lpb-hero__sp-divider" aria-hidden="true" />
									) }
									<div className="lpb-hero__sp-item">
										{ item.iconType === 'image' && item.iconImageUrl ? (
											<img
												src={ item.iconImageUrl }
												className="lpb-hero__sp-icon-img"
												alt=""
												aria-hidden="true"
											/>
										) : (
											<span
												className="lpb-hero__sp-icon"
												style={ { color: item.accentColor } }
												aria-hidden="true"
											>
												{ item.icon }
											</span>
										) }
										<div className="lpb-hero__sp-content">
											<RichText
												tagName="span"
												className="lpb-hero__sp-count"
												style={ { color: item.accentColor } }
												value={ item.count }
												onChange={ ( val ) => updateSpItem( index, 'count', val ) }
												allowedFormats={ [] }
												placeholder="7K+"
											/>
											<RichText
												tagName="span"
												className="lpb-hero__sp-label"
												value={ item.label }
												onChange={ ( val ) => updateSpItem( index, 'label', val ) }
												allowedFormats={ [] }
												placeholder={ __( 'Active Installs', 'landing-page-blocks' ) }
											/>
										</div>
									</div>
								</Fragment>
							) ) }
						</div>
					) }
				</div>

				{ /* Hero media element */ }
				{ heroMediaShow && heroMediaImageUrl && (
					<div
						className="lpb-hero__media-wrap"
						style={ {
							marginTop: `${ heroMediaMarginTop }px`,
							maxWidth: `${ heroMediaMaxWidth }px`,
						} }
					>
						<div
							className={ `lpb-hero__media${ heroMediaType === 'video' ? ' lpb-hero__media--video' : '' }` }
							style={ {
								borderRadius: `${ heroMediaBorderRadius }px`,
								...( heroMediaAspectRatio !== 'auto' ? { aspectRatio: heroMediaAspectRatio } : {} ),
							} }
						>
							<img
								className="lpb-hero__media-img"
								src={ heroMediaImageUrl }
								alt={ heroMediaType === 'image' ? heroMediaImageAlt : '' }
							/>
							{ heroMediaOverlayEnable && (
								<div
									className="lpb-hero__media-overlay"
									aria-hidden="true"
									style={ { backgroundColor: heroMediaOverlayColor || 'transparent', opacity: heroMediaOverlayOpacity / 100 } }
								/>
							) }
							{ heroMediaType === 'video' && (
								<div className="lpb-hero__media-play" aria-hidden="true">
									<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
										<path d="M8 5v14l11-7z" />
									</svg>
								</div>
							) }
						</div>
					</div>
				) }
			</section>

			{ /* ── Link popovers (canvas-anchored, one at a time) ── */ }
			{ activeLink && (
				<LinkPopover
					anchor={ linkRefs[ activeLink ]?.current }
					value={ getLinkValue( activeLink ) }
					onChange={ handleLinkChange( activeLink ) }
					onClose={ () => setActiveLink( null ) }
					nofollow={ getNofollowValue( activeLink ) }
					onNofollowChange={ handleNofollowChange( activeLink ) }
				/>
			) }
		</>
	);
}
