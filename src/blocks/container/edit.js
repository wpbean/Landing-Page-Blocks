import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
} from '@wordpress/block-editor';
import {
	PanelBody,
	ToggleControl,
	SelectControl,
	RangeControl,
	RadioControl,
	ColorPalette,
	BaseControl,
	GradientPicker,
	TextControl,
} from '@wordpress/components';

import { buildSectionStyle } from './utils';

export default function Edit( { attributes, setAttributes } ) {
	const {
		sectionId,
		sectionBgColor, paddingTop, paddingBottom, paddingLeft, paddingRight,
		containerUseGlobalWidth, containerMaxWidth,
		containerBgType, containerBgColor, containerGradient,
		containerBorderRadius, containerShadowLevel,
		containerPaddingTop, containerPaddingBottom, containerPaddingLeft, containerPaddingRight,
	} = attributes;

	const blockProps = useBlockProps( {
		className: 'lpb-container',
		style: buildSectionStyle( attributes ),
	} );

	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'lpb-container__inner' },
		{ templateLock: false }
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Navigation', 'landing-page-blocks' ) } initialOpen={ false }>
					<TextControl
						label={ __( 'Section ID', 'landing-page-blocks' ) }
						help={ __( 'Used for anchor links, e.g. #section. Lowercase letters, numbers, hyphens only.', 'landing-page-blocks' ) }
						value={ sectionId }
						onChange={ ( val ) => setAttributes( { sectionId: val.replace( /[^a-z0-9-]/g, '' ) } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody title={ __( 'Layout', 'landing-page-blocks' ) } initialOpen={ true }>
					<BaseControl label={ __( 'Section background', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
						<ColorPalette
							value={ sectionBgColor }
							onChange={ ( val ) => setAttributes( { sectionBgColor: val || '#fafafa' } ) }
						/>
					</BaseControl>

					<ToggleControl
						label={ __( 'Use global max-width setting', 'landing-page-blocks' ) }
						help={ __( 'When on, the container width follows Settings → LPB Settings (default 1200 px).', 'landing-page-blocks' ) }
						checked={ containerUseGlobalWidth }
						onChange={ ( val ) => setAttributes( { containerUseGlobalWidth: val } ) }
						__nextHasNoMarginBottom
					/>
					{ ! containerUseGlobalWidth && (
						<RangeControl
							label={ __( 'Max width (px)', 'landing-page-blocks' ) }
							value={ containerMaxWidth }
							onChange={ ( val ) => setAttributes( { containerMaxWidth: val } ) }
							min={ 320 } max={ 1920 }
							__nextHasNoMarginBottom
						/>
					) }
				</PanelBody>

				<PanelBody title={ __( 'Container Style', 'landing-page-blocks' ) } initialOpen={ false }>
					<RadioControl
						label={ __( 'Background', 'landing-page-blocks' ) }
						selected={ containerBgType }
						options={ [
							{ label: __( 'None',     'landing-page-blocks' ), value: 'none' },
							{ label: __( 'Solid',    'landing-page-blocks' ), value: 'solid' },
							{ label: __( 'Gradient', 'landing-page-blocks' ), value: 'gradient' },
						] }
						onChange={ ( val ) => setAttributes( { containerBgType: val } ) }
					/>
					{ containerBgType === 'solid' && (
						<BaseControl label={ __( 'Background colour', 'landing-page-blocks' ) } __nextHasNoMarginBottom>
							<ColorPalette
								value={ containerBgColor }
								onChange={ ( val ) => setAttributes( { containerBgColor: val || '#ffffff' } ) }
							/>
						</BaseControl>
					) }
					{ containerBgType === 'gradient' && (
						<GradientPicker
							value={ containerGradient || null }
							onChange={ ( val ) => setAttributes( { containerGradient: val ?? '' } ) }
						/>
					) }
					<RangeControl
						label={ __( 'Border radius (px)', 'landing-page-blocks' ) }
						value={ containerBorderRadius }
						onChange={ ( val ) => setAttributes( { containerBorderRadius: val } ) }
						min={ 0 } max={ 48 }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Shadow', 'landing-page-blocks' ) }
						value={ containerShadowLevel }
						options={ [
							{ label: __( 'None',   'landing-page-blocks' ), value: 'none' },
							{ label: __( 'Subtle', 'landing-page-blocks' ), value: 'subtle' },
							{ label: __( 'Medium', 'landing-page-blocks' ), value: 'medium' },
							{ label: __( 'Large',  'landing-page-blocks' ), value: 'large' },
						] }
						onChange={ ( val ) => setAttributes( { containerShadowLevel: val } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody title={ __( 'Container Padding', 'landing-page-blocks' ) } initialOpen={ true }>
					<RangeControl label={ __( 'Top (px)',    'landing-page-blocks' ) } value={ containerPaddingTop }    onChange={ ( val ) => setAttributes( { containerPaddingTop: val } ) }    min={ 0 } max={ 200 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Bottom (px)', 'landing-page-blocks' ) } value={ containerPaddingBottom } onChange={ ( val ) => setAttributes( { containerPaddingBottom: val } ) } min={ 0 } max={ 200 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Left (px)',   'landing-page-blocks' ) } value={ containerPaddingLeft }   onChange={ ( val ) => setAttributes( { containerPaddingLeft: val } ) }   min={ 0 } max={ 200 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Right (px)',  'landing-page-blocks' ) } value={ containerPaddingRight }  onChange={ ( val ) => setAttributes( { containerPaddingRight: val } ) }  min={ 0 } max={ 200 } __nextHasNoMarginBottom />
				</PanelBody>

				<PanelBody title={ __( 'Section Padding', 'landing-page-blocks' ) } initialOpen={ false }>
					<RangeControl label={ __( 'Top (px)',    'landing-page-blocks' ) } value={ paddingTop }    onChange={ ( val ) => setAttributes( { paddingTop: val } ) }    min={ 0 } max={ 300 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Bottom (px)', 'landing-page-blocks' ) } value={ paddingBottom } onChange={ ( val ) => setAttributes( { paddingBottom: val } ) } min={ 0 } max={ 300 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Left (px)',   'landing-page-blocks' ) } value={ paddingLeft }   onChange={ ( val ) => setAttributes( { paddingLeft: val } ) }   min={ 0 } max={ 150 } __nextHasNoMarginBottom />
					<RangeControl label={ __( 'Right (px)',  'landing-page-blocks' ) } value={ paddingRight }  onChange={ ( val ) => setAttributes( { paddingRight: val } ) }  min={ 0 } max={ 150 } __nextHasNoMarginBottom />
				</PanelBody>
			</InspectorControls>

			<section { ...blockProps }>
				<div { ...innerBlocksProps } />
			</section>
		</>
	);
}
