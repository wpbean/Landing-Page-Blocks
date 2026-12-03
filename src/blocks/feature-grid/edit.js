import { useState, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { decodeEntities } from '@wordpress/html-entities';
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
	<svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
		<circle cx="2.5" cy="3"  r="1.5" />
		<circle cx="7.5" cy="3"  r="1.5" />
		<circle cx="2.5" cy="8"  r="1.5" />
		<circle cx="7.5" cy="8"  r="1.5" />
		<circle cx="2.5" cy="13" r="1.5" />
		<circle cx="7.5" cy="13" r="1.5" />
	</svg>
);

export default function Edit( { attributes, setAttributes } ) {
	const [ dragIndex,     setDragIndex     ] = useState( null );
	const [ dragOverIndex, setDragOverIndex ] = useState( null );
	const listRef = useRef( null );

	const {
		sectionId,
		sectionTitleShow, sectionTitle, sectionTitleColor,
		sectionDescShow, sectionDesc, sectionDescColor,
		sectionBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		columns, columnGap, rowGap,
		cardBgColor, cardBorderRadius,
		cardPaddingTop, cardPaddingBottom, cardPaddingLeft, cardPaddingRight,
		cardShadowLevel,
		iconSize, iconBorderRadius, iconFontSize,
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
					id: `fg-${ Date.now() }`,
					iconType: 'emoji',
					icon: '⭐',
					iconImageUrl: '',
					iconImageId: 0,
					iconBgColor: '#f3e8ff',
					iconColor: '#7928ca',
					title: 'New Feature',
					description: 'Describe this feature here.',
				},
			],
		} );
	}

	function removeItem( index ) {
		setAttributes( { items: items.filter( ( _, i ) => i !== index ) } );
	}

	// Strip all inline formatting (e.g. <strong> from pasted text), keeping
	// line breaks in the description.
	function clearFormatting( index ) {
		const strip = ( html = '' ) =>
			html.replace( /<br\s*\/?>/gi, '\u0000' ).replace( /<[^>]+>/g, '' ).replace( /\u0000/g, '<br>' );
		setAttributes( {
			items: items.map( ( it, i ) =>
				i === index
					? { ...it, title: strip( it.title ).replace( /<br>/g, ' ' ), description: strip( it.description ) }
					: it
			),
		} );
	}

	function moveItem( fromIndex, toIndex ) {
		if ( toIndex < 0 || toIndex >= items.length || toIndex === fromIndex ) return;
		const next = [ ...items ];
		const [ moved ] = next.splice( fromIndex, 1 );
		next.splice( toIndex, 0, moved );
		setAttributes( { items: next } );
	}

	// ── Drag & drop via pointer events ──────────────────────────────────────────
	// HTML5 drag API conflicts with Gutenberg's own block-drag system, so we use
	// pointer capture on the grip handle instead (same approach as Icon Tabs).
	function handleGripPointerDown( e, fromIndex ) {
		if ( e.button !== 0 ) return;
		e.preventDefault();
		e.stopPropagation();

		// React nullifies e.currentTarget after the handler returns.
		const handle = e.currentTarget;
		handle.setPointerCapture( e.pointerId );

		setDragIndex( fromIndex );
		setDragOverIndex( fromIndex );

		function getHoveredIndex( clientY ) {
			const list = listRef.current;
			if ( ! list ) return null;
			const rows = [ ...list.querySelectorAll( ':scope > .lpb-fg-sortable__row' ) ];
			if ( ! rows.length ) return null;
			for ( let i = 0; i < rows.length; i++ ) {
				const r = rows[ i ].getBoundingClientRect();
				if ( clientY >= r.top && clientY <= r.bottom ) return i;
			}
			// Above the first / below the last row → clamp to ends.
			if ( clientY < rows[ 0 ].getBoundingClientRect().top ) return 0;
			return rows.length - 1;
		}

		function onPointerMove( moveEvt ) {
			const over = getHoveredIndex( moveEvt.clientY );
			if ( over !== null ) setDragOverIndex( over );
		}

		function finish( endEvt, commit ) {
			if ( handle.hasPointerCapture( endEvt.pointerId ) ) {
				handle.releasePointerCapture( endEvt.pointerId );
			}
			handle.removeEventListener( 'pointermove',   onPointerMove );
			handle.removeEventListener( 'pointerup',     onPointerUp );
			handle.removeEventListener( 'pointercancel', onPointerCancel );

			if ( commit ) {
				const toIndex = getHoveredIndex( endEvt.clientY );
				if ( toIndex !== null ) moveItem( fromIndex, toIndex );
			}

			setDragIndex( null );
			setDragOverIndex( null );
		}

		function onPointerUp( upEvt )         { finish( upEvt, true ); }
		function onPointerCancel( cancelEvt ) { finish( cancelEvt, false ); }

		handle.addEventListener( 'pointermove',   onPointerMove );
		handle.addEventListener( 'pointerup',     onPointerUp );
		handle.addEventListener( 'pointercancel', onPointerCancel );
	}

	// Keyboard fallback: focus the grip and use ↑ / ↓.
	function handleGripKeyDown( e, index ) {
		if ( e.key === 'ArrowUp' || e.key === 'ArrowDown' ) {
			e.preventDefault();
			const to = e.key === 'ArrowUp' ? index - 1 : index + 1;
			moveItem( index, to );
			// Keep focus on the moved item's grip after re-render.
			window.requestAnimationFrame( () => {
				const grips = listRef.current?.querySelectorAll( '.lpb-fg-sortable__handle' );
				grips?.[ Math.max( 0, Math.min( to, items.length - 1 ) ) ]?.focus();
			} );
		}
	}

	const blockProps = useBlockProps( {
		className: 'lpb-feature-grid',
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

				<PanelBody title={ __( 'Feature Items', 'landing-page-blocks' ) } initialOpen={ false }>
					<div
						ref={ listRef }
						className={ `lpb-fg-sortable${ dragIndex !== null ? ' is-reordering' : '' }` }
					>
					{ items.map( ( item, index ) => (
						<div
							key={ item.id || index }
							className={ [
								'lpb-fg-sortable__row',
								dragIndex === index ? 'is-dragging' : '',
								dragIndex !== null && dragOverIndex === index && dragIndex < index ? 'is-drop-after' : '',
								dragIndex !== null && dragOverIndex === index && dragIndex > index ? 'is-drop-before' : '',
							].filter( Boolean ).join( ' ' ) }
						>
						<span
							className="lpb-fg-sortable__handle"
							role="button"
							tabIndex={ 0 }
							aria-label={ `${ __( 'Reorder item', 'landing-page-blocks' ) } ${ index + 1 }. ${ __( 'Drag, or use the up and down arrow keys.', 'landing-page-blocks' ) }` }
							title={ __( 'Drag to reorder', 'landing-page-blocks' ) }
							onPointerDown={ ( e ) => handleGripPointerDown( e, index ) }
							onKeyDown={ ( e ) => handleGripKeyDown( e, index ) }
						>
							<DragGripIcon />
						</span>
						<PanelBody
							className="lpb-fg-sortable__panel"
							title={ `${ __( 'Item', 'landing-page-blocks' ) } ${ index + 1 }${
								item.title
									? ` — ${ decodeEntities( item.title.replace( /<[^>]+>/g, '' ) ).slice( 0, 20 ) }`
									: ''
							}` }
							initialOpen={ false }
						>
							<SelectControl
								label={ __( 'Icon type', 'landing-page-blocks' ) }
								value={ item.iconType }
								options={ [
									{ label: __( 'Emoji / text', 'landing-page-blocks' ), value: 'emoji' },
									{ label: __( 'Image',        'landing-page-blocks' ), value: 'image' },
								] }
								onChange={ ( val ) => updateItem( index, 'iconType', val ) }
								__nextHasNoMarginBottom
							/>

							{ item.iconType === 'emoji' && (
								<TextControl
									label={ __( 'Icon (emoji or text)', 'landing-page-blocks' ) }
									value={ item.icon }
									onChange={ ( val ) => updateItem( index, 'icon', val ) }
									placeholder="🚀"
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
															style={ { height: '40px', width: 'auto', objectFit: 'contain', borderRadius: '4px' } }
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
															{ __( 'Remove', 'landing-page-blocks' ) }
														</Button>
													) }
												</div>
											) }
										/>
									</MediaUploadCheck>
								</BaseControl>
							) }

							<BaseControl label={ __( 'Icon background colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
								<ColorPalette
									value={ item.iconBgColor }
									onChange={ ( val ) => updateItem( index, 'iconBgColor', val || '#f3e8ff' ) }
								/>
							</BaseControl>

							{ item.iconType === 'emoji' && (
								<BaseControl label={ __( 'Icon colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
									<ColorPalette
										value={ item.iconColor }
										onChange={ ( val ) => updateItem( index, 'iconColor', val || '#7928ca' ) }
									/>
								</BaseControl>
							) }

							<Button
								variant="secondary"
								onClick={ () => clearFormatting( index ) }
								disabled={ ! /<[^>]+>/.test( `${ item.title }${ item.description }` ) }
								label={ __( 'Remove bold, italic and links from the title and description', 'landing-page-blocks' ) }
								showTooltip
								style={ { marginTop: '16px', width: '100%', justifyContent: 'center', whiteSpace: 'normal', height: 'auto', minHeight: '40px' } }
								__next40pxDefaultSize
							>
								{ __( 'Clear formatting', 'landing-page-blocks' ) }
							</Button>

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
						</div>
					) ) }
					</div>

					<Button
						variant="secondary"
						onClick={ addItem }
						style={ { marginTop: '8px', width: '100%', justifyContent: 'center' } }
						__next40pxDefaultSize
					>
						{ __( '+ Add item', 'landing-page-blocks' ) }
					</Button>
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
							{ label: __( 'None',            'landing-page-blocks' ), value: 'none' },
							{ label: __( 'Subtle (L1)',     'landing-page-blocks' ), value: 'subtle' },
							{ label: __( 'Medium (L2)',     'landing-page-blocks' ), value: 'medium' },
							{ label: __( 'Large (L3)',      'landing-page-blocks' ), value: 'large' },
						] }
						onChange={ ( val ) => setAttributes( { cardShadowLevel: val } ) }
						__nextHasNoMarginBottom
					/>
					<RangeControl label={ __( 'Padding top (px)',    'landing-page-blocks' ) } value={ cardPaddingTop }    onChange={ ( val ) => setAttributes( { cardPaddingTop: val } ) }    min={ 0 } max={ 80 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Padding bottom (px)', 'landing-page-blocks' ) } value={ cardPaddingBottom } onChange={ ( val ) => setAttributes( { cardPaddingBottom: val } ) } min={ 0 } max={ 80 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Padding left (px)',   'landing-page-blocks' ) } value={ cardPaddingLeft }   onChange={ ( val ) => setAttributes( { cardPaddingLeft: val } ) }   min={ 0 } max={ 80 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Padding right (px)',  'landing-page-blocks' ) } value={ cardPaddingRight }  onChange={ ( val ) => setAttributes( { cardPaddingRight: val } ) }  min={ 0 } max={ 80 } __nextHasNoMarginBottom />
				</PanelBody>

				<PanelBody title={ __( 'Icon Style', 'landing-page-blocks' ) } initialOpen={ false }>
					<RangeControl
						label={ __( 'Container size (px)', 'landing-page-blocks' ) }
						value={ iconSize }
						onChange={ ( val ) => setAttributes( { iconSize: val } ) }
						min={ 24 } max={ 120 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Border radius (px)', 'landing-page-blocks' ) }
						value={ iconBorderRadius }
						onChange={ ( val ) => setAttributes( { iconBorderRadius: val } ) }
						min={ 0 } max={ 60 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Font size (px)', 'landing-page-blocks' ) }
						value={ iconFontSize }
						onChange={ ( val ) => setAttributes( { iconFontSize: val } ) }
						min={ 12 } max={ 64 }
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

			{ /* ── Block canvas ── */ }
			<section { ...blockProps }>
				<div className="lpb-feature-grid__inner">
					{ sectionTitleShow && (
						<div className="lpb-feature-grid__header">
							<RichText
								tagName="h2"
								className="lpb-feature-grid__heading"
								value={ sectionTitle }
								onChange={ ( val ) => setAttributes( { sectionTitle: val } ) }
								allowedFormats={ [] }
								placeholder={ __( 'Section title.', 'landing-page-blocks' ) }
								style={ { color: sectionTitleColor } }
							/>
							{ sectionDescShow && (
								<RichText
									tagName="p"
									className="lpb-feature-grid__section-desc"
									value={ sectionDesc }
									onChange={ ( val ) => setAttributes( { sectionDesc: val } ) }
									allowedFormats={ [ 'core/bold', 'core/italic' ] }
									placeholder={ __( 'Section description…', 'landing-page-blocks' ) }
									style={ { color: sectionDescColor } }
								/>
							) }
						</div>
					) }

					<div className="lpb-feature-grid__grid">
						{ items.map( ( item, index ) => (
							<div
								key={ item.id || index }
								className="lpb-feature-grid__card"
								style={ {
									'--lfg-item-icon-bg':    item.iconBgColor,
									'--lfg-item-icon-color': item.iconColor,
								} }
							>
								<div className="lpb-feature-grid__icon-wrap" aria-hidden="true">
									{ item.iconType === 'image' && item.iconImageUrl ? (
										<img
											src={ item.iconImageUrl }
											className="lpb-feature-grid__icon-img"
											alt=""
										/>
									) : (
										<span className="lpb-feature-grid__icon">{ item.icon }</span>
									) }
								</div>
								<div className="lpb-feature-grid__content">
									<RichText
										tagName="h3"
										className="lpb-feature-grid__title"
										value={ item.title }
										onChange={ ( val ) => updateItem( index, 'title', val ) }
										allowedFormats={ [ 'core/bold', 'core/italic' ] }
										placeholder={ __( 'Feature title', 'landing-page-blocks' ) }
									/>
									<RichText
										tagName="p"
										className="lpb-feature-grid__desc"
										value={ item.description }
										onChange={ ( val ) => updateItem( index, 'description', val ) }
										allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
										placeholder={ __( 'Describe this feature…', 'landing-page-blocks' ) }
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
