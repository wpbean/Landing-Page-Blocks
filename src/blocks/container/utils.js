export const SHADOW_MAP = {
	none:   'none',
	subtle: '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a',
	medium: '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a, 0px 8px 8px -8px #0000000a',
	large:  '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a, 0px 8px 16px -4px #0000000a',
};

export function buildContainerBg( { containerBgType, containerBgColor, containerGradient } ) {
	if ( containerBgType === 'gradient' ) return containerGradient || 'none';
	if ( containerBgType === 'solid'    ) return containerBgColor;
	return 'transparent';
}

export function buildSectionStyle( attributes ) {
	const {
		sectionBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		containerUseGlobalWidth, containerMaxWidth,
		containerBorderRadius, containerShadowLevel,
		containerPaddingTop, containerPaddingBottom, containerPaddingLeft, containerPaddingRight,
	} = attributes;

	return {
		'--lpc-section-bg': sectionBgColor,
		'--lpc-pt':         `${ paddingTop }px`,
		'--lpc-pb':         `${ paddingBottom }px`,
		'--lpc-pl':         `${ paddingLeft }px`,
		'--lpc-pr':         `${ paddingRight }px`,

		'--lpc-container-max-width': containerUseGlobalWidth
			? 'var(--lpb-container-max-width, 1200px)'
			: `${ containerMaxWidth }px`,

		'--lpc-container-bg':     buildContainerBg( attributes ),
		'--lpc-container-radius': `${ containerBorderRadius }px`,
		'--lpc-container-shadow': SHADOW_MAP[ containerShadowLevel ] ?? 'none',

		'--lpc-container-pt': `${ containerPaddingTop }px`,
		'--lpc-container-pb': `${ containerPaddingBottom }px`,
		'--lpc-container-pl': `${ containerPaddingLeft }px`,
		'--lpc-container-pr': `${ containerPaddingRight }px`,
	};
}
