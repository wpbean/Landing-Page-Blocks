import { __ } from '@wordpress/i18n';
import { Fragment, useState } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';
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

import {
	buildSectionStyle,
	getPlanPrice,
	getPlanPeriod,
	getPlanOriginalPrice,
	getFreemiusPricingId,
	countEnabledCycles,
	getEnabledCycles,
} from './utils';

const CheckIcon = () => (
	<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
		<circle cx="8" cy="8" r="7.5" stroke="currentColor" />
		<path d="M5 8l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);

export default function Edit( { attributes, setAttributes } ) {
	const {
		sectionId,
		sectionEyebrowShow, sectionEyebrow,
		sectionHeadingLevel, sectionHeading, sectionDescription,
		headingColor, descriptionColor,
		socialProofShow, socialProofItems,
		showAnnual, showMonthly, showLifetime, defaultCycle,
		freemiusPluginIndex,
		freemiusPluginId, freemiusPublicKey, freemiusPlanId,
		freemiusCurrency, freemiusSandbox,
		plans,
		solidBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		cardBgColor, featuredCardBgColor, featuredCardTextColor,
		ctaBgColor, ctaTextColor, featuredCtaBgColor, featuredCtaTextColor,
		toggleActiveBgColor, toggleActiveTextColor,
	} = attributes;

	const blockProps = useBlockProps( { className: 'lpb-pricing' } );
	const sectionStyle = buildSectionStyle( attributes );
	const enabledCycles = getEnabledCycles( { showAnnual, showMonthly, showLifetime } );
	const showToggle = countEnabledCycles( { showAnnual, showMonthly, showLifetime } ) >= 2;
	const hasFreemius     = !! ( freemiusPluginId && freemiusPublicKey );
	const freemiusPlugins = window.lpbData?.freemiusPlugins || [];
	const settingsUrl     = window.lpbData?.settingsUrl || '';
	const effectiveIndex  = freemiusPluginIndex >= 0 ? freemiusPluginIndex : 0;
	const selectedPlugin  = freemiusPlugins[ effectiveIndex ] || {};

	function loadPlugin( index ) {
		const p = freemiusPlugins[ index ] || {};
		setAttributes( {
			freemiusPluginIndex: index,
			freemiusPluginId:    p.pluginId  || '',
			freemiusPublicKey:   p.publicKey || '',
			freemiusPlanId:      p.planId    || '',
			freemiusCurrency:    p.currency  || 'usd',
			freemiusSandbox:     !! p.sandbox,
		} );
	}

	// ── Helpers ────────────────────────────────────────────────────────────────

	function updatePlan( index, key, value ) {
		const updated = plans.map( ( p, i ) =>
			i === index ? { ...p, [ key ]: value } : p
		);
		setAttributes( { plans: updated } );
	}

	function updatePlanFeature( planIndex, featureIndex, value ) {
		const updated = plans.map( ( p, i ) => {
			if ( i !== planIndex ) return p;
			const features = [ ...( p.features || [] ) ];
			features[ featureIndex ] = value;
			return { ...p, features };
		} );
		setAttributes( { plans: updated } );
	}

	function removePlanFeature( planIndex, featureIndex ) {
		const updated = plans.map( ( p, i ) => {
			if ( i !== planIndex ) return p;
			const features = ( p.features || [] ).filter( ( _, fi ) => fi !== featureIndex );
			return { ...p, features };
		} );
		setAttributes( { plans: updated } );
	}

	function addPlanFeature( planIndex ) {
		const updated = plans.map( ( p, i ) => {
			if ( i !== planIndex ) return p;
			return { ...p, features: [ ...( p.features || [] ), '' ] };
		} );
		setAttributes( { plans: updated } );
	}

	function removePlan( index ) {
		setAttributes( { plans: plans.filter( ( _, i ) => i !== index ) } );
	}

	function addPlan() {
		const id = `plan-${ Date.now() }`;
		setAttributes( {
			plans: [
				...plans,
				{
					id,
					name: 'New Plan',
					description: '',
					badge: '',
					badgeColor: '#0070f3',
					isFeatured: false,
					annualPrice: '$0',
					monthlyPrice: '$0',
					lifetimePrice: '$0',
					annualPeriodLabel: 'Per Year',
					monthlyPeriodLabel: 'Per Month',
					lifetimePeriodLabel: 'One-Time',
					originalAnnualPrice: '',
					originalMonthlyPrice: '',
					originalLifetimePrice: '',
					ctaText: 'Buy Now',
					freemiusAnnualPricingId: '',
					freemiusMonthlyPricingId: '',
					freemiusLifetimePricingId: '',
					freemiusLicenses: 1,
					features: [],
				},
			],
		} );
	}

	function updateSocialProofItem( index, key, value ) {
		const updated = socialProofItems.map( ( item, i ) =>
			i === index ? { ...item, [ key ]: value } : item
		);
		setAttributes( { socialProofItems: updated } );
	}

	function removeSocialProofItem( index ) {
		setAttributes( { socialProofItems: socialProofItems.filter( ( _, i ) => i !== index ) } );
	}

	function addSocialProofItem() {
		const id = `sp-${ Date.now() }`;
		setAttributes( {
			socialProofItems: [
				...socialProofItems,
				{
					id,
					iconType: 'emoji',
					icon: '⭐',
					iconImageUrl: '',
					iconImageId: 0,
					count: '0',
					label: 'Label',
					accentColor: '#171717',
				},
			],
		} );
	}

	// ── Freemius API fetch ─────────────────────────────────────────────────────

	const [ fetchState, setFetchState ] = useState( { loading: false, error: null, success: false } );

	async function fetchFromFreemius() {
		if ( ! selectedPlugin?.hasApiToken ) {
			setFetchState( {
				loading: false,
				error: __( 'API Bearer Token not configured for the selected plugin. Go to Settings → LPB Settings → Freemius and save your token first.', 'landing-page-blocks' ),
				success: false,
			} );
			return;
		}
		if ( ! freemiusPlanId ) {
			setFetchState( { loading: false, error: __( 'Plan ID is required. Enter it below or load from global settings.', 'landing-page-blocks' ), success: false } );
			return;
		}
		setFetchState( { loading: true, error: null, success: false } );
		try {
			// API token stays server-side — JS only sends plan_id.
			const nonce = encodeURIComponent( window.lpbData?.nonce || '' );
			const data = await apiFetch( {
				path: `/lpb/v1/freemius-pricing?_wpnonce=${ nonce }`,
				method: 'POST',
				data: { plan_id: freemiusPlanId, plugin_index: Math.max( 0, freemiusPluginIndex ) },
			} );

			const rows = ( data?.pricing || [] )
				.filter( ( r ) => ! r.is_hidden )
				.filter( ( r ) => ! r.currency || ! freemiusCurrency || r.currency.toLowerCase() === freemiusCurrency.toLowerCase() )
				.sort( ( a, b ) => {
					if ( a.licenses === null ) return 1;
					if ( b.licenses === null ) return -1;
					return Number( a.licenses ) - Number( b.licenses );
				} );

			if ( ! rows.length ) {
				setFetchState( { loading: false, error: __( 'No pricing rows returned.', 'landing-page-blocks' ), success: false } );
				return;
			}

			const fmt = ( price ) => price != null ? '$' + Number( price ).toFixed( 2 ) : '';
			const planName = ( lic ) => {
				if ( lic === null ) return 'Agency';
				if ( lic === 1 )    return 'Starter';
				if ( lic === 5 )    return 'Small Business';
				if ( lic === 10 )   return 'Enterprise';
				return lic + ' Sites';
			};
			const licText = ( lic ) => lic === null ? 'unlimited sites' : lic === 1 ? '1 site' : lic + ' sites';

			const updatedPlans = rows.slice( 0, 4 ).map( ( row, i ) => {
				const existing = plans[ i ] || {};
				const lic = row.licenses === null ? null : Number( row.licenses );
				// Always derive name and features from live API data so
				// re-fetching corrects any stale values from a previous fetch.
				return {
					id:                       existing.id || `plan-${ Date.now() }-${ i }`,
					name:                     planName( lic ),
					description:              existing.description || '',
					badge:                    existing.badge || '',
					badgeColor:               existing.badgeColor || '#0070f3',
					isFeatured:               existing.isFeatured || false,
					annualPrice:              fmt( row.annual_price ),
					monthlyPrice:             fmt( row.monthly_price ),
					lifetimePrice:            fmt( row.lifetime_price ),
					annualPeriodLabel:        'Per Year',
					monthlyPeriodLabel:       'Per Month',
					lifetimePeriodLabel:      'One-Time',
					originalAnnualPrice:      existing.originalAnnualPrice || '',
					originalMonthlyPrice:     existing.originalMonthlyPrice || '',
					originalLifetimePrice:    existing.originalLifetimePrice || '',
					ctaText:                  existing.ctaText || 'Buy Now',
					freemiusAnnualPricingId:  row.annual_price   != null ? String( row.id ) : '',
					freemiusMonthlyPricingId: row.monthly_price  != null ? String( row.id ) : '',
					freemiusLifetimePricingId:row.lifetime_price != null ? String( row.id ) : '',
					freemiusLicenses:         lic === null ? 9999 : lic,
					features: [
						'License for ' + licText( lic ),
						row.annual_price   != null ? '1 year of free updates' : 'Lifetime free updates',
						row.annual_price   != null ? '1 year of support'      : 'Lifetime support',
						'All Pro features',
					],
				};
			} );

			const hasMonthly  = rows.some( ( r ) => r.monthly_price  != null );
			const hasLifetime = rows.some( ( r ) => r.lifetime_price != null );
			setAttributes( {
				plans:        updatedPlans,
				showMonthly:  hasMonthly,
				showLifetime: hasLifetime,
			} );
			setFetchState( { loading: false, error: null, success: true } );
			setTimeout( () => setFetchState( ( s ) => ( { ...s, success: false } ) ), 4000 );
		} catch ( err ) {
			setFetchState( { loading: false, error: err?.message || __( 'Failed to fetch pricing.', 'landing-page-blocks' ), success: false } );
		}
	}

	// Build enabled cycle options for SelectControl
	const defaultCycleOptions = enabledCycles.map( ( c ) => ( { label: c.label, value: c.key } ) );

	// ── Inspector Controls ─────────────────────────────────────────────────────

	return (
		<>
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
				{ /* Section Header */ }
				<PanelBody title={ __( 'Section Header', 'landing-page-blocks' ) } initialOpen={ true }>
					<ToggleControl
						label={ __( 'Show eyebrow label', 'landing-page-blocks' ) }
						checked={ sectionEyebrowShow }
						onChange={ ( val ) => setAttributes( { sectionEyebrowShow: val } ) }
						__nextHasNoMarginBottom
					/>
					{ sectionEyebrowShow && (
						<TextControl
							label={ __( 'Eyebrow text', 'landing-page-blocks' ) }
							value={ sectionEyebrow }
							onChange={ ( val ) => setAttributes( { sectionEyebrow: val } ) }
							__next40pxDefaultSize
							__nextHasNoMarginBottom
						/>
					) }
					<SelectControl
						label={ __( 'Heading level', 'landing-page-blocks' ) }
						value={ sectionHeadingLevel }
						options={ [
							{ label: 'H2', value: 'h2' },
							{ label: 'H3', value: 'h3' },
						] }
						onChange={ ( val ) => setAttributes( { sectionHeadingLevel: val } ) }
						__next40pxDefaultSize
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				{ /* Social Proof */ }
				<PanelBody title={ __( 'Social Proof', 'landing-page-blocks' ) } initialOpen={ false }>
					<ToggleControl
						label={ __( 'Show social proof strip', 'landing-page-blocks' ) }
						checked={ socialProofShow }
						onChange={ ( val ) => setAttributes( { socialProofShow: val } ) }
						__nextHasNoMarginBottom
					/>
					{ socialProofShow && (
						<>
							{ socialProofItems.map( ( item, index ) => (
								<PanelBody
									key={ item.id || index }
									title={ `${ __( 'Item', 'landing-page-blocks' ) } ${ index + 1 }` }
									initialOpen={ false }
								>
									<SelectControl
										label={ __( 'Icon type', 'landing-page-blocks' ) }
										value={ item.iconType }
										options={ [
											{ label: __( 'Emoji', 'landing-page-blocks' ), value: 'emoji' },
											{ label: __( 'Image', 'landing-page-blocks' ), value: 'image' },
										] }
										onChange={ ( val ) => updateSocialProofItem( index, 'iconType', val ) }
										__next40pxDefaultSize
										__nextHasNoMarginBottom
									/>
									{ item.iconType === 'emoji' ? (
										<TextControl
											label={ __( 'Emoji', 'landing-page-blocks' ) }
											value={ item.icon }
											onChange={ ( val ) => updateSocialProofItem( index, 'icon', val ) }
											__next40pxDefaultSize
											__nextHasNoMarginBottom
										/>
									) : (
										<MediaUploadCheck>
											<MediaUpload
												onSelect={ ( media ) =>
													updateSocialProofItem( index, 'iconImageUrl', media.url ) &&
													updateSocialProofItem( index, 'iconImageId', media.id )
												}
												allowedTypes={ [ 'image' ] }
												value={ item.iconImageId }
												render={ ( { open } ) => (
													<Button onClick={ open } variant="secondary" __next40pxDefaultSize>
														{ item.iconImageUrl
															? __( 'Replace image', 'landing-page-blocks' )
															: __( 'Upload image', 'landing-page-blocks' ) }
													</Button>
												) }
											/>
										</MediaUploadCheck>
									) }
									<TextControl
										label={ __( 'Count / stat', 'landing-page-blocks' ) }
										value={ item.count }
										onChange={ ( val ) => updateSocialProofItem( index, 'count', val ) }
										__next40pxDefaultSize
										__nextHasNoMarginBottom
									/>
									<TextControl
										label={ __( 'Label', 'landing-page-blocks' ) }
										value={ item.label }
										onChange={ ( val ) => updateSocialProofItem( index, 'label', val ) }
										__next40pxDefaultSize
										__nextHasNoMarginBottom
									/>
									<BaseControl label={ __( 'Accent color', 'landing-page-blocks' ) }>
										<ColorPalette
											value={ item.accentColor }
											onChange={ ( val ) => updateSocialProofItem( index, 'accentColor', val ) }
											clearable={ false }
										/>
									</BaseControl>
									<Button
										variant="link"
										isDestructive
										onClick={ () => removeSocialProofItem( index ) }
									>
										{ __( 'Remove item', 'landing-page-blocks' ) }
									</Button>
								</PanelBody>
							) ) }
							<Button variant="secondary" onClick={ addSocialProofItem } style={ { marginTop: '8px' } }>
								{ __( '+ Add social proof item', 'landing-page-blocks' ) }
							</Button>
						</>
					) }
				</PanelBody>

				{ /* Billing Cycles */ }
				<PanelBody title={ __( 'Billing Cycles', 'landing-page-blocks' ) } initialOpen={ false }>
					<ToggleControl
						label={ __( 'Annual', 'landing-page-blocks' ) }
						checked={ showAnnual }
						onChange={ ( val ) => setAttributes( { showAnnual: val } ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Monthly', 'landing-page-blocks' ) }
						checked={ showMonthly }
						onChange={ ( val ) => setAttributes( { showMonthly: val } ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Lifetime', 'landing-page-blocks' ) }
						checked={ showLifetime }
						onChange={ ( val ) => setAttributes( { showLifetime: val } ) }
						__nextHasNoMarginBottom
					/>
					{ defaultCycleOptions.length > 0 && (
						<SelectControl
							label={ __( 'Default cycle', 'landing-page-blocks' ) }
							value={ defaultCycle }
							options={ defaultCycleOptions }
							onChange={ ( val ) => setAttributes( { defaultCycle: val } ) }
							__next40pxDefaultSize
							__nextHasNoMarginBottom
						/>
					) }
				</PanelBody>

				{ /* Freemius Settings */ }
				<PanelBody title={ __( 'Freemius Settings', 'landing-page-blocks' ) } initialOpen={ false }>

					{ /* Plugin selector */ }
					{ freemiusPlugins.length > 0 ? (
						<SelectControl
							label={ __( 'Plugin', 'landing-page-blocks' ) }
							help={ __( 'Select a plugin to load its Freemius credentials.', 'landing-page-blocks' ) }
							value={ String( freemiusPluginIndex ) }
							options={ [
								{ label: __( '— Select plugin —', 'landing-page-blocks' ), value: '-1' },
								...freemiusPlugins.map( ( p, i ) => ( {
									label: p.name || `Plugin ${ i + 1 }`,
									value: String( i ),
								} ) ),
							] }
							onChange={ ( val ) => loadPlugin( parseInt( val, 10 ) ) }
							__next40pxDefaultSize
							__nextHasNoMarginBottom
						/>
					) : (
						settingsUrl && (
							<p style={ { fontSize: '11px', color: '#d63638', marginBottom: '8px' } }>
								{ __( 'No plugins configured. ', 'landing-page-blocks' ) }
								<a href={ settingsUrl } target="_blank" rel="noreferrer">
									{ __( 'Open LPB Settings → Freemius →', 'landing-page-blocks' ) }
								</a>
							</p>
						)
					) }

					{ /* API token status for the selected plugin */ }
					{ freemiusPlugins.length > 0 && (
						<div style={ { background: '#f6f7f7', border: '1px solid #dcdcde', borderRadius: '4px', padding: '10px 12px', margin: '12px 0', fontSize: '12px' } }>
							{ selectedPlugin?.hasApiToken ? (
								<span style={ { color: '#00a32a' } }>
									&#10003; { __( 'API Bearer Token configured.', 'landing-page-blocks' ) }
								</span>
							) : (
								<span style={ { color: '#d63638' } }>
									&#9888; { __( 'API Bearer Token not set for this plugin. ', 'landing-page-blocks' ) }
									{ settingsUrl && (
										<a href={ settingsUrl } target="_blank" rel="noreferrer">
											{ __( 'Open LPB Settings → Freemius →', 'landing-page-blocks' ) }
										</a>
									) }
								</span>
							) }
						</div>
					) }

					<TextControl
						label={ __( 'Plugin (Addon) ID', 'landing-page-blocks' ) }
						help={ __( 'Dashboard → Plugin → Settings → Plugin ID.', 'landing-page-blocks' ) }
						value={ freemiusPluginId }
						onChange={ ( val ) => setAttributes( { freemiusPluginId: val } ) }
						__next40pxDefaultSize
						__nextHasNoMarginBottom
					/>
					<TextControl
						label={ __( 'Public Key', 'landing-page-blocks' ) }
						placeholder="pk_…"
						value={ freemiusPublicKey }
						onChange={ ( val ) => setAttributes( { freemiusPublicKey: val } ) }
						__next40pxDefaultSize
						__nextHasNoMarginBottom
					/>
					<TextControl
						label={ __( 'Plan ID', 'landing-page-blocks' ) }
						help={ __( 'All licence tiers of your Pro plan share one Plan ID.', 'landing-page-blocks' ) }
						value={ freemiusPlanId }
						onChange={ ( val ) => setAttributes( { freemiusPlanId: val } ) }
						__next40pxDefaultSize
						__nextHasNoMarginBottom
					/>
					<Button
						variant="primary"
						isBusy={ fetchState.loading }
						disabled={ fetchState.loading }
						onClick={ fetchFromFreemius }
						style={ { marginTop: '8px', width: '100%', justifyContent: 'center' } }
						__next40pxDefaultSize
					>
						{ fetchState.loading
							? __( 'Fetching…', 'landing-page-blocks' )
							: __( 'Fetch prices from Freemius', 'landing-page-blocks' ) }
					</Button>
					{ fetchState.success && (
						<p style={ { color: '#0070f3', fontSize: '12px', margin: '6px 0 0' } }>
							{ __( '✓ Prices and pricing IDs updated.', 'landing-page-blocks' ) }
						</p>
					) }
					{ fetchState.error && (
						<p style={ { color: '#ee0000', fontSize: '12px', margin: '6px 0 0' } }>
							{ fetchState.error }
						</p>
					) }
					<SelectControl
						label={ __( 'Currency', 'landing-page-blocks' ) }
						value={ freemiusCurrency }
						options={ [
							{ label: 'USD ($)', value: 'usd' },
							{ label: 'EUR (€)', value: 'eur' },
							{ label: 'GBP (£)', value: 'gbp' },
						] }
						onChange={ ( val ) => setAttributes( { freemiusCurrency: val } ) }
						__next40pxDefaultSize
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Sandbox mode', 'landing-page-blocks' ) }
						checked={ freemiusSandbox }
						onChange={ ( val ) => setAttributes( { freemiusSandbox: val } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				{ /* Per-plan panels */ }
				{ plans.map( ( plan, planIndex ) => (
					<PanelBody
						key={ plan.id }
						title={ `${ __( 'Plan', 'landing-page-blocks' ) } ${ planIndex + 1 } — ${ plan.name }` }
						initialOpen={ false }
					>
						<TextControl
							label={ __( 'Name', 'landing-page-blocks' ) }
							value={ plan.name }
							onChange={ ( val ) => updatePlan( planIndex, 'name', val ) }
							__next40pxDefaultSize
							__nextHasNoMarginBottom
						/>
						<TextControl
							label={ __( 'Description', 'landing-page-blocks' ) }
							value={ plan.description }
							onChange={ ( val ) => updatePlan( planIndex, 'description', val ) }
							__next40pxDefaultSize
							__nextHasNoMarginBottom
						/>
						<TextControl
							label={ __( 'Badge text', 'landing-page-blocks' ) }
							value={ plan.badge }
							onChange={ ( val ) => updatePlan( planIndex, 'badge', val ) }
							__next40pxDefaultSize
							__nextHasNoMarginBottom
						/>
						<BaseControl label={ __( 'Badge color', 'landing-page-blocks' ) }>
							<ColorPalette
								value={ plan.badgeColor }
								onChange={ ( val ) => updatePlan( planIndex, 'badgeColor', val || '#0070f3' ) }
								clearable={ false }
							/>
						</BaseControl>
						<ToggleControl
							label={ __( 'Featured plan', 'landing-page-blocks' ) }
							checked={ !! plan.isFeatured }
							onChange={ ( val ) => updatePlan( planIndex, 'isFeatured', val ) }
							__nextHasNoMarginBottom
						/>

						{ /* Pricing */ }
						{ showAnnual && (
							<>
								<TextControl
									label={ __( 'Annual price', 'landing-page-blocks' ) }
									value={ plan.annualPrice }
									onChange={ ( val ) => updatePlan( planIndex, 'annualPrice', val ) }
									__next40pxDefaultSize
									__nextHasNoMarginBottom
								/>
								<TextControl
									label={ __( 'Annual period label', 'landing-page-blocks' ) }
									value={ plan.annualPeriodLabel }
									onChange={ ( val ) => updatePlan( planIndex, 'annualPeriodLabel', val ) }
									__next40pxDefaultSize
									__nextHasNoMarginBottom
								/>
								<TextControl
									label={ __( 'Original annual price (strikethrough)', 'landing-page-blocks' ) }
									value={ plan.originalAnnualPrice }
									onChange={ ( val ) => updatePlan( planIndex, 'originalAnnualPrice', val ) }
									__next40pxDefaultSize
									__nextHasNoMarginBottom
								/>
							</>
						) }
						{ showMonthly && (
							<>
								<TextControl
									label={ __( 'Monthly price', 'landing-page-blocks' ) }
									value={ plan.monthlyPrice }
									onChange={ ( val ) => updatePlan( planIndex, 'monthlyPrice', val ) }
									__next40pxDefaultSize
									__nextHasNoMarginBottom
								/>
								<TextControl
									label={ __( 'Monthly period label', 'landing-page-blocks' ) }
									value={ plan.monthlyPeriodLabel }
									onChange={ ( val ) => updatePlan( planIndex, 'monthlyPeriodLabel', val ) }
									__next40pxDefaultSize
									__nextHasNoMarginBottom
								/>
								<TextControl
									label={ __( 'Original monthly price (strikethrough)', 'landing-page-blocks' ) }
									value={ plan.originalMonthlyPrice }
									onChange={ ( val ) => updatePlan( planIndex, 'originalMonthlyPrice', val ) }
									__next40pxDefaultSize
									__nextHasNoMarginBottom
								/>
							</>
						) }
						{ showLifetime && (
							<>
								<TextControl
									label={ __( 'Lifetime price', 'landing-page-blocks' ) }
									value={ plan.lifetimePrice }
									onChange={ ( val ) => updatePlan( planIndex, 'lifetimePrice', val ) }
									__next40pxDefaultSize
									__nextHasNoMarginBottom
								/>
								<TextControl
									label={ __( 'Lifetime period label', 'landing-page-blocks' ) }
									value={ plan.lifetimePeriodLabel }
									onChange={ ( val ) => updatePlan( planIndex, 'lifetimePeriodLabel', val ) }
									__next40pxDefaultSize
									__nextHasNoMarginBottom
								/>
								<TextControl
									label={ __( 'Original lifetime price (strikethrough)', 'landing-page-blocks' ) }
									value={ plan.originalLifetimePrice }
									onChange={ ( val ) => updatePlan( planIndex, 'originalLifetimePrice', val ) }
									__next40pxDefaultSize
									__nextHasNoMarginBottom
								/>
							</>
						) }

						<TextControl
							label={ __( 'CTA button text', 'landing-page-blocks' ) }
							value={ plan.ctaText }
							onChange={ ( val ) => updatePlan( planIndex, 'ctaText', val ) }
							__next40pxDefaultSize
							__nextHasNoMarginBottom
						/>

						{ /* Freemius pricing-row IDs (auto-filled by "Fetch prices" or set manually) */ }
						<p style={ { fontSize: '11px', color: '#888', margin: '8px 0 4px' } }>
							{ __( 'Pricing-row IDs — auto-filled by "Fetch prices from Freemius" or enter manually from your Freemius Dashboard → Plan → Pricing.', 'landing-page-blocks' ) }
						</p>
						{ showAnnual && (
							<TextControl
								label={ __( 'Annual pricing ID', 'landing-page-blocks' ) }
								value={ plan.freemiusAnnualPricingId || '' }
								onChange={ ( val ) => updatePlan( planIndex, 'freemiusAnnualPricingId', val ) }
								__next40pxDefaultSize
								__nextHasNoMarginBottom
							/>
						) }
						{ showMonthly && (
							<TextControl
								label={ __( 'Monthly pricing ID', 'landing-page-blocks' ) }
								value={ plan.freemiusMonthlyPricingId || '' }
								onChange={ ( val ) => updatePlan( planIndex, 'freemiusMonthlyPricingId', val ) }
								__next40pxDefaultSize
								__nextHasNoMarginBottom
							/>
						) }
						{ showLifetime && (
							<TextControl
								label={ __( 'Lifetime pricing ID', 'landing-page-blocks' ) }
								value={ plan.freemiusLifetimePricingId || '' }
								onChange={ ( val ) => updatePlan( planIndex, 'freemiusLifetimePricingId', val ) }
								__next40pxDefaultSize
								__nextHasNoMarginBottom
							/>
						) }
						<RangeControl
							label={ __( 'Licences', 'landing-page-blocks' ) }
							value={ plan.freemiusLicenses || 1 }
							min={ 1 }
							max={ 100 }
							onChange={ ( val ) => updatePlan( planIndex, 'freemiusLicenses', val ) }
							__nextHasNoMarginBottom
						/>

						{ /* Features */ }
						<BaseControl label={ __( 'Features', 'landing-page-blocks' ) }>
							{ ( plan.features || [] ).map( ( feature, fi ) => (
								<div key={ fi } style={ { display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'center' } }>
									<TextControl
										value={ feature }
										onChange={ ( val ) => updatePlanFeature( planIndex, fi, val ) }
										style={ { flex: 1, margin: 0 } }
										__next40pxDefaultSize
										__nextHasNoMarginBottom
									/>
									<Button
										variant="tertiary"
										isDestructive
										onClick={ () => removePlanFeature( planIndex, fi ) }
										style={ { flexShrink: 0 } }
									>
										✕
									</Button>
								</div>
							) ) }
							<Button variant="secondary" onClick={ () => addPlanFeature( planIndex ) }>
								{ __( '+ Add feature', 'landing-page-blocks' ) }
							</Button>
						</BaseControl>

						{ plans.length > 1 && (
							<Button
								variant="link"
								isDestructive
								onClick={ () => removePlan( planIndex ) }
								style={ { marginTop: '8px' } }
							>
								{ __( '✕ Remove plan', 'landing-page-blocks' ) }
							</Button>
						) }
					</PanelBody>
				) ) }

				<div style={ { padding: '0 16px 16px' } }>
					<Button
						variant="secondary"
						onClick={ addPlan }
						disabled={ plans.length >= 4 }
					>
						{ __( '+ Add plan', 'landing-page-blocks' ) }
					</Button>
				</div>
			</InspectorControls>

			{ /* ── Styles tab ── */ }
			<InspectorControls group="styles">
				<PanelBody title={ __( 'Heading', 'landing-page-blocks' ) } initialOpen={ true }>
					<BaseControl label={ __( 'Color', 'landing-page-blocks' ) }>
						<ColorPalette
							value={ headingColor }
							onChange={ ( val ) => setAttributes( { headingColor: val || '#171717' } ) }
							clearable={ false }
						/>
					</BaseControl>
				</PanelBody>

				<PanelBody title={ __( 'Description', 'landing-page-blocks' ) } initialOpen={ false }>
					<BaseControl label={ __( 'Color', 'landing-page-blocks' ) }>
						<ColorPalette
							value={ descriptionColor }
							onChange={ ( val ) => setAttributes( { descriptionColor: val || '#4d4d4d' } ) }
							clearable={ false }
						/>
					</BaseControl>
				</PanelBody>

				<PanelBody title={ __( 'Section Background', 'landing-page-blocks' ) } initialOpen={ false }>
					<BaseControl label={ __( 'Background color', 'landing-page-blocks' ) }>
						<ColorPalette
							value={ solidBgColor }
							onChange={ ( val ) => setAttributes( { solidBgColor: val || '#fafafa' } ) }
							clearable={ false }
						/>
					</BaseControl>
				</PanelBody>

				<PanelBody title={ __( 'Card Colors', 'landing-page-blocks' ) } initialOpen={ false }>
					<BaseControl label={ __( 'Card background', 'landing-page-blocks' ) }>
						<ColorPalette
							value={ cardBgColor }
							onChange={ ( val ) => setAttributes( { cardBgColor: val || '#ffffff' } ) }
							clearable={ false }
						/>
					</BaseControl>
					<BaseControl label={ __( 'Featured card background', 'landing-page-blocks' ) }>
						<ColorPalette
							value={ featuredCardBgColor }
							onChange={ ( val ) => setAttributes( { featuredCardBgColor: val || '#171717' } ) }
							clearable={ false }
						/>
					</BaseControl>
					<BaseControl label={ __( 'Featured card text', 'landing-page-blocks' ) }>
						<ColorPalette
							value={ featuredCardTextColor }
							onChange={ ( val ) => setAttributes( { featuredCardTextColor: val || '#ffffff' } ) }
							clearable={ false }
						/>
					</BaseControl>
					<BaseControl label={ __( 'CTA background', 'landing-page-blocks' ) }>
						<ColorPalette
							value={ ctaBgColor }
							onChange={ ( val ) => setAttributes( { ctaBgColor: val || '#171717' } ) }
							clearable={ false }
						/>
					</BaseControl>
					<BaseControl label={ __( 'CTA text', 'landing-page-blocks' ) }>
						<ColorPalette
							value={ ctaTextColor }
							onChange={ ( val ) => setAttributes( { ctaTextColor: val || '#ffffff' } ) }
							clearable={ false }
						/>
					</BaseControl>
					<BaseControl label={ __( 'Featured CTA background', 'landing-page-blocks' ) }>
						<ColorPalette
							value={ featuredCtaBgColor }
							onChange={ ( val ) => setAttributes( { featuredCtaBgColor: val || '#ffffff' } ) }
							clearable={ false }
						/>
					</BaseControl>
					<BaseControl label={ __( 'Featured CTA text', 'landing-page-blocks' ) }>
						<ColorPalette
							value={ featuredCtaTextColor }
							onChange={ ( val ) => setAttributes( { featuredCtaTextColor: val || '#171717' } ) }
							clearable={ false }
						/>
					</BaseControl>
					<BaseControl label={ __( 'Toggle active background', 'landing-page-blocks' ) }>
						<ColorPalette
							value={ toggleActiveBgColor }
							onChange={ ( val ) => setAttributes( { toggleActiveBgColor: val || '#171717' } ) }
							clearable={ false }
						/>
					</BaseControl>
					<BaseControl label={ __( 'Toggle active text', 'landing-page-blocks' ) }>
						<ColorPalette
							value={ toggleActiveTextColor }
							onChange={ ( val ) => setAttributes( { toggleActiveTextColor: val || '#ffffff' } ) }
							clearable={ false }
						/>
					</BaseControl>
				</PanelBody>

				<PanelBody title={ __( 'Section Padding', 'landing-page-blocks' ) } initialOpen={ false }>
					<RangeControl
						label={ __( 'Padding top (px)', 'landing-page-blocks' ) }
						value={ paddingTop }
						min={ 0 }
						max={ 300 }
						onChange={ ( val ) => setAttributes( { paddingTop: val } ) }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Padding bottom (px)', 'landing-page-blocks' ) }
						value={ paddingBottom }
						min={ 0 }
						max={ 300 }
						onChange={ ( val ) => setAttributes( { paddingBottom: val } ) }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Padding left (px)', 'landing-page-blocks' ) }
						value={ paddingLeft }
						min={ 0 }
						max={ 300 }
						onChange={ ( val ) => setAttributes( { paddingLeft: val } ) }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Padding right (px)', 'landing-page-blocks' ) }
						value={ paddingRight }
						min={ 0 }
						max={ 300 }
						onChange={ ( val ) => setAttributes( { paddingRight: val } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</InspectorControls>

			{ /* ── Block preview ── */ }
			<section { ...blockProps } style={ sectionStyle }>
				{ /* Section header */ }
				<div className="lpb-pricing__header">
					{ sectionEyebrowShow && sectionEyebrow && (
						<span className="lpb-pricing__eyebrow">{ sectionEyebrow }</span>
					) }
					<RichText
						tagName={ sectionHeadingLevel }
						className="lpb-pricing__heading"
						value={ sectionHeading }
						onChange={ ( val ) => setAttributes( { sectionHeading: val } ) }
						allowedFormats={ [] }
						placeholder={ __( 'Your pricing headline.', 'landing-page-blocks' ) }
						style={ { color: headingColor } }
					/>
					<RichText
						tagName="p"
						className="lpb-pricing__description"
						value={ sectionDescription }
						onChange={ ( val ) => setAttributes( { sectionDescription: val } ) }
						allowedFormats={ [ 'core/bold', 'core/italic' ] }
						placeholder={ __( 'Description…', 'landing-page-blocks' ) }
						style={ { color: descriptionColor } }
					/>
				</div>

				{ /* Social proof */ }
				{ socialProofShow && socialProofItems && socialProofItems.length > 0 && (
					<div className="lpb-pricing__social-proof">
						{ socialProofItems.map( ( item, index ) => (
							<Fragment key={ item.id || index }>
								{ index > 0 && (
									<span className="lpb-pricing__sp-divider" aria-hidden="true" />
								) }
								<div className="lpb-pricing__sp-item">
									{ item.iconType === 'image' && item.iconImageUrl ? (
										<img
											src={ item.iconImageUrl }
											className="lpb-pricing__sp-icon-img"
											alt=""
											aria-hidden="true"
										/>
									) : (
										<span
											className="lpb-pricing__sp-icon"
											style={ { color: item.accentColor } }
											aria-hidden="true"
										>
											{ item.icon }
										</span>
									) }
									<div className="lpb-pricing__sp-content">
										<span
											className="lpb-pricing__sp-count"
											style={ { color: item.accentColor } }
										>
											{ item.count }
										</span>
										<span className="lpb-pricing__sp-label">
											{ item.label }
										</span>
									</div>
								</div>
							</Fragment>
						) ) }
					</div>
				) }

				{ /* Billing toggle (display only in editor) */ }
				{ showToggle && (
					<div className="lpb-pricing__toggle" role="group" aria-label={ __( 'Billing cycle', 'landing-page-blocks' ) }>
						{ enabledCycles.map( ( cycle ) => {
							const isActive = cycle.key === defaultCycle;
							return (
								<button
									key={ cycle.key }
									type="button"
									className={ `lpb-pricing__toggle-btn${ isActive ? ' is-active' : '' }` }
									style={ isActive
										? { background: toggleActiveBgColor, color: toggleActiveTextColor }
										: undefined
									}
								>
									{ cycle.label }
								</button>
							);
						} ) }
					</div>
				) }

				{ /* Plans grid */ }
				<div className={ `lpb-pricing__grid lpb-pricing__grid--${ plans.length }` }>
					{ plans.map( ( plan ) => {
						const isFeatured  = !! plan.isFeatured;
						const cardBg      = isFeatured ? featuredCardBgColor : cardBgColor;
						const cardColor   = isFeatured ? featuredCardTextColor : undefined;
						const btnBg       = isFeatured ? featuredCtaBgColor : ctaBgColor;
						const btnColor    = isFeatured ? featuredCtaTextColor : ctaTextColor;

						const currentPrice  = getPlanPrice( plan, defaultCycle );
						const currentPeriod = getPlanPeriod( plan, defaultCycle );
						const currentOrig   = getPlanOriginalPrice( plan, defaultCycle );

						return (
							<div
								key={ plan.id }
								className={ `lpb-pricing__card${ isFeatured ? ' lpb-pricing__card--featured' : '' }` }
								style={ { background: cardBg, color: cardColor } }
							>
								{ plan.badge && (
									<div
										className="lpb-pricing__badge"
										style={ { background: plan.badgeColor } }
									>
										{ plan.badge }
									</div>
								) }

								<div className="lpb-pricing__plan-name">{ plan.name }</div>

								{ plan.description && (
									<div className="lpb-pricing__plan-desc">{ plan.description }</div>
								) }

								<div className="lpb-pricing__price-block">
									{ currentOrig && (
										<div className="lpb-pricing__original-price">
											{ currentOrig }
										</div>
									) }
									<div className="lpb-pricing__price">{ currentPrice }</div>
									<div className="lpb-pricing__period">{ currentPeriod }</div>
								</div>

								<div
									className="lpb-pricing__cta"
									style={ { background: btnBg, color: btnColor } }
								>
									{ plan.ctaText }
								</div>

								{ plan.features && plan.features.length > 0 && (
									<ul className="lpb-pricing__features">
										{ plan.features.map( ( feature, fi ) => (
											<li key={ fi } className="lpb-pricing__feature">
												<span className="lpb-pricing__feature-icon" aria-hidden="true">
													<CheckIcon />
												</span>
												<span>{ feature }</span>
											</li>
										) ) }
									</ul>
								) }
							</div>
						);
					} ) }
				</div>
			</section>
		</>
	);
}
