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
	GradientPicker,
	BaseControl,
	Button,
	Popover,
	TextControl,
} from '@wordpress/components';

import { buildSectionStyle } from './utils';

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
		bgStyle, bgSolidColor, customGradient,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		contentMaxWidth, textAlign, containerRadius,
		showEyebrow, eyebrow, eyebrowColor,
		headingLevel, heading, headingColor, headingFontSize, headingLetterSpacing, headingLineHeight,
		description, descriptionColor, descriptionFontSize,
		primaryButtonShow, primaryButtonText, primaryButtonUrl, primaryButtonNewTab, primaryButtonNofollow,
		primaryBtnBgColor, primaryBtnTextColor, primaryBtnRadius, primaryBtnArrow,
		primaryBtnFreemiusEnable, primaryBtnFreemiusPluginIndex,
		primaryBtnFreemiusPluginId, primaryBtnFreemiusPublicKey,
		primaryBtnFreemiusPlanId, primaryBtnFreemiusBillingCycle, primaryBtnFreemiusLicenses,
		primaryBtnFreemiusCurrency, primaryBtnFreemiusSandbox, primaryBtnFreemiusTrial,
		secondaryButtonShow, secondaryButtonText, secondaryButtonUrl, secondaryButtonNewTab, secondaryButtonNofollow,
		secondaryBtnBgColor, secondaryBtnTextColor, secondaryBtnBorderColor, secondaryBtnBorderWidth, secondaryBtnBorderStyle, secondaryBtnShadow, secondaryBtnRadius, secondaryBtnArrow,
		secondaryBtnFreemiusEnable, secondaryBtnFreemiusPluginIndex,
		secondaryBtnFreemiusPluginId, secondaryBtnFreemiusPublicKey,
		secondaryBtnFreemiusPlanId, secondaryBtnFreemiusBillingCycle, secondaryBtnFreemiusLicenses,
		secondaryBtnFreemiusCurrency, secondaryBtnFreemiusSandbox, secondaryBtnFreemiusTrial,
		buttonSize, buttonLayout,
		layoutMode, cardMaxWidth, outerBgColor, outerSpacingY,
		bgShadow,
		showTopImage, topImageUrl, topImageId, topImageAlt,
		topImageMaxWidth, topImageBorderRadius,
	} = attributes;

	const [ activeLinkBtn, setActiveLinkBtn ] = useState( null );
	const primaryBtnRef   = useRef( null );
	const secondaryBtnRef = useRef( null );

	const blockProps = useBlockProps( {
		className: `lpb-cta-band is-${ layoutMode }`,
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
				<PanelBody title={ __( 'Layout', 'landing-page-blocks' ) } initialOpen={ true }>
					<RadioControl
						label={ __( 'Layout mode', 'landing-page-blocks' ) }
						selected={ layoutMode }
						options={ [
							{ label: __( 'Fullwidth',  'landing-page-blocks' ), value: 'fullwidth' },
							{ label: __( 'Container',  'landing-page-blocks' ), value: 'container' },
						] }
						onChange={ ( val ) => setAttributes( { layoutMode: val } ) }
					/>
					{ layoutMode === 'container' && (
						<>
							<RangeControl
								label={ __( 'Card max width (px)', 'landing-page-blocks' ) }
								value={ cardMaxWidth }
								onChange={ ( val ) => setAttributes( { cardMaxWidth: val } ) }
								min={ 400 } max={ 1600 }
								__nextHasNoMarginBottom
							/>
							<RangeControl
								label={ __( 'Outer vertical spacing (px)', 'landing-page-blocks' ) }
								value={ outerSpacingY }
								onChange={ ( val ) => setAttributes( { outerSpacingY: val } ) }
								min={ 0 } max={ 200 }
								__nextHasNoMarginBottom
							/>
							<BaseControl label={ __( 'Outer / page background', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
								<ColorPalette
									value={ outerBgColor === 'transparent' ? '' : outerBgColor }
									onChange={ ( val ) => setAttributes( { outerBgColor: val || 'transparent' } ) }
								/>
							</BaseControl>
						</>
					) }
					<RadioControl
						label={ __( 'Text alignment', 'landing-page-blocks' ) }
						selected={ textAlign }
						options={ [
							{ label: __( 'Center', 'landing-page-blocks' ), value: 'center' },
							{ label: __( 'Left',   'landing-page-blocks' ), value: 'left' },
						] }
						onChange={ ( val ) => setAttributes( { textAlign: val } ) }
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
					<RangeControl
						label={ __( 'Content max width (px)', 'landing-page-blocks' ) }
						value={ contentMaxWidth }
						onChange={ ( val ) => setAttributes( { contentMaxWidth: val } ) }
						min={ 320 } max={ 1400 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Border radius (px)', 'landing-page-blocks' ) }
						value={ containerRadius }
						onChange={ ( val ) => setAttributes( { containerRadius: val } ) }
						min={ 0 } max={ 32 }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Show eyebrow label', 'landing-page-blocks' ) }
						checked={ showEyebrow }
						onChange={ ( val ) => setAttributes( { showEyebrow: val } ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Show image above title', 'landing-page-blocks' ) }
						help={ __( 'Upload an image or SVG that appears above all content.', 'landing-page-blocks' ) }
						checked={ showTopImage }
						onChange={ ( val ) => setAttributes( { showTopImage: val } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Background', 'landing-page-blocks' ) } initialOpen={ false }>
					<RadioControl
						label={ __( 'Style', 'landing-page-blocks' ) }
						selected={ bgStyle }
						options={ [
							{ label: __( 'Mesh gradient (default)', 'landing-page-blocks' ), value: 'mesh' },
							{ label: __( 'Custom gradient',          'landing-page-blocks' ), value: 'custom-gradient' },
							{ label: __( 'Light (#fafafa)',          'landing-page-blocks' ), value: 'light' },
							{ label: __( 'Dark (#171717)',           'landing-page-blocks' ), value: 'dark' },
							{ label: __( 'Custom solid',             'landing-page-blocks' ), value: 'solid' },
						] }
						onChange={ ( val ) => setAttributes( { bgStyle: val } ) }
					/>
					{ bgStyle === 'custom-gradient' && (
						<BaseControl label={ __( 'Custom gradient', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
							<GradientPicker
								value={ customGradient }
								onChange={ ( val ) => setAttributes( { customGradient: val || 'linear-gradient(135deg, #007cf0, #ff0080)' } ) }
								gradients={ [] }
								clearable={ false }
							/>
						</BaseControl>
					) }
					{ bgStyle === 'solid' && (
						<BaseControl label={ __( 'Background colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
							<ColorPalette
								value={ bgSolidColor }
								onChange={ ( val ) => setAttributes( { bgSolidColor: val || '#ffffff' } ) }
							/>
						</BaseControl>
					) }
					<SelectControl
						label={ __( 'Shadow', 'landing-page-blocks' ) }
						value={ bgShadow }
						options={ [
							{ label: __( 'None',   'landing-page-blocks' ), value: 'none' },
							{ label: __( 'Subtle', 'landing-page-blocks' ), value: 'subtle' },
							{ label: __( 'Medium', 'landing-page-blocks' ), value: 'medium' },
							{ label: __( 'Large',  'landing-page-blocks' ), value: 'large' },
						] }
						onChange={ ( val ) => setAttributes( { bgShadow: val } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Buttons', 'landing-page-blocks' ) } initialOpen={ false }>
					<SelectControl
						label={ __( 'Button size', 'landing-page-blocks' ) }
						value={ buttonSize }
						options={ [
							{ label: __( 'Large (16 px)',  'landing-page-blocks' ), value: 'lg' },
							{ label: __( 'Medium (14 px)', 'landing-page-blocks' ), value: 'md' },
						] }
						onChange={ ( val ) => setAttributes( { buttonSize: val } ) }
						__nextHasNoMarginBottom
					/>
					<RadioControl
						label={ __( 'Button layout', 'landing-page-blocks' ) }
						selected={ buttonLayout }
						options={ [
							{ label: __( 'Row (side by side)', 'landing-page-blocks' ), value: 'row' },
							{ label: __( 'Stack (vertical)',   'landing-page-blocks' ), value: 'stack' },
						] }
						onChange={ ( val ) => setAttributes( { buttonLayout: val } ) }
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

				<PanelBody title={ __( 'Primary Button', 'landing-page-blocks' ) } initialOpen={ false }>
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
									{ label: __( 'Annual',   'landing-page-blocks' ), value: 'annual' },
									{ label: __( 'Monthly',  'landing-page-blocks' ), value: 'monthly' },
									{ label: __( 'Lifetime', 'landing-page-blocks' ), value: 'lifetime' },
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
							<ToggleControl
								label={ __( 'Free trial (no payment required)', 'landing-page-blocks' ) }
								help={ __( 'Opens the trial checkout — no credit card required. Billing cycle is still used as the post-trial plan.', 'landing-page-blocks' ) }
								checked={ primaryBtnFreemiusTrial }
								onChange={ ( val ) => setAttributes( { primaryBtnFreemiusTrial: val } ) }
								__nextHasNoMarginBottom
							/>
						</>
					) }
				</PanelBody>

				<PanelBody title={ __( 'Secondary Button (Freemius)', 'landing-page-blocks' ) } initialOpen={ false }>
					<ToggleControl
						label={ __( 'Open Freemius checkout popup', 'landing-page-blocks' ) }
						help={ secondaryBtnFreemiusEnable
							? __( 'Button opens the Freemius overlay checkout. URL link is ignored.', 'landing-page-blocks' )
							: __( 'Enable to trigger a Freemius checkout popup instead of a URL.', 'landing-page-blocks' ) }
						checked={ secondaryBtnFreemiusEnable }
						onChange={ ( val ) => setAttributes( { secondaryBtnFreemiusEnable: val } ) }
						__nextHasNoMarginBottom={ ! secondaryBtnFreemiusEnable }
					/>
					{ secondaryBtnFreemiusEnable && (
						<>
							{ ( window.lpbData?.freemiusPlugins || [] ).length > 0 ? (
								<SelectControl
									label={ __( 'Plugin', 'landing-page-blocks' ) }
									help={ __( 'Select a plugin to load its Freemius credentials.', 'landing-page-blocks' ) }
									value={ String( secondaryBtnFreemiusPluginIndex ) }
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
											secondaryBtnFreemiusPluginIndex: idx,
											...( idx >= 0 ? {
												secondaryBtnFreemiusPluginId:  p.pluginId  || '',
												secondaryBtnFreemiusPublicKey: p.publicKey || '',
												secondaryBtnFreemiusPlanId:    p.planId    || '',
												secondaryBtnFreemiusCurrency:  p.currency  || 'usd',
												secondaryBtnFreemiusSandbox:   !! p.sandbox,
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
								value={ secondaryBtnFreemiusPluginId }
								onChange={ ( val ) => setAttributes( { secondaryBtnFreemiusPluginId: val } ) }
								placeholder="1234"
								help={ __( 'Dashboard → Plugin → Settings → Plugin ID.', 'landing-page-blocks' ) }
								__nextHasNoMarginBottom
							/>
							<TextControl
								label={ __( 'Public Key', 'landing-page-blocks' ) }
								value={ secondaryBtnFreemiusPublicKey }
								onChange={ ( val ) => setAttributes( { secondaryBtnFreemiusPublicKey: val } ) }
								placeholder="pk_…"
								__nextHasNoMarginBottom
							/>
							<TextControl
								label={ __( 'Plan ID', 'landing-page-blocks' ) }
								value={ secondaryBtnFreemiusPlanId }
								onChange={ ( val ) => setAttributes( { secondaryBtnFreemiusPlanId: val } ) }
								placeholder="5678"
								help={ __( 'Dashboard → Plugin → Plans → Plan ID.', 'landing-page-blocks' ) }
								__nextHasNoMarginBottom
							/>
							<SelectControl
								label={ __( 'Billing cycle', 'landing-page-blocks' ) }
								value={ secondaryBtnFreemiusBillingCycle }
								options={ [
									{ label: __( 'Annual',   'landing-page-blocks' ), value: 'annual' },
									{ label: __( 'Monthly',  'landing-page-blocks' ), value: 'monthly' },
									{ label: __( 'Lifetime', 'landing-page-blocks' ), value: 'lifetime' },
								] }
								onChange={ ( val ) => setAttributes( { secondaryBtnFreemiusBillingCycle: val } ) }
								__nextHasNoMarginBottom
							/>
							<RangeControl
								label={ __( 'Licences', 'landing-page-blocks' ) }
								value={ secondaryBtnFreemiusLicenses }
								onChange={ ( val ) => setAttributes( { secondaryBtnFreemiusLicenses: val } ) }
								min={ 1 }
								max={ 100 }
								step={ 1 }
								help={ __( 'Number of site licences to pre-select.', 'landing-page-blocks' ) }
							/>
							<SelectControl
								label={ __( 'Currency', 'landing-page-blocks' ) }
								value={ secondaryBtnFreemiusCurrency }
								options={ [
									{ label: 'USD ($)', value: 'usd' },
									{ label: 'EUR (€)', value: 'eur' },
									{ label: 'GBP (£)', value: 'gbp' },
								] }
								onChange={ ( val ) => setAttributes( { secondaryBtnFreemiusCurrency: val } ) }
								__nextHasNoMarginBottom
							/>
							<ToggleControl
								label={ __( 'Sandbox / test mode', 'landing-page-blocks' ) }
								help={ __( 'Enable when testing with a sandbox public key.', 'landing-page-blocks' ) }
								checked={ secondaryBtnFreemiusSandbox }
								onChange={ ( val ) => setAttributes( { secondaryBtnFreemiusSandbox: val } ) }
								__nextHasNoMarginBottom
							/>
							<ToggleControl
								label={ __( 'Free trial (no payment required)', 'landing-page-blocks' ) }
								help={ __( 'Opens the trial checkout — no credit card required. Billing cycle is still used as the post-trial plan.', 'landing-page-blocks' ) }
								checked={ secondaryBtnFreemiusTrial }
								onChange={ ( val ) => setAttributes( { secondaryBtnFreemiusTrial: val } ) }
								__nextHasNoMarginBottom
							/>
						</>
					) }
				</PanelBody>

				<PanelBody title={ __( 'Section Padding', 'landing-page-blocks' ) } initialOpen={ false }>
					<RangeControl label={ __( 'Top (px)',    'landing-page-blocks' ) } value={ paddingTop }    onChange={ ( val ) => setAttributes( { paddingTop: val } ) }    min={ 0 } max={ 300 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Bottom (px)', 'landing-page-blocks' ) } value={ paddingBottom } onChange={ ( val ) => setAttributes( { paddingBottom: val } ) } min={ 0 } max={ 300 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Left (px)',   'landing-page-blocks' ) } value={ paddingLeft }   onChange={ ( val ) => setAttributes( { paddingLeft: val } ) }   min={ 0 } max={ 150 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Right (px)',  'landing-page-blocks' ) } value={ paddingRight }  onChange={ ( val ) => setAttributes( { paddingRight: val } ) }  min={ 0 } max={ 150 } __nextHasNoMarginBottom />
				</PanelBody>
			</InspectorControls>

			{ /* ── Styles panel ── */ }
			<InspectorControls group="styles">
				{ showTopImage && (
					<PanelBody title={ __( 'Top Image', 'landing-page-blocks' ) } initialOpen={ true }>
						<RangeControl
							label={ __( 'Max width (px)', 'landing-page-blocks' ) }
							value={ topImageMaxWidth }
							onChange={ ( val ) => setAttributes( { topImageMaxWidth: val } ) }
							min={ 16 } max={ 400 }
							__nextHasNoMarginBottom
						/>
						<RangeControl
							label={ __( 'Border radius (px)', 'landing-page-blocks' ) }
							value={ topImageBorderRadius }
							onChange={ ( val ) => setAttributes( { topImageBorderRadius: val } ) }
							min={ 0 } max={ 200 }
							__nextHasNoMarginBottom
						/>
					</PanelBody>
				) }
				<PanelBody title={ __( 'Eyebrow', 'landing-page-blocks' ) } initialOpen={ true }>
					<BaseControl label={ __( 'Colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ eyebrowColor }
							onChange={ ( val ) => setAttributes( { eyebrowColor: val || '#888888' } ) }
						/>
					</BaseControl>
				</PanelBody>

				<PanelBody title={ __( 'Heading', 'landing-page-blocks' ) } initialOpen={ false }>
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
						min={ 20 } max={ 72 }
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
						min={ 12 } max={ 28 }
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
							value={ secondaryBtnBgColor }
							onChange={ ( val ) => setAttributes( { secondaryBtnBgColor: val || '#ffffff' } ) }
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
							onChange={ ( val ) => setAttributes( { secondaryBtnBorderColor: val || '#ebebeb' } ) }
						/>
					</BaseControl>
					<SelectControl
						label={ __( 'Border style', 'landing-page-blocks' ) }
						value={ secondaryBtnBorderStyle }
						options={ [
							{ label: __( 'Solid',  'landing-page-blocks' ), value: 'solid' },
							{ label: __( 'Dashed', 'landing-page-blocks' ), value: 'dashed' },
							{ label: __( 'Dotted', 'landing-page-blocks' ), value: 'dotted' },
							{ label: __( 'None',   'landing-page-blocks' ), value: 'none' },
						] }
						onChange={ ( val ) => setAttributes( { secondaryBtnBorderStyle: val } ) }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Border width (px)', 'landing-page-blocks' ) }
						value={ secondaryBtnBorderWidth }
						onChange={ ( val ) => setAttributes( { secondaryBtnBorderWidth: val } ) }
						min={ 0 } max={ 8 } step={ 0.5 }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Box shadow', 'landing-page-blocks' ) }
						value={ secondaryBtnShadow }
						options={ [
							{ label: __( 'None',   'landing-page-blocks' ), value: 'none' },
							{ label: __( 'Subtle', 'landing-page-blocks' ), value: 'subtle' },
							{ label: __( 'Medium', 'landing-page-blocks' ), value: 'medium' },
							{ label: __( 'Large',  'landing-page-blocks' ), value: 'large' },
						] }
						onChange={ ( val ) => setAttributes( { secondaryBtnShadow: val } ) }
						__nextHasNoMarginBottom
					/>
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
				<div className="lpb-cta-band__card">
				<div className="lpb-cta-band__inner">
					{ showTopImage && (
						<MediaUploadCheck>
							<MediaUpload
								onSelect={ ( media ) => setAttributes( {
									topImageUrl: media.url,
									topImageId:  media.id,
									topImageAlt: media.alt || '',
								} ) }
								allowedTypes={ [ 'image' ] }
								value={ topImageId || undefined }
								render={ ( { open } ) => (
									topImageUrl ? (
										<span className="lpb-cta-band__top-image-edit">
											<img
												src={ topImageUrl }
												alt={ topImageAlt }
												className="lpb-cta-band__top-image"
											/>
											<span className="lpb-cta-band__top-image-actions">
												<button type="button" className="lpb-cta-band__top-image-btn" onClick={ open }>
													{ __( 'Replace', 'landing-page-blocks' ) }
												</button>
												<button
													type="button"
													className="lpb-cta-band__top-image-btn is-remove"
													onClick={ () => setAttributes( { topImageUrl: '', topImageId: 0, topImageAlt: '' } ) }
												>
													{ __( 'Remove', 'landing-page-blocks' ) }
												</button>
											</span>
										</span>
									) : (
										<button
											type="button"
											className="lpb-cta-band__top-image-placeholder"
											onClick={ open }
										>
											{ __( '+ Upload image / SVG', 'landing-page-blocks' ) }
										</button>
									)
								) }
							/>
						</MediaUploadCheck>
					) }

					{ showEyebrow && (
						<RichText
							tagName="p"
							className="lpb-cta-band__eyebrow"
							value={ eyebrow }
							onChange={ ( val ) => setAttributes( { eyebrow: val } ) }
							allowedFormats={ [] }
							placeholder={ __( 'Eyebrow label…', 'landing-page-blocks' ) }
						/>
					) }

					<RichText
						tagName={ headingLevel }
						className="lpb-cta-band__heading"
						value={ heading }
						onChange={ ( val ) => setAttributes( { heading: val } ) }
						allowedFormats={ [ 'core/bold', 'core/italic' ] }
						placeholder={ __( 'Section headline.', 'landing-page-blocks' ) }
					/>

					<RichText
						tagName="p"
						className="lpb-cta-band__description"
						value={ description }
						onChange={ ( val ) => setAttributes( { description: val } ) }
						allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
						placeholder={ __( 'Supporting description…', 'landing-page-blocks' ) }
					/>

					{ ( primaryButtonShow || secondaryButtonShow ) && (
						<div className={ `lpb-cta-band__cta-row is-${ buttonSize } is-${ buttonLayout }` }>
							{ primaryButtonShow && (
								<span className="lpb-cta-band__btn-wrap">
									{ primaryBtnArrow ? (
										<span className="lpb-cta-band__btn is-primary has-arrow">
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
											className="lpb-cta-band__btn is-primary"
											value={ primaryButtonText }
											onChange={ ( val ) => setAttributes( { primaryButtonText: val } ) }
											allowedFormats={ [] }
											placeholder={ __( 'Primary CTA', 'landing-page-blocks' ) }
										/>
									) }
									<button
										ref={ primaryBtnRef }
										className="lpb-cta-band__link-btn"
										onClick={ () => setActiveLinkBtn( activeLinkBtn === 'primary' ? null : 'primary' ) }
										aria-label={ __( 'Edit primary button link', 'landing-page-blocks' ) }
										type="button"
									>
										🔗
									</button>
								</span>
							) }
							{ secondaryButtonShow && (
								<span className="lpb-cta-band__btn-wrap">
									{ secondaryBtnArrow ? (
										<span className="lpb-cta-band__btn is-secondary has-arrow">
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
											className="lpb-cta-band__btn is-secondary"
											value={ secondaryButtonText }
											onChange={ ( val ) => setAttributes( { secondaryButtonText: val } ) }
											allowedFormats={ [] }
											placeholder={ __( 'Secondary CTA', 'landing-page-blocks' ) }
										/>
									) }
									<button
										ref={ secondaryBtnRef }
										className="lpb-cta-band__link-btn"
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
				</div>
			</section>
		</>
	);
}
