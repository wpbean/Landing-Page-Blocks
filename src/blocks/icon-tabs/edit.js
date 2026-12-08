import { useState, useRef } from '@wordpress/element';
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

const DragGripIcon = () => (
	<svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
		<circle cx="2.5" cy="3"  r="1.5"/>
		<circle cx="7.5" cy="3"  r="1.5"/>
		<circle cx="2.5" cy="8"  r="1.5"/>
		<circle cx="7.5" cy="8"  r="1.5"/>
		<circle cx="2.5" cy="13" r="1.5"/>
		<circle cx="7.5" cy="13" r="1.5"/>
	</svg>
);

const ImageUploadPlaceholderIcon = () => (
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" xmlns="http://www.w3.org/2000/svg" width="32" height="32">
		<rect x="3" y="3" width="18" height="18" rx="2"/>
		<circle cx="8.5" cy="8.5" r="1.5"/>
		<polyline points="21 15 16 10 5 21"/>
	</svg>
);

export default function Edit( { attributes, setAttributes } ) {
	const [ activeTab,     setActiveTab     ] = useState( 0 );
	const [ dragIndex,     setDragIndex     ] = useState( null );
	const [ dragOverIndex, setDragOverIndex ] = useState( null );
	const navRef = useRef( null );

	const {
		sectionId,
		sectionTitleShow, sectionTitle, sectionTitleColor,
		sectionDescShow, sectionDesc, sectionDescColor,
		sectionBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		tabNavStyle,
		tabNavBgColor, activeTabBgColor, activeTabShadow, tabIconSize,
		textTabBorderColor, textTabBorderHoverColor, textTabBorderActiveColor,
		tabNavItemMinWidth, tabNavRows, tabNavGap, tabNavPadding,
		tabImageBrowserMockup, tabImageLightbox,
		tabs,
		ctaShow, ctaSize, ctaShadow, ctaBorderStyle, ctaText, ctaUrl, ctaNewTab, ctaNofollow,
		ctaBgColor, ctaTextColor, ctaBorderColor, ctaRadius, ctaArrow,
	} = attributes;

	// ── Data helpers ─────────────────────────────────────────────────────────
	function updateTab( index, key, value ) {
		setAttributes( {
			tabs: tabs.map( ( tab, i ) => i === index ? { ...tab, [ key ]: value } : tab ),
		} );
	}

	function updateTabIcon( index, url, id ) {
		setAttributes( {
			tabs: tabs.map( ( tab, i ) =>
				i === index ? { ...tab, iconImageUrl: url, iconImageId: id } : tab
			),
		} );
	}

	function updateTabImage( index, url, id, alt ) {
		setAttributes( {
			tabs: tabs.map( ( tab, i ) =>
				i === index ? { ...tab, imageUrl: url, imageId: id, imageAlt: alt } : tab
			),
		} );
	}

	function addTab() {
		const newTabs = [
			...tabs,
			{
				id:            `tab-${ Date.now() }`,
				iconImageUrl:  '',
				iconImageId:   0,
				label:         'New Tab',
				contentLayout: 'side-by-side',
				heading:       'New Section.',
				body:          'Add your content here.',
				bullets:       [],
				imageUrl:      '',
				imageId:       0,
				imageAlt:      '',
			},
		];
		setAttributes( { tabs: newTabs } );
		setActiveTab( newTabs.length - 1 );
	}

	function duplicateTab( index ) {
		const copy     = { ...tabs[ index ], id: `tab-${ Date.now() }` };
		const newTabs  = [ ...tabs ];
		newTabs.splice( index + 1, 0, copy );
		setAttributes( { tabs: newTabs } );
		setActiveTab( index + 1 );
	}

	function removeTab( index ) {
		const newTabs = tabs.filter( ( _, i ) => i !== index );
		setAttributes( { tabs: newTabs } );
		setActiveTab( Math.max( 0, Math.min( activeTab, newTabs.length - 1 ) ) );
	}

	function updateBullet( tabIndex, bulletIndex, value ) {
		const newBullets = [ ...( tabs[ tabIndex ].bullets || [] ) ];
		newBullets[ bulletIndex ] = value;
		updateTab( tabIndex, 'bullets', newBullets );
	}

	function addBullet( tabIndex ) {
		updateTab( tabIndex, 'bullets', [ ...( tabs[ tabIndex ].bullets || [] ), '' ] );
	}

	function removeBullet( tabIndex, bulletIndex ) {
		updateTab( tabIndex, 'bullets', tabs[ tabIndex ].bullets.filter( ( _, i ) => i !== bulletIndex ) );
	}

	// ── Drag & drop via pointer events ──────────────────────────────────────────
	// HTML5 drag API is blocked by Gutenberg's own block-drag system.
	// Pointer events bypass that conflict entirely.
	function handleGripPointerDown( e, fromIndex ) {
		e.preventDefault();
		e.stopPropagation();

		// Capture the DOM node immediately — React nullifies e.currentTarget
		// after this handler returns, so closures must use the captured ref.
		const handle = e.currentTarget;
		handle.setPointerCapture( e.pointerId );

		setDragIndex( fromIndex );
		setDragOverIndex( fromIndex );

		// Snapshot tabs + activeTab at drag-start (closures are stable).
		const tabsSnap   = tabs;
		const activeSnap = activeTab;

		function getHoveredIndex( clientX ) {
			const nav = navRef.current;
			if ( ! nav ) return null;
			const items = [ ...nav.querySelectorAll( '.lpb-icon-tabs__tab-item' ) ];
			for ( let i = 0; i < items.length; i++ ) {
				const r = items[ i ].getBoundingClientRect();
				if ( clientX >= r.left && clientX <= r.right ) return i;
			}
			return null;
		}

		function onPointerMove( moveEvt ) {
			const over = getHoveredIndex( moveEvt.clientX );
			if ( over !== null ) setDragOverIndex( over );
		}

		function onPointerUp( upEvt ) {
			handle.releasePointerCapture( upEvt.pointerId );
			handle.removeEventListener( 'pointermove', onPointerMove );
			handle.removeEventListener( 'pointerup',   onPointerUp );

			const toIndex = getHoveredIndex( upEvt.clientX );

			if ( toIndex !== null && toIndex !== fromIndex ) {
				const newTabs = [ ...tabsSnap ];
				const [ moved ] = newTabs.splice( fromIndex, 1 );
				newTabs.splice( toIndex, 0, moved );
				setAttributes( { tabs: newTabs } );

				let next = activeSnap;
				if      ( activeSnap === fromIndex )                         next = toIndex;
				else if ( fromIndex < activeSnap && toIndex >= activeSnap ) next = activeSnap - 1;
				else if ( fromIndex > activeSnap && toIndex <= activeSnap ) next = activeSnap + 1;
				setActiveTab( next );
			}

			setDragIndex( null );
			setDragOverIndex( null );
		}

		handle.addEventListener( 'pointermove', onPointerMove );
		handle.addEventListener( 'pointerup',   onPointerUp );
	}

	// ── Render ────────────────────────────────────────────────────────────────
	const blockProps = useBlockProps( {
		className: 'lpb-icon-tabs',
		style: buildSectionStyle( attributes ),
	} );

	const currentTab = tabs[ activeTab ] || tabs[ 0 ];
	const layout     = currentTab?.contentLayout || 'side-by-side';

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

				<PanelBody title={ __( 'Tab Navigation', 'landing-page-blocks' ) } initialOpen={ false }>
					<SelectControl
						label={ __( 'Tab style', 'landing-page-blocks' ) }
						value={ tabNavStyle }
						options={ [
							{ label: __( 'Icon + label', 'landing-page-blocks' ), value: 'icon' },
							{ label: __( 'Text only',    'landing-page-blocks' ), value: 'text' },
						] }
						onChange={ ( val ) => setAttributes( { tabNavStyle: val } ) }
						__nextHasNoMarginBottom
					/>
					<BaseControl label={ __( 'Nav bar background', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ tabNavBgColor }
							onChange={ ( val ) => setAttributes( { tabNavBgColor: val || '#fafafa' } ) }
						/>
					</BaseControl>
					<BaseControl label={ __( 'Active tab background', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ activeTabBgColor }
							onChange={ ( val ) => setAttributes( { activeTabBgColor: val || '#ffffff' } ) }
						/>
					</BaseControl>
					<SelectControl
						label={ __( 'Active tab shadow', 'landing-page-blocks' ) }
						value={ activeTabShadow }
						options={ [
							{ label: __( 'None',   'landing-page-blocks' ), value: 'none'   },
							{ label: __( 'Subtle', 'landing-page-blocks' ), value: 'subtle' },
							{ label: __( 'Medium', 'landing-page-blocks' ), value: 'medium' },
							{ label: __( 'Large',  'landing-page-blocks' ), value: 'large'  },
						] }
						onChange={ ( val ) => setAttributes( { activeTabShadow: val } ) }
						__nextHasNoMarginBottom
					/>
					{ tabNavStyle === 'text' && (
						<>
							<BaseControl label={ __( 'Tab border', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
								<ColorPalette
									value={ textTabBorderColor }
									onChange={ ( val ) => setAttributes( { textTabBorderColor: val || '#ebebeb' } ) }
								/>
							</BaseControl>
							<BaseControl label={ __( 'Tab border (hover)', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
								<ColorPalette
									value={ textTabBorderHoverColor }
									onChange={ ( val ) => setAttributes( { textTabBorderHoverColor: val || '#a1a1a1' } ) }
								/>
							</BaseControl>
							<BaseControl label={ __( 'Tab border (active)', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
								<ColorPalette
									value={ textTabBorderActiveColor }
									onChange={ ( val ) => setAttributes( { textTabBorderActiveColor: val || 'transparent' } ) }
									clearable
								/>
							</BaseControl>
						</>
					) }
					{ tabNavStyle !== 'text' && (
						<RangeControl
							label={ __( 'Icon size (px)', 'landing-page-blocks' ) }
							value={ tabIconSize }
							onChange={ ( val ) => setAttributes( { tabIconSize: val } ) }
							min={ 16 } max={ 150 }
							__nextHasNoMarginBottom
						/>
					) }
					<RangeControl
						label={ __( 'Item min-width (px)', 'landing-page-blocks' ) }
						value={ tabNavItemMinWidth }
						onChange={ ( val ) => setAttributes( { tabNavItemMinWidth: val } ) }
						min={ 60 } max={ 240 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Nav rows', 'landing-page-blocks' ) }
						value={ tabNavRows }
						onChange={ ( val ) => setAttributes( { tabNavRows: val } ) }
						min={ 1 } max={ 5 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Item gap (px)', 'landing-page-blocks' ) }
						value={ tabNavGap }
						onChange={ ( val ) => setAttributes( { tabNavGap: val } ) }
						min={ 0 } max={ 24 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Nav bar padding (px)', 'landing-page-blocks' ) }
						value={ tabNavPadding }
						onChange={ ( val ) => setAttributes( { tabNavPadding: val } ) }
						min={ 0 } max={ 32 }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Panel Images', 'landing-page-blocks' ) } initialOpen={ false }>
					<ToggleControl
						label={ __( 'Enable lightbox', 'landing-page-blocks' ) }
						help={ __( 'Opens the panel image full-screen when clicked on the frontend.', 'landing-page-blocks' ) }
						checked={ tabImageLightbox }
						onChange={ ( val ) => setAttributes( { tabImageLightbox: val } ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Browser mockup frame', 'landing-page-blocks' ) }
						help={ __( 'Wraps each tab image in a minimal browser chrome.', 'landing-page-blocks' ) }
						checked={ tabImageBrowserMockup }
						onChange={ ( val ) => setAttributes( { tabImageBrowserMockup: val } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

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

			{ /* ── Styles panel ── */ }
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

			{ /* ── Block canvas ── */ }
			<section { ...blockProps }>
				<div className="lpb-icon-tabs__inner">

					{ /* Section header */ }
					{ ( sectionTitleShow || sectionDescShow ) && (
						<div className="lpb-icon-tabs__header">
							{ sectionTitleShow && (
								<RichText
									tagName="h2"
									className="lpb-icon-tabs__heading"
									value={ sectionTitle }
									onChange={ ( val ) => setAttributes( { sectionTitle: val } ) }
									allowedFormats={ [ 'core/bold', 'core/italic' ] }
									placeholder={ __( 'Section title.', 'landing-page-blocks' ) }
									style={ { color: sectionTitleColor } }
								/>
							) }
							{ sectionDescShow && (
								<RichText
									tagName="p"
									className="lpb-icon-tabs__section-desc"
									value={ sectionDesc }
									onChange={ ( val ) => setAttributes( { sectionDesc: val } ) }
									allowedFormats={ [ 'core/bold', 'core/italic' ] }
									placeholder={ __( 'Section description…', 'landing-page-blocks' ) }
									style={ { color: sectionDescColor } }
								/>
							) }
						</div>
					) }

					{ /* ── Tab navigation ── */ }
					<div
						className={ `lpb-icon-tabs__nav lpb-icon-tabs__nav--editing${ tabNavStyle === 'text' ? ' lpb-icon-tabs__nav--text-only' : '' }${ dragIndex !== null ? ' is-reordering' : '' }` }
						role="tablist"
						ref={ navRef }
					>
						{ tabs.map( ( tab, index ) => (
							<div
								key={ tab.id || index }
								className={ [
									'lpb-icon-tabs__tab-item',
									dragIndex    === index                         ? 'is-dragging'  : '',
									dragOverIndex === index && dragIndex !== index ? 'is-drag-over' : '',
								].filter( Boolean ).join( ' ' ) }
							>
								{ /* Drag handle — pointer events, no HTML5 drag API */ }
								<span
									className="lpb-icon-tabs__drag-handle"
									onPointerDown={ ( e ) => handleGripPointerDown( e, index ) }
									title={ __( 'Drag to reorder', 'landing-page-blocks' ) }
								>
									<DragGripIcon />
								</span>

								{ /*
								 * Tab area — <div role="tab"> instead of <button>
								 * so we can nest interactive elements (input, remove btn)
								 * without invalid HTML.
								 */ }
								<div
									className={ `lpb-icon-tabs__tab${ index === activeTab ? ' lpb-icon-tabs__tab--active' : '' }` }
									role="tab"
									aria-selected={ index === activeTab }
									tabIndex={ index === activeTab ? 0 : -1 }
									onClick={ () => { if ( index !== activeTab ) setActiveTab( index ); } }
									onKeyDown={ ( e ) => {
										if ( ( e.key === 'Enter' || e.key === ' ' ) && index !== activeTab ) {
											setActiveTab( index );
										}
									} }
								>
									{ /* Icon — click to open media picker (only when already active). Hidden in text-only style. */ }
									{ tabNavStyle !== 'text' && (
										<MediaUploadCheck>
											<MediaUpload
												onSelect={ ( media ) => updateTabIcon( index, media.url, media.id ) }
												allowedTypes={ [ 'image' ] }
												value={ tab.iconImageId }
												render={ ( { open } ) => (
													<span
														className={ `lpb-icon-tabs__tab-icon-wrap${ ! tab.iconImageUrl ? ' lpb-icon-tabs__tab-icon-wrap--empty' : '' }` }
														onClick={ ( e ) => {
															e.stopPropagation();
															if ( index !== activeTab ) {
																setActiveTab( index );
															} else {
																open();
															}
														} }
														title={
															index !== activeTab
																? __( 'Click to select tab', 'landing-page-blocks' )
																: tab.iconImageUrl
																	? __( 'Click to change icon', 'landing-page-blocks' )
																	: __( 'Click to upload icon', 'landing-page-blocks' )
														}
														role="button"
														tabIndex={ -1 }
													>
														{ tab.iconImageUrl ? (
															<>
																<img src={ tab.iconImageUrl } alt="" className="lpb-icon-tabs__tab-img" />
																{ index === activeTab && (
																	<span className="lpb-icon-tabs__tab-icon-hint" aria-hidden="true">✏</span>
																) }
															</>
														) : (
															<span className="lpb-icon-tabs__tab-icon-placeholder" aria-hidden="true">
																<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" xmlns="http://www.w3.org/2000/svg">
																	<rect x="3" y="3" width="18" height="18" rx="2"/>
																	<line x1="12" y1="8" x2="12" y2="16"/>
																	<line x1="8" y1="12" x2="16" y2="12"/>
																</svg>
															</span>
														) }
													</span>
												) }
											/>
										</MediaUploadCheck>
									) }

									{ /* Remove icon — only shown for the active tab that has an icon */ }
									{ tabNavStyle !== 'text' && tab.iconImageUrl && index === activeTab && (
										<button
											type="button"
											className="lpb-icon-tabs__tab-icon-remove"
											onClick={ ( e ) => { e.stopPropagation(); updateTabIcon( index, '', 0 ); } }
											aria-label={ __( 'Remove icon', 'landing-page-blocks' ) }
										>
											✕
										</button>
									) }

									{ /* Label — editable input for active tab, plain span for others */ }
									{ index === activeTab ? (
										<input
											type="text"
											className="lpb-icon-tabs__tab-label-input"
											value={ tab.label }
											onChange={ ( e ) => updateTab( index, 'label', e.target.value ) }
											onClick={ ( e ) => e.stopPropagation() }
											placeholder={ __( 'Tab label', 'landing-page-blocks' ) }
										/>
									) : (
										<span className="lpb-icon-tabs__tab-label">
											{ tab.label || __( 'Tab', 'landing-page-blocks' ) }
										</span>
									) }
								</div>
							</div>
						) ) }

						{ /* Add Tab button — at the end of the nav row */ }
						<button
							type="button"
							className="lpb-icon-tabs__add-tab"
							onClick={ addTab }
						>
							<span aria-hidden="true">+</span>
							{ __( 'Add tab', 'landing-page-blocks' ) }
						</button>
					</div>

					{ /* ── Action bar: layout select + duplicate + remove ── */ }
					<div className="lpb-icon-tabs__tab-actions">
						<select
							className="lpb-icon-tabs__layout-select"
							value={ currentTab?.contentLayout || 'side-by-side' }
							onChange={ ( e ) => updateTab( activeTab, 'contentLayout', e.target.value ) }
						>
							<option value="side-by-side">{ __( 'Side by side',  'landing-page-blocks' ) }</option>
							<option value="content-only">{ __( 'Content only', 'landing-page-blocks' ) }</option>
							<option value="image-only">  { __( 'Image only',   'landing-page-blocks' ) }</option>
						</select>
						<button
							type="button"
							className="lpb-icon-tabs__action-btn"
							onClick={ () => duplicateTab( activeTab ) }
						>
							{ __( 'Duplicate', 'landing-page-blocks' ) }
						</button>
						{ tabs.length > 1 && (
							<button
								type="button"
								className="lpb-icon-tabs__action-btn lpb-icon-tabs__action-btn--destructive"
								onClick={ () => removeTab( activeTab ) }
							>
								{ __( 'Remove', 'landing-page-blocks' ) }
							</button>
						) }
					</div>

					{ /* ── Active panel ── */ }
					{ currentTab && (
						<div className={ `lpb-icon-tabs__panel lpb-icon-tabs__panel--active lpb-icon-tabs__panel--${ layout }` }>

							{ layout !== 'image-only' && (
								<div className="lpb-icon-tabs__panel-content">
									<RichText
										tagName="h3"
										className="lpb-icon-tabs__panel-heading"
										value={ currentTab.heading }
										onChange={ ( val ) => updateTab( activeTab, 'heading', val ) }
										allowedFormats={ [] }
										placeholder={ __( 'Panel heading.', 'landing-page-blocks' ) }
									/>
									<RichText
										tagName="p"
										className="lpb-icon-tabs__panel-body"
										value={ currentTab.body }
										onChange={ ( val ) => updateTab( activeTab, 'body', val ) }
										allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
										placeholder={ __( 'Panel description…', 'landing-page-blocks' ) }
									/>

									{ /* Inline bullet list */ }
									<ul className="lpb-icon-tabs__bullets">
										{ ( currentTab.bullets || [] ).map( ( bullet, i ) => (
											<li key={ i } className="lpb-icon-tabs__bullet lpb-icon-tabs__bullet--editing">
												<RichText
													tagName="span"
													className="lpb-icon-tabs__bullet-text"
													value={ bullet }
													onChange={ ( val ) => updateBullet( activeTab, i, val ) }
													allowedFormats={ [ 'core/bold', 'core/italic' ] }
													placeholder={ __( 'Bullet point…', 'landing-page-blocks' ) }
												/>
												<button
													type="button"
													className="lpb-icon-tabs__bullet-remove"
													onClick={ () => removeBullet( activeTab, i ) }
													aria-label={ __( 'Remove bullet', 'landing-page-blocks' ) }
												>
													✕
												</button>
											</li>
										) ) }
									</ul>
									<button
										type="button"
										className="lpb-icon-tabs__add-bullet"
										onClick={ () => addBullet( activeTab ) }
									>
										{ __( '+ Add bullet', 'landing-page-blocks' ) }
									</button>
								</div>
							) }

							{ /* Inline panel image */ }
							{ layout !== 'content-only' && (
								<div className={ `lpb-icon-tabs__panel-image-wrap${ tabImageBrowserMockup ? ' lpb-icon-tabs__panel-image-wrap--mockup' : '' }` }>
									{ tabImageBrowserMockup && (
										<div className="lpb-icon-tabs__browser-bar" aria-hidden="true">
											<span className="lpb-icon-tabs__browser-dots">
												<span /><span /><span />
											</span>
											<span className="lpb-icon-tabs__browser-address" />
										</div>
									) }
									<MediaUploadCheck>
										<MediaUpload
											onSelect={ ( media ) =>
												updateTabImage( activeTab, media.url, media.id, media.alt || '' )
											}
											allowedTypes={ [ 'image' ] }
											value={ currentTab.imageId }
											render={ ( { open } ) => (
												<div
													className={ `lpb-icon-tabs__panel-img-area${ ! currentTab.imageUrl ? ' lpb-icon-tabs__panel-img-area--empty' : '' }` }
													onClick={ open }
													role="button"
													tabIndex={ 0 }
													onKeyDown={ ( e ) => { if ( e.key === 'Enter' ) open(); } }
													title={ currentTab.imageUrl
														? __( 'Click to change image', 'landing-page-blocks' )
														: __( 'Click to upload image', 'landing-page-blocks' ) }
												>
													{ currentTab.imageUrl ? (
														<>
															<img
																src={ currentTab.imageUrl }
																alt={ currentTab.imageAlt }
																className="lpb-icon-tabs__panel-img"
															/>
															<span className="lpb-icon-tabs__panel-img-hint" aria-hidden="true">
																✏ { __( 'Change image', 'landing-page-blocks' ) }
															</span>
														</>
													) : (
														<div className="lpb-icon-tabs__panel-img-placeholder">
															<ImageUploadPlaceholderIcon />
															<span>{ __( 'Click to upload panel image', 'landing-page-blocks' ) }</span>
														</div>
													) }
												</div>
											) }
										/>
									</MediaUploadCheck>
									{ currentTab.imageUrl && (
										<button
											type="button"
											className="lpb-icon-tabs__panel-img-remove"
											onClick={ () => updateTabImage( activeTab, '', 0, '' ) }
										>
											{ __( 'Remove image', 'landing-page-blocks' ) }
										</button>
									) }
								</div>
							) }

						</div>
					) }

				{ ctaShow && (
					<div className={ `lpb-icon-tabs__cta-wrap is-${ ctaSize }` }>
						<span className={ `lpb-icon-tabs__cta${ ctaArrow ? ' has-arrow' : '' }` }>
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
