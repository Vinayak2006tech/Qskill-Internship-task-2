---
name: EventSphere
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#4a4455'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#7b7487'
  outline-variant: '#ccc3d8'
  surface-tint: '#732ee4'
  primary: '#630ed4'
  on-primary: '#ffffff'
  primary-container: '#7c3aed'
  on-primary-container: '#ede0ff'
  inverse-primary: '#d2bbff'
  secondary: '#00687a'
  on-secondary: '#ffffff'
  secondary-container: '#57dffe'
  on-secondary-container: '#006172'
  tertiary: '#7d3d00'
  on-tertiary: '#ffffff'
  tertiary-container: '#a15100'
  on-tertiary-container: '#ffe0cd'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#eaddff'
  primary-fixed-dim: '#d2bbff'
  on-primary-fixed: '#25005a'
  on-primary-fixed-variant: '#5a00c6'
  secondary-fixed: '#acedff'
  secondary-fixed-dim: '#4cd7f6'
  on-secondary-fixed: '#001f26'
  on-secondary-fixed-variant: '#004e5c'
  tertiary-fixed: '#ffdcc6'
  tertiary-fixed-dim: '#ffb784'
  on-tertiary-fixed: '#301400'
  on-tertiary-fixed-variant: '#713700'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  display-lg:
    fontFamily: Space Grotesk
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Space Grotesk
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Space Grotesk
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 44px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Space Grotesk
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Space Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Space Grotesk
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.005em
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
    letterSpacing: 0em
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0em
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: 0.005em
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.02em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.03em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.04em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  margin: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system establishes a clean, modern, and airy visual language for an event management platform. Designed for event organizers, creative directors, and attendees, the interface evokes clarity, effortless control, and contemporary sophistication.

The aesthetic blends **Corporate / Modern** precision with subtle **Glassmorphism**:
- **Crisp Light Surfaces:** Cards, modals, and navigation bars sit cleanly on a bright off-white canvas using crisp whites, soft cool grays, and subtle translucent overlays.
- **High-Contrast Clarity:** Deep slate typography paired with fresh violet-to-cyan accents ensures that dense schedules, ticketing flows, and analytics remain effortless to scan in bright, daylight-first environments.
- **Refined Depth:** Soft ambient shadows and delicate cool-gray borders create a clear spatial hierarchy that guides focus toward key actions, event metrics, and featured experiences without visual clutter.

## Colors

The palette is anchored in a clean light mode (`#F8FAFC` canvas) that maximizes legibility and daylight clarity while allowing fresh violet and cyan accents to stand out with precision.

- **Primary (`#7C3AED`):** Electric violet used for primary CTAs, active navigation states, and key interactive highlights.
- **Secondary (`#06B6D4`):** Fresh cyan used for secondary actions, live status indicators, data highlights, and gradient pairings.
- **Gradient Accents:** A signature `135deg` linear gradient transitioning from `#7C3AED` to `#06B6D4` is reserved for hero headlines, primary action buttons, and featured event badges.
- **Neutral Surfaces:** The base canvas uses subtle off-white (`#F8FAFC`), while elevated cards use crisp white (`#FFFFFF`) and secondary containers use soft cool gray (`#F1F5F9`), paired with `#E2E8F0` borders.
- **Text Contrast:** Primary text uses high-contrast dark slate (`#0F172A`) for maximum readability, while secondary metadata and captions use muted slate (`#475569`).

## Typography

The typographic hierarchy pairs **Space Grotesk** for geometric, modern headlines with **Inter** for clean, highly legible body copy and UI labels.

- **Headlines (`Space Grotesk`):** Used for hero titles, section headers, and event card titles in high-contrast dark slate (`#0F172A`). Tight negative letter-spacing (`-0.01em` to `-0.02em`) gives large display text a cohesive, editorial presence.
- **Body & Labels (`Inter`):** Used for event descriptions, schedules, form inputs, and navigation items. Generous line heights (`1.5x` on body text) ensure effortless reading against crisp white and off-white surfaces.
- **Responsive Scaling:** Display and large headline roles (`display-lg`, `headline-lg`) step down to mobile-optimized sizes (`32px` and `28px`) on viewports below `768px` to preserve hierarchy without overwhelming small screens.

## Layout & Spacing

The design system uses a **12-column fluid grid** with generous breathing room so cards and content modules feel open and structured.

