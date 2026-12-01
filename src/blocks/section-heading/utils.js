// Heading level → Vercel design-system typography presets
export const HEADING_PRESETS = {
	h1: { fontSize: 48, letterSpacing: -2.4,  lineHeight: 1 },
	h2: { fontSize: 32, letterSpacing: -1.28, lineHeight: 1.25 },
	h3: { fontSize: 24, letterSpacing: -0.96, lineHeight: 1.33 },
	h4: { fontSize: 20, letterSpacing: -0.6,  lineHeight: 1.4 },
};

export function buildSectionStyle( attributes ) {
	const {
		sectionBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		textAlign, contentMaxWidth,
		headingColor, headingFontSize, headingLetterSpacing, headingLineHeight, headingWeight,
		descriptionColor, descriptionFontSize, descriptionMaxWidth,
		eyebrowColor,
		longContentColor, longContentFontSize, longContentMaxWidth,
	} = attributes;

	const style = {
		'--lsh-bg':               sectionBgColor,
		'--lsh-pt':               `${ paddingTop }px`,
		'--lsh-pb':               `${ paddingBottom }px`,
		'--lsh-pl':               `${ paddingLeft }px`,
		'--lsh-pr':               `${ paddingRight }px`,
		'--lsh-align':            textAlign,
		'--lsh-max-width':        `${ contentMaxWidth }px`,
		'--lsh-heading-color':    headingColor,
		'--lsh-heading-size':     `${ headingFontSize }px`,
		'--lsh-heading-spacing':  `${ headingLetterSpacing }px`,
		'--lsh-heading-lh':       headingLineHeight,
		'--lsh-heading-weight':   headingWeight,
		'--lsh-desc-color':       descriptionColor,
		'--lsh-desc-size':        `${ descriptionFontSize }px`,
		'--lsh-desc-max-width':   `${ descriptionMaxWidth }px`,
		'--lsh-eyebrow-color':    eyebrowColor,
		'--lsh-long-color':       longContentColor,
		'--lsh-long-size':        `${ longContentFontSize }px`,
	};

	// Empty max-width → emit nothing so the text follows the container width.
	if ( typeof longContentMaxWidth === 'number' ) {
		style[ '--lsh-long-max-width' ] = `${ longContentMaxWidth }px`;
	}

	return style;
}
