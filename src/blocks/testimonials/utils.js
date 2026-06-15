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
		ctaBgColor, ctaTextColor, ctaBorderColor, ctaRadius,
		ctaShadow, ctaBorderStyle,
	} = attributes;

	const CTA_SHADOW = '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a';

	return {
		'--lt-bg':          sectionBgColor,
		'--lt-pt':          `${ paddingTop }px`,
		'--lt-pb':          `${ paddingBottom }px`,
		'--lt-pl':          `${ paddingLeft }px`,
		'--lt-pr':          `${ paddingRight }px`,
		'--lt-cols':        columns,
		'--lt-col-gap':     `${ columnGap }px`,
		'--lt-row-gap':     `${ rowGap }px`,
		'--lt-card-bg':     cardBgColor,
		'--lt-card-radius': `${ cardBorderRadius }px`,
		'--lt-card-pt':     `${ cardPaddingTop }px`,
		'--lt-card-pb':     `${ cardPaddingBottom }px`,
		'--lt-card-pl':     `${ cardPaddingLeft }px`,
		'--lt-card-pr':     `${ cardPaddingRight }px`,
		'--lt-card-shadow': SHADOW_MAP[ cardShadowLevel ] ?? SHADOW_MAP.medium,
		'--lt-cta-bg':           ctaBgColor,
		'--lt-cta-color':        ctaTextColor,
		'--lt-cta-border':       ctaBorderColor,
		'--lt-cta-radius':       `${ ctaRadius }px`,
		'--lt-cta-shadow':       ctaShadow ? CTA_SHADOW : 'none',
		'--lt-cta-border-style': ctaBorderStyle || 'solid',
	};
}
