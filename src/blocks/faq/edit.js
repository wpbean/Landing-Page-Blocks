import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	RichText,
	InspectorControls,
} from '@wordpress/block-editor';
import {
	PanelBody,
	ToggleControl,
	SelectControl,
	RadioControl,
	RangeControl,
	ColorPalette,
	BaseControl,
	Button,
	TextControl,
	TextareaControl,
	Notice,
} from '@wordpress/components';

import { buildSectionStyle, deriveGroups, SHADOW_MAP } from './utils';

const IMPORT_FORMAT_EXAMPLE = `[General]
Q: How do I get started with this plugin?
A: Install and activate the plugin from the WordPress dashboard.

Q: Does it work with any theme?
A: Yes. The blocks render self-contained styles.

[Pricing]
Q: How much does it cost?
A: Plans start at $9/month. A free tier is also available.`;

function parseImportText( raw ) {
	const lines = raw.split( '\n' );
	const result = [];
	let group = 'General';
	let question = null;
	let answer = null;

	function flush() {
		if ( question !== null ) {
			result.push( {
				id: `faq-${ Date.now() }-${ result.length }`,
				group,
				question: question.trim(),
				answer: ( answer ?? '' ).trim(),
			} );
		}
		question = null;
		answer = null;
	}

	for ( const raw of lines ) {
		const line = raw.trim();

		const groupMatch = line.match( /^\[(.+)\]$/ );
		if ( groupMatch ) {
			flush();
			group = groupMatch[ 1 ].trim();
			continue;
		}

		if ( /^Q:/i.test( line ) ) {
			flush();
			question = line.replace( /^Q:/i, '' ).trim();
			answer = '';
			continue;
		}

		if ( /^A:/i.test( line ) && question !== null ) {
			answer = line.replace( /^A:/i, '' ).trim();
			continue;
		}

		if ( answer !== null && line !== '' ) {
			answer += ' ' + line;
		}
	}

	flush();
	return result;
}

