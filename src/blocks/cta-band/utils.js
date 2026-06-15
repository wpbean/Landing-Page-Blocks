export const SHADOW_MAP = {
	none:   'none',
	subtle: '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a',
	medium: '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a, 0px 8px 8px -8px #0000000a',
	large:  '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a, 0px 8px 16px -4px #0000000a',
};

// The brand mesh gradient — three colour-pair stops blended as overlapping radials on white.
export const MESH_GRADIENT =
	'radial-gradient(ellipse at 15% 60%, rgba(0,124,240,0.28) 0%, transparent 55%),' +
	'radial-gradient(ellipse at 80% 15%, rgba(121,40,202,0.22) 0%, transparent 55%),' +
	'radial-gradient(ellipse at 65% 88%, rgba(255,0,128,0.22) 0%, transparent 55%),' +
	'radial-gradient(ellipse at 28% 18%, rgba(0,223,216,0.22) 0%, transparent 50%),' +
	'radial-gradient(ellipse at 82% 65%, rgba(249,203,40,0.18) 0%, transparent 50%),' +
	'radial-gradient(ellipse at 50% 50%, rgba(255,77,77,0.1) 0%, transparent 60%),' +
	'#ffffff';

export function buildBg( attributes ) {
	const { bgStyle, bgSolidColor, customGradient } = attributes;
	if ( bgStyle === 'mesh' )            return MESH_GRADIENT;
	if ( bgStyle === 'custom-gradient' ) return customGradient || MESH_GRADIENT;
	if ( bgStyle === 'dark' )            return '#171717';
	if ( bgStyle === 'light' )           return '#fafafa';
	return bgSolidColor || '#ffffff';
}

export function buildSectionStyle( attributes ) {
	const {
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		contentMaxWidth, textAlign, containerRadius,
		headingColor, headingFontSize, headingLetterSpacing, headingLineHeight,
		descriptionColor, descriptionFontSize,
		eyebrowColor,
		primaryBtnBgColor, primaryBtnTextColor, primaryBtnRadius,
		secondaryBtnBgColor, secondaryBtnTextColor, secondaryBtnBorderColor, secondaryBtnBorderWidth, secondaryBtnBorderStyle, secondaryBtnShadow, secondaryBtnRadius,
		cardMaxWidth, outerBgColor, outerSpacingY,
		bgShadow,
		topImageMaxWidth, topImageBorderRadius,
	} = attributes;

	return {
		'--lcb-pt':           `${ paddingTop }px`,
		'--lcb-pb':           `${ paddingBottom }px`,
		'--lcb-pl':           `${ paddingLeft }px`,
		'--lcb-pr':           `${ paddingRight }px`,
		'--lcb-max-w':        `${ contentMaxWidth }px`,
		'--lcb-text-align':   textAlign,
		'--lcb-radius':       `${ containerRadius }px`,
		'--lcb-bg':           buildBg( attributes ),
		'--lcb-card-max-w':   `${ cardMaxWidth }px`,
		'--lcb-outer-bg':     outerBgColor || 'transparent',
		'--lcb-outer-y':      `${ outerSpacingY }px`,
		'--lcb-bg-shadow':    SHADOW_MAP[ bgShadow ] ?? 'none',

		'--lcb-eyebrow-color': eyebrowColor,

		'--lcb-heading-color':   headingColor,
		'--lcb-heading-size':    `${ headingFontSize }px`,
		'--lcb-heading-spacing': `${ headingLetterSpacing }px`,
		'--lcb-heading-lh':      headingLineHeight,

		'--lcb-desc-color': descriptionColor,
		'--lcb-desc-size':  `${ descriptionFontSize }px`,

		'--lcb-pri-bg':     primaryBtnBgColor,
		'--lcb-pri-color':  primaryBtnTextColor,
		'--lcb-pri-radius': `${ primaryBtnRadius }px`,

		'--lcb-sec-bg':           secondaryBtnBgColor,
		'--lcb-sec-color':        secondaryBtnTextColor,
		'--lcb-sec-border':       secondaryBtnBorderColor,
		'--lcb-sec-border-width': `${ secondaryBtnBorderWidth }px`,
		'--lcb-sec-border-style': secondaryBtnBorderStyle,
		'--lcb-sec-shadow':       SHADOW_MAP[ secondaryBtnShadow ] ?? 'none',
		'--lcb-sec-radius':       `${ secondaryBtnRadius }px`,

		'--lcb-top-img-max-w':   `${ topImageMaxWidth }px`,
		'--lcb-top-img-radius':  `${ topImageBorderRadius }px`,
	};
}

export function buildRel( newTab, nofollow ) {
	const parts = [];
	if ( newTab )   parts.push( 'noopener', 'noreferrer' );
	if ( nofollow ) parts.push( 'nofollow' );
	return parts.length ? parts.join( ' ' ) : undefined;
}
