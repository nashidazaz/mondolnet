# Field Mobile Page Overrides

> **PROJECT:** MondolNet
> **Generated:** 2026-12-29 21:48:52
> **Page Type:** General

> ⚠️ **IMPORTANT:** Rules in this file **override** the Master file (`design-system/MASTER.md`).
> Only deviations from the Master are documented here. For all other rules, refer to the Master.

---

## Page-Specific Rules

### Layout Overrides

- **Max Width:** 1200px (standard)
- **Layout:** Full-width sections, centered content

### Spacing Overrides

- No overrides — use Master spacing

### Typography Overrides

- No overrides — use Master typography

### Color Overrides

- No overrides — use Master colors

### Component Overrides

- Avoid: Desktop-first causing mobile issues
- Avoid: Show only a top-level error without identifying each invalid field
- Avoid: Default keyboard for all inputs

---

## Page-Specific Components

- No unique components for this page

---

## Recommendations

- Effects: Hard offset shadows (4px 4px 0px black), mechanical press active:translate, no smooth hover — instant 0ms transitions, dot grid pattern on sections, slide-over transitions
- Responsive: Start with mobile styles then add breakpoints
- Forms: Show a specific error below the input and reference it with aria-describedby
- Forms: Use inputmode attribute
