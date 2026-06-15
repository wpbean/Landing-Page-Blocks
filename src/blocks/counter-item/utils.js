export const SHADOW_MAP = {
	none:   'none',
	subtle: '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a',
	medium: '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a, 0px 8px 8px -8px #0000000a',
	float:  '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a, 0px 8px 16px -4px #0000000a',
};

export function buildSectionStyle( attributes ) {
	const {
		sectionBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		columns, columnGap, rowGap,
		cardBgColor, cardBorderRadius,
		cardPaddingTop, cardPaddingBottom, cardPaddingLeft, cardPaddingRight,
		cardBorderEnable, cardBorderColor, cardBorderWidth, cardBorderStyle,
		cardShadowLevel,
		iconBgColor, iconSize, iconBorderRadius, iconFontSize, iconColor,
		numberColor, numberFontSize, numberFontWeight, numberLetterSpacing,
		labelColor, labelFontSize,
	} = attributes;

	return {
		'--lbc-bg':      sectionBgColor,
		'--lbc-pt':      `${ paddingTop }px`,
		'--lbc-pb':      `${ paddingBottom }px`,
		'--lbc-pl':      `${ paddingLeft }px`,
		'--lbc-pr':      `${ paddingRight }px`,
		'--lbc-cols':    columns,
		'--lbc-col-gap': `${ columnGap }px`,
		'--lbc-row-gap': `${ rowGap }px`,

		'--lpb-ci-card-bg':        cardBgColor,
		'--lpb-ci-card-radius':    `${ cardBorderRadius }px`,
		'--lpb-ci-pt':             `${ cardPaddingTop }px`,
		'--lpb-ci-pb':             `${ cardPaddingBottom }px`,
		'--lpb-ci-pl':             `${ cardPaddingLeft }px`,
		'--lpb-ci-pr':             `${ cardPaddingRight }px`,
		'--lpb-ci-shadow':         SHADOW_MAP[ cardShadowLevel ] ?? SHADOW_MAP.medium,
		'--lpb-ci-icon-bg':        iconBgColor,
		'--lpb-ci-icon-size':      `${ iconSize }px`,
		'--lpb-ci-icon-radius':    `${ iconBorderRadius }px`,
		'--lpb-ci-icon-font-size': `${ iconFontSize }px`,
		'--lpb-ci-icon-color':     iconColor,
		'--lpb-ci-num-color':      numberColor,
		'--lpb-ci-num-size':       `${ numberFontSize }px`,
		'--lpb-ci-num-weight':     numberFontWeight,
		'--lpb-ci-num-tracking':   `${ numberLetterSpacing }px`,
		'--lpb-ci-label-color':    labelColor,
		'--lpb-ci-label-size':     `${ labelFontSize }px`,
		...( cardBorderEnable && {
			'--lpb-ci-border': `${ cardBorderWidth }px ${ cardBorderStyle } ${ cardBorderColor }`,
		} ),
	};
}
