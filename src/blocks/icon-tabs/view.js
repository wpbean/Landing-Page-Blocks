/**
 * Frontend: icon-tabs interactivity.
 * Wires up tab-switching click handlers with ARIA state management
 * and arrow-key keyboard navigation.
 */
document.querySelectorAll( '.lpb-icon-tabs' ).forEach( ( block ) => {
	const tabButtons = [ ...block.querySelectorAll( '.lpb-icon-tabs__tab' ) ];
	const panels     = [ ...block.querySelectorAll( '.lpb-icon-tabs__panel' ) ];

	if ( tabButtons.length === 0 ) return;

	function activateTab( index ) {
		tabButtons.forEach( ( btn, i ) => {
			const isActive = i === index;
			btn.classList.toggle( 'lpb-icon-tabs__tab--active', isActive );
			btn.setAttribute( 'aria-selected', String( isActive ) );
			btn.setAttribute( 'tabindex', isActive ? '0' : '-1' );
		} );

		panels.forEach( ( panel, i ) => {
			const isActive = i === index;
			panel.classList.toggle( 'lpb-icon-tabs__panel--active', isActive );
			if ( isActive ) {
				panel.removeAttribute( 'hidden' );
			} else {
				panel.setAttribute( 'hidden', '' );
			}
		} );
	}

	tabButtons.forEach( ( btn, index ) => {
		btn.addEventListener( 'click', () => activateTab( index ) );

		btn.addEventListener( 'keydown', ( e ) => {
			if ( e.key === 'ArrowRight' ) {
				const next = ( index + 1 ) % tabButtons.length;
				activateTab( next );
				tabButtons[ next ].focus();
			} else if ( e.key === 'ArrowLeft' ) {
				const prev = ( index - 1 + tabButtons.length ) % tabButtons.length;
				activateTab( prev );
				tabButtons[ prev ].focus();
			}
		} );
	} );
} );
