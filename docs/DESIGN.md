---
name: "Hearth"
description: "A calm, warm-charcoal dark-mode design system for a minimalist daily habit-tracking PWA."
---

## Overview

Hearth is a quiet, tactile dark-mode design system crafted for daily habit tracking on mobile devices. Inspired by modern editorial productivity tools like Linear, Notion, and Claude, it pairs deep warm-charcoal surfaces with natural humanist typography and a restrained terracotta accent. Every surface, border, and state transition is tuned for one-handed mobile comfort, low visual fatigue in both morning and night use, and effortless scanning of daily progress without gamified clutter.

## Colors

The palette anchors on deep warm charcoal (`#181615`) rather than pure black to eliminate halation and create a calm, paper-like dark surface. Warm off-white (`#EDEAE6`) carries primary labels, while muted warm stone (`#A8A29C`) handles secondary metadata. A single warm terracotta accent (`#D97757`) marks primary actions and active focus, complemented by muted sage green (`#5CB886`) reserved strictly for completed habit states, warm amber (`#E59A54`) for streak flames, and soft coral-red (`#E57368`) for destructive actions and missed days.

```yaml
colors:
  accent: "#D97757"
  success: "#5CB886"
  on-success: "#0F2419"
  success-container: "#1D3226"
  on-success-container: "#A7DFBF"
  warning: "#E59A54"
  on-warning: "#241608"
  warning-container: "#332415"
  on-warning-container: "#F2C694"
  dark:
    primary: "#D97757"
    on-primary: "#1C0D08"
    primary-container: "#38211A"
    on-primary-container: "#F5C0AE"
    secondary: "#C4B9B2"
    on-secondary: "#262220"
    secondary-container: "#2C2926"
    on-secondary-container: "#EDEAE6"
    tertiary: "#5CB886"
    on-tertiary: "#0F2419"
    error: "#E57368"
    on-error: "#2B0F0C"
    error-container: "#3B1D1B"
    on-error-container: "#F5B7B1"
    background: "#181615"
    on-background: "#EDEAE6"
    surface: "#181615"
    surface-dim: "#141211"
    surface-bright: "#36322F"
    surface-container-lowest: "#131110"
    surface-container-low: "#1F1D1B"
    surface-container: "#24211F"
    surface-container-high: "#2C2926"
    surface-container-highest: "#36322F"
    on-surface: "#EDEAE6"
    surface-variant: "#2C2926"
    on-surface-variant: "#A8A29C"
    outline: "#78726C"
    outline-variant: "#332F2C"
    inverse-surface: "#EDEAE6"
    inverse-on-surface: "#1F1D1B"
    inverse-primary: "#99462A"
    shadow: "#000000"
    scrim: "#0A0908"
```

## Typography

**Afacad Flux** brings clean, slightly editorial proportions to page titles and streak counters, while **Commissioner** provides a warm, open humanist sans-serif for habit rows, form controls, and dense metadata. **Source Code Pro** handles numeric time inputs and tabular counters where alignment matters. All numeric streaks, ratios, and dates use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Afacad Flux"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Afacad Flux"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Afacad Flux"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Afacad Flux"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Commissioner"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Commissioner"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Commissioner"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

The layout is mobile-first (390px viewport), centered in a max-width 430px container on larger screens, built on a strict 4px/8px grid. Page horizontal margins stay at 20px (`page-margin`) so habit rows and cards have generous breathing room without feeling cramped. Interactive rows and touch targets maintain a minimum 44px–48px hit area for comfortable one-handed thumb reach.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 20px
```

## Elevation & Depth

Hierarchy relies on subtle tonal surface steps (`surface` -> `surface-container-low` -> `surface-container` -> `surface-container-high`) paired with hairline 1px `outline-variant` borders (`#332F2C`), avoiding heavy drop shadows or glowing effects. Modals and bottom sheets sit on `surface-container` over a dark `scrim` backdrop (`#0A0908` at 72% opacity) without excessive blur.

## Shapes

Corners are softly rounded to feel approachable and modern: 16px (`lg`) for cards and habit group containers, 12px (`md`) for interactive buttons, inputs, and habit rows, 24px (`xl`) for modal dialogs and action sheets, and `full` for habit completion checkboxes, progress tracks, and floating action buttons.

```yaml
rounded:
  xs: 4px
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, calm, and immediate. Completion checkboxes and toggles respond within 120ms so checking off a habit feels tactile and instantaneous. Modals and action sheets enter over 220ms with a smooth deceleration curve, and exit quickly in 150ms. Nothing loops or pulses decoratively.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Copy is direct, encouraging without hype, and uses sentence case throughout ("Perfect days", "Add slow day habit", "Minimum to keep the streak"). Existing domain terminology—**Perfect days**, **Slow Day**, **Queue**, **Archive**, and **Stats**—is preserved verbatim. Destructive actions ("Delete", "Erase all data") are clearly labeled and visually separated from primary actions.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **List** → `@components/list.html` — `list-single`, `list-two-line`, `list-leading-icon`, `list-trailing-action`, `list-interactive`, `list-interactive-2`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
