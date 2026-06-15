/**
 * Pricing Table — view.js (frontend only)
 *
 * Handles:
 *   1. Billing cycle toggle — switches visible prices/periods across all cards.
 *   2. Freemius checkout popup — lazy-loads checkout.min.js and opens the overlay.
 */

document.querySelectorAll( '.lpb-pricing' ).forEach( ( section ) => {
	const toggleBtns   = Array.from( section.querySelectorAll( '.lpb-pricing__toggle-btn' ) );
	const activeBgColor  = section.dataset.toggleActiveBg    || '#171717';
	const activeTextColor = section.dataset.toggleActiveColor || '#ffffff';

	// ── 1. Billing toggle ──────────────────────────────────────────────────────

	toggleBtns.forEach( ( btn ) => {
		btn.addEventListener( 'click', () => {
			const cycle = btn.dataset.cycle;
			if ( ! cycle ) return;

			// Update button states
			toggleBtns.forEach( ( b ) => {
				if ( b === btn ) {
					b.classList.add( 'is-active' );
					b.style.background = activeBgColor;
					b.style.color      = activeTextColor;
				} else {
					b.classList.remove( 'is-active' );
					b.style.background = '';
					b.style.color      = '';
				}
			} );

			// Update section active cycle
			section.dataset.activeCycle = cycle;

			// Update each card
			section.querySelectorAll( '.lpb-pricing__card' ).forEach( ( card ) => {
				// Price
				const priceEl = card.querySelector( '.lpb-pricing__price' );
				if ( priceEl ) {
					const val = priceEl.dataset[ cycle + 'Price' ];
					if ( val !== undefined ) priceEl.textContent = val;
				}

				// Period
				const periodEl = card.querySelector( '.lpb-pricing__period' );
				if ( periodEl ) {
					const key = cycle.charAt( 0 ).toUpperCase() + cycle.slice( 1 );
					const val = periodEl.dataset[ cycle + 'Period' ];
					if ( val !== undefined ) periodEl.textContent = val;
				}

				// Original price (strikethrough)
				const origEl = card.querySelector( '.lpb-pricing__original-price' );
				if ( origEl ) {
					const val = origEl.dataset[ cycle + 'Price' ];
					if ( val !== undefined ) {
						origEl.textContent    = val;
						origEl.style.display  = val ? 'block' : 'none';
					}
				}

				// Freemius CTA — update current cycle
				const ctaEl = card.querySelector( '.lpb-pricing__cta--freemius' );
				if ( ctaEl ) {
					ctaEl.dataset.currentCycle = cycle;
				}
			} );
		} );
	} );

	// ── 2. Freemius checkout ───────────────────────────────────────────────────

	section.querySelectorAll( '.lpb-pricing__cta--freemius' ).forEach( ( btn ) => {
		btn.addEventListener( 'click', () => {
			const pluginId  = btn.dataset.fsPluginId;
			const publicKey = btn.dataset.fsPublicKey;
			const planId    = btn.dataset.fsPlanId;   // single plan ID for this product
			const cycle     = btn.dataset.currentCycle || 'annual';
			const sandbox   = btn.dataset.fsSandbox === 'true';
			const licenses  = parseInt( btn.dataset.fsLicenses, 10 ) || 1;
			const currency  = btn.dataset.fsCurrency || 'usd';

			// Pick the pricing-row ID for the current cycle — this selects the
			// exact licence tier in the checkout (matches PHP data-plan-id logic)
			let pricingId;
			if ( cycle === 'monthly' ) {
				pricingId = btn.dataset.fsMonthlyPricingId;
			} else if ( cycle === 'lifetime' ) {
				pricingId = btn.dataset.fsLifetimePricingId;
			} else {
				pricingId = btn.dataset.fsAnnualPricingId;
			}

			function openCheckout() {
				const config = {
					plugin_id:  pluginId,
					plan_id:    planId,
					public_key: publicKey,
				};
				if ( sandbox ) {
					config.sandbox = { ctx: '' };
				}
				const handler = FS.Checkout.configure( config );
				const openOpts = {
					licenses,
					billing_cycle: cycle,
					currency,
				};
				if ( pricingId ) {
					openOpts.pricing_id = pricingId;
				}
				handler.open( openOpts );
			}

			if ( window.FS && window.FS.Checkout ) {
				openCheckout();
				return;
			}

			// Avoid appending the script twice if multiple buttons are clicked quickly
			if ( document.querySelector( 'script[src*="checkout.freemius.com"]' ) ) {
				let attempts = 0;
				const poll = setInterval( () => {
					if ( window.FS && window.FS.Checkout ) {
						clearInterval( poll );
						openCheckout();
					} else if ( ++attempts >= 50 ) {
						clearInterval( poll ); // 5 s timeout
					}
				}, 100 );
				return;
			}

			const script  = document.createElement( 'script' );
			script.src    = 'https://checkout.freemius.com/checkout.min.js';
			script.onload = openCheckout;
			document.head.appendChild( script );
		} );
	} );
} );
