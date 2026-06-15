export function buildRel( newTab, nofollow ) {
	const parts = [];
	if ( newTab ) parts.push( 'noopener', 'noreferrer' );
	if ( nofollow ) parts.push( 'nofollow' );
	return parts.length ? parts.join( ' ' ) : undefined;
}

// Elevation levels from DESIGN.md — stacked shadows + inset hairline ring.
export const SHADOW_MAP = {
	none:     'none',
	hairline: '0 0 0 1px #00000014 inset',
	subtle:   '0 0 0 1px #00000014 inset, 0px 1px 1px #00000005, 0px 2px 2px #0000000a',
	medium:   '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a, 0px 8px 8px -8px #0000000a',
	large:    '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a, 0px 8px 16px -4px #0000000a',
};

export function buildSectionStyle( attributes ) {
	const {
		sectionBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		columns, columnGap, rowGap,
		cardBgColor, cardBorderRadius,
		cardPaddingTop, cardPaddingBottom, cardPaddingLeft, cardPaddingRight,
		cardBorderStyle, cardBorderWidth, cardShadowLevel,
		iconSizeVertical, iconSizeHorizontal, iconBorderRadius, iconBgShow, iconBgColor,
		titleSize, titleColor,
		descSize, descColor,
		cardLinkColor, cardLinkSize,
	} = attributes;

	return {
		'--lbc-bg':           sectionBgColor,
		'--lbc-pt':           `${ paddingTop }px`,
		'--lbc-pb':           `${ paddingBottom }px`,
		'--lbc-pl':           `${ paddingLeft }px`,
		'--lbc-pr':           `${ paddingRight }px`,
		'--lbc-cols':         columns,
		'--lbc-col-gap':      `${ columnGap }px`,
		'--lbc-row-gap':      `${ rowGap }px`,
		'--lbc-card-bg':      cardBgColor,
		'--lbc-card-radius':  `${ cardBorderRadius }px`,
		'--lbc-card-pt':      `${ cardPaddingTop }px`,
		'--lbc-card-pb':      `${ cardPaddingBottom }px`,
		'--lbc-card-pl':      `${ cardPaddingLeft }px`,
		'--lbc-card-pr':      `${ cardPaddingRight }px`,
		'--lbc-border-style': cardBorderStyle,
		'--lbc-border-width': `${ cardBorderWidth }px`,
		'--lbc-card-shadow':  SHADOW_MAP[ cardShadowLevel ] ?? SHADOW_MAP.medium,
		'--lbc-icon-size-v':  `${ iconSizeVertical }px`,
		'--lbc-icon-size-h':  `${ iconSizeHorizontal }px`,
		'--lbc-icon-radius':  `${ iconBorderRadius }px`,
		'--lbc-icon-bg':      iconBgShow ? iconBgColor : 'transparent',
		'--lbc-title-size':   `${ titleSize }px`,
		'--lbc-title-color':  titleColor,
		'--lbc-desc-size':    `${ descSize }px`,
		'--lbc-desc-color':   descColor,
		'--lbc-link-color':   cardLinkColor,
		'--lbc-link-size':    `${ cardLinkSize }px`,
	};
}
