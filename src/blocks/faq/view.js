/**
 * FAQ frontend: tab filtering + close-others accordion.
 */
document.querySelectorAll( '.lpb-faq' ).forEach( ( block ) => {
	const tabButtons  = [ ...block.querySelectorAll( '.lpb-faq__tab' ) ];
	const items       = [ ...block.querySelectorAll( '.lpb-faq__item' ) ];
	const allowMulti  = block.dataset.allowMultiple === 'true';

	// ── Tab switching ──────────────────────────────────────────────────────────
	if ( tabButtons.length ) {
		function activateTab( tab ) {
			const group = tab.dataset.group;

			tabButtons.forEach( ( t ) => {
				const active = t === tab;
				t.classList.toggle( 'is-active', active );
				t.setAttribute( 'aria-selected', active ? 'true' : 'false' );
				t.setAttribute( 'tabindex', active ? '0' : '-1' );
			} );

			items.forEach( ( item ) => {
				const match = group === 'all' || item.dataset.group === group;
				if ( match ) {
					item.removeAttribute( 'hidden' );
				} else {
					item.setAttribute( 'hidden', '' );
					item.open = false;
				}
			} );
		}

		tabButtons.forEach( ( tab ) => {
			tab.addEventListener( 'click', () => activateTab( tab ) );

			tab.addEventListener( 'keydown', ( e ) => {
				if ( e.key === 'ArrowRight' ) {
					const next = tabButtons[ ( tabButtons.indexOf( tab ) + 1 ) % tabButtons.length ];
					activateTab( next );
					next.focus();
				} else if ( e.key === 'ArrowLeft' ) {
					const prev = tabButtons[ ( tabButtons.indexOf( tab ) - 1 + tabButtons.length ) % tabButtons.length ];
					activateTab( prev );
					prev.focus();
				}
			} );
		} );
	}

	// ── Close-others accordion ─────────────────────────────────────────────────
	if ( ! allowMulti ) {
		items.forEach( ( item ) => {
			item.addEventListener( 'toggle', () => {
				if ( item.open ) {
					items.forEach( ( other ) => {
						if ( other !== item && other.open ) {
							other.open = false;
						}
					} );
				}
			} );
		} );
	}
} );
