/**
 * Build the inline style object for the pricing-table section element.
 */
export function buildSectionStyle( attrs ) {
	const {
		solidBgColor,
		paddingTop, paddingBottom, paddingLeft, paddingRight,
	} = attrs;

	return {
		backgroundColor: solidBgColor || '#fafafa',
		paddingTop:    `${ paddingTop }px`,
		paddingBottom: `${ paddingBottom }px`,
		paddingLeft:   `${ paddingLeft }px`,
		paddingRight:  `${ paddingRight }px`,
	};
}

/**
 * Get the price value for the active cycle from a plan.
 *
 * @param {Object} plan  Plan object.
 * @param {string} cycle 'annual' | 'monthly' | 'lifetime'
 * @return {string}
 */
export function getPlanPrice( plan, cycle ) {
	if ( cycle === 'monthly' ) return plan.monthlyPrice || '';
	if ( cycle === 'lifetime' ) return plan.lifetimePrice || '';
	return plan.annualPrice || '';
}

/**
 * Get the period label for the active cycle from a plan.
 */
export function getPlanPeriod( plan, cycle ) {
	if ( cycle === 'monthly' ) return plan.monthlyPeriodLabel || '';
	if ( cycle === 'lifetime' ) return plan.lifetimePeriodLabel || '';
	return plan.annualPeriodLabel || '';
}

/**
 * Get the original (strikethrough) price for the active cycle.
 */
export function getPlanOriginalPrice( plan, cycle ) {
	if ( cycle === 'monthly' ) return plan.originalMonthlyPrice || '';
	if ( cycle === 'lifetime' ) return plan.originalLifetimePrice || '';
	return plan.originalAnnualPrice || '';
}

/**
 * Get the Freemius pricing-row ID for the active cycle.
 * This is passed as `pricing_id` to handler.open() to select the exact licence tier.
 */
export function getFreemiusPricingId( plan, cycle ) {
	if ( cycle === 'monthly' ) return plan.freemiusMonthlyPricingId || '';
	if ( cycle === 'lifetime' ) return plan.freemiusLifetimePricingId || '';
	return plan.freemiusAnnualPricingId || '';
}

/**
 * Determine how many cycles are enabled.
 */
export function countEnabledCycles( { showAnnual, showMonthly, showLifetime } ) {
	return [ showAnnual, showMonthly, showLifetime ].filter( Boolean ).length;
}

/**
 * Return an array of enabled cycle objects { key, label }.
 */
export function getEnabledCycles( { showAnnual, showMonthly, showLifetime } ) {
	const cycles = [];
	if ( showAnnual )   cycles.push( { key: 'annual',   label: 'Annual' } );
	if ( showMonthly )  cycles.push( { key: 'monthly',  label: 'Monthly' } );
	if ( showLifetime ) cycles.push( { key: 'lifetime', label: 'Lifetime' } );
	return cycles;
}
