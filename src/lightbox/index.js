import './style.scss';

( function () {
	let overlay        = null;
	let overlayImg     = null;
	let overlayCaption = null;
	let prevFocus      = null;

	function buildOverlay() {
		overlay = document.createElement( 'div' );
		overlay.className = 'lpb-lightbox';
		overlay.setAttribute( 'role', 'dialog' );
		overlay.setAttribute( 'aria-modal', 'true' );
		overlay.setAttribute( 'aria-label', 'Image lightbox' );
		overlay.hidden = true;

		const inner    = document.createElement( 'div' );
		inner.className = 'lpb-lightbox__inner';

		const closeBtn = document.createElement( 'button' );
		closeBtn.className = 'lpb-lightbox__close';
		closeBtn.setAttribute( 'aria-label', 'Close lightbox' );
		closeBtn.type = 'button';
		closeBtn.innerHTML =
			'<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
			'<path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>' +
			'</svg>';
		closeBtn.addEventListener( 'click', closeLightbox );

		overlayImg = document.createElement( 'img' );
		overlayImg.className = 'lpb-lightbox__img';
		overlayImg.alt = '';

		overlayCaption = document.createElement( 'p' );
		overlayCaption.className = 'lpb-lightbox__caption';
		overlayCaption.hidden = true;

		inner.appendChild( closeBtn );
		inner.appendChild( overlayImg );
		inner.appendChild( overlayCaption );
		overlay.appendChild( inner );
		document.body.appendChild( overlay );

		overlay.addEventListener( 'click', ( e ) => {
			if ( e.target === overlay ) closeLightbox();
		} );
	}

	function openLightbox( src, alt, trigger ) {
		if ( ! overlay ) buildOverlay();

		prevFocus      = trigger || document.activeElement;
		overlayImg.src = src;
		overlayImg.alt = alt || '';

		const caption = trigger?.dataset?.lpbLightboxCaption || '';
		if ( caption ) {
			// innerHTML is safe here — content is authored by a trusted admin in the block editor.
			overlayCaption.innerHTML = caption;
			overlayCaption.hidden = false;
		} else {
			overlayCaption.hidden = true;
		}

		overlay.hidden = false;
		document.body.style.overflow = 'hidden';
		overlay.querySelector( '.lpb-lightbox__close' ).focus();
	}

	function closeLightbox() {
		if ( ! overlay || overlay.hidden ) return;
		overlay.hidden = true;
		document.body.style.overflow = '';
		if ( prevFocus ) {
			prevFocus.focus();
			prevFocus = null;
		}
	}

	document.addEventListener( 'keydown', ( e ) => {
		if ( e.key === 'Escape' ) closeLightbox();
	} );

	// Delegated click — works for any block that renders a [data-lpb-lightbox-trigger] element.
	document.addEventListener( 'click', ( e ) => {
		const trigger = e.target.closest( '[data-lpb-lightbox-trigger]' );
		if ( ! trigger ) return;
		e.preventDefault();
		openLightbox(
			trigger.dataset.lpbLightboxSrc || trigger.querySelector( 'img' )?.src || '',
			trigger.dataset.lpbLightboxAlt || trigger.querySelector( 'img' )?.alt || '',
			trigger
		);
	} );
} )();
