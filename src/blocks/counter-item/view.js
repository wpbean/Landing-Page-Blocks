/**
 * Counter Item — view.js (frontend only)
 * Count-up animation triggered by IntersectionObserver when the stat enters the viewport.
 */
( function () {
	// Parse prefix, numeric value, suffix, and decimal places from a string like "30,000+" or "4.87" or "82%"
	function parseTarget( str ) {
		const plain = str.replace( /<[^>]+>/g, '' ).trim();
		const match = plain.match( /^([^0-9]*)([0-9]+(?:\.[0-9]+)?)(.*)$/ );
		if ( ! match ) return null;
		const decimals = ( match[ 2 ].split( '.' )[ 1 ] || '' ).length;
		return {
			prefix: match[ 1 ],
			target: parseFloat( match[ 2 ] ),
			suffix: match[ 3 ],
			decimals,
		};
	}

	function easeOutCubic( t ) {
		return 1 - Math.pow( 1 - t, 3 );
	}

	function runAnimation( el, parsed, duration ) {
		const start = performance.now();

		function tick( now ) {
			const progress = Math.min( ( now - start ) / duration, 1 );
			const eased = easeOutCubic( progress );
			const current = parsed.target * eased;

			const formatted = parsed.decimals > 0
				? current.toFixed( parsed.decimals )
				: Math.round( current ).toLocaleString();

			el.textContent = parsed.prefix + formatted + parsed.suffix;

			if ( progress < 1 ) {
				requestAnimationFrame( tick );
			} else {
				// Settle on the exact target value
				const final = parsed.decimals > 0
					? parsed.target.toFixed( parsed.decimals )
					: parsed.target.toLocaleString();
				el.textContent = parsed.prefix + final + parsed.suffix;
			}
		}

		requestAnimationFrame( tick );
	}

	const counters = document.querySelectorAll(
		'.lpb-counter-item__number[data-target]'
	);
	if ( ! counters.length ) return;

	const observer = new IntersectionObserver(
		( entries ) => {
			entries.forEach( ( entry ) => {
				if ( ! entry.isIntersecting ) return;

				const el = entry.target;
				const raw = el.dataset.target || '';
				const duration = parseInt( el.dataset.duration, 10 ) || 2000;
				const parsed = parseTarget( raw );

				if ( ! parsed ) return;

				observer.unobserve( el );
				runAnimation( el, parsed, duration );
			} );
		},
		{ threshold: 0.3 }
	);

	counters.forEach( ( el ) => observer.observe( el ) );
} )();
