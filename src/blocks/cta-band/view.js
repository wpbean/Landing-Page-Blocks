/**
 * CTA Band — view.js (frontend only)
 * Handles the Freemius checkout popup for primary and secondary buttons.
 */

document.querySelectorAll( '.lpb-cta-band__btn--freemius[data-fs-plugin-id]' ).forEach( ( btn ) => {
	let handler = null;

	btn.addEventListener( 'click', () => {
		const pluginId     = btn.dataset.fsPluginId;
		const publicKey    = btn.dataset.fsPublicKey;
		const planId       = btn.dataset.fsPlanId;
		const billingCycle = btn.dataset.fsBillingCycle;
		const licenses     = parseInt( btn.dataset.fsLicenses, 10 ) || 1;
		const currency     = btn.dataset.fsCurrency;
		const sandbox      = btn.dataset.fsSandbox === 'true';
		const trial        = btn.dataset.fsTrial === 'true';

		function openCheckout() {
			if ( ! handler ) {
				const config = {
					plugin_id:  pluginId,
					plan_id:    planId,
					public_key: publicKey,
				};
				if ( sandbox ) {
					config.sandbox = { ctx: '' };
				}
				handler = FS.Checkout.configure( config );
			}
			const openParams = {
				licenses,
				billing_cycle: billingCycle,
				currency,
			};
			if ( trial ) {
				openParams.trial = 'free';
			}
			handler.open( openParams );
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
					clearInterval( poll ); // 5 s timeout — script must have errored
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
