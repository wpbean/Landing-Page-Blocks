/**
 * Hero Section — view.js (frontend only)
 * Handles the video play interaction and Freemius checkout popup.
 */

function lpbOpenVideoModal( rawUrl ) {
	let embedUrl = rawUrl;

	// YouTube: watch?v=, youtu.be/, or /embed/
	const yt = rawUrl.match(
		/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([^&\n?#]+)/
	);
	if ( yt ) {
		embedUrl = `https://www.youtube.com/embed/${ yt[ 1 ] }?autoplay=1&mute=0&rel=0&modestbranding=1`;
	}

	// Vimeo
	const vm = rawUrl.match( /vimeo\.com\/(\d+)/ );
	if ( vm ) {
		embedUrl = `https://player.vimeo.com/video/${ vm[ 1 ] }?autoplay=1&muted=0&dnt=1`;
	}

	const overlay = document.createElement( 'div' );
	overlay.className = 'lpb-video-modal';
	overlay.setAttribute( 'role', 'dialog' );
	overlay.setAttribute( 'aria-modal', 'true' );
	overlay.setAttribute( 'aria-label', 'Video player' );

	const inner = document.createElement( 'div' );
	inner.className = 'lpb-video-modal__inner';

	const closeBtn = document.createElement( 'button' );
	closeBtn.className = 'lpb-video-modal__close';
	closeBtn.setAttribute( 'aria-label', 'Close video' );
	closeBtn.innerHTML = '&times;';

	const iframe = document.createElement( 'iframe' );
	iframe.src = embedUrl;
	iframe.setAttribute( 'allow', 'autoplay; fullscreen; picture-in-picture' );
	iframe.setAttribute( 'referrerpolicy', 'strict-origin-when-cross-origin' );
	iframe.allowFullscreen = true;
	iframe.title = 'Video player';

	inner.appendChild( closeBtn );
	inner.appendChild( iframe );
	overlay.appendChild( inner );
	document.body.appendChild( overlay );
	document.body.style.overflow = 'hidden';

	requestAnimationFrame( () => overlay.classList.add( 'is-open' ) );

	function closeModal() {
		overlay.classList.remove( 'is-open' );
		overlay.addEventListener( 'transitionend', () => {
			overlay.remove();
			document.body.style.overflow = '';
		}, { once: true } );
	}

	closeBtn.addEventListener( 'click', closeModal );
	overlay.addEventListener( 'click', ( e ) => {
		if ( e.target === overlay ) closeModal();
	} );
	document.addEventListener( 'keydown', function onKey( e ) {
		if ( e.key === 'Escape' ) {
			closeModal();
			document.removeEventListener( 'keydown', onKey );
		}
	} );
}

document.querySelectorAll( '.lpb-hero__media--video[data-video-url]' ).forEach( ( el ) => {
	el.addEventListener( 'click', () => {
		const rawUrl = el.dataset.videoUrl;
		if ( rawUrl ) lpbOpenVideoModal( rawUrl );
	} );
} );

// ── Freemius checkout buttons ─────────────────────────────────────────────────

document.querySelectorAll( '.lpb-hero__btn--freemius[data-fs-plugin-id]' ).forEach( ( btn ) => {
	let handler = null;

	btn.addEventListener( 'click', () => {
		const pluginId     = btn.dataset.fsPluginId;
		const publicKey    = btn.dataset.fsPublicKey;
		const planId       = btn.dataset.fsPlanId;
		const billingCycle = btn.dataset.fsBillingCycle;
		const licenses     = parseInt( btn.dataset.fsLicenses, 10 ) || 1;
		const currency     = btn.dataset.fsCurrency;
		const sandbox      = btn.dataset.fsSandbox === 'true';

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
			handler.open( {
				licenses,
				billing_cycle: billingCycle,
				currency,
			} );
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
