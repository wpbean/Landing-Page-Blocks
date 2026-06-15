export const SHADOW_MAP = {
	none:   'none',
	subtle: '0 0 0 1px #00000014 inset',
	medium: '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a, 0px 8px 8px -8px #0000000a',
	large:  '0 0 0 1px #00000014 inset, 0px 2px 2px #0000000a, 0px 8px 16px -4px #0000000a',
};

export function buildSectionStyle( attributes ) {
	const {
		sectionBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
		contentMaxWidth,
		tabActiveColor,
		itemGap,
		cardBgColor, cardBorderRadius, cardShadowLevel,
		activeQuestionColor,
	} = attributes;

	return {
		'--lf-bg':             sectionBgColor,
		'--lf-pt':             `${ paddingTop }px`,
		'--lf-pb':             `${ paddingBottom }px`,
		'--lf-pl':             `${ paddingLeft }px`,
		'--lf-pr':             `${ paddingRight }px`,
		'--lf-max-w':          `${ contentMaxWidth }px`,
		'--lf-tab-active':     tabActiveColor,
		'--lf-item-gap':       `${ itemGap }px`,
		'--lf-card-bg':        cardBgColor,
		'--lf-card-radius':    `${ cardBorderRadius }px`,
		'--lf-card-shadow':    SHADOW_MAP[ cardShadowLevel ] ?? SHADOW_MAP.subtle,
		'--lf-active-q-color': activeQuestionColor,
	};
}

export function deriveGroups( items ) {
	const seen = new Set();
	const groups = [];
	items.forEach( ( item ) => {
		const g = ( item.group || 'General' ).trim();
		if ( ! seen.has( g ) ) {
			seen.add( g );
			groups.push( g );
		}
	} );
	return groups;
}
