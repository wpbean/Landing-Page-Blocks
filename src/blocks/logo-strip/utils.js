const JUSTIFY_MAP = {
	left:   'flex-start',
	center: 'center',
	right:  'flex-end',
};

export function buildSectionStyle( attributes ) {
	const {
		sectionBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		logoHeight, columnGap, rowGap,
		logoAlign,
		logoOpacity,
	} = attributes;

	return {
		'--ll-bg':         sectionBgColor,
		'--ll-pt':         `${ paddingTop }px`,
		'--ll-pb':         `${ paddingBottom }px`,
		'--ll-pl':         `${ paddingLeft }px`,
		'--ll-pr':         `${ paddingRight }px`,
		'--ll-logo-h':     `${ logoHeight }px`,
		'--ll-col-gap':    `${ columnGap }px`,
		'--ll-row-gap':    `${ rowGap }px`,
		'--ll-justify':    JUSTIFY_MAP[ logoAlign ] ?? 'center',
		'--ll-logo-opacity': logoOpacity / 100,
	};
}

