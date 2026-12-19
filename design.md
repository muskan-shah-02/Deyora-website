# Design: DokyDoc website

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.
Picked by the founder on 19 Dec 2026 from a three-way test (page B). Colours are the product kit's (decision d18).

## System
- Genre: modern-minimal
- Shape of the first page: Workbench
- Theme: custom (vibe: "the product's own screens, read at a distance"); structure from Vantage, colours from the kit
- Axes: light/grotesk-sans/brand-blue · posture: restrained
- Hero: Settled (head and one sentence on the left, the picture on the right) · Nav: slab · Footer: statement
- Signature: the company's records drawn as a scan of points, height in rupees, and only what the page's module
  finds turns the kit red. One picture system, a different subject per page. Sample data is always labelled.

## Tokens
`app/tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: #f8f9fa;  --color-paper-2: #f1f3f5;  --color-paper-3: #ffffff;
  --color-ink: #161c26;  --color-ink-2: #2a313c;  --color-muted: #57606a;  --color-rule: #e3e7ec;  --color-rule-2: #7d8794;
  --color-accent: #063fa1;  --color-accent-hi: #05348a;  --color-accent-ink: #ffffff;  --color-focus: #063fa1;
  --color-pick: #eaf0fa;  --color-found: #c8163f;  --color-success: #047857;
  --font-display: var(--font-geist-sans);  --font-body: var(--font-geist-sans);  --font-mono: var(--font-geist-mono);
  --radius-card: 8px;  --radius-pill: 999px;  --rule-hair: 1px;  --shadow-card: none;
}
```
Deyora blue is the one action colour (buttons, links, focus, the selected tab). Red means a risk and nothing else.
`--color-rule-2` is only a control's own edge (3:1 on white); every other line is `--color-rule`.
The spacing scale, the type scale, the easings and the durations are the scaffold's and live in `app/tokens.css`.

## Controls
- Primary: Deyora blue fill · pill · 48px. One per screen. Its action is a demo or a discussion (d16).
- Secondary: transparent, a hairline inset in `--color-rule-2` · pill · 48px
- Tabs: pill outline; the selected tab is a blue outline and blue text, never a fill
- Fields: 52px · `--radius-card` · `--color-rule-2` edge · label above, sentence case

## Variants
- Module status (d14), a text label in the body face, a step smaller, never a dot:
  "Available now" in `--color-success`, "In pilot" in `--color-ink`, "Coming next" in `--color-muted`.

## Words
- Hero: a headline of seven words or fewer, one sentence of twelve or fewer, one action.
- About 80 words a screen. No eyebrows, no tracked capitals, no mono labels, no prices (d15).

## Motion
- Character: calm. One reveal per page (the scan's sweep); under reduced motion everything ends at once.

## Exports
`app/tokens.css` and `app/base.css` in this project, not imported yet. On the rebuild (Tailwind v3): import
`tokens.css` above the `@tailwind` directives, put `base.css`'s rules in `@layer base`, and point `theme.extend`
at the roles (`paper: "var(--color-paper)"`, `accent: "var(--color-accent)"`, …). The rebuild retires the old
palette: the warm paper `#F6F5F1`, `brand-*`, `live`/`dev`/`warn`, and the `.eyebrow` class.
