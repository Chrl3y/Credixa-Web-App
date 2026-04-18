# Visual Theme & Component Reference

> Use this document to compare the current themes, preview component styles,
> and choose the look you want before making changes.

---

## 1. Current Theme Presets (6 Available)

The theme picker in the toolbar offers 6 color schemes. Each applies via a CSS class on the body.

### Light Themes (4)

#### Theme 1: Denim + Yellow-Green *(DEFAULT)*
| Role | Color | Hex | Preview |
|------|-------|-----|---------|
| Primary 100 | Light blue | `#5BA2EC` | ![#5BA2EC](https://via.placeholder.com/60x20/5BA2EC/5BA2EC) |
| Primary 500 | Denim blue | `#1074B9` | ![#1074B9](https://via.placeholder.com/60x20/1074B9/1074B9) |
| Primary 700 | Dark navy | `#004989` | ![#004989](https://via.placeholder.com/60x20/004989/004989) |
| Accent 100 | Pale lime | `#E7FFA5` | ![#E7FFA5](https://via.placeholder.com/60x20/E7FFA5/E7FFA5) |
| Accent 500 | Yellow-green | `#B4D575` | ![#B4D575](https://via.placeholder.com/60x20/B4D575/B4D575) |
| Accent 700 | Olive | `#83A447` | ![#83A447](https://via.placeholder.com/60x20/83A447/83A447) |
| **CSS class** | *none (default)* | | |
| **File** | `_material-palette.scss` | | |
| **Theme picker CSS** | `denim-yellowgreen.css` | | |

#### Theme 2: Picton Blue + Yellow-Green
| Role | Color | Hex |
|------|-------|-----|
| Primary | Sky blue | Material `$m2-blue-palette` 400 = `#42A5F5` |
| Accent | Light green | Material `$m2-light-green-palette` 400 = `#9CCC65` |
| **CSS class** | `.pictonblue-yellowgreen-theme` | |
| **File** | `pictonblue-yellowgreen.scss` | |

#### Theme 3: Indigo + Pink
| Role | Color | Hex |
|------|-------|-----|
| Primary | Indigo | `#3F51B5` |
| Accent | Pink | `#EC407A` |
| **CSS class** | `.indigo-pink-theme` | |
| **File** | `indigo-pink.scss` | |

#### Theme 4: Deep Purple + Amber
| Role | Color | Hex |
|------|-------|-----|
| Primary | Deep purple | `#673AB7` |
| Accent | Amber | `#FFCA28` |
| **CSS class** | `.deeppurple-amber-theme` | |
| **File** | `deeppurple-amber.scss` | |

### Dark Themes (2)

#### Theme 5: Pink + Blue-Grey
| Role | Color | Hex |
|------|-------|-----|
| Primary | Pink | `#E91E63` |
| Accent | Blue-grey | `#78909C` |
| **CSS class** | `.pink-bluegrey-theme` | |
| **File** | `pink-bluegrey.scss` | |
| **Note** | `isDark: true` in theme-picker | |

#### Theme 6: Purple + Green
| Role | Color | Hex |
|------|-------|-----|
| Primary | Purple | `#9C27B0` |
| Accent | Green | `#66BB6A` |
| **CSS class** | `.purple-green-theme` | |
| **File** | `purple-green.scss` | |
| **Note** | `isDark: true` in theme-picker | |

### Dark Mode Toggle (Separate from Theme Picker)

| Mechanism | Details |
|-----------|---------|
| **Toggle** | Sun/moon icon button in toolbar + login page |
| **Service** | `ThemingService` (`theming.service.ts`) |
| **How** | Adds/removes `dark-theme` CSS class on `<body>` |
| **System pref** | Auto-detects `prefers-color-scheme: dark` on load |
| **Styles** | `_dark_content.scss` applies dark overrides per-component |
| **Persisted** | Via `SettingsService.themeDarkEnabled` |

---

## 2. Visual Components Map — What You Can Customize

### 2A. Login Page

```
+---------------------------------------------+------------------+
|                                              |  [lang] [theme]  |
|   COVER IMAGE (70%)                          |                  |
|   ├─ background: cover_image_resized.webp    |   [LOGO IMAGE]   |
|   ├─ overlay: linear-gradient black 50%      |   credixa-lg-logo   |
|   ├─ APP_NAME title (white, border-bottom)   |                  |
|   └─ Description text (white)                |  ┌──────────────┐|
|                                              |  │  Username    │|
|                                              |  │  Password    │|
|                                              |  │  [Login]     │|
|                                              |  │  Forgot Pwd? │|
|                                              |  └──────────────┘|
|                                              |                  |
|                                              | Resources|Community|
|                                              | ─── Footer ───  |
|                                              | APP_NAME by Mifos|
+---------------------------------------------+------------------+
```

**Style files:**
| Element | File | Key Styles |
|---------|------|------------|
| Cover panel (left 70%) | `login.component.scss` lines 34-83 | `background: url(cover_image)`, `::after` overlay gradient, white text |
| Login container (right 30%) | `login.component.scss` lines 86-98 | `box-shadow: 1px 1px 50px #000`, `min-width: 21.5rem` |
| Logo | `login.component.scss` line 93-97 | `max-width: 18rem`, `margin-bottom: 2rem` |
| Login form | `login-form.component.scss` | `width: 14rem`, button `background-color: #1976d2`, `border-radius: 8px` |
| Dark mode login | `_dark_content.scss` lines 7-43 | Container `background: #424242`, logo swaps to `white-credixa.png` |
| Footer | `footer.component.scss` | Version table, `"APP_NAME by Mifos"` |

**Customization options:**
- [ ] Replace cover image with gradient / pattern / brand imagery
- [ ] Change 70/30 split ratio (`.flex-70` / `.flex-gt-sm-30`)
- [ ] Apply glassmorphism to login container (replace `box-shadow`)
- [ ] Modernize login form (wider inputs, softer corners, icon colors)
- [ ] Remove Mifos community links (Resources/Community/Contribute)
- [ ] Replace footer text

---

### 2B. Toolbar (Top Navigation Bar)

```
[☰] [◀] | Institution | Accounting | Reports | Admin | Config Wizard |   [Search] [Lang] [🔔] [🎨] [👤]
```

**Style file:** `toolbar.component.scss`

| Element | Current Style |
|---------|--------------|
| Background | `color="primary"` → Material primary palette 500 |
| Shadow | `box-shadow: 0 3px 1px -2px rgba(0,0,0,0.2), 0 2px 2px...` (Material elevation 4) |
| Tab links | `color: rgba(255,255,255,0.7)`, hover → `#fff`, `font-weight: 500` |
| Link padding | `15px 1rem` |
| User avatar | 32x32 circle, `border-radius: 50%` |
| Search/language | White text override via `::ng-deep` |

**Customization options:**
- [ ] Glassmorphism toolbar: `backdrop-filter: blur(12px)`, semi-transparent primary
- [ ] Reduce shadow to soft shadow
- [ ] Add transition on hover (scale/glow on tab links)
- [ ] Rounded toolbar corners
- [ ] Sticky/floating toolbar with margin

---

### 2C. Sidenav (Left Sidebar)

```
┌─────────────────┐
│    [LOGO]       │
│    APP_NAME     │
│                 │
│  [User Photo]   │
│  tenant / user  │
│  [⚙] [🚪]      │
│─────────────────│
│ Frequently Used │
│  [btn] [btn]    │
│─────────────────│
│ Main Items      │
│  Dashboard      │
│  Navigation     │
│  Checker Inbox  │
│  Collection     │
│  Notifications  │
│  Freq. Postings │
│  Create Journal │
│  Chart/Accounts │
│  Shortcuts      │
│  Help           │
└─────────────────┘
```

**Style file:** `sidenav.component.scss` (187 lines)

| Element | Current Style |
|---------|--------------|
| Logo | `height: 42px`, centered column |
| Logo text | `font-size: 2rem`, `font-weight: normal`, `text-muted` |
| User photo | 72x72, `border-radius: 50%`, `border: 1px solid hsla(210,8%,51%,13%)` |
| User name | `font-size: 0.875rem`, `font-weight: 300` |
| Active menu | `background-color: #e0e0e0` (line 184-186) |
| Nav dividers | `mat-divider`, label `font-size: 12px` |
| Compact mode | Hides text, shows icons only, width `4rem` |
| Full mode | Shows icon row + text labels |

**Customization options:**
- [ ] Glass sidebar background
- [ ] Rounded active-menu highlight with brand primary color
- [ ] Smooth slide transition on collapse/expand
- [ ] Modern user card with subtle gradient
- [ ] Icon-only mode with hover-expand tooltip
- [ ] Colored category dividers instead of grey

---

### 2D. Dashboard

```
┌─────────────────────────────────────────┐
│  [Search Activity........................] │
│                                           │
│  ┌─────────────────────────────────────┐  │
│  │  Client Trends (Bar Chart)          │  │
│  │  ┌─header (primary-500 bg)────────┐ │  │
│  │  │  select: Daily/Weekly/Monthly  │ │  │
│  │  └────────────────────────────────┘ │  │
│  │  [Canvas Bar Chart]                 │  │
│  └─────────────────────────────────────┘  │
│                                           │
│  ┌──────────────────┐ ┌────────────────┐  │
│  │ Amount Disbursed │ │Amount Collected│  │
│  │   (Pie Chart)    │ │  (Pie Chart)   │  │
│  └──────────────────┘ └────────────────┘  │
└─────────────────────────────────────────┘
```

**Style files:**
- `dashboard.component.scss` — card layout, responsive grid
- `dashboard.component-theme.scss` — header colors from primary palette
- `client-trends-bar.component.ts` — Chart.js canvas rendering
- `amount-disbursed-pie.component.ts` — Chart.js canvas rendering
- `amount-collected-pie.component.ts` — Chart.js canvas rendering

| Element | Current Style |
|---------|--------------|
| Container | `mat-card`, `padding: 2%` |
| Chart headers | `background-color: palette primary-500`, white text |
| Chart type | Canvas (Chart.js 3.0.0-alpha) — rasterized, not crisp |
| Pie layout | Two pies side-by-side, `flex: 1 0 calc(40% - 10px)` |
| Mobile | Stacks vertically below 768px |

**Customization options:**
- [ ] Replace Chart.js canvas → ApexCharts SVG (crisp, animated, dark mode)
- [ ] Glass card backgrounds for chart containers
- [ ] Soft shadow cards instead of Material default
- [ ] Add skeleton loaders during data fetch
- [ ] Add KPI summary tiles above charts (total clients, loans, etc.)
- [ ] Gradient chart headers instead of solid primary

---

### 2E. Footer

```
──────────────
Mifos    | 1.0.0 - abc123
Fineract | 1.8.0 - def456
Server   | https://...
Business Date | Friday, March 21, 2026
──────────────
APP_NAME by Mifos
```

**Style file:** `footer.component.scss`

| Element | Current |
|---------|---------|
| Width | `min-width: 400px` |
| Version text | `$status-inactive` (#666f73) |
| Business date | `$status-approved` (#4461e2) |
| Dividers | 4rem wide centered |
| Copy label | `font-size: large`, centered |

---

## 3. Status Color System

Used across all data tables, badges, and status indicators.

| Status | Variable | Hex | Where Used |
|--------|----------|-----|------------|
| Active | `$status-active` | `#5CB85C` (green) | Client/loan/savings active state |
| Inactive | `$status-inactive` | `#666F73` (grey) | Closed/inactive accounts |
| Deleted | `$status-deleted` | `#000000` (black) | Deleted records |
| Pending | `$status-pending` | `#FFA500` (orange) | Pending approval |
| Approved | `$status-approved` | `#4461E2` (blue) | Approved state, business date |
| Charge-off | `$status-chargeoff` | `#F39C12` (amber) | Written-off loans |
| Overpaid | `$status-overpaid` | `#800080` (purple) | Overpayment |
| Downpayment | `$status-downpayment` | `#16A085` (teal) | Downpayment received |
| Reage | `$status-reage` | `#E08E0B` (dark amber) | Loan reaging |
| Reamortize | `$status-reamortize` | `#4461E2` (blue) | Loan reamortization |
| Transfer | `$status-transfer` | `#16A085` (teal) | Account transfers |
| Active Overdue | `$status-active-overdue` | `#FF0000` (red) | Overdue loans |
| Matured | `$status-matured` | `#FF4000` (red-orange) | Matured deposits |
| Transfer Progress | `$status-transfer-progress` | `#FF4000` | In-progress transfers |
| Transfer Hold | `$status-transfer-hold` | `#DF0101` | Held transfers |
| Contract Term. | `$subStatus-contract-termination` | `#B3B3B3` | Terminated contracts |

**File:** `frontend/src/assets/styles/_colours.scss` lines 66-83 + `_status.scss`

---

## 4. Base Color Palette (Flat UI)

Used for general UI elements, messages, social links.

| Category | Name | Hex | Current Usage |
|----------|------|-----|---------------|
| **Base** | `$base` | `$dark-grey` (#353B3B) | Default text |
| **Highlight** | `$highlight` | `$belize-hole` (#2980B9) | Highlighted elements |
| **Accent** | `$accent` | `$peter-river` (#3498DB) | Accent elements, drag placeholder |
| **Greys** | `$light-grey` | `#F5F5F5` | Backgrounds |
| | `$mid-grey` | `#D7DADA` | Borders |
| | `$dark-grey` | `#353B3B` | Text |
| **Greens** | `$turquoise` | `#1ABC9C` | — |
| | `$emerald` | `#2ECC71` | — |
| **Blues** | `$peter-river` | `#3498DB` | Accent alias |
| | `$belize-hole` | `#2980B9` | Highlight alias |
| **Purples** | `$amethyst` | `#9B59B6` | — |
| | `$wisteria` | `#8E44AD` | — |
| **Oranges** | `$sunflower` | `#F1C40F` | — |
| | `$carrot` | `#E67E22` | — |
| **Reds** | `$alizarin` | `#E74C3C` | — |
| | `$pomegranate` | `#C0392B` | — |
| **Messages** | `$msg-success` | `#5CB85C` | Success alerts |
| | `$msg-warning` | `#F0AD4E` | Warning alerts |
| | `$msg-danger` | `#D9534F` | Error alerts |
| | `$msg-info` | `#5BC0DE` | Info alerts |

---

## 5. Font Stack

| Current | Source | Weight |
|---------|--------|--------|
| **Roboto** | Google Fonts CDN | 300, 400, 500, 700 |
| **Roboto Mono** | Google Fonts CDN | 300 |
| **Material Icons** | Google Fonts CDN | — |

### Modern Alternatives (Google Fonts, free)

| Font | Feel | Best For |
|------|------|----------|
| **Inter** | Clean, technical, SaaS standard | Data-heavy UIs, dashboards |
| **Plus Jakarta Sans** | Warm, rounded, fintech-friendly | Banking/lending apps |
| **DM Sans** | Geometric, modern | Minimal professional look |
| **Geist** | Vercel-style, developer-modern | Technical, modern feel |
| **Outfit** | Friendly geometric | Approachable fintech |

Swap by changing the `<link>` in `frontend/src/index.html` line 17 and `$font-family` in `credixa-theme.scss` line 18.

---

## 6. Suggested Look Directions

Pick one of these directions to guide all customization choices:

### Direction A: "Glass Fintech" (Recommended for your preference)

| Element | Style |
|---------|-------|
| Background | Subtle gradient (e.g. `#F0F4FF` → `#E8ECF4`) |
| Cards | Frosted glass: `backdrop-filter: blur(16px)`, white 15% opacity, 1px white border |
| Shadows | Soft: `0 8px 32px rgba(0,0,0,0.08)` |
| Toolbar | Semi-transparent primary with blur |
| Sidenav | White glass panel, colored active indicators |
| Buttons | Rounded (12-16px radius), primary gradient |
| Tables | Alternating rows with very subtle tint |
| Charts | ApexCharts with gradient fills, glass card wrappers |
| Font | Inter or Plus Jakarta Sans |
| Icons | Lucide (stroke) for nav, FA for data actions |
| Animations | Fade-in-up on cards, stagger on lists |

### Direction B: "Material 3 Clean"

| Element | Style |
|---------|-------|
| Background | Surface tokens from M3 (`--mat-sys-surface`) |
| Cards | M3 elevated cards, tonal fills |
| Shadows | M3 elevation system |
| Toolbar | M3 top app bar pattern |
| Sidenav | M3 navigation rail / drawer |
| Buttons | M3 filled/tonal/outlined variants |
| Tables | Clean rows, no alternating |
| Charts | Muted palette, M3 color harmony |
| Font | Roboto (stay) or Google Sans |

### Direction C: "Dark Dashboard"

| Element | Style |
|---------|-------|
| Background | Dark: `#0F1117` → `#1A1D2E` |
| Cards | Dark glass: `rgba(255,255,255,0.05)`, blur |
| Shadows | Subtle glow: `0 0 20px rgba(primary, 0.15)` |
| Toolbar | Near-black with colored accent line |
| Sidenav | Dark panel, neon accent highlights |
| Buttons | Outlined or ghost on dark bg |
| Tables | Dark rows, white text |
| Charts | Vivid colors on dark canvas |
| Font | Inter or Geist |

### Direction D: "Minimal Professional"

| Element | Style |
|---------|-------|
| Background | Pure white `#FFFFFF` |
| Cards | White, subtle 1px border `#E5E7EB`, no shadow |
| Shadows | None or `$shadow-xs` only |
| Toolbar | White or very light, dark text |
| Sidenav | Clean white, thin dividers |
| Buttons | Flat, minimal radius (8px) |
| Tables | Border-bottom rows only |
| Charts | Monochrome or two-tone |
| Font | DM Sans or Inter |

---

## 7. Component Variations Quick Reference

### Buttons (Angular Material)

| Variant | Directive | Current Usage |
|---------|-----------|---------------|
| Raised | `mat-raised-button` | Login button, dialog actions |
| Flat | `mat-button` | Forgot password, menu items |
| Icon | `mat-icon-button` | Toolbar icons, sidenav controls |
| FAB | `mat-fab` | (not currently used — available) |
| Mini FAB | `mat-mini-fab` | (not currently used — available) |
| Stroked | `mat-stroked-button` | (not currently used — available) |

### Cards

| Variant | Current Usage |
|---------|---------------|
| `mat-card` | Dashboard container, account view, forms |
| Glass card | Not yet — planned via `@include glass-card` |

### Tables

| Pattern | Used In |
|---------|---------|
| `mat-table` | Client lists, loan lists, all data views |
| `mat-sort-header` | Column sorting |
| `mat-paginator` | Pagination |
| Filter input | `mat-form-field` above tables |

### Dialogs

| Pattern | Used In |
|---------|---------|
| `MatDialog` | Confirmations, config wizard, detail views |
| Fullscreen | Some complex forms |

### Forms

| Pattern | Used In |
|---------|---------|
| `mat-form-field` | Every input in the app |
| `mat-select` | Dropdowns |
| `mat-datepicker` | Date fields |
| `mat-checkbox` | Boolean fields |
| `mat-radio-group` | Option selectors |
| `mat-slide-toggle` | Feature toggles |
| `mat-stepper` | Multi-step forms (loan creation, etc.) |
| `mat-autocomplete` | Search fields, entity lookups |

---

## 8. How to Preview

### Method 1: Run the App Locally

```bash
cd frontend
npm start
# Opens at http://localhost:4200
# Click the paint-drip icon (🎨) in toolbar to switch between 6 themes
# Click the sun/moon icon to toggle dark mode
```

### Method 2: Quick Theme Test via DevTools

1. Open the app in Chrome
2. Open DevTools → Elements
3. On the `<body>` tag, add a class:
   - `indigo-pink-theme`
   - `deeppurple-amber-theme`
   - `pink-bluegrey-theme`
   - `purple-green-theme`
   - `dark-theme`
4. See the color changes instantly

### Method 3: Test Glass Effect via DevTools

1. Find any `mat-card` element in DevTools
2. Add these inline styles:
   ```
   background: rgba(255,255,255,0.15);
   backdrop-filter: blur(16px);
   border: 1px solid rgba(255,255,255,0.2);
   border-radius: 16px;
   box-shadow: 0 8px 32px rgba(0,0,0,0.08);
   ```
3. Preview the glass effect on any card/panel before committing to code

---

*Last updated: 2026-03-21*
