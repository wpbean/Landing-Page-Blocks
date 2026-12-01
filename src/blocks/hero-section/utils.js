/**
 * Builds the inline style object for the section element.
 * Uses CSS custom properties so the SCSS can reference them with fallback defaults.
 */
export function buildSectionStyle( attrs ) {
	const {
		backgroundType, backgroundGradient,
		backgroundImageUrl, backgroundImagePosition, backgroundImageSize,
		backgroundImageRepeat, backgroundImageAttachment,
		solidBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		headingMaxWidth, headingColor, headingFontSize, headingLetterSpacing, headingLineHeight,
		descriptionColor, descriptionFontSize, descriptionMaxWidth,
		badgeBgColor, badgeLabelColor, badgeCtaColor,
		badgeBorderColor, badgeBorderWidth, badgeBorderStyle, badgeBorderRadius,
		badgeBoxShadow,
		primaryBtnBgColor, primaryBtnTextColor,
		secondaryBtnBgColor, secondaryBtnTextColor,
		secondaryBtnBorderColor, secondaryBtnBorderWidth, secondaryBtnBorderStyle,
		secondaryBtnBoxShadow,
		heroMediaBoxShadow,
	} = attrs;

	const style = {
		// Spacing
		'--lph-pt': `${ paddingTop }px`,
		'--lph-pb': `${ paddingBottom }px`,
		'--lph-pl': `${ paddingLeft }px`,
		'--lph-pr': `${ paddingRight }px`,
		// Heading
		'--lph-h-maxw': headingMaxWidth > 0 ? `${ headingMaxWidth }px` : 'none',
		'--lph-h-color': headingColor,
		'--lph-h-size': `${ headingFontSize }px`,
		'--lph-h-ls': `${ headingLetterSpacing }px`,
		'--lph-h-lh': headingLineHeight,
		// Description
		'--lph-d-color': descriptionColor,
		'--lph-d-size': `${ descriptionFontSize }px`,
		'--lph-d-maxw': `${ descriptionMaxWidth }px`,
		// Badge colours
		'--lph-badge-bg': badgeBgColor,
		'--lph-badge-label': badgeLabelColor,
		'--lph-badge-cta': badgeCtaColor,
		// Badge border
		'--lph-badge-border-color': badgeBorderColor,
		'--lph-badge-border-width': `${ badgeBorderWidth }px`,
		'--lph-badge-border-style': badgeBorderStyle,
		'--lph-badge-radius': `${ badgeBorderRadius }px`,
		'--lph-badge-shadow': badgeBoxShadow
			? '0 0 0 1px rgba(0,0,0,0.08) inset, 0 1px 2px rgba(0,0,0,0.04)'
			: 'none',
		// Primary button
		'--lph-p1-bg': primaryBtnBgColor,
		'--lph-p1-color': primaryBtnTextColor,
		// Secondary button
		'--lph-p2-bg': secondaryBtnBgColor,
		'--lph-p2-color': secondaryBtnTextColor,
		'--lph-p2-border-color': secondaryBtnBorderColor,
		'--lph-p2-border-width': `${ secondaryBtnBorderWidth }px`,
		'--lph-p2-border-style': secondaryBtnBorderStyle,
		'--lph-p2-shadow': secondaryBtnBoxShadow
			? '0 0 0 1px rgba(0,0,0,0.08) inset, 0 1px 1px rgba(0,0,0,0.03), 0 2px 2px rgba(0,0,0,0.06)'
			: 'none',
		'--lph-media-shadow': heroMediaBoxShadow !== false
			? '0 0 0 1px rgba(0,0,0,0.08) inset, 0 2px 2px rgba(0,0,0,0.06), 0 8px 16px -4px rgba(0,0,0,0.12)'
			: 'none',
	};

	// Background
	if ( backgroundType === 'custom-gradient' && backgroundGradient ) {
		style.backgroundImage = backgroundGradient;
	} else if ( backgroundType === 'image' && backgroundImageUrl ) {
		style.backgroundImage = `url(${ backgroundImageUrl })`;
		style.backgroundPosition = backgroundImagePosition;
		style.backgroundSize = backgroundImageSize;
		style.backgroundRepeat = backgroundImageRepeat;
		style.backgroundAttachment = backgroundImageAttachment;
	} else if ( backgroundType === 'solid' ) {
		style.backgroundImage = 'none';
		style.backgroundColor = solidBgColor;
	} else if ( backgroundType === 'none' ) {
		style.backgroundImage = 'none';
		style.backgroundColor = 'transparent';
	}
	// 'mesh' → no inline override; SCSS provides the mesh gradient

	return style;
}

/** Builds rel attribute string from opensInNewTab + nofollow flags. */
export function buildRel( opensInNewTab, nofollow ) {
	const parts = [];
	if ( opensInNewTab ) {
		parts.push( 'noreferrer', 'noopener' );
	}
	if ( nofollow ) {
		parts.push( 'nofollow' );
	}
	return parts.length ? parts.join( ' ' ) : undefined;
}