export default function Edit( { attributes, setAttributes } ) {
	const {
		sectionId,
		sectionTitleShow, sectionTitle, sectionTitleColor, sectionTitleWeight,
		sectionDescShow, sectionDesc, sectionDescColor,
		sectionBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		contentMaxWidth,
		showTabs, showAllTab, allTabLabel, tabActiveColor,
		allowMultiple,
		itemGap, cardBgColor, cardBorderRadius, cardShadowLevel,
		activeQuestionColor,
		items,
	} = attributes;

	const [ activeTab, setActiveTab ] = useState( 'all' );
	const [ importText, setImportText ] = useState( '' );
	const [ importFeedback, setImportFeedback ] = useState( null ); // { type: 'success'|'error', message }
	const [ importMode, setImportMode ] = useState( 'replace' ); // 'replace' | 'keep'
	const [ importSkipDuplicates, setImportSkipDuplicates ] = useState( true );

	const groups = deriveGroups( items );

	const visibleItems = ( ! showTabs || activeTab === 'all' )
		? items
		: items.filter( ( item ) => ( item.group || 'General' ).trim() === activeTab );

	function updateItem( index, key, value ) {
		setAttributes( {
			items: items.map( ( item, i ) =>
				i === index ? { ...item, [ key ]: value } : item
			),
		} );
	}

	function addItem() {
		const lastGroup = items.length ? ( items[ items.length - 1 ].group || 'General' ) : 'General';
		setAttributes( {
			items: [
				...items,
				{
					id: `faq-${ Date.now() }`,
					group: lastGroup,
					question: 'New question?',
					answer: 'Answer text goes here.',
				},
			],
		} );
	}

	function removeItem( index ) {
		setAttributes( { items: items.filter( ( _, i ) => i !== index ) } );
	}

	const blockProps = useBlockProps( {
		className: 'lpb-faq',
		style: buildSectionStyle( attributes ),
	} );

	return (
		<>
			{ /* ── Main settings ── */ }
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
					<RangeControl
						label={ __( 'Content max-width (px)', 'landing-page-blocks' ) }
						value={ contentMaxWidth }
						onChange={ ( val ) => setAttributes( { contentMaxWidth: val } ) }
						min={ 480 } max={ 1200 }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Tab Groups', 'landing-page-blocks' ) } initialOpen={ false }>
					<ToggleControl
						label={ __( 'Show tab row', 'landing-page-blocks' ) }
						checked={ showTabs }
						onChange={ ( val ) => setAttributes( { showTabs: val } ) }
						__nextHasNoMarginBottom
					/>
					{ showTabs && (
						<>
							<ToggleControl
								label={ __( 'Show "All" tab', 'landing-page-blocks' ) }
								checked={ showAllTab }
								onChange={ ( val ) => setAttributes( { showAllTab: val } ) }
								__nextHasNoMarginBottom
							/>
							{ showAllTab && (
								<TextControl
									label={ __( '"All" tab label', 'landing-page-blocks' ) }
									value={ allTabLabel }
									onChange={ ( val ) => setAttributes( { allTabLabel: val } ) }
									__nextHasNoMarginBottom
								/>
							) }
						</>
					) }
				</PanelBody>

				<PanelBody title={ __( 'FAQ Items', 'landing-page-blocks' ) } initialOpen={ false }>
					{ items.map( ( item, index ) => (
						<PanelBody
							key={ item.id || index }
							title={ `${ __( 'Item', 'landing-page-blocks' ) } ${ index + 1 }${ item.question ? ` — ${ item.question.replace( /<[^>]+>/g, '' ).slice( 0, 30 ) }` : '' }` }
							initialOpen={ false }
						>
							<TextControl
								label={ __( 'Group', 'landing-page-blocks' ) }
								value={ item.group || '' }
								onChange={ ( val ) => updateItem( index, 'group', val ) }
								placeholder="General"
								help={ __( 'Matches the tab label exactly (case-sensitive).', 'landing-page-blocks' ) }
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

					{ items.length < 50 && (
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

				<PanelBody title={ __( 'Import FAQ Content', 'landing-page-blocks' ) } initialOpen={ false }>
					<p style={ { margin: '0 0 8px', fontSize: '12px', color: '#757575' } }>
						{ __( 'Paste AI-generated FAQ content below. Use the format shown — each [Category] groups the questions that follow it.', 'landing-page-blocks' ) }
					</p>

					<div style={ { background: '#f5f5f5', border: '1px solid #e0e0e0', borderRadius: '4px', padding: '10px 12px', marginBottom: '12px' } }>
						<p style={ { margin: '0 0 6px', fontSize: '11px', fontWeight: 600, color: '#3c434a', textTransform: 'uppercase', letterSpacing: '.5px' } }>
							{ __( 'Expected format', 'landing-page-blocks' ) }
						</p>
						<pre style={ { margin: 0, fontSize: '11px', lineHeight: '1.6', color: '#3c434a', whiteSpace: 'pre-wrap', fontFamily: 'ui-monospace, monospace' } }>{ IMPORT_FORMAT_EXAMPLE }</pre>
					</div>

					<RadioControl
						label={ __( 'Import mode', 'landing-page-blocks' ) }
						selected={ importMode }
						options={ [
							{ label: __( 'Replace all current items', 'landing-page-blocks' ), value: 'replace' },
							{ label: __( 'Keep existing, append new', 'landing-page-blocks' ), value: 'keep' },
						] }
						onChange={ ( val ) => {
							setImportMode( val );
							setImportFeedback( null );
						} }
					/>

					{ importMode === 'keep' && (
						<ToggleControl
							label={ __( 'Skip if question title already exists', 'landing-page-blocks' ) }
							checked={ importSkipDuplicates }
							onChange={ setImportSkipDuplicates }
							__nextHasNoMarginBottom
						/>
					) }

					<TextareaControl
						label={ __( 'Paste content here', 'landing-page-blocks' ) }
						value={ importText }
						onChange={ ( val ) => {
							setImportText( val );
							setImportFeedback( null );
						} }
						rows={ 10 }
						placeholder={ IMPORT_FORMAT_EXAMPLE }
						__nextHasNoMarginBottom
					/>

					{ importFeedback && (
						<Notice
							status={ importFeedback.type }
							isDismissible={ false }
							style={ { margin: '8px 0 0' } }
						>
							{ importFeedback.message }
						</Notice>
					) }

					<div style={ { display: 'flex', gap: '8px', marginTop: '12px' } }>
						<Button
							variant="primary"
							__next40pxDefaultSize
							onClick={ () => {
								const parsed = parseImportText( importText );
								if ( parsed.length === 0 ) {
									setImportFeedback( { type: 'error', message: __( 'No valid FAQ items found. Check the format and try again.', 'landing-page-blocks' ) } );
									return;
								}

								let newItems;
								let skippedCount = 0;

								if ( importMode === 'replace' ) {
									newItems = parsed;
								} else {
									let toAdd = parsed;
									if ( importSkipDuplicates ) {
										const existingTitles = new Set(
											items.map( ( item ) =>
												( item.question || '' ).replace( /<[^>]+>/g, '' ).trim().toLowerCase()
											)
										);
										toAdd = parsed.filter( ( item ) => {
											if ( existingTitles.has( item.question.trim().toLowerCase() ) ) {
												skippedCount++;
												return false;
											}
											return true;
										} );
									}
									newItems = [ ...items, ...toAdd ];
								}

								const addedCount = importMode === 'replace' ? parsed.length : newItems.length - items.length;
								setAttributes( { items: newItems } );
								setImportText( '' );

								let message = addedCount === 1
									? __( '1 FAQ item imported.', 'landing-page-blocks' )
									: `${ addedCount } ${ __( 'FAQ items imported.', 'landing-page-blocks' ) }`;
								if ( skippedCount > 0 ) {
									message += ' ' + ( skippedCount === 1
										? __( '1 duplicate skipped.', 'landing-page-blocks' )
										: `${ skippedCount } ${ __( 'duplicates skipped.', 'landing-page-blocks' ) }` );
								}
								setImportFeedback( { type: 'success', message } );
							} }
						>
							{ __( 'Import', 'landing-page-blocks' ) }
						</Button>
						<Button
							variant="tertiary"
							__next40pxDefaultSize
							onClick={ () => {
								setImportText( '' );
								setImportFeedback( null );
							} }
						>
							{ __( 'Clear', 'landing-page-blocks' ) }
						</Button>
					</div>
				</PanelBody>

				<PanelBody title={ __( 'Accordion', 'landing-page-blocks' ) } initialOpen={ false }>
					<ToggleControl
						label={ __( 'Allow multiple open at once', 'landing-page-blocks' ) }
						checked={ allowMultiple }
						onChange={ ( val ) => setAttributes( { allowMultiple: val } ) }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Gap between items (px)', 'landing-page-blocks' ) }
						value={ itemGap }
						onChange={ ( val ) => setAttributes( { itemGap: val } ) }
						min={ 0 } max={ 32 }
						__nextHasNoMarginBottom
					/>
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

				{ showTabs && (
					<PanelBody title={ __( 'Tab Style', 'landing-page-blocks' ) } initialOpen={ true }>
						<BaseControl label={ __( 'Active tab colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
							<ColorPalette
								value={ tabActiveColor }
								onChange={ ( val ) => setAttributes( { tabActiveColor: val || '#171717' } ) }
							/>
						</BaseControl>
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
						label={ __( 'Shadow / border', 'landing-page-blocks' ) }
						value={ cardShadowLevel }
						options={ [
							{ label: __( 'None',        'landing-page-blocks' ), value: 'none' },
							{ label: __( 'Border only', 'landing-page-blocks' ), value: 'subtle' },
							{ label: __( 'Medium',      'landing-page-blocks' ), value: 'medium' },
							{ label: __( 'Large',       'landing-page-blocks' ), value: 'large' },
						] }
						onChange={ ( val ) => setAttributes( { cardShadowLevel: val } ) }
						__nextHasNoMarginBottom
					/>
					<BaseControl label={ __( 'Open item question colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ activeQuestionColor }
							onChange={ ( val ) => setAttributes( { activeQuestionColor: val || '#171717' } ) }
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
				<div className="lpb-faq__inner">

					{ sectionTitleShow && (
						<div className="lpb-faq__header">
							<RichText
								tagName="h2"
								className="lpb-faq__heading"
								value={ sectionTitle }
								onChange={ ( val ) => setAttributes( { sectionTitle: val } ) }
								allowedFormats={ [] }
								placeholder={ __( 'Frequently Asked Questions.', 'landing-page-blocks' ) }
								style={ { color: sectionTitleColor, ...( sectionTitleWeight === 'normal' && { fontWeight: 400 } ) } }
							/>
							{ sectionDescShow && (
								<RichText
									tagName="p"
									className="lpb-faq__section-desc"
									value={ sectionDesc }
									onChange={ ( val ) => setAttributes( { sectionDesc: val } ) }
									allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
									placeholder={ __( 'Section description…', 'landing-page-blocks' ) }
									style={ { color: sectionDescColor } }
								/>
							) }
						</div>
					) }

					{ showTabs && groups.length > 0 && (
						<div className="lpb-faq__tabs" role="tablist">
							{ showAllTab && (
								<button
									type="button"
									role="tab"
									className={ `lpb-faq__tab${ activeTab === 'all' ? ' is-active' : '' }` }
									aria-selected={ activeTab === 'all' }
									onClick={ () => setActiveTab( 'all' ) }
								>
									{ allTabLabel || __( 'All', 'landing-page-blocks' ) }
								</button>
							) }
							{ groups.map( ( group ) => (
								<button
									key={ group }
									type="button"
									role="tab"
									className={ `lpb-faq__tab${ activeTab === group ? ' is-active' : '' }` }
									aria-selected={ activeTab === group }
									onClick={ () => setActiveTab( group ) }
								>
									{ group }
								</button>
							) ) }
						</div>
					) }

					<div className="lpb-faq__list">
						{ visibleItems.map( ( item, visibleIndex ) => {
							const realIndex = items.indexOf( item );
							return (
								<div
									key={ item.id || realIndex }
									className="lpb-faq__item lpb-faq__item--editor-open"
								>
									<div className="lpb-faq__question">
										<RichText
											tagName="span"
											className="lpb-faq__question-text"
											value={ item.question }
											onChange={ ( val ) => updateItem( realIndex, 'question', val ) }
											allowedFormats={ [] }
											placeholder={ __( 'Question?', 'landing-page-blocks' ) }
										/>
										<span className="lpb-faq__chevron lpb-faq__chevron--open" aria-hidden="true"></span>
									</div>
									<div className="lpb-faq__answer-body">
										{ showTabs && groups.length > 1 && (
											<span className="lpb-faq__group-badge">{ item.group || 'General' }</span>
										) }
										<RichText
											tagName="p"
											value={ item.answer }
											onChange={ ( val ) => updateItem( realIndex, 'answer', val ) }
											allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
											placeholder={ __( 'Answer text…', 'landing-page-blocks' ) }
										/>
									</div>
								</div>
							);
						} ) }

						{ visibleItems.length === 0 && (
							<p className="lpb-faq__empty-notice">
								{ __( 'No items in this group. Add items and assign them to this group in the sidebar.', 'landing-page-blocks' ) }
							</p>
						) }
					</div>

				</div>
			</section>
		</>
	);
}
