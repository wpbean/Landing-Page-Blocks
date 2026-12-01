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
		tabNavBgColor,
		activeTabBgColor,
		activeTabShadow,
		textTabBorderColor, textTabBorderHoverColor, textTabBorderActiveColor,
		tabIconSize,
		tabNavItemMinWidth = 80,
		tabNavRows         = 1,
		tabNavGap          = 4,
		tabNavPadding      = 6,
		tabs               = [],
		ctaBgColor, ctaTextColor, ctaBorderColor, ctaRadius,
		ctaShadow, ctaBorderStyle,
	} = attributes;

	const CTA_SHADOW = '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a';
	const navCols    = Math.ceil( ( tabs.length || 1 ) / Math.max( tabNavRows, 1 ) );

	return {
		'--lit-bg':             sectionBgColor,
		'--lit-pt':             `${ paddingTop }px`,
		'--lit-pb':             `${ paddingBottom }px`,
		'--lit-pl':             `${ paddingLeft }px`,
		'--lit-pr':             `${ paddingRight }px`,
		'--lit-nav-bg':         tabNavBgColor,
		'--lit-active-bg':      activeTabBgColor,
		'--lit-active-shadow':  SHADOW_MAP[ activeTabShadow ] ?? SHADOW_MAP.subtle,
		'--lit-text-tab-border':        textTabBorderColor       || '#ebebeb',
		'--lit-text-tab-border-hover':  textTabBorderHoverColor  || '#a1a1a1',
		'--lit-text-tab-border-active': textTabBorderActiveColor || 'transparent',
		'--lit-icon-size':      `${ tabIconSize }px`,
		'--lit-nav-gap':        `${ tabNavGap }px`,
		'--lit-nav-padding':    `${ tabNavPadding }px`,
		'--lit-nav-item-min-width': `${ tabNavItemMinWidth }px`,
		'--lit-nav-cols':       `repeat(${ navCols }, minmax(${ tabNavItemMinWidth }px, 1fr))`,
		'--lit-cta-bg':           ctaBgColor     || '#ffffff',
		'--lit-cta-color':        ctaTextColor   || '#171717',
		'--lit-cta-border':       ctaBorderColor || '#ebebeb',
		'--lit-cta-radius':       `${ ctaRadius ?? 100 }px`,
		'--lit-cta-shadow':       ctaShadow ? CTA_SHADOW : 'none',
		'--lit-cta-border-style': ctaBorderStyle || 'solid',
	};
}
