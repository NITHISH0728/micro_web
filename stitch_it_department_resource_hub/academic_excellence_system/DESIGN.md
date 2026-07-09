---
name: Academic Excellence System
colors:
  surface: '#fbf9f8'
  surface-dim: '#dbdad9'
  surface-bright: '#fbf9f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f3f3'
  surface-container: '#efeded'
  surface-container-high: '#e9e8e7'
  surface-container-highest: '#e4e2e2'
  on-surface: '#1b1c1c'
  on-surface-variant: '#5e3f3a'
  inverse-surface: '#303031'
  inverse-on-surface: '#f2f0f0'
  outline: '#926e69'
  outline-variant: '#e8bdb6'
  surface-tint: '#c00000'
  primary: '#9e0000'
  on-primary: '#ffffff'
  primary-container: '#cc0000'
  on-primary-container: '#ffdad4'
  inverse-primary: '#ffb4a8'
  secondary: '#5f5e5e'
  on-secondary: '#ffffff'
  secondary-container: '#e2dfde'
  on-secondary-container: '#636262'
  tertiary: '#4b4d4d'
  on-tertiary: '#ffffff'
  tertiary-container: '#636565'
  on-tertiary-container: '#e2e3e3'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad4'
  primary-fixed-dim: '#ffb4a8'
  on-primary-fixed: '#410000'
  on-primary-fixed-variant: '#930000'
  secondary-fixed: '#e5e2e1'
  secondary-fixed-dim: '#c8c6c5'
  on-secondary-fixed: '#1c1b1b'
  on-secondary-fixed-variant: '#474746'
  tertiary-fixed: '#e2e2e2'
  tertiary-fixed-dim: '#c6c6c7'
  on-tertiary-fixed: '#1a1c1c'
  on-tertiary-fixed-variant: '#454747'
  background: '#fbf9f8'
  on-background: '#1b1c1c'
  surface-variant: '#e4e2e2'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1.4'
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.4'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 24px
  lg: 48px
  xl: 80px
  container-max: 1280px
  gutter: 24px
---

## Brand & Style

This design system modernizes the institutional identity of an engineering college by balancing tradition with technical precision. The brand personality is **authoritative, innovative, and accessible**, moving away from dense, legacy layouts toward a "Corporate Modern" aesthetic that prioritizes readability and ease of navigation for students, faculty, and stakeholders.

The visual style utilizes a high-contrast foundation with generous whitespace to establish a sense of intellectual clarity. It draws inspiration from modern SaaS and premium educational platforms, using subtle depth markers to organize complex information hierarchies without visual clutter.

- **Minimalism:** Use whitespace as a functional tool to separate distinct academic departments and initiatives.
- **Corporate / Modern:** Professional execution with standardized components, ensuring a reliable user experience across the admissions portal, department pages, and student dashboards.
- **Technical Precision:** Use of a strict 8px grid system to mirror the structured nature of engineering disciplines.

## Colors

The palette is anchored by a high-energy **Academic Red**, used purposefully for primary actions and brand identifiers. This is balanced by **Deep Black** (Onyx), which provides a stable, professional anchor for global navigation and footers.

- **Primary Red (#CC0000):** Reserved for the logo, primary buttons, and critical status indicators. Use sparingly to maintain its impact.
- **Neutral Scales:** The system utilizes a range of cool grays. `#F8F9FA` is the preferred background for secondary containers (like sidebars or cards) to create subtle separation from the pure white background.
- **Status Colors:** Use standard semantic greens and ambers for admission status or exam alerts, ensuring they are adjusted to match the saturation of the primary red.

## Typography

The design system utilizes **Inter** across all levels to ensure maximum legibility for technical documentation and academic content. 

- **Hierarchy:** Use bold weights (700) for page titles and department names. Medium weights (500-600) should be used for navigation items and card headers.
- **Readability:** Body text is set with a generous 1.6 line height to facilitate long-form reading on research and faculty pages.
- **Case Usage:** Academic department titles should use Title Case. Avoid all-caps except for very small labels or buttons to maintain an approachable tone.

## Layout & Spacing

The layout follows a **Fixed-Fluid hybrid grid**. Content is contained within a 1280px central track on desktop to prevent excessive line lengths, while the background surfaces (header/footer) extend to the viewport edges.

- **Grid:** A 12-column grid system is used for page layouts. 
- **Sidebars:** Navigation menus (like the "Department" sidebar) should occupy 3 columns, with the primary content occupying the remaining 9.
- **Rhythm:** Vertical spacing between sections should use the `xl` (80px) token to create a clean, modern break. Internal component spacing (inside cards) should strictly adhere to `md` (24px).
- **Mobile:** Transition to a single-column layout at 768px, reducing horizontal margins to 16px.

## Elevation & Depth

To modernize the interface, depth is communicated through soft, ambient shadows rather than harsh borders or heavy gradients.

- **Surface Tiers:**
  - **Level 0 (Background):** White (#FFFFFF).
  - **Level 1 (Subtle Surfaces):** Off-white/Light Gray (#F8F9FA) used for sidebars and section backgrounds.
  - **Level 2 (Cards/Popovers):** White surfaces with a soft shadow (0px 4px 20px rgba(0,0,0,0.05)).
- **Interactions:** On hover, cards should slightly lift by increasing shadow spread and shifting -2px on the Y-axis. 
- **Navigation:** The Top Nav and Footer use solid fills (White and Deep Black respectively) to anchor the page, using a 1px border (#E9ECEF) for the header rather than a shadow to keep it clean.

## Shapes

The shape language is "Rounded," reflecting a modern and friendly institutional personality. 

- **Core Elements:** Buttons, input fields, and small cards use a 0.5rem (8px) radius.
- **Layout Containers:** Feature cards, department banners, and sidebar containers use a more pronounced `rounded-lg` (16px) radius to create a soft, contemporary feel.
- **Avatar/Icons:** Circular shapes are used for faculty photos and social media icons to contrast against the predominantly rectangular grid.

## Components

### Buttons
- **Primary:** Solid Red (#CC0000) with white text. 8px corner radius. Smooth transition to a slightly darker shade on hover.
- **Secondary:** Transparent with a 1px Red border or a Light Gray fill for less emphasized actions.

### Cards
- White background, 16px corner radius, and a soft ambient shadow. 
- Padding should be a consistent 24px (md) on all sides.
- Use a 4px Red accent bar at the top or side for "Featured" content (e.g., "Placements" or "Top Rankings").

### Input Fields
- Subtle gray border (#E9ECEF), 8px radius. 
- On focus, the border changes to Primary Red with a soft red outer glow (3px).

### Navigation
- **Top Nav:** Clean white background with Deep Black text. Active links marked by a 2px Red underline.
- **Footer:** Deep Black (#1A1A1A) background with White text. Columns should be clearly defined with uppercase `label-sm` headings in Light Gray.

### Sidebars
- Contained within a Light Gray surface (#F8F9FA). 
- Active states use a soft Red tint background (5% opacity) and bold red text for the active link.