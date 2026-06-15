export const SHADOW_MAP = {
	none:   'none',
	subtle: '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a',
	medium: '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a, 0px 8px 8px -8px #0000000a',
	large:  '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a, 0px 8px 16px -4px #0000000a',
};

export function buildContainerBg( attributes ) {
	const { containerBgType, containerBgColor, containerGradient } = attributes;
	if ( containerBgType === 'gradient' ) {
		return containerGradient || 'linear-gradient(135deg, #f3e8ff, #fce7f3)';
	}
	return containerBgColor;
}

export function buildSectionStyle( attributes ) {
	const {
		sectionBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		containerBorderRadius,
		containerPaddingTop, containerPaddingBottom, containerPaddingLeft, containerPaddingRight,
		containerShadowLevel, containerMaxWidth,
		columnGap, contentWidth,
		headingColor, headingFontSize, headingLetterSpacing, headingLineHeight,
		descriptionColor, descriptionFontSize,
		checkIconColor, checkTextColor, checkTextSize, checklistColumns,
		mediaBorderRadius, mediaPanelBgColor, mediaPanelShadow,
		primaryBtnBgColor, primaryBtnTextColor, primaryBtnRadius,
		secondaryBtnBgColor, secondaryBtnTextColor, secondaryBtnBorderColor, secondaryBtnRadius,
	} = attributes;

	const mediaWidth = 100 - contentWidth;

	return {
		'--lfc-section-bg':          sectionBgColor,
		'--lfc-pt':                  `${ paddingTop }px`,
		'--lfc-pb':                  `${ paddingBottom }px`,
		'--lfc-pl':                  `${ paddingLeft }px`,
		'--lfc-pr':                  `${ paddingRight }px`,

		'--lfc-container-bg':        buildContainerBg( attributes ),
		'--lfc-container-radius':    `${ containerBorderRadius }px`,
		'--lfc-container-pt':        `${ containerPaddingTop }px`,
		'--lfc-container-pb':        `${ containerPaddingBottom }px`,
		'--lfc-container-pl':        `${ containerPaddingLeft }px`,
		'--lfc-container-pr':        `${ containerPaddingRight }px`,
		'--lfc-container-shadow':    SHADOW_MAP[ containerShadowLevel ] ?? 'none',
		'--lfc-container-max-width': `${ containerMaxWidth }px`,
		'--lfc-col-gap':             `${ columnGap }px`,
		'--lfc-content-col':         `${ contentWidth }fr`,
		'--lfc-media-col':           `${ mediaWidth }fr`,

		'--lfc-heading-color':       headingColor,
		'--lfc-heading-size':        `${ headingFontSize }px`,
		'--lfc-heading-spacing':     `${ headingLetterSpacing }px`,
		'--lfc-heading-lh':          headingLineHeight,

		'--lfc-desc-color':          descriptionColor,
		'--lfc-desc-size':           `${ descriptionFontSize }px`,

		'--lfc-check-icon-color':    checkIconColor,
		'--lfc-check-text-color':    checkTextColor,
		'--lfc-check-text-size':     `${ checkTextSize }px`,
		'--lfc-check-cols':          checklistColumns,

		'--lfc-media-radius':        `${ mediaBorderRadius }px`,
		'--lfc-media-panel-bg':      mediaPanelBgColor,
		'--lfc-media-panel-shadow':  SHADOW_MAP[ mediaPanelShadow ] ?? SHADOW_MAP.subtle,

		'--lfc-pri-bg':              primaryBtnBgColor,
		'--lfc-pri-color':           primaryBtnTextColor,
		'--lfc-pri-radius':          `${ primaryBtnRadius }px`,

		'--lfc-sec-bg':              secondaryBtnBgColor,
		'--lfc-sec-color':           secondaryBtnTextColor,
		'--lfc-sec-border':          secondaryBtnBorderColor,
		'--lfc-sec-radius':          `${ secondaryBtnRadius }px`,
	};
}
