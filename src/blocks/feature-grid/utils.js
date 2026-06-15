export const SHADOW_MAP = {
	none:   'none',
	subtle: '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a',
	medium: '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a, 0px 8px 8px -8px #0000000a',
	large:  '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a, 0px 8px 16px -4px #0000000a',
};

export function buildSectionStyle( attributes ) {
	const {
		sectionBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		columns, columnGap, rowGap,
		cardBgColor, cardBorderRadius,
		cardPaddingTop, cardPaddingBottom, cardPaddingLeft, cardPaddingRight,
		cardShadowLevel,
		iconSize, iconBorderRadius, iconFontSize,
	} = attributes;

	return {
		'--lfg-bg':          sectionBgColor,
		'--lfg-pt':          `${ paddingTop }px`,
		'--lfg-pb':          `${ paddingBottom }px`,
		'--lfg-pl':          `${ paddingLeft }px`,
		'--lfg-pr':          `${ paddingRight }px`,
		'--lfg-cols':        columns,
		'--lfg-col-gap':     `${ columnGap }px`,
		'--lfg-row-gap':     `${ rowGap }px`,
		'--lfg-card-bg':     cardBgColor,
		'--lfg-card-radius': `${ cardBorderRadius }px`,
		'--lfg-card-pt':     `${ cardPaddingTop }px`,
		'--lfg-card-pb':     `${ cardPaddingBottom }px`,
		'--lfg-card-pl':     `${ cardPaddingLeft }px`,
		'--lfg-card-pr':     `${ cardPaddingRight }px`,
		'--lfg-card-shadow': SHADOW_MAP[ cardShadowLevel ] ?? SHADOW_MAP.subtle,
		'--lfg-icon-size':   `${ iconSize }px`,
		'--lfg-icon-radius': `${ iconBorderRadius }px`,
		'--lfg-icon-font':   `${ iconFontSize }px`,
	};
}
