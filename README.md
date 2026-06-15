# Landing Page Blocks

A WordPress Gutenberg block plugin for building high-converting landing pages. Ships a suite of purpose-built blocks styled after the Vercel design language — clean, fast, and easy to customise.

**Author:** Imran Khan  
**Version:** 0.1.0  
**Requires WordPress:** 6.5+  
**Requires PHP:** 7.4+  
**License:** GPL-2.0-or-later

---

## Blocks

| Block | Description |
|---|---|
| `lpb/hero-section` | Full-width hero with headline, subtext, and CTA buttons |
| `lpb/feature-grid` | Feature cards in a responsive grid layout |
| `lpb/feature-callout` | Single highlighted feature with icon and copy |
| `lpb/benefit-cards` | Cards showcasing key benefits |
| `lpb/counter-item` | Animated stat counter |
| `lpb/cta-band` | Full-width call-to-action banner |
| `lpb/section-heading` | Reusable section title and subtitle |
| `lpb/logo-strip` | Horizontal strip of partner / client logos |
| `lpb/testimonials` | Customer testimonial block |
| `lpb/pricing-table` | Pricing tiers with Freemius checkout integration |
| `lpb/faq` | Accordion-style FAQ section |
| `lpb/icon-tabs` | Tabbed content with icon labels |

All blocks appear under **Landing Page Blocks by WPBean** in the block inserter.

---

## Requirements

- Node.js 18+ and npm
- WordPress 6.5+
- PHP 7.4+

---

## Development

Install dependencies:

```bash
npm install
```

Start the dev watcher (outputs to `build/`):

```bash
npm run start
```

Production build:

```bash
npm run build
```

Lint JS / CSS:

```bash
npm run lint:js
npm run lint:css
```

Create a distributable `.zip`:

```bash
npm run plugin-zip
```

---

## Project Structure

```
landing-page-blocks/
├── src/
│   └── blocks/
│       └── <block-name>/
│           ├── block.json      # block metadata + attributes
│           ├── edit.js         # editor component
│           ├── save.js         # saved markup (or null for dynamic)
│           ├── index.js        # block registration
│           └── style.scss      # shared frontend + editor styles
├── build/                      # compiled output (git-ignored)
├── includes/                   # PHP helpers (Freemius settings, etc.)
├── landing-page-blocks.php     # plugin entry point
├── webpack.config.js           # extends @wordpress/scripts defaults
└── package.json
```

Block registration is automatic — every `build/blocks/*/block.json` is picked up by `lpb_register_blocks()` on `init`.

---

## Freemius Integration

The **Pricing Table** block supports live Freemius checkout. Configure your plugin credentials under **Settings → LPB Settings → Freemius**. API tokens are stored server-side and are never exposed to the browser.

---

## Hire Me

I'm available for custom WordPress and Shopify development — whether that's building bespoke Gutenberg blocks, full block themes, WooCommerce stores, Shopify storefronts, or anything in between.

**[View my web development services at wpbean.com](https://wpbean.com/web-development-services/)**

---

## License

GPL-2.0-or-later — see [https://www.gnu.org/licenses/gpl-2.0.html](https://www.gnu.org/licenses/gpl-2.0.html)
