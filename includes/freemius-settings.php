<?php
/**
 * Admin settings page — Landing Page Blocks.
 *
 * Tabs: General (container max-width, etc.) | Freemius (per-plugin credentials).
 * Freemius API tokens are stored server-side only and never output to the browser.
 */

defined( 'ABSPATH' ) || exit;

// ── Backward-compat migration ─────────────────────────────────────────────────
// If the old single-plugin option exists and the new multi-plugin option has
// not been created yet, migrate automatically on first admin load.

add_action( 'admin_init', function () {
	if ( false !== get_option( 'lpb_freemius_plugins' ) ) {
		return; // already migrated
	}
	$old = get_option( 'lpb_freemius', array() );
	if ( ! empty( $old ) ) {
		update_option( 'lpb_freemius_plugins', array(
			array(
				'name'         => 'Default Plugin',
				'developer_id' => $old['developer_id'] ?? '',
				'plugin_id'    => $old['plugin_id']    ?? '',
				'public_key'   => $old['public_key']   ?? '',
				'plan_id'      => $old['plan_id']      ?? '',
				'currency'     => $old['currency']     ?? 'usd',
				'sandbox'      => ! empty( $old['sandbox'] ),
				'api_token'    => $old['api_token']    ?? '',
			),
		) );
	} else {
		update_option( 'lpb_freemius_plugins', array() );
	}
} );

// ── Admin menu ────────────────────────────────────────────────────────────────

add_action( 'admin_menu', function () {
	add_options_page(
		__( 'LPB Settings', 'landing-page-blocks' ),
		__( 'LPB Settings', 'landing-page-blocks' ),
		'manage_options',
		'lpb-settings',
		'lpb_render_settings_page'
	);
} );

// ── Settings registration ─────────────────────────────────────────────────────

add_action( 'admin_init', function () {
	// General settings
	register_setting(
		'lpb_general_group',
		'lpb_general',
		array(
			'type'              => 'array',
			'sanitize_callback' => 'lpb_sanitize_general',
		)
	);

	// Freemius settings
	register_setting(
		'lpb_freemius_plugins_group',
		'lpb_freemius_plugins',
		array(
			'type'              => 'array',
			'sanitize_callback' => 'lpb_sanitize_freemius_plugins',
		)
	);
} );

// ── Output container CSS custom property ─────────────────────────────────────

add_action( 'wp_head', function () {
	$max_width = lpb_general_option( 'container_max_width', 1200 );
	echo '<style>:root{--lpb-container-max-width:' . absint( $max_width ) . 'px}</style>' . "\n";
} );

// ── General sanitize ─────────────────────────────────────────────────────────

function lpb_sanitize_general( $input ) {
	if ( ! is_array( $input ) ) {
		return array();
	}
	$width = absint( $input['container_max_width'] ?? 1200 );
	return array(
		'container_max_width' => $width ?: 1200,
	);
}

// ── Freemius sanitize ─────────────────────────────────────────────────────────

function lpb_sanitize_freemius_plugins( $input ) {
	if ( ! is_array( $input ) ) {
		return array();
	}

	$current = get_option( 'lpb_freemius_plugins', array() );

	// Build a stable token map keyed by plugin_id for robust matching after removals.
	$token_by_id = array();
	foreach ( $current as $entry ) {
		if ( ! empty( $entry['plugin_id'] ) && ! empty( $entry['api_token'] ) ) {
			$token_by_id[ $entry['plugin_id'] ] = $entry['api_token'];
		}
	}

	$sanitized = array();
	foreach ( array_values( $input ) as $i => $entry ) {
		if ( ! is_array( $entry ) ) {
			continue;
		}
		$plugin_id = sanitize_text_field( $entry['plugin_id'] ?? '' );
		$new_token = sanitize_text_field( $entry['api_token'] ?? '' );
		$old_token = $token_by_id[ $plugin_id ] ?? ( $current[ $i ]['api_token'] ?? '' );

		$sanitized[] = array(
			'name'         => sanitize_text_field( $entry['name'] ?? '' ) ?: 'Plugin ' . ( $i + 1 ),
			'developer_id' => sanitize_text_field( $entry['developer_id'] ?? '' ),
			'plugin_id'    => $plugin_id,
			'public_key'   => sanitize_text_field( $entry['public_key']   ?? '' ),
			'plan_id'      => sanitize_text_field( $entry['plan_id']      ?? '' ),
			'currency'     => in_array( $entry['currency'] ?? 'usd', array( 'usd', 'eur', 'gbp' ), true )
			                  ? $entry['currency']
			                  : 'usd',
			'sandbox'      => ! empty( $entry['sandbox'] ),
			'api_token'    => ! empty( $new_token ) ? $new_token : $old_token,
		);
	}

	return $sanitized;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function lpb_general_option( $key, $default = '' ) {
	$opts = get_option( 'lpb_general', array() );
	return $opts[ $key ] ?? $default;
}

function lpb_freemius_plugin( $index, $key, $default = '' ) {
	$plugins = get_option( 'lpb_freemius_plugins', array() );
	return $plugins[ $index ][ $key ] ?? $default;
}

/** Backward-compat: returns a field from the first plugin (index 0). */
function lpb_freemius_option( $key, $default = '' ) {
	return lpb_freemius_plugin( 0, $key, $default );
}

// ── Single plugin entry renderer ──────────────────────────────────────────────

function lpb_render_freemius_plugin_entry( $index, $data, $open = true ) {
	$name         = $data['name']         ?? '';
	$developer_id = $data['developer_id'] ?? '';
	$plugin_id    = $data['plugin_id']    ?? '';
	$public_key   = $data['public_key']   ?? '';
	$plan_id      = $data['plan_id']      ?? '';
	$currency     = $data['currency']     ?? 'usd';
	$sandbox      = ! empty( $data['sandbox'] );
	$has_token    = ! empty( $data['api_token'] );
	$is_tpl       = ( $index === '{{INDEX}}' );
	$p            = "lpb_freemius_plugins[$index]";

	$display_name = $name ?: ( $is_tpl ? __( 'New Plugin', 'landing-page-blocks' ) : sprintf( __( 'Plugin %d', 'landing-page-blocks' ), (int) $index + 1 ) );
	?>
	<details class="lpb-plugin-entry" <?php echo $open ? 'open' : ''; ?>>
		<summary class="lpb-plugin-entry__summary">
			<span class="lpb-plugin-entry__title"><?php echo esc_html( $display_name ); ?></span>
		</summary>
		<div class="lpb-plugin-entry__body">
			<div class="lpb-fields-grid">

				<div class="lpb-field lpb-field--full">
					<label class="lpb-field__label"><?php esc_html_e( 'Plugin Name', 'landing-page-blocks' ); ?></label>
					<input type="text"
						name="<?php echo esc_attr( $p ); ?>[name]"
						value="<?php echo esc_attr( $name ); ?>"
						class="lpb-input lpb-plugin-name-input"
						placeholder="<?php esc_attr_e( 'e.g. WPBean Forms Pro', 'landing-page-blocks' ); ?>" />
					<p class="lpb-field__hint"><?php esc_html_e( 'Friendly label shown in the block editor plugin dropdown.', 'landing-page-blocks' ); ?></p>
				</div>

				<div class="lpb-field">
					<label class="lpb-field__label"><?php esc_html_e( 'Developer ID', 'landing-page-blocks' ); ?></label>
					<input type="text"
						name="<?php echo esc_attr( $p ); ?>[developer_id]"
						value="<?php echo esc_attr( $developer_id ); ?>"
						class="lpb-input" />
					<p class="lpb-field__hint"><?php esc_html_e( 'Freemius Dashboard → Profile → Developer ID.', 'landing-page-blocks' ); ?></p>
				</div>

				<div class="lpb-field">
					<label class="lpb-field__label"><?php esc_html_e( 'Plugin (Addon) ID', 'landing-page-blocks' ); ?></label>
					<input type="text"
						name="<?php echo esc_attr( $p ); ?>[plugin_id]"
						value="<?php echo esc_attr( $plugin_id ); ?>"
						class="lpb-input" />
					<p class="lpb-field__hint"><?php esc_html_e( 'Dashboard → Plugin → Settings → Plugin ID.', 'landing-page-blocks' ); ?></p>
				</div>

				<div class="lpb-field">
					<label class="lpb-field__label"><?php esc_html_e( 'Public Key', 'landing-page-blocks' ); ?></label>
					<input type="text"
						name="<?php echo esc_attr( $p ); ?>[public_key]"
						value="<?php echo esc_attr( $public_key ); ?>"
						class="lpb-input"
						placeholder="pk_…" />
					<p class="lpb-field__hint"><?php esc_html_e( 'Dashboard → Plugin → Settings → Public Key (pk_…). Used for checkout — safe to store.', 'landing-page-blocks' ); ?></p>
				</div>

				<div class="lpb-field">
					<label class="lpb-field__label"><?php esc_html_e( 'Plan ID', 'landing-page-blocks' ); ?></label>
					<input type="text"
						name="<?php echo esc_attr( $p ); ?>[plan_id]"
						value="<?php echo esc_attr( $plan_id ); ?>"
						class="lpb-input" />
					<p class="lpb-field__hint"><?php esc_html_e( 'Dashboard → Plugin → Plans → Plan ID. All licence tiers share one Plan ID.', 'landing-page-blocks' ); ?></p>
				</div>

				<div class="lpb-field lpb-field--full">
					<label class="lpb-field__label"><?php esc_html_e( 'API Bearer Token', 'landing-page-blocks' ); ?></label>
					<input type="password"
						name="<?php echo esc_attr( $p ); ?>[api_token]"
						value=""
						class="lpb-input"
						autocomplete="new-password"
						placeholder="<?php echo $has_token
							? esc_attr__( '(saved — leave blank to keep)', 'landing-page-blocks' )
							: esc_attr( 'sk_…' ); ?>" />
					<p class="lpb-field__hint"><?php esc_html_e( 'Bearer token from Freemius Dashboard → Profile or Plugin → Settings. Stored server-side only — never sent to the browser.', 'landing-page-blocks' ); ?></p>
					<?php if ( $has_token ) : ?>
						<p class="lpb-field__hint lpb-field__hint--success">
							<span class="lpb-check-icon">&#10003;</span>
							<?php esc_html_e( 'Token saved — leave blank to keep the current token.', 'landing-page-blocks' ); ?>
						</p>
					<?php endif; ?>
				</div>

				<div class="lpb-field">
					<label class="lpb-field__label"><?php esc_html_e( 'Currency', 'landing-page-blocks' ); ?></label>
					<select name="<?php echo esc_attr( $p ); ?>[currency]" class="lpb-select">
						<option value="usd"<?php echo ( ! $is_tpl ) ? selected( $currency, 'usd', false ) : ''; ?>>USD ($)</option>
						<option value="eur"<?php echo ( ! $is_tpl ) ? selected( $currency, 'eur', false ) : ''; ?>>EUR (€)</option>
						<option value="gbp"<?php echo ( ! $is_tpl ) ? selected( $currency, 'gbp', false ) : ''; ?>>GBP (£)</option>
					</select>
				</div>

				<div class="lpb-field">
					<label class="lpb-field__label"><?php esc_html_e( 'Sandbox Mode', 'landing-page-blocks' ); ?></label>
					<label class="lpb-toggle">
						<input type="checkbox"
							name="<?php echo esc_attr( $p ); ?>[sandbox]"
							value="1"
							<?php echo ( ! $is_tpl ) ? checked( $sandbox, true, false ) : ''; ?> />
						<span class="lpb-toggle__track"></span>
						<span class="lpb-toggle__label"><?php esc_html_e( 'Enable sandbox / test mode', 'landing-page-blocks' ); ?></span>
					</label>
					<p class="lpb-field__hint"><?php esc_html_e( 'Turn on when testing with a Freemius sandbox environment.', 'landing-page-blocks' ); ?></p>
				</div>

			</div><!-- .lpb-fields-grid -->

			<div class="lpb-entry-footer">
				<button type="button" class="lpb-btn-remove lpb-remove-plugin">
					<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M1 1L11 11M11 1L1 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
					<?php esc_html_e( 'Remove Plugin', 'landing-page-blocks' ); ?>
				</button>
			</div>
		</div>
	</details>
	<?php
}

// ── Settings page renderer ────────────────────────────────────────────────────

function lpb_render_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}

	$active_tab = isset( $_GET['tab'] ) && $_GET['tab'] === 'freemius' ? 'freemius' : 'general';

	// General settings data
	$general = get_option( 'lpb_general', array() );
	$container_max_width = absint( $general['container_max_width'] ?? 1200 ) ?: 1200;

	// Freemius data + JS template
	$plugins    = get_option( 'lpb_freemius_plugins', array() );
	$next_index = count( $plugins );

	ob_start();
	lpb_render_freemius_plugin_entry( '{{INDEX}}', array(
		'name' => '', 'developer_id' => '', 'plugin_id' => '',
		'public_key' => '', 'plan_id' => '', 'currency' => 'usd',
		'sandbox' => false, 'api_token' => '',
	), false );
	$template_html = ob_get_clean();

	$page_url = admin_url( 'options-general.php?page=lpb-settings' );
	?>
	<style>
		/* ── Page shell ─────────────────────────────────────────────────────── */
		#lpb-settings-page { max-width:800px; }
		#lpb-settings-page h1 {
			font-size:20px; font-weight:600; color:#171717;
			letter-spacing:-0.4px; margin:0 0 20px;
		}

		/* ── Tab nav ────────────────────────────────────────────────────────── */
		.lpb-tab-nav {
			display:flex;
			gap:0;
			border-bottom:1px solid #ebebeb;
			margin-bottom:24px;
		}
		.lpb-tab-nav a {
			display:inline-flex;
			align-items:center;
			height:38px;
			padding:0 16px;
			font-size:13px;
			font-weight:500;
			color:#888;
			text-decoration:none;
			border-bottom:2px solid transparent;
			margin-bottom:-1px;
			transition:color .15s, border-color .15s;
		}
		.lpb-tab-nav a:hover { color:#4d4d4d; }
		.lpb-tab-nav a.lpb-tab--active {
			color:#171717;
			border-bottom-color:#171717;
			font-weight:600;
		}

		/* ── Section card ───────────────────────────────────────────────────── */
		.lpb-settings-card {
			background:#fff;
			border:1px solid #ebebeb;
			border-radius:8px;
			padding:24px;
			margin-bottom:16px;
			box-shadow:0 0 0 1px #00000008 inset, 0 2px 4px #00000008;
		}
		.lpb-settings-card__title {
			font-size:13px;
			font-weight:600;
			color:#171717;
			margin:0 0 4px;
		}
		.lpb-settings-card__desc {
			font-size:12px;
			color:#888;
			margin:0 0 20px;
			line-height:1.5;
		}

		/* ── Plugin entry card ──────────────────────────────────────────────── */
		.lpb-plugin-entry {
			background:#fff;
			border:1px solid #ebebeb;
			border-radius:8px;
			margin-bottom:12px;
			box-shadow:0 0 0 1px #00000008 inset, 0 2px 4px #00000008;
		}
		.lpb-plugin-entry > summary {
			padding:14px 20px;
			cursor:pointer;
			font-size:13px;
			font-weight:600;
			color:#171717;
			background:#fafafa;
			border-radius:8px;
			user-select:none;
			display:flex;
			align-items:center;
			gap:10px;
			list-style:none;
		}
		.lpb-plugin-entry > summary::-webkit-details-marker { display:none; }
		.lpb-plugin-entry > summary::before {
			content:'';
			display:inline-block;
			width:6px; height:6px;
			border-right:1.5px solid #888;
			border-bottom:1.5px solid #888;
			transform:rotate(-45deg) translateY(1px);
			flex-shrink:0;
			transition:transform .15s;
		}
		.lpb-plugin-entry[open] > summary::before { transform:rotate(45deg) translateY(-1px); }
		.lpb-plugin-entry[open] > summary {
			border-radius:8px 8px 0 0;
			border-bottom:1px solid #ebebeb;
		}
		.lpb-plugin-entry__title { flex:1; }
		.lpb-plugin-entry__body { padding:20px 20px 0; }

		/* ── Fields grid ────────────────────────────────────────────────────── */
		.lpb-fields-grid {
			display:grid;
			grid-template-columns:1fr 1fr;
			gap:20px 24px;
		}
		.lpb-field { display:flex; flex-direction:column; gap:6px; }
		.lpb-field--full { grid-column:1 / -1; }

		.lpb-field__label {
			font-size:12px;
			font-weight:600;
			color:#171717;
		}
		.lpb-field__hint {
			font-size:12px;
			color:#888;
			line-height:1.5;
			margin:0;
		}
		.lpb-field__hint--success {
			color:#00a32a;
			display:flex;
			align-items:center;
			gap:4px;
		}
		.lpb-check-icon { font-size:13px; line-height:1; }

		/* ── Inputs ─────────────────────────────────────────────────────────── */
		.lpb-input {
			width:100%;
			height:36px;
			padding:0 12px;
			font-size:13px;
			color:#171717;
			background:#fff;
			border:1px solid #dcdcde;
			border-radius:6px;
			box-sizing:border-box;
			transition:border-color .15s, box-shadow .15s;
			font-family:inherit;
		}
		.lpb-input:focus {
			outline:none;
			border-color:#a1a1a1;
			box-shadow:0 0 0 3px #0070f315;
		}
		.lpb-input::placeholder { color:#a1a1a1; }
		.lpb-input--short { max-width:180px; }

		.lpb-input-suffix {
			display:flex;
			align-items:center;
			gap:0;
			height:36px;
			border:1px solid #dcdcde;
			border-radius:6px;
			overflow:hidden;
			max-width:220px;
			transition:border-color .15s, box-shadow .15s;
		}
		.lpb-input-suffix:focus-within {
			border-color:#a1a1a1;
			box-shadow:0 0 0 3px #0070f315;
		}
		.lpb-input-suffix .lpb-input {
			border:none;
			border-radius:0;
			flex:1;
			min-width:0;
			box-shadow:none;
		}
		.lpb-input-suffix .lpb-input:focus { box-shadow:none; }
		.lpb-input-suffix__unit {
			display:flex;
			align-items:center;
			padding:0 10px;
			font-size:12px;
			font-weight:500;
			color:#888;
			background:#f5f5f5;
			border-left:1px solid #dcdcde;
			height:100%;
			flex-shrink:0;
		}

		.lpb-select {
			height:36px;
			padding:0 28px 0 12px;
			font-size:13px;
			color:#171717;
			background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%23888' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") no-repeat right 10px center;
			border:1px solid #dcdcde;
			border-radius:6px;
			appearance:none;
			-webkit-appearance:none;
			cursor:pointer;
			transition:border-color .15s;
		}
		.lpb-select:focus { outline:none; border-color:#a1a1a1; box-shadow:0 0 0 3px #0070f315; }

		/* ── Toggle ─────────────────────────────────────────────────────────── */
		.lpb-toggle {
			display:inline-flex;
			align-items:center;
			gap:8px;
			cursor:pointer;
			font-size:13px;
			color:#171717;
		}
		.lpb-toggle input[type="checkbox"] { position:absolute; opacity:0; width:0; height:0; }
		.lpb-toggle__track {
			position:relative;
			width:36px; height:20px;
			background:#dcdcde;
			border-radius:9999px;
			flex-shrink:0;
			transition:background .15s;
		}
		.lpb-toggle__track::after {
			content:'';
			position:absolute;
			top:2px; left:2px;
			width:16px; height:16px;
			background:#fff;
			border-radius:50%;
			box-shadow:0 1px 3px #0003;
			transition:transform .15s;
		}
		.lpb-toggle input:checked + .lpb-toggle__track { background:#171717; }
		.lpb-toggle input:checked + .lpb-toggle__track::after { transform:translateX(16px); }

		/* ── Entry footer ───────────────────────────────────────────────────── */
		.lpb-entry-footer {
			display:flex;
			justify-content:flex-end;
			padding:16px 0 20px;
			border-top:1px solid #ebebeb;
			margin-top:20px;
		}
		.lpb-btn-remove {
			display:inline-flex;
			align-items:center;
			gap:6px;
			height:30px;
			padding:0 12px;
			font-size:12px;
			font-weight:500;
			color:#d63638;
			background:transparent;
			border:1px solid #ffd5d5;
			border-radius:6px;
			cursor:pointer;
			transition:background .15s, border-color .15s;
		}
		.lpb-btn-remove:hover { background:#fff2f2; border-color:#d63638; }

		/* ── Freemius section header ─────────────────────────────────────────── */
		.lpb-section-header {
			display:flex;
			align-items:center;
			justify-content:space-between;
			margin-bottom:16px;
		}
		.lpb-section-header__text {}
		.lpb-section-header__title {
			font-size:13px;
			font-weight:600;
			color:#171717;
			margin:0 0 2px;
		}
		.lpb-section-header__desc {
			font-size:12px;
			color:#888;
			margin:0;
		}

		/* ── Empty state ────────────────────────────────────────────────────── */
		.lpb-empty-state {
			display:flex;
			flex-direction:column;
			align-items:center;
			justify-content:center;
			padding:40px 24px;
			background:#fafafa;
			border:1px dashed #dcdcde;
			border-radius:8px;
			text-align:center;
			color:#888;
			font-size:13px;
			gap:4px;
		}
		.lpb-empty-state strong { color:#4d4d4d; font-weight:600; font-size:14px; }

		/* ── Page actions ───────────────────────────────────────────────────── */
		.lpb-page-actions {
			display:flex;
			align-items:center;
			gap:12px;
			margin-top:20px;
		}
		.lpb-btn-add {
			display:inline-flex;
			align-items:center;
			gap:6px;
			height:36px;
			padding:0 16px;
			font-size:13px;
			font-weight:500;
			color:#171717;
			background:#fff;
			border:1px solid #dcdcde;
			border-radius:6px;
			cursor:pointer;
			transition:background .15s, border-color .15s;
		}
		.lpb-btn-add:hover { background:#f5f5f5; border-color:#a1a1a1; }
		.lpb-btn-save {
			display:inline-flex;
			align-items:center;
			height:36px;
			padding:0 20px;
			font-size:13px;
			font-weight:500;
			color:#fff;
			background:#171717;
			border:none;
			border-radius:6px;
			cursor:pointer;
			transition:opacity .15s;
		}
		.lpb-btn-save:hover { opacity:.85; }
		#lpb-settings-page .submit { display:none; }
	</style>

	<div class="wrap" id="lpb-settings-page">
		<h1><?php esc_html_e( 'LPB Settings', 'landing-page-blocks' ); ?></h1>

		<nav class="lpb-tab-nav" aria-label="<?php esc_attr_e( 'Settings sections', 'landing-page-blocks' ); ?>">
			<a href="<?php echo esc_url( $page_url . '&tab=general' ); ?>"
				class="<?php echo $active_tab === 'general' ? 'lpb-tab--active' : ''; ?>">
				<?php esc_html_e( 'General', 'landing-page-blocks' ); ?>
			</a>
			<a href="<?php echo esc_url( $page_url . '&tab=freemius' ); ?>"
				class="<?php echo $active_tab === 'freemius' ? 'lpb-tab--active' : ''; ?>">
				<?php esc_html_e( 'Freemius', 'landing-page-blocks' ); ?>
			</a>
		</nav>

		<?php if ( $active_tab === 'general' ) : ?>

			<?php settings_errors( 'lpb_general' ); ?>

			<form method="post" action="options.php">
				<?php settings_fields( 'lpb_general_group' ); ?>

				<div class="lpb-settings-card">
					<p class="lpb-settings-card__title"><?php esc_html_e( 'Layout', 'landing-page-blocks' ); ?></p>
					<p class="lpb-settings-card__desc"><?php esc_html_e( 'Global layout defaults applied across all Landing Page Blocks.', 'landing-page-blocks' ); ?></p>

					<div class="lpb-fields-grid">
						<div class="lpb-field">
							<label class="lpb-field__label" for="lpb_container_max_width">
								<?php esc_html_e( 'Container Max Width', 'landing-page-blocks' ); ?>
							</label>
							<div class="lpb-input-suffix">
								<input type="number"
									id="lpb_container_max_width"
									name="lpb_general[container_max_width]"
									value="<?php echo esc_attr( $container_max_width ); ?>"
									class="lpb-input"
									min="600"
									max="2560"
									step="1" />
								<span class="lpb-input-suffix__unit">px</span>
							</div>
							<p class="lpb-field__hint">
								<?php esc_html_e( 'Maximum width of block content containers. Sets the --lpb-container-max-width CSS variable. Default: 1200px.', 'landing-page-blocks' ); ?>
							</p>
						</div>
					</div>
				</div>

				<div class="lpb-page-actions">
					<button type="submit" class="lpb-btn-save">
						<?php esc_html_e( 'Save Settings', 'landing-page-blocks' ); ?>
					</button>
				</div>

				<?php submit_button(); ?>
			</form>

		<?php else : ?>

			<?php settings_errors( 'lpb_freemius_plugins' ); ?>

			<div class="lpb-section-header">
				<div class="lpb-section-header__text">
					<p class="lpb-section-header__title"><?php esc_html_e( 'Plugin Credentials', 'landing-page-blocks' ); ?></p>
					<p class="lpb-section-header__desc"><?php esc_html_e( 'Add one entry per Freemius product. Blocks can select which plugin\'s credentials to use. API tokens are stored server-side only.', 'landing-page-blocks' ); ?></p>
				</div>
			</div>

			<form method="post" action="options.php">
				<?php settings_fields( 'lpb_freemius_plugins_group' ); ?>

				<div id="lpb-plugins-container" data-next-index="<?php echo (int) $next_index; ?>">
					<?php if ( empty( $plugins ) ) : ?>
						<div class="lpb-empty-state" id="lpb-no-plugins">
							<strong><?php esc_html_e( 'No plugins yet', 'landing-page-blocks' ); ?></strong>
							<?php esc_html_e( 'Click "Add Plugin" below to configure your first Freemius product.', 'landing-page-blocks' ); ?>
						</div>
					<?php else : ?>
						<?php foreach ( $plugins as $i => $plugin ) : ?>
							<?php lpb_render_freemius_plugin_entry( $i, $plugin ); ?>
						<?php endforeach; ?>
					<?php endif; ?>
				</div>

				<div class="lpb-page-actions">
					<button type="button" id="lpb-add-plugin" class="lpb-btn-add">
						<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M6 1v10M1 6h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
						<?php esc_html_e( 'Add Plugin', 'landing-page-blocks' ); ?>
					</button>
					<button type="submit" class="lpb-btn-save">
						<?php esc_html_e( 'Save Settings', 'landing-page-blocks' ); ?>
					</button>
				</div>

				<?php submit_button(); ?>
			</form>

		<?php endif; ?>
	</div>

	<script>
	window.lpbPluginTemplate = <?php echo wp_json_encode( $template_html ); ?>;
	(function () {
		var container = document.getElementById( 'lpb-plugins-container' );
		if ( ! container ) return;

		var noPlugins = document.getElementById( 'lpb-no-plugins' );
		var nextIndex = parseInt( container.dataset.nextIndex, 10 );

		document.getElementById( 'lpb-add-plugin' ).addEventListener( 'click', function () {
			if ( noPlugins ) { noPlugins.remove(); noPlugins = null; }
			var html  = window.lpbPluginTemplate.replace( /\{\{INDEX\}\}/g, nextIndex );
			nextIndex++;
			container.dataset.nextIndex = nextIndex;
			var tmp   = document.createElement( 'div' );
			tmp.innerHTML = html;
			var entry = tmp.firstElementChild;
			entry.open = true;
			container.appendChild( entry );
			entry.querySelector( '.lpb-plugin-name-input' ).focus();
		} );

		container.addEventListener( 'click', function ( e ) {
			var btn = e.target.closest( '.lpb-remove-plugin' );
			if ( btn ) {
				if ( ! confirm( '<?php echo esc_js( __( 'Remove this plugin entry?', 'landing-page-blocks' ) ); ?>' ) ) return;
				btn.closest( '.lpb-plugin-entry' ).remove();
				if ( ! container.querySelector( '.lpb-plugin-entry' ) ) {
					var el = document.createElement( 'div' );
					el.id        = 'lpb-no-plugins';
					el.className = 'lpb-empty-state';
					el.innerHTML = '<strong><?php echo esc_js( __( 'No plugins yet', 'landing-page-blocks' ) ); ?></strong><?php echo esc_js( __( 'Click "Add Plugin" below to configure your first Freemius product.', 'landing-page-blocks' ) ); ?>';
					noPlugins = el;
					container.appendChild( el );
				}
			}
		} );

		// Keep summary text in sync with the Plugin Name field.
		container.addEventListener( 'input', function ( e ) {
			if ( e.target.classList.contains( 'lpb-plugin-name-input' ) ) {
				var entry   = e.target.closest( '.lpb-plugin-entry' );
				var titleEl = entry && entry.querySelector( '.lpb-plugin-entry__title' );
				if ( titleEl ) {
					titleEl.textContent = e.target.value.trim() || '<?php echo esc_js( __( 'New Plugin', 'landing-page-blocks' ) ); ?>';
				}
			}
		} );
	}() );
	</script>
	<?php
}
