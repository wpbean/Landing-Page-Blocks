import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	RichText,
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
	MediaPlaceholder,
} from '@wordpress/block-editor';
import {
	PanelBody,
	ToggleControl,
	SelectControl,
	RangeControl,
	ColorPalette,
	BaseControl,
} from '@wordpress/components';
import { SHADOW_MAP } from './utils';

function UploadIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="32" height="32" aria-hidden="true">
			<rect x="3" y="3" width="18" height="18" rx="2" />
			<circle cx="8.5" cy="8.5" r="1.5" />
			<polyline points="21 15 16 10 5 21" />
		</svg>
	);
}

function BrowserChrome() {
	return (
		<div className="lpb-media-gallery__browser-chrome" aria-hidden="true">
			<span className="lpb-media-gallery__browser-dot is-red" />
			<span className="lpb-media-gallery__browser-dot is-amber" />
			<span className="lpb-media-gallery__browser-dot is-green" />
		</div>
	);
}

export default function Edit( { attributes, setAttributes } ) {
	const {
		mediaItems,
		enableLightbox,
		showBrowserChrome,
		mediaShadow,
		showIndex,
		sectionBgColor,
		paddingTop,
		paddingBottom,
		paddingLeft,
		paddingRight,
		maxWidth,
		rowGap,
	} = attributes;

	function onSelectMultiple( medias ) {
		const arr = Array.isArray( medias ) ? medias : [ medias ];
		const startIndex = mediaItems.length;
		const newItems = arr.map( ( m, i ) => ( {
			id:                `mg-${ Date.now() }-${ m.id }`,
			imageId:           m.id,
			imageUrl:          m.url,
			imageAlt:          m.alt || '',
			attachmentCaption: m.caption || '',
			caption:           m.caption || m.title || '',
			description:       '',
			indexText:         String( startIndex + i + 1 ).padStart( 2, '0' ),
		} ) );
		setAttributes( { mediaItems: [ ...mediaItems, ...newItems ] } );
	}

	function updateItem( index, patch ) {
		setAttributes( {
			mediaItems: mediaItems.map( ( item, i ) =>
				i === index ? { ...item, ...patch } : item
			),
		} );
	}

	function removeItem( index ) {
		setAttributes( { mediaItems: mediaItems.filter( ( _, i ) => i !== index ) } );
	}

	const blockProps = useBlockProps( {
		className: 'lpb-media-gallery',
		style: {
			backgroundColor: sectionBgColor,
			paddingTop:    `${ paddingTop }px`,
			paddingBottom: `${ paddingBottom }px`,
			paddingLeft:   `${ paddingLeft }px`,
			paddingRight:  `${ paddingRight }px`,
		},
	} );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Gallery', 'landing-page-blocks' ) } initialOpen={ true }>
					<ToggleControl
						label={ __( 'Enable lightbox', 'landing-page-blocks' ) }
						help={ __( 'Opens image full-screen when clicked on the frontend.', 'landing-page-blocks' ) }
						checked={ enableLightbox }
						onChange={ ( val ) => setAttributes( { enableLightbox: val } ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Show browser chrome', 'landing-page-blocks' ) }
						help={ __( 'Adds macOS-style window chrome above each image.', 'landing-page-blocks' ) }
						checked={ showBrowserChrome }
						onChange={ ( val ) => setAttributes( { showBrowserChrome: val } ) }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Media shadow', 'landing-page-blocks' ) }
						value={ mediaShadow }
						options={ [
							{ label: __( 'None',   'landing-page-blocks' ), value: 'none'   },
							{ label: __( 'Subtle', 'landing-page-blocks' ), value: 'subtle' },
							{ label: __( 'Medium', 'landing-page-blocks' ), value: 'medium' },
							{ label: __( 'Large',  'landing-page-blocks' ), value: 'large'  },
						] }
						onChange={ ( val ) => setAttributes( { mediaShadow: val } ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Show index badge', 'landing-page-blocks' ) }
						help={ __( 'Displays an editable badge (e.g. "01") above each caption.', 'landing-page-blocks' ) }
						checked={ showIndex }
						onChange={ ( val ) => setAttributes( { showIndex: val } ) }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Max width (px)', 'landing-page-blocks' ) }
						value={ maxWidth }
						onChange={ ( val ) => setAttributes( { maxWidth: val } ) }
						min={ 600 } max={ 1600 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Row gap (px)', 'landing-page-blocks' ) }
						value={ rowGap }
						onChange={ ( val ) => setAttributes( { rowGap: val } ) }
						min={ 24 } max={ 192 }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Section', 'landing-page-blocks' ) } initialOpen={ false }>
					<BaseControl label={ __( 'Background', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ sectionBgColor }
							onChange={ ( val ) => setAttributes( { sectionBgColor: val || '#fafafa' } ) }
						/>
					</BaseControl>
					<RangeControl label={ __( 'Padding top (px)',    'landing-page-blocks' ) } value={ paddingTop }    onChange={ ( val ) => setAttributes( { paddingTop: val } ) }    min={ 0 } max={ 300 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Padding bottom (px)', 'landing-page-blocks' ) } value={ paddingBottom } onChange={ ( val ) => setAttributes( { paddingBottom: val } ) } min={ 0 } max={ 300 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Padding left (px)',   'landing-page-blocks' ) } value={ paddingLeft }   onChange={ ( val ) => setAttributes( { paddingLeft: val } ) }   min={ 0 } max={ 150 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Padding right (px)',  'landing-page-blocks' ) } value={ paddingRight }  onChange={ ( val ) => setAttributes( { paddingRight: val } ) }  min={ 0 } max={ 150 } __nextHasNoMarginBottom />
				</PanelBody>
			</InspectorControls>

			<section { ...blockProps }>
				{ mediaItems.length === 0 ? (
					<MediaUploadCheck>
						<MediaPlaceholder
							labels={ {
								title:        __( 'Media Gallery', 'landing-page-blocks' ),
								instructions: __( 'Upload images or select from the media library. You can select multiple images at once.', 'landing-page-blocks' ),
							} }
							onSelect={ onSelectMultiple }
							allowedTypes={ [ 'image' ] }
							multiple={ true }
						/>
					</MediaUploadCheck>
				) : (
					<div
						className="lpb-media-gallery__inner"
						style={ { maxWidth: `${ maxWidth }px`, gap: `${ rowGap }px` } }
					>
						{ mediaItems.map( ( item, index ) => {
							const isReversed = index % 2 === 1;

							return (
								<div
									key={ item.id }
									className={ `lpb-media-gallery__item${ isReversed ? ' is-reversed' : '' }` }
								>
									{ /* ── Media column ── */ }
									<div className="lpb-media-gallery__media">
										<div
										className={ `lpb-media-gallery__media-panel${ showBrowserChrome ? ' has-chrome' : '' }` }
										style={ { boxShadow: SHADOW_MAP[ mediaShadow ] ?? SHADOW_MAP.large } }
									>
											{ showBrowserChrome && <BrowserChrome /> }
											<MediaUploadCheck>
												<MediaUpload
													onSelect={ ( media ) => updateItem( index, {
														imageId:           media.id,
														imageUrl:          media.url,
														imageAlt:          media.alt || '',
														attachmentCaption: media.caption || '',
													} ) }
													allowedTypes={ [ 'image' ] }
													value={ item.imageId }
													render={ ( { open } ) => (
														<div
															className={ `lpb-media-gallery__img-area${ ! item.imageUrl ? ' is-empty' : '' }` }
															onClick={ open }
															role="button"
															tabIndex={ 0 }
															onKeyDown={ ( e ) => { if ( e.key === 'Enter' ) open(); } }
															title={ item.imageUrl
																? __( 'Click to change image', 'landing-page-blocks' )
																: __( 'Click to upload image', 'landing-page-blocks' ) }
														>
															{ item.imageUrl ? (
																<>
																	<img
																		src={ item.imageUrl }
																		alt={ item.imageAlt }
																		className="lpb-media-gallery__img"
																	/>
																	<span className="lpb-media-gallery__img-hint" aria-hidden="true">
																		✏ { __( 'Change image', 'landing-page-blocks' ) }
																	</span>
																</>
															) : (
																<div className="lpb-media-gallery__img-placeholder">
																	<UploadIcon />
																	<span>{ __( 'Click to upload image', 'landing-page-blocks' ) }</span>
																</div>
															) }
														</div>
													) }
												/>
											</MediaUploadCheck>
										</div>
									</div>

									{ /* ── Content column ── */ }
									<div className="lpb-media-gallery__content">
										{ showIndex && (
											<RichText
												tagName="span"
												className="lpb-media-gallery__index"
												value={ item.indexText ?? String( index + 1 ).padStart( 2, '0' ) }
												onChange={ ( val ) => updateItem( index, { indexText: val } ) }
												allowedFormats={ [] }
												placeholder={ String( index + 1 ).padStart( 2, '0' ) }
											/>
										) }
										<RichText
											tagName="h3"
											className="lpb-media-gallery__caption"
											value={ item.caption }
											onChange={ ( val ) => updateItem( index, { caption: val } ) }
											allowedFormats={ [ 'core/bold', 'core/italic' ] }
											placeholder={ __( 'Caption…', 'landing-page-blocks' ) }
										/>
										<RichText
											tagName="p"
											className="lpb-media-gallery__description"
											value={ item.description }
											onChange={ ( val ) => updateItem( index, { description: val } ) }
											allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
											placeholder={ __( 'Description…', 'landing-page-blocks' ) }
										/>
										{ mediaItems.length > 1 && (
											<button
												className="lpb-media-gallery__item-remove"
												onClick={ () => removeItem( index ) }
												type="button"
												aria-label={ __( 'Remove this gallery item', 'landing-page-blocks' ) }
											>
												{ __( '✕ Remove item', 'landing-page-blocks' ) }
											</button>
										) }
									</div>
								</div>
							);
						} ) }

						{ /* ── Add more ── */ }
						<div className="lpb-media-gallery__add-row">
							<MediaUploadCheck>
								<MediaUpload
									onSelect={ onSelectMultiple }
									allowedTypes={ [ 'image' ] }
									multiple={ true }
									render={ ( { open } ) => (
										<button
											className="lpb-media-gallery__add-btn"
											onClick={ open }
											type="button"
										>
											+ { __( 'Add images', 'landing-page-blocks' ) }
										</button>
									) }
								/>
							</MediaUploadCheck>
						</div>
					</div>
				) }
			</section>
		</>
	);
}
