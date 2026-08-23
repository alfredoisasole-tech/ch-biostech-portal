---
name: Kinshasa Tech Noir
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#3a3939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#0A0A0A'
  surface-container: '#111111'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353534'
  on-surface: '#e5e2e1'
  on-surface-variant: '#c4c7c8'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#8e9192'
  outline-variant: '#444748'
  surface-tint: '#c6c6c7'
  primary: '#ffffff'
  on-primary: '#2f3131'
  primary-container: '#e2e2e2'
  on-primary-container: '#636565'
  inverse-primary: '#5d5f5f'
  secondary: '#41e575'
  on-secondary: '#003915'
  secondary-container: '#06c85d'
  on-secondary-container: '#004d1f'
  tertiary: '#ffffff'
  on-tertiary: '#342f2d'
  tertiary-container: '#eae1dd'
  on-tertiary-container: '#696360'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e2e2e2'
  primary-fixed-dim: '#c6c6c7'
  on-primary-fixed: '#1a1c1c'
  on-primary-fixed-variant: '#454747'
  secondary-fixed: '#66ff8e'
  secondary-fixed-dim: '#3de273'
  on-secondary-fixed: '#002109'
  on-secondary-fixed-variant: '#005322'
  tertiary-fixed: '#eae1dd'
  tertiary-fixed-dim: '#cec5c1'
  on-tertiary-fixed: '#1f1b19'
  on-tertiary-fixed-variant: '#4b4643'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353534'
  border-subtle: rgba(255, 255, 255, 0.14)
  border-strong: rgba(255, 255, 255, 0.24)
  text-secondary: '#A3A3A3'
  text-tertiary: '#666666'
typography:
  hero-display:
    fontFamily: Manrope
    fontSize: 80px
    fontWeight: '800'
    lineHeight: '1.05'
    letterSpacing: -0.02em
  hero-display-mobile:
    fontFamily: Manrope
    fontSize: 42px
    fontWeight: '800'
    lineHeight: '1.1'
  headline-lg:
    fontFamily: Manrope
    fontSize: 52px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Manrope
    fontSize: 30px
    fontWeight: '700'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.7'
  body-md:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.12em
  nav-link:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: '500'
    lineHeight: '1'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  container-max: 1400px
  section-v-desktop: 128px
  section-v-mobile: 80px
  gutter: 24px
  margin-desktop: 64px
  margin-mobile: 24px
---

## Brand & Style

The design system embodies a **Premium Contemporary African Tech** aesthetic. It is built for a high-end computer boutique that bridges professional maintenance services with elite hardware retail. The brand voice is sober, authoritative, and sophisticated, prioritizing human connection over traditional e-commerce noise.

The visual style is a blend of **Minimalism** and **Glassmorphism**, characterized by:
- A "Deep Space" background that creates a canvas for high-quality hardware photography.
- Semi-transparent UI layers that suggest depth and high-tech precision.
- A functional "Action Green" reserved exclusively for conversion points and contact.
- A cultural "National Identity" layer expressed through motion and localized greeting sequences.

## Colors

The palette is strictly monochromatic to emphasize hardware aesthetics, with a singular chromatic exception for functional communication.

- **Base Foundation**: The core background is a deep, true black (`#050505`).
- **Surface Hierarchy**: Use `#0A0A0A` for section differentiation and `#111111` for primary card backgrounds to create subtle elevation without shadows.
- **Action Green**: `#25D366` is the "Contact Green." Use it only for WhatsApp integrations, floating action buttons, and direct support prompts.
- **Typography**: Primary content uses Off-White (`#F5F5F5`) for readability against the dark background, while secondary and tertiary information scales down in gray tones to manage visual hierarchy.

## Typography

The typography system relies on **Manrope** for its geometric, technical character that feels both modern and professional.

- **Display Hierarchy**: Hero titles use extreme weights (800) and tight line-heights to create a bold, impactful entrance. 
- **System Legibility**: For metadata and small tags, **Inter** is utilized for its exceptional legibility at small scales, always paired with letter-spacing when in uppercase.
- **Responsive Scaling**: On mobile, font sizes for headings must reduce by roughly 40% to maintain a focused reading experience on narrow screens.

## Layout & Spacing

This design system follows a **Fixed Grid** model within a maximum container width of 1400px to ensure the premium "gallery" feel of the hardware is preserved.

- **Whitespace**: Generous vertical padding (128px on desktop) is mandatory to create a sense of luxury and allow the hardware photography to breathe.
- **Grid Structure**: A 12-column grid is used for desktop. 
    - Service cards typically span 4 columns (3-up).
    - Main product features may span 6 or 12 columns.
- **Mobile Adaptation**: Margins tighten to 24px, and vertical sections shrink to 80px. All multi-column layouts should reflow to a single-column stack.

## Elevation & Depth

Elevation is achieved through **Tonal Layers** and **Glassmorphism** rather than traditional drop shadows.

- **Glassmorphism**: The Global Header and floating elements must use `backdrop-filter: blur(16px)` with a semi-transparent base (`rgba(5, 5, 5, 0.82)`). This creates a sense of high-end hardware/software integration.
- **Outlines**: Fine 1px borders (`rgba(255, 255, 255, 0.14)`) are used to define the boundaries of cards and containers. This "Hairline" aesthetic is core to the technical look.
- **Interactive Depth**: On hover, border opacity should increase to `0.24` and cards should subtly scale (1.04x) to simulate physical interaction without breaking the flat-layered aesthetic.

## Shapes

The shape language is sophisticated and "Rounded." 

- **Primary Cards**: Use a radius of `24px` for large product cards and hero containers to create a modern, approachable tech feel.
- **Secondary Elements**: Buttons and inputs use a smaller `10px - 12px` radius for a more precise, tool-like appearance.
- **System Indicators**: Status badges and small tags should be fully pill-shaped.

## Components

### Buttons
- **Primary**: Solid White (`#F5F5F5`) with black text. Sharp 10px corners. High-impact for CTAs.
- **Secondary**: Outlined with `--border-subtle`, white text. Used for less critical actions.
- **WhatsApp CTA**: Solid Green (`#25D366`) with white icon/text. Reserved exclusively for contact points.

### Cards
- Background: `#111111` (Surface).
- Border: 1px solid `rgba(255,255,255,0.14)`.
- Padding: `32px` internally for desktop.
- Interaction: On hover, border brightens and content scales slightly.

### Inputs
- Background: `#0A0A0A`.
- Border: 1px solid `rgba(255,255,255,0.14)`.
- Focus State: Border becomes white or action-green depending on context.

### Navigation
- Sticky header with heavy backdrop blur.
- Minimalist text links in Manrope 500.
- No background color on links; use a simple opacity change (0.6 to 1) for hover states.

### Floating Action Button (FAB)
- Position: Bottom right.
- Color: WhatsApp Green.
- Includes a subtle glow/shadow to differentiate it as the primary conversion path.