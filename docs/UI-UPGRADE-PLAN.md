# MIFOS X Web App — UI Upgrade & Customization Tracker

> **Created:** 2026-03-21
> **Branch:** MIFOS-X-FULLSTACK
> **Status:** IN PROGRESS — Direction A (Glass Fintech) + Direction C (Dark Dashboard) built

---

## Planning Basis

This tracker is primarily a frontend and theming plan, but any operational screen or workflow built from it should follow:

- [LIVE-HELAPLUS-METADATA-BASELINE.md](/c:/Users/charl/Credixa-CBS-Web-App/mcp/docs/LIVE-HELAPLUS-METADATA-BASELINE.md)
- [PLANNING-WITH-LIVE-METADATA.md](/c:/Users/charl/Credixa-CBS-Web-App/mcp/docs/PLANNING-WITH-LIVE-METADATA.md)

That means visual upgrades can proceed normally, but domain-facing UI for loans, payments, reconciliation, repossession, or scoring should use live tenant terminology and field shapes instead of inferred labels.

## Table of Contents

1. [Upgrade Tracker — Existing Dependencies](#1-upgrade-tracker--existing-dependencies)
2. [New Libraries to Add](#2-new-libraries-to-add)
3. [SCSS-Only Enhancements (No Install)](#3-scss-only-enhancements-no-install)
4. [Customization Phases](#4-customization-phases)
5. [Brand Foundation — File Map](#5-brand-foundation--file-map)
6. [Full Dependency Matrix](#6-full-dependency-matrix)
7. [Installation Commands](#7-installation-commands)

---

## 1. Upgrade Tracker — Existing Dependencies

| # | Package | Current | Target | Type | Bundle Impact | Risk | Status |
|---|---------|---------|--------|------|---------------|------|--------|
| U1 | `chart.js` | 3.0.0-alpha | **4.4.8** | MAJOR | -50KB (tree-shakeable) | Low | [x] Done |
| U2 | `ng2-charts` | *(not installed)* | **^7.0.0** | NEW (replaces raw Chart import) | +8KB | Low | [ ] Deferred (imperative API works fine) |
| U3 | `@fortawesome/fontawesome-svg-core` | 6.2.1 | **6.7.2** | MINOR | 0 | None | [x] Done |
| U4 | `@fortawesome/free-solid-svg-icons` | 6.2.1 | **6.7.2** | MINOR | 0 | None | [x] Done |
| U5 | `@fortawesome/free-brands-svg-icons` | 6.7.2 | **6.7.2** | Already latest | 0 | None | [x] Done |
| U6 | `tailwindcss` | ^3.3.3 | **^3.4.19** | PATCH | 0 | None | [x] Done |
| U7 | `lodash` → `lodash-es` | 4.17.21 | **4.17.21** (ES module) | REPLACE | -40KB | Low | [x] Done |
| U8 | `moment` → `date-fns` | ^2.29.4 | **date-fns ^4.1.0** | REPLACE (gradual) | -300KB long-term | None (coexist) | [ ] Pending |
| U9 | `@angular/material` theming | M2 API | **M3 API** | SCSS refactor only | -100KB (drop theme CSS bundles) | Medium | [ ] Pending |
| U10 | `d3` | ^7.9.0 | 7.9.0 | Already latest | 0 | None | [x] Done |
| U11 | `exceljs` | ^4.4.0 | 4.4.0 | Already latest | 0 | None | [x] Done |

### Priority Order

1. **U1+U2** — Chart.js (running unstable alpha)
2. **U9** — M3 theming (biggest visual impact)
3. **U7** — lodash-es (easy, safe bundle win)
4. **U3+U4** — FontAwesome patch
5. **U6** — Tailwind patch
6. **U8** — moment→date-fns (gradual, lowest priority)

---

## 2. New Libraries to Add

| # | Package | Version | Purpose | Bundle Impact | Angular 19 | Status |
|---|---------|---------|---------|---------------|------------|--------|
| N1 | `ngx-skeleton-loader` | ^12.0.0 | Loading skeleton placeholders | +3KB | Fully compatible | [ ] Pending |
| N2 | `apexcharts` | ^4.5.0 | Modern SVG charts (dashboard) | +50KB | Compatible | [ ] Pending |
| N3 | `ng-apexcharts` | ^1.13.0 | Angular wrapper for ApexCharts | +5KB | Compatible (v1.x for Ng19) | [ ] Pending |
| N4 | `lucide-angular` | ^0.577.0 | Modern stroke icons (optional, alongside FA) | +8KB (tree-shaken) | Compatible | [ ] Pending |
| N5 | `date-fns` | ^4.1.0 | Modern date utils (replaces moment) | +6KB per import | Framework-agnostic | [ ] Pending |
| N6 | `lodash-es` | ^4.17.21 | Tree-shakeable lodash | Net -40KB | Framework-agnostic | [ ] Pending |
| N7 | `@types/lodash-es` | latest | TypeScript types | Dev only | — | [ ] Pending |

---

## 3. SCSS-Only Enhancements (No Install)

These are pure CSS/SCSS additions — zero bundle cost, zero risk.

| # | File to Create | Purpose | Status |
|---|----------------|---------|--------|
| S1 | `frontend/src/theme/_glass.scss` | Glassmorphism mixins (`backdrop-filter: blur()`, frosted panels) | [x] Done |
| S2 | `frontend/src/theme/_shadows.scss` | Soft elevation system (replace Material's harsh box-shadows) | [x] Done |
| S3 | `frontend/src/theme/_animations.scss` | Shared transitions: fade-in-up, stagger-list, slide-in | [x] Done |
| S4 | `frontend/src/theme/_typography-modern.scss` | Optional modern font stack (Inter / Plus Jakarta Sans) | [x] Done (merged into credixa-theme.scss) |
| S5 | `frontend/src/theme/_scrollbar.scss` | Extract & enhance scrollbar styles from main.scss | [x] Done (updated in main.scss) |

### S1: Glassmorphism Mixin Design

```scss
// _glass.scss
@mixin glass($blur: 12px, $opacity: 0.15, $border-opacity: 0.2) {
  background: rgba(255, 255, 255, $opacity);
  backdrop-filter: blur($blur);
  -webkit-backdrop-filter: blur($blur);
  border: 1px solid rgba(255, 255, 255, $border-opacity);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
}

@mixin glass-dark($blur: 12px, $opacity: 0.12) {
  background: rgba(0, 0, 0, $opacity);
  backdrop-filter: blur($blur);
  -webkit-backdrop-filter: blur($blur);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

@mixin glass-card {
  @include glass(16px, 0.2, 0.25);
  transition: all 0.3s cubic-bezier(0.35, 0, 0.25, 1);
  &:hover {
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.12);
    transform: translateY(-2px);
  }
}
```

### S2: Soft Shadows Design

```scss
// _shadows.scss
$shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.04);
$shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.06);
$shadow-md: 0 4px 16px rgba(0, 0, 0, 0.08);
$shadow-lg: 0 8px 32px rgba(0, 0, 0, 0.10);
$shadow-xl: 0 16px 48px rgba(0, 0, 0, 0.12);

// Dark mode variants
$shadow-dark-sm: 0 2px 8px rgba(0, 0, 0, 0.3);
$shadow-dark-md: 0 4px 16px rgba(0, 0, 0, 0.4);
$shadow-dark-lg: 0 8px 32px rgba(0, 0, 0, 0.5);
```

### S3: Animation Tokens Design

```scss
// _animations.scss
$ease-out-smooth: cubic-bezier(0.35, 0, 0.25, 1);
$ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}

@keyframes slideInRight {
  from { opacity: 0; transform: translateX(-20px); }
  to   { opacity: 1; transform: translateX(0); }
}

.animate-fade-in-up {
  animation: fadeInUp 0.4s $ease-out-smooth both;
}

.animate-stagger > *:nth-child(1) { animation-delay: 0ms; }
.animate-stagger > *:nth-child(2) { animation-delay: 50ms; }
.animate-stagger > *:nth-child(3) { animation-delay: 100ms; }
.animate-stagger > *:nth-child(4) { animation-delay: 150ms; }
.animate-stagger > *:nth-child(5) { animation-delay: 200ms; }
```

---

## 4. Customization Phases

### Phase 1: Brand Foundation *(Fast Identity Swap)*

| # | Task | File(s) | Status |
|---|------|---------|--------|
| P1.1 | Replace `APP_NAME` in translations | `frontend/src/assets/translations/en-US.json` (line 2) | [ ] |
| P1.2 | Replace sidenav logo | `frontend/src/app/core/shell/sidenav/sidenav.component.html` (line 10) | [ ] |
| P1.3 | Replace login page logo | `frontend/src/app/login/login.component.html` (line 51) | [ ] |
| P1.4 | Replace favicon.ico | `frontend/src/favicon.ico` | [ ] |
| P1.5 | Replace PNG icon | `frontend/src/assets/images/credixa-logo.png` | [ ] |
| P1.6 | Update manifest.json | `frontend/src/manifest.json` (lines 2-3, 9, 11) | [ ] |
| P1.7 | Update index.html icon refs | `frontend/src/index.html` (lines 11-13) | [ ] |
| P1.8 | Replace login cover image | `frontend/src/assets/images/cover_image_resized.webp` | [ ] |
| P1.9 | Update footer branding | `frontend/src/app/shared/footer/footer.component.html` (lines 7, 34) | [ ] |
| P1.10 | Rewrite login panel text | `frontend/src/app/login/login.component.html` (lines 14-28) | [ ] |
| P1.11 | Replace/remove login footer links | `frontend/src/app/login/login.component.html` (lines 76-143) | [ ] |

### Phase 2: Theme & Color System

| # | Task | File(s) | Status |
|---|------|---------|--------|
| P2.1 | Replace primary palette (light) | `frontend/src/theme/_material-palette.scss` (lines 3-12) | [x] Done |
| P2.2 | Replace accent palette (light) | `frontend/src/theme/_material-palette.scss` (lines 14-23) | [x] Done |
| P2.3 | Replace primary palette (dark) | `frontend/src/theme/_material-palette.scss` (lines 27-36) | [x] Done |
| P2.4 | Replace accent palette (dark) | `frontend/src/theme/_material-palette.scss` (lines 38-47) | [x] Done |
| P2.5 | Update theme picker presets | `frontend/src/app/shared/theme-picker/theme-picker.component.ts` (lines 40-80) | [x] Done |
| P2.6 | Update status colors | `frontend/src/assets/styles/_colours.scss` (lines 66-83) | [x] Done |
| P2.7 | Update base/highlight/accent aliases | `frontend/src/assets/styles/_colours.scss` (lines 61-63) | [x] Done |
| P2.8 | Update login button color | `frontend/src/app/login/login-form/login-form.component.scss` (line 18) | [x] Done |
| P2.9 | Update dark mode login styles | `frontend/src/theme/_dark_content.scss` (lines 7-43) | [x] Done |
| P2.10 | Update manifest theme_color | `frontend/src/manifest.json` (line 6) | [ ] Pending |
| P2.11 | Create glass.scss mixin file | `frontend/src/theme/_glass.scss` | [x] Done |
| P2.12 | Create shadows.scss file | `frontend/src/theme/_shadows.scss` | [x] Done |
| P2.13 | Create animations.scss file | `frontend/src/theme/_animations.scss` | [x] Done |
| P2.14 | Migrate M2 → M3 theming API | `frontend/src/theme/credixa-theme.scss` | [ ] Pending (still M2, glass layer added) |

### Phase 3: Navigation & Shell

| # | Task | File(s) | Status |
|---|------|---------|--------|
| P3.1 | Customize sidenav menu items (4 sections: Operations/Accounting/Workflow/Utilities + Clients/Groups/Centers shortcuts) | `sidenav.component.html`, `frequent-activities.ts`, `sidenav.component.ts` | [x] Done |
| P3.2 | Customize toolbar tabs | `frontend/src/app/core/shell/toolbar/toolbar.component.html` (lines 24-53) | [x] Done |
| P3.3 | Customize toolbar dropdowns (added icons to all menu items) | `frontend/src/app/core/shell/toolbar/toolbar.component.html` (lines 90-145) | [x] Done |
| P3.4 | Restyle sidenav (glass/modern) | `frontend/src/app/core/shell/sidenav/sidenav.component.scss` | [x] Done |
| P3.5 | Restyle toolbar (glass/modern) | `frontend/src/app/core/shell/toolbar/toolbar.component.scss` | [x] Done |
| P3.6 | Update active menu highlight | `frontend/src/app/core/shell/sidenav/sidenav.component.scss` (line 184-186) | [x] Done |

### Phase 4: Page-by-Page Restyling

| # | Task | File(s) | Status |
|---|------|---------|--------|
| P4.1 | Restyle login page layout | `login.component.html` + `login.component.scss` | [x] Done |
| P4.2 | Restyle login form | `login-form.component.html` + `login-form.component.scss` | [x] Done |
| P4.3 | Restyle dashboard cards | `dashboard.component.html` + `dashboard.component.scss` | [x] Done |
| P4.4 | Replace dashboard charts (ApexCharts) | `client-trends-bar`, `amount-disbursed-pie`, `amount-collected-pie` | [ ] Pending |
| P4.5 | Add skeleton loaders | All data-loading views | [ ] Pending |
| P4.6 | Restyle data tables | Global table styles | [ ] Pending |
| P4.7 | Restyle form pages | Loan/savings/client creation forms | [ ] Pending |

---

## 5. Brand Foundation — File Map

### Image Assets to Replace

| File | Location | Dimensions | Used In |
|------|----------|------------|---------|
| `credixa-logo.png` | `frontend/src/assets/images/` | 182x184 | Sidenav, PWA manifest |
| `credixa-logo-small.png` | `frontend/src/assets/images/` | Small variant | — |
| `credixa-lg-logo.png` | `frontend/src/assets/images/` | Large | Login page |
| `credixa-lg-logo.jpg` | `frontend/src/assets/images/` | Large (JPG) | — |
| `credixa-logo-flat.png` | `frontend/src/assets/images/` | Flat variant | — |
| `white-credixa.png` | `frontend/src/assets/images/` | White variant | Dark mode login |
| `cover_image_resized.webp` | `frontend/src/assets/images/` | Full-width | Login left panel background |
| `user_placeholder.png` | `frontend/src/assets/images/` | 72x72 | Sidenav user photo, toolbar avatar |
| `favicon.ico` | `frontend/src/` | 16x16, 32x32 | Browser tab |
| `apple-touch-icon.png` | `frontend/src/` | 180x180 | iOS home screen |

### Translation Keys for Branding

| Key | File | Current Value |
|-----|------|---------------|
| `APP_NAME` | `en-US.json` line 2 | `"Mifos X"` |
| `labels.text.is designed by the` | `en-US.json` | Mifos Initiative reference |
| `labels.text.Mifos Initiative` | `en-US.json` | Mifos org name |
| `labels.text.elimination of poverty` | `en-US.json` | Mission statement |
| `labels.text.Fineract` | `en-US.json` | Backend label in footer |

---

## 6. Full Dependency Matrix

### Core Framework (Keep As-Is)

| Package | Version | Role |
|---------|---------|------|
| `@angular/core` | 19.2.14 | Framework |
| `@angular/material` | ^19.2.18 | UI components |
| `@angular/cdk` | ^19.2.18 | Component dev kit |
| `@angular/router` | 19.2.14 | Routing |
| `@angular/forms` | 19.2.14 | Forms |
| `@angular/animations` | 19.2.14 | Animations (underused — leverage more) |
| `@angular/service-worker` | ^19.2.14 | PWA |
| `rxjs` | 7.8.1 | Reactive streams |
| `typescript` | ^5.4.5 | Language |
| `zone.js` | 0.15.1 | Change detection |

### Styling Stack

| Layer | Tool | Version | Notes |
|-------|------|---------|-------|
| Component styles | SCSS | Built-in | `stylePreprocessorOptions` in angular.json |
| Material theming | `@angular/material` M2 → M3 | 19.x | Migrate SCSS API |
| Utility classes | Tailwind CSS | 3.3.3 → 3.4.17 | Patch upgrade |
| Custom utilities | `main.scss` | — | 80+ flex classes |
| Color tokens | `_colours.scss` | — | Flat UI palette |
| Status colors | `_status.scss` | — | 15 status states |

### Icons (Dual System)

| Library | Package | Usage |
|---------|---------|-------|
| FontAwesome | `@fortawesome/angular-fontawesome` | `<fa-icon>` — primary icons |
| Material Icons | Google Fonts CDN | `<mat-icon>` — toolbar language icon |
| Lucide *(planned)* | `lucide-angular` | Modern stroke icons for new pages |

### Charts (Current → Planned)

| Current | Planned | Migration |
|---------|---------|-----------|
| `chart.js` 3.0.0-alpha (Canvas) | `chart.js` 4.5.1 + `ng2-charts` | Drop-in upgrade |
| `d3` ^7.9.0 + `@swimlane/ngx-graph` | Keep | No change needed |
| — | `apexcharts` + `ng-apexcharts` (SVG) | Dashboard widgets |

### Data & Utilities

| Current | Planned Replacement | Timeline |
|---------|---------------------|----------|
| `moment` ^2.29.4 | `date-fns` ^4.1.0 | Gradual (coexist) |
| `lodash` 4.17.21 | `lodash-es` 4.17.21 | Immediate swap |
| `exceljs` ^4.4.0 | Keep | — |
| `jspdf` + `jspdf-autotable` | Keep | — |
| `html2canvas` | Keep | — |
| `vkbeautify` | Keep | — |

### Rich Text

| Package | Version | Keep/Replace |
|---------|---------|-------------|
| `@ckeditor/ckeditor5-angular` | 6.0.1 | Keep |
| `@ckeditor/ckeditor5-build-classic` | 40.2.0 | Keep |

### Testing & Quality

| Tool | Version | Role |
|------|---------|------|
| Jest | ^29.7.0 | Unit tests |
| Cypress | ^13.17.0 | E2E tests |
| ESLint + @angular-eslint | ^19.7.0 | Linting |
| Stylelint | ^16.10.0 | SCSS linting |
| Prettier | ^3.3.3 | Formatting |
| Husky | ^9.1.7 | Git hooks |

### Deployment

| Tool | Config |
|------|--------|
| Docker | `frontend/Dockerfile` |
| Nginx | `frontend/nginx.conf` |
| Railway | `deploy/railway/` |
| PWA Service Worker | `frontend/ngsw-config.json` |

---

## 7. Installation Commands

### Phase A — Safe Upgrades (run first)

```bash
cd frontend

# U1+U2: Chart.js alpha → stable + Angular wrapper
npm uninstall chart.js
npm install chart.js@^4.5.1 ng2-charts@^7.0.0

# U3+U4: FontAwesome patch
npm install @fortawesome/fontawesome-svg-core@^6.7.2 @fortawesome/free-solid-svg-icons@^6.7.2

# U6: Tailwind patch
npm install tailwindcss@^3.4.17

# U7: Lodash → tree-shakeable ES modules
npm install lodash-es@^4.17.21 @types/lodash-es
# Then find-and-replace: import { x } from 'lodash' → import { x } from 'lodash-es'
```

### Phase B — New Additions

```bash
# N1: Skeleton loader
npm install ngx-skeleton-loader@^12.0.0

# N2+N3: ApexCharts for dashboard
npm install apexcharts@^4.5.0 ng-apexcharts@^1.13.0

# N4: Lucide icons (optional alongside FA)
npm install lucide-angular@^0.577.0

# N5: date-fns (coexists with moment during migration)
npm install date-fns@^4.1.0
```

### Phase C — SCSS Only (no npm install)

Create files manually:
- `frontend/src/theme/_glass.scss`
- `frontend/src/theme/_shadows.scss`
- `frontend/src/theme/_animations.scss`
- `frontend/src/theme/_typography-modern.scss`

Import in `frontend/src/theme/credixa-theme.scss` or component SCSS files.

### Phase D — M3 Migration (SCSS refactor, no install)

Refactor these files:
- `frontend/src/theme/_material-palette.scss`
- `frontend/src/theme/credixa-theme.scss`
- Remove 5 separate theme SCSS files (replace with CSS variable switching)

---

## Change Log

| Date | Change | By |
|------|--------|----|
| 2026-03-21 | Initial plan created | Claude Code |
| 2026-03-21 | Created `_glass.scss` — 12 glassmorphism mixins (light + dark) | Claude Code |
| 2026-03-21 | Created `_shadows.scss` — soft elevation system + colored glows | Claude Code |
| 2026-03-21 | Created `_animations.scss` — easing curves, keyframes, stagger system | Claude Code |
| 2026-03-21 | Updated `_material-palette.scss` — modern blue/teal palette (light + dark) | Claude Code |
| 2026-03-21 | Updated `credixa-theme.scss` — Inter font, glass/shadow imports, light/dark body gradients | Claude Code |
| 2026-03-21 | Updated `_content.scss` — glass cards, soft tables, rounded buttons, gradient headers | Claude Code |
| 2026-03-21 | Rewrote `_dark_content.scss` — full dark glass treatment, removed invert hacks | Claude Code |
| 2026-03-21 | Updated `toolbar.component.scss` — glass toolbar (light + dark), rounded tabs, avatar border | Claude Code |
| 2026-03-21 | Updated `sidenav.component.scss` — glass sidebar, gradient active menu, dark overrides | Claude Code |
| 2026-03-21 | Updated `login.component.scss` — gradient cover panel, glass login container, fadeInUp | Claude Code |
| 2026-03-21 | Updated `login-form.component.scss` — glass button, glow shadow, animated form | Claude Code |
| 2026-03-21 | Updated `dashboard.component.scss` — glass cards, staggered fade-in animations | Claude Code |
| 2026-03-21 | Updated `dashboard.component-theme.scss` — gradient chart headers, hover-lift cards | Claude Code |
| 2026-03-21 | Updated `_colours.scss` — modernized to Tailwind-equivalent palette | Claude Code |
| 2026-03-21 | Updated `theme-picker.component.ts` — 6 presets with modern hex colors | Claude Code |
| 2026-03-21 | Updated `footer.component.scss` — dark mode dividers and copy label | Claude Code |
| 2026-03-21 | Updated `index.html` — Inter font import, Roboto Mono | Claude Code |
| 2026-03-21 | Updated `main.scss` — thinner scrollbar, glass/shadow/animation imports | Claude Code |
| 2026-03-21 | Build verified — zero errors, zero warnings | Claude Code |
| 2026-03-21 | Fixed `package.json` — removed `--output-hashing=none` from build scripts (was overriding angular.json `outputHashing: all`) | Claude Code |
| 2026-03-21 | Tightened `angular.json` budget — 12MB→9MB warning, 12MB→10MB error (stepping stone before lazy-load) | Claude Code |
| 2026-03-21 | Updated `manifest.json` — `theme_color` set to `#2563EB` (matches new primary) | Claude Code |
| 2026-03-21 | Added `data-testid` attrs to login form inputs + submit button (`login-form.component.html`) | Claude Code |
| 2026-03-21 | Rewrote `spec.cy.ts` — replaced brittle `#mat-input-0` selectors with stable `[data-testid]` | Claude Code |
| 2026-03-21 | Build re-verified — passes at 9.52MB (under 10MB error cap) | Claude Code |
| 2026-03-21 | Created `docs/INTEGRATION-MAP.md` — complete integration, module, feature, AI/MCP audit (17 sections, 540+ components mapped) | Claude Code |
| 2026-03-21 | Lazy-loaded 17 feature modules — initial bundle 9.52MB → 3.18MB (67% reduction), 29 lazy chunks | Claude Code |
| 2026-03-21 | P3.1: Reorganized sidenav into 4 sections (Operations/Accounting/Workflow/Utilities), added Clients/Groups/Centers shortcuts | Claude Code |
| 2026-03-21 | P3.2/P3.3: Added icons to all toolbar dropdown menu items (Institution, Reports, Admin menus) | Claude Code |
| 2026-03-21 | Fixed frequent-activities bug — `/users` path corrected to `/appusers` to match lazy-loaded route | Claude Code |
| 2026-03-22 | U1: Upgraded Chart.js 3.0.0-alpha to 4.x, fixed deprecated options (scaleLabel, legend, xAxes) | Claude Code |
| 2026-03-22 | U3+U4: Upgraded FontAwesome core+solid-icons 6.2.1 to 6.7.2 | Claude Code |
| 2026-03-22 | U6: Upgraded Tailwind CSS 3.3.3 to 3.4.19 | Claude Code |
| 2026-03-22 | U7: Replaced lodash (CommonJS) with lodash-es (ESM), 8 files updated, 2 unused imports removed | Claude Code |