- **Desktop (`>= 1024px`):** 12 columns with `1.5rem` (`24px`) gutters and `2rem` (`32px`) outer margins, capped at a `1280px` max container width.
- **Tablet (`768px – 1023px`):** 8 columns with `1.5rem` gutters and `1.5rem` margins. Multi-column event grids reflow from 3–4 columns down to 2 columns.
- **Mobile (`< 768px`):** 4 columns with `1rem` (`16px`) gutters and `1rem` margins. Cards stack vertically with `1rem`–`1.5rem` vertical gaps.
- **Spacing Rhythm:** Use `space-md` (`1rem`) for standard internal component padding, `space-lg` (`1.5rem`) for card padding and section gaps, and `space-xl` (`2.5rem`) to separate major page sections.

## Elevation & Depth

Visual hierarchy is achieved through **Tonal Layers**, **Low-Contrast Outlines**, and **Ambient Shadows**:

- **Surface Tiers:**
  - *Base Canvas (`#F8FAFC`):* The foundational off-white layer, accented with subtle, ultra-soft radial gradient washes (`#7C3AED` and `#06B6D4` at 4%–6% opacity) in hero areas.
  - *Elevated Cards (`#FFFFFF`):* Crisp white surfaces separated from the canvas by a `1px solid #E2E8F0` border and a soft ambient shadow (`0 4px 20px rgba(15, 23, 42, 0.04)`).
  - *Subtle Containers (`#F1F5F9`):* Soft cool-gray surfaces used for nested panels, table headers, and secondary sidebars.
  - *Modals & Popovers (`rgba(255, 255, 255, 0.92)`):* Use `backdrop-filter: blur(20px)`, a `1px solid #E2E8F0` border, and a deeper ambient shadow (`0 16px 40px rgba(15, 23, 42, 0.08)`).
- **Interactive Hover:** Interactive cards and primary buttons lift slightly with a diffused violet-tinted shadow (`0 8px 24px rgba(124, 58, 237, 0.16)`) on hover.

## Shapes

The shape language is **Rounded** (`roundedness: 2`), balancing modern approachability with sleek geometric precision.

- **Base (`0.5rem` / `8px`):** Applied to standard interactive elements such as input fields, compact buttons, and event cards.
- **Large (`1rem` / `16px`):** Applied to featured event containers, navigation panels, and modal dialogs.
- **Extra-Large (`1.5rem` / `24px`):** Applied to hero feature panels and promotional banners.
- **Pills (`9999px`):** Reserved for status chips, category tags, and avatar frames.

## Components

- **Navigation Bar:** A sticky, full-width frosted-white header (`rgba(255, 255, 255, 0.85)` with `backdrop-filter: blur(16px)`) and a `1px solid #E2E8F0` bottom border. Active links feature a crisp `#7C3AED` text highlight or a subtle violet-to-cyan underline.
- **Buttons:**
  - *Primary:* Violet-to-cyan linear gradient (`#7C3AED` to `#06B6D4`), `0.5rem` radius, crisp white `label-lg` text, and a soft violet-tinted shadow on hover.
  - *Secondary:* Crisp white fill (`#FFFFFF`), `1px solid #CBD5E1` border, and `#0F172A` text, shifting to `#F1F5F9` on hover.
  - *Ghost:* Transparent background with `#475569` text transitioning to `#0F172A` and a `#F1F5F9` fill on hover.
- **Event Cards:** Crisp white containers (`#FFFFFF`, `0.5rem` radius, `space-lg` padding, `1px solid #E2E8F0` border) featuring a 16:9 cover image, floating category chip, `headline-sm` title in `Space Grotesk` (`#0F172A`), date/location metadata in `Inter` (`#475569`), and a bottom action bar with ticket status and CTA.
- **Chips:** Pill-shaped (`9999px`) badges with `rgba(124, 58, 237, 0.1)` fill, `#6D28D9` text, and a `1px solid rgba(124, 58, 237, 0.25)` border. Live event chips use cyan (`rgba(6, 182, 212, 0.12)` fill and `#0891B2` text).
- **Input Fields:** Crisp white fill (`#FFFFFF`), `0.5rem` radius, `1px solid #CBD5E1` border, and `#0F172A` text. Focus states illuminate the border with `#06B6D4` and a subtle `0 0 0 3px rgba(6, 182, 212, 0.15)` ring.
- **Checkboxes & Radio Buttons:** Custom-styled with `0.25rem` radius (checkboxes) or circular (radios), `#CBD5E1` borders, filling with `#7C3AED` when selected.
- **Lists:** Clean vertical stacks with `space-sm` gaps and subtle `1px solid #E2E8F0` dividers between schedule items or attendee rows.