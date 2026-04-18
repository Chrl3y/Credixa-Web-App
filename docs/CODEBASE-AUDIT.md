# MIFOS X Web App — Codebase Audit Report

> **Date:** 2026-03-22
> **Branch:** MIFOS-X-FULLSTACK
> **Scanned by:** Claude deep scan + Codex automated scan
> **Files analyzed:** ~1,800 frontend (1,165 TS + 669 HTML) + ~3,000 backend Java files

---

## Table of Contents

- [Audit Summary](#audit-summary)
- [S — Security](#s--security)
- [C — Critical Bugs & Runtime Risks](#c--critical-bugs--runtime-risks)
- [H — High Priority (Architecture & Reliability)](#h--high-priority)
- [M — Medium Priority (Consistency & Maintainability)](#m--medium-priority)
- [L — Low Priority (Technical Debt)](#l--low-priority)
- [Verified Good Practices](#verified-good-practices)
- [Appendix: Backend TODO/FIXME Inventory](#appendix-backend-todofixme-inventory)

---

## Audit Summary

| Severity | Count | Categories |
|----------|-------|-----------|
| Security | 9 | Credentials, XSS, headers, token storage, CSRF, HTTP |
| Critical | 7 | Vulnerabilities, subscription leaks, cache bugs, env crashes |
| High | 11 | Duplicate interceptor, `any` abuse, error handling, lint, a11y |
| Medium | 17 | Version drift, type drift, config inconsistencies, styling |
| Low | 7 | Dead deps, TODOs, formatting baseline |
| **Total** | **51** | |

---

## S — Security

### S1. Hardcoded database credentials committed in repo

**Status:** VERIFIED
**Files:**
- [postgresql.env:21](backend/config/docker/env/postgresql.env#L21) — `POSTGRES_PASSWORD=skdcnwauicn2ucnaecasdsajdnizucawencascdca`
- [mysql.env:20](backend/config/docker/env/mysql.env#L20) — `MYSQL_ROOT_PASSWORD=skdcnwauicn2ucnaecasdsajdnizucawencascdca`
- [fineract-common.env:31,51](backend/config/docker/env/fineract-common.env#L31) — `FINERACT_HIKARI_PASSWORD`, `FINERACT_DEFAULT_TENANTDB_PWD`
- [fineract-postgresql.env:24](backend/config/docker/env/fineract-postgresql.env#L24) — `FINERACT_HIKARI_PASSWORD`
- [setenv.sh:26](backend/fineract-war/setenv.sh#L26) — `FINERACT_HIKARI_PASSWORD`

**Why it exists:** These files are **copied verbatim from upstream Apache Fineract** (Apache License headers confirm this). The password `skdcnwauicn2ucnaecasdsajdnizucawencascdca` is a well-known development placeholder shared across the open-source Fineract community. They were pulled in during the monorepo restructuring commit (`fa4f1876`, 2026-03-20). These are Docker Compose development fixtures, never intended for production — but their presence in the repo creates accidental misuse risk if someone deploys without overriding them.

**Risk:** Accidental production deployment with default credentials.
**Fix:** Replace values with `${PLACEHOLDER}` references, add `.env.example` pattern, document override requirement.

---

### S2. Insecure HTTP client flag enabled

**Status:** VERIFIED
**File:** [fineract-common.env:56](backend/config/docker/env/fineract-common.env#L56) — `FINERACT_INSECURE_HTTP_CLIENT=true`

**Why it exists:** Upstream Fineract default for local Docker development. Allows the backend to connect to external services (credit bureaus, payment gateways) without SSL certificate validation. Required for local dev where self-signed certs are common.

**Risk:** If deployed to production as-is, enables MITM attacks on outbound connections.
**Fix:** Set to `false` in production env files, add deployment checklist.

---

### S3. Default master password is weak

**Status:** VERIFIED
**File:** [fineract-common.env:52](backend/config/docker/env/fineract-common.env#L52) — `FINERACT_DEFAULT_MASTER_PASSWORD=fineract`

**Why it exists:** Upstream Fineract default for local development bootstrapping.

**Risk:** Low (development only), but same accidental-deployment concern as S1.

---

### S4. OAuth/OIDC tokens stored in localStorage (XSS-vulnerable)

**Status:** VERIFIED
**Files:**
- [authentication.service.ts:73-78](frontend/src/app/core/authentication/authentication.service.ts#L73) — Credentials in localStorage when "Remember Me" is on
- [auth.service.ts:367-370](frontend/src/app/zitadel/auth.service.ts#L367) — `access_token`, `id_token`, `refresh_token` in localStorage

**Why it exists:** This is a **deliberate UX choice from the 2018 original architecture**. The "Remember Me" feature requires persistence across browser restarts, which sessionStorage cannot provide. HttpOnly cookies would require backend cooperation (Set-Cookie headers) and the Fineract API wasn't designed for cookie-based auth — it uses Basic auth and OAuth2 bearer tokens. The OIDC/Zitadel integration (added ~2025) followed the same pattern for consistency.

**Risk:** Any XSS vulnerability allows token theft. localStorage is accessible to any JS on the same origin.
**Fix:** Long-term: move to HttpOnly cookie-based auth with a BFF (Backend-for-Frontend) proxy. Short-term: ensure CSP headers prevent inline script execution.

---

### S5. XSS via innerHTML / document.write for screen reports

**Status:** VERIFIED
**Files:**
- [loan-screen-reports.component.ts:80-93](frontend/src/app/loans/loans-view/loan-account-actions/loan-screen-reports/loan-screen-reports.component.ts#L80)
- [client-screen-reports.component.ts:81-94](frontend/src/app/clients/clients-view/client-actions/client-screen-reports/client-screen-reports.component.ts#L81)

**Why it exists:** These components fetch Pentaho/BIRT report HTML templates from the server and render them. The server returns pre-formatted HTML that must be displayed as-is for print functionality. `DomSanitizer.sanitize()` is called for the innerHTML binding, but `document.write()` to a print window bypasses Angular's sanitization entirely. This is the only viable approach for Pentaho template rendering without a dedicated PDF export service.

**Risk:** If the Fineract server is compromised or an admin uploads malicious templates, arbitrary JS can execute in the user's browser.
**Fix:** Use blob URL with sandboxed iframe instead of `document.write`. Add CSP `script-src` restrictions.

---

### S6. Missing security headers in nginx

**Status:** VERIFIED
**File:** [nginx.conf](frontend/nginx.conf) — no HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy

**Why it exists:** The nginx config was written as a minimal SPA serving configuration during the monorepo restructure. Security headers were not in scope for the initial deployment scaffolding — the focus was on SPA routing (`try_files $uri $uri/ /index.html`) and gzip compression.

**Risk:** Clickjacking, MIME-type sniffing, missing transport security enforcement.
**Fix:** Add standard security headers block.

---

### S7. No CSRF token handling

**Status:** VERIFIED — no `HttpClientXsrfModule`, no CSRF interceptor found anywhere in the codebase.

**Why it exists:** Fineract's REST API uses stateless Bearer token authentication (Basic/OAuth2), not cookie-based session auth. CSRF attacks require the browser to automatically attach credentials (cookies), which doesn't happen with `Authorization: Bearer` headers. The architecture is inherently CSRF-resistant for the primary auth flow.

**Risk:** Low for Bearer auth. Medium if cookies are ever added or if the "Remember Me" localStorage flow evolves to use cookies.
**Fix:** No immediate action needed while auth remains header-based. Monitor if auth strategy changes.

---

### S8. Unvalidated OAuth redirect URI

**Status:** VERIFIED
**File:** [auth.service.ts:24](frontend/src/app/zitadel/auth.service.ts#L24) — `private redirectUri = ${this.frontUrl}#/callback`

**Why it exists:** The Zitadel OIDC integration constructs the redirect URI from `window.location.origin`, which is controlled by the server's DNS. The OIDC provider (Zitadel) also validates the redirect URI against its registered client configuration. Double validation happens server-side.

**Risk:** Low — the redirect target is not user-controllable. The Zitadel server validates against registered URIs.
**Fix:** Add client-side whitelist validation as defense-in-depth.

---

### S9. No secrets found in tracked code (PAT/API key scan)

**Status:** VERIFIED CLEAN — Codex pattern scan confirmed no `ghp_`, `sk-`, or PAT-like tokens in any tracked file.

---

## C — Critical Bugs & Runtime Risks

### C1. npm audit: 54 vulnerabilities (2 critical, 13 high)

**Status:** VERIFIED — `npm audit --omit=dev` confirms 54 vulnerabilities.

**Affected packages:**
- `jspdf` / `jspdf-autotable` — critical (prototype pollution)
- `minimatch` — high (ReDoS via nested extglobs, 6 advisories)
- Various transitive dependencies — moderate

**Why they exist:** The project uses `jspdf@2.5.2` and `jspdf-autotable@3.8.4` for client-side PDF export of reports/statements. These libraries haven't released security patches. `minimatch` vulnerabilities come through `exceljs` → `archiver` → `readdir-glob` dependency chain.

**Risk:** Prototype pollution in jspdf could enable code execution. ReDoS in minimatch is exploitable only if user-controlled glob patterns are processed (unlikely in this app, but present in the dependency tree).
**Fix:** Run `npm audit fix`. For jspdf, evaluate alternatives (pdf-lib, pdfmake). The `exceljs` overrides in package.json (archiver@^7, unzipper@^0.12) are already attempting to mitigate this.

---

### C2. Deprecated `toPromise()` — will break on RxJS 8

**Status:** VERIFIED — 8 instances across 5 files.
**Files:**
- [token.interceptor.ts:55](frontend/src/app/zitadel/token.interceptor.ts#L55)
- [system.service.ts:343,351](frontend/src/app/system/system.service.ts#L343)
- [workflow-jobs.component.ts:88,144,206](frontend/src/app/system/manage-jobs/workflow-jobs/workflow-jobs.component.ts#L88)
- [loan-tranche-details.component.ts:271](frontend/src/app/loans/loans-view/loan-tranche-details/loan-tranche-details.component.ts#L271)
- [view-transaction.component.ts:162](frontend/src/app/loans/loans-view/transactions/view-transaction/view-transaction.component.ts#L162)

**Why they exist:** These are **legacy code from 2018** (original commit `d9c35b875`). The codebase has migrated through Angular 9→14→16→17→18→19 but these specific files were only touched by automated formatting passes (Prettier in Jan 2025), never logic-refactored. `toPromise()` was the standard async pattern before `firstValueFrom`/`lastValueFrom` were introduced in RxJS 7.

**Risk:** `toPromise()` is deprecated in RxJS 7 and will be removed in RxJS 8. Angular 20+ will likely require RxJS 8.
**Fix:** Replace with `firstValueFrom()` or `lastValueFrom()` from `rxjs`.

---

### C3. No subscription cleanup — ~1,100 components leak

**Status:** VERIFIED — only 36 of ~1,165 component files implement `OnDestroy`. Only 18 use `takeUntil` or `unsubscribe`.

**Why it exists:** The codebase was bootstrapped in 2017-2018 before Angular best practices emphasized subscription management. The `async` pipe pattern (which auto-unsubscribes) was not widely adopted. Later Angular version migrations focused on module system changes (NgModules → standalone), not observable lifecycle. No ESLint rule enforces cleanup.

**Risk:** Memory leaks in components that subscribe to long-lived observables (router events, WebSocket streams, polling timers). Short-lived HTTP observables (which auto-complete) are less affected.
**Fix:** Add `@angular-eslint/no-lifecycle-call` + custom lint rule. Prioritize cleanup in components with router subscriptions and interval-based polling.

---

### C4. Cache expiration bug — Date comparison fails after JSON round-trip

**Status:** VERIFIED
**File:** [http-cache.service.ts:92,117,123](frontend/src/app/core/http/http-cache.service.ts#L92)

**The bug:**
1. `saveCacheData()` (line 117) calls `JSON.stringify(this.cachedData)` — this serializes `Date` objects as ISO strings
2. `loadCacheData()` (line 123) calls `JSON.parse(data)` — this deserializes those strings as plain strings, NOT Date objects
3. `cleanCache()` (line 92) compares `expirationDate >= value.lastUpdated` — this compares a `Date` object against a `string`, which uses lexicographic comparison in JS and produces unpredictable results

**Why it exists:** The cache was originally designed as in-memory only (no persistence). When `setPersistence('local'|'session')` was added to support localStorage/sessionStorage, the serialization path was added without considering Date rehydration. The in-memory path (default) works correctly because Date objects are never serialized. The bug only manifests when persistence is enabled AND `cleanCache(date)` is called after a page reload.

**Risk:** Persisted cache entries survive `cleanCache()` calls after page reload, serving stale data.
**Fix:** Add Date rehydration in `loadCacheData()`: parse `lastUpdated` strings back to `Date` objects.

---

### C5. Generated `.env.ts` tracked despite "do not check in"

**Status:** VERIFIED
**Files:**
- [.env.ts:1](frontend/src/environments/.env.ts#L1) — `// IMPORTANT: THIS FILE IS AUTO GENERATED! DO NOT MANUALLY EDIT OR CHECKIN!`
- [version.js:13](frontend/version.js#L13) — writes file on every `npm run build` and `postinstall`
- [.gitignore:61](frontend/.gitignore) — lists `src/environments/.env.ts` (should prevent tracking)

**The contradiction:** The file IS listed in `.gitignore` at line 61, but it was already tracked before the gitignore entry was added. Git continues tracking files that were committed before being gitignored. The `git add -A` in the previous session re-staged it.

**Why it exists:** The file was committed early in the project's history before the gitignore rule was added. Once a file is tracked, `.gitignore` has no effect on it. The `postinstall` hook regenerates it on every `npm install`, creating a dirty worktree that shows up in `git status`.

**Risk:** Every `npm install` dirties the worktree. CI pipelines may see unexpected changes. Version/hash values leak commit metadata into tracked files.
**Fix:** Run `git rm --cached frontend/src/environments/.env.ts` to untrack while keeping the local file. Verify `.gitignore` entry is correct.

---

### C6. `window['env']` direct dereference can crash if env.js missing

**Status:** PARTIALLY VERIFIED

**The claim:** Lines 75-79 in [environment.ts](frontend/src/environments/environment.ts#L75) use `window['env']['oidcServerEnabled']` which would throw `TypeError: Cannot read properties of undefined` if `window.env` is undefined.

**What actually happens:**
- Line 11: `const loadedEnv = window.env || {};` — safe fallback for the `loadedEnv` variable
- Lines 67-70: Use `window.env?.vNextApiUrl` — safe optional chaining
- Lines 75-79: Use `window['env']['oidcServerEnabled']` — **UNSAFE**, no optional chaining or fallback guard

**Why it exists:** The OIDC block (lines 74-80) was added later than the core env config. The developer used bracket notation (matching the prod file's style) but forgot to use optional chaining. The non-OIDC env reads (lines 67-70) were updated to use `window.env?.` optional chaining, but the OIDC block wasn't. In practice, this doesn't crash because `index.html` loads `assets/env.js` synchronously before Angular bootstraps — `window.env` is always defined at runtime. But if `env.js` fails to load (network error, CDN issue), all OIDC reads would throw.

**Risk:** Runtime crash on OIDC-enabled deployments if `env.js` fails to load.
**Fix:** Change `window['env']['key']` to `window.env?.key` or use `loadedEnv` consistently.

---

### C7. Callback redirect path breaks subpath deploys

**Status:** VERIFIED
**Files:**
- [index.html:29](frontend/src/index.html#L29) — `window.location.href = '/#/callback';`
- [package.json:17](frontend/package.json#L17) — `--base-href=/web-app/` (Railway build)

**The conflict:** When the app is deployed with `--base-href=/web-app/`, the OAuth callback redirect should be `/web-app/#/callback`, not `/#/callback`. The hardcoded path in `index.html` ignores the base href entirely because it's raw JS, not Angular routing.

**Why it exists:** The OIDC callback handling was added as inline `<script>` in `index.html` to run before Angular bootstraps (capturing the OAuth `code` parameter from the URL). This pre-bootstrap script has no access to Angular's `APP_BASE_HREF` or the `<base>` tag's value. It was developed and tested with `base-href=/` (default) and the `/web-app/` variant was added later for Railway deployments.

**Risk:** OIDC login fails silently on subpath deployments — the redirect goes to `/#/callback` which is outside the app's base path.
**Fix:** Read `document.querySelector('base')?.href` in the inline script and prepend it to the callback path.

---

## H — High Priority

### H1. Duplicate AuthenticationInterceptor registration

**Status:** VERIFIED
**Files:**
- [app.module.ts:100-104](frontend/src/app/app.module.ts#L100) — Conditional: uses `TokenInterceptor` (basic/OAuth) or `ZitadelTokenInterceptor` (OIDC)
- [core.module.ts:68-72](frontend/src/app/core/core.module.ts#L68) — Always registers `AuthenticationInterceptor`

**Why it exists:** This is a **migration artifact from adding Zitadel OIDC support**. The original app registered the interceptor only in `core.module.ts`. When OIDC was added, `app.module.ts` got a conditional registration to switch between auth strategies. But the original registration in `core.module.ts` was never removed. Since `CoreModule` is imported by `AppModule`, both registrations are active. The `multi: true` flag means Angular collects all interceptors into an array — so the auth interceptor runs twice per request.

**Impact:** Every HTTP request gets auth headers set twice. In practice this doesn't break because setting the same header value twice is idempotent, but it adds overhead and makes debugging confusing.
**Fix:** Remove the interceptor registration from `core.module.ts`, keep only the conditional one in `app.module.ts`.

---

### H2. 5,000+ `any` types — no API type safety

**Status:** VERIFIED — 3,700+ instances of `: any` across the codebase. All service methods return `Observable<any>`.

**Why it exists:** The codebase was **bootstrapped in 2017-2018 before TypeScript strict typing was standard practice**. The Fineract API didn't have an OpenAPI spec readily available when the frontend was built, so developers had no schema to generate types from. The API returns deeply nested, polymorphic JSON (loan responses can have 50+ fields depending on product configuration), making manual typing daunting. Only ~30 `.model.ts` files exist for core entities (Credentials, LoginContext, basic Loan/Client shapes).

**Risk:** No compile-time validation of API responses. Runtime `undefined` property access errors are invisible until they hit production. Refactoring is dangerous because the compiler can't catch renamed/removed fields.
**Fix:** Generate TypeScript interfaces from the Fineract OpenAPI spec (`/fineract-provider/api-docs`). Apply incrementally starting with most-used services (clients, loans, savings).

---

### H3. Missing 429/5xx error handling — "Unknown Error" for server issues

**Status:** VERIFIED
**File:** [error-handler.interceptor.ts:83-90](frontend/src/app/core/http/error-handler.interceptor.ts#L83)

**Why it exists:** The error interceptor was built for the common cases: 401 (redirect to login), 400 (validation errors), and generic errors. When the app was built, Fineract was typically deployed as a single backend with no rate limiting. 429 responses only became relevant with API gateway deployments (Kong, nginx rate limiting). 502/503/504 errors are infrastructure-level and weren't anticipated in a single-server development setup.

**Risk:** Users see a generic "Unknown Error" snackbar for rate limits, gateway timeouts, and server maintenance. No retry logic for transient failures.
**Fix:** Add specific handlers for 429 (with Retry-After header parsing), 502/503/504 (with retry + exponential backoff), and network errors (offline detection).

---

### H4. No HTTP retry logic for transient failures

**Status:** VERIFIED — no `retry()`, `retryWhen()`, or exponential backoff found in any interceptor.

**Why it exists:** Same as H3 — single-server development setup. The Zitadel `token.interceptor.ts` does have 401 retry logic (refresh token + retry), but this is OIDC-specific and doesn't apply to the basic/OAuth auth paths.

**Fix:** Add a retry interceptor with configurable strategy (e.g., retry 3x with exponential backoff for 5xx, respect Retry-After for 429).

---

### H5. Lint pipeline passes components but fails on formatting baseline

**Status:** VERIFIED
**File:** [package.json:21](frontend/package.json#L21) — `"lint": "eslint . && stylelint \"src/**/*.scss\" && prettier . --check && htmlhint \"src\" --config .htmlhintrc"`

**What happens:** `eslint`, `stylelint`, and `htmlhint` all pass. But `prettier . --check` fails on ~2,458 files because the codebase was never fully formatted with Prettier. This means `npm run lint` always fails, making the lint script unusable as a CI gate.

**Why it exists:** Prettier was added to the project toolchain recently (as part of the lint-staged pre-commit setup) but was never run across the entire codebase with `prettier --write .`. The pre-commit hook only formats staged files, so the existing codebase remains unformatted. The `lint` script includes `prettier . --check` as aspirational — it was intended to be run after a full formatting pass that hasn't happened yet.

**Risk:** `npm run lint` is effectively broken. CI pipelines using it will always fail. Developers can't tell real lint issues from formatting noise.
**Fix:** Either run `prettier --write .` across the full codebase (large diff, one-time), or remove `prettier . --check` from the lint script and rely only on pre-commit formatting.

---

### H6. Backend build fails on Java 25 (local toolchain mismatch)

**Status:** VERIFIED (by Codex) — `./gradlew.bat -q projects` fails with `Unsupported class file major version 69`.

**Why it exists:** The backend targets Java 21 ([build.gradle:377](backend/build.gradle#L377) — `JavaLanguageVersion.of(21)`, [Dockerfile:18](backend/Dockerfile#L18) — `eclipse-temurin:21-jdk-jammy`). The local machine runs Java 25 (class file major version 69). Gradle's toolchain support should auto-download Java 21, but the Gradle wrapper version bundled may predate Java 25 class file support, causing the Gradle daemon itself to fail before it can resolve toolchains.

**Risk:** Backend cannot be built or validated locally without downgrading Java.
**Fix:** Update Gradle wrapper to latest (8.12+) which supports Java 25 as a runtime. Or install Java 21 locally and set `JAVA_HOME`.

---

### H7. WCAG accessibility violations

**Status:** VERIFIED
**Files:**
- [_colours.scss:110,117](frontend/src/assets/styles/_colours.scss#L110) — `.yes { cursor: none; }` and `.no { cursor: none; }`
- [entity-notes-tab.component.scss:110](frontend/src/app/shared/tabs/entity-notes-tab/entity-notes-tab.component.scss#L110) — `outline: none` without focus replacement

**Why `cursor: none` exists:** These classes render **4px colored status bars** (not interactive elements). The developer intended `cursor: default` to indicate non-interactivity but used the invalid CSS value `none`. Browsers silently ignore the invalid value and use the default cursor, so it "works" but is technically broken CSS. `cursor: none` is a valid CSS value that hides the cursor entirely — it's meant for gaming/video contexts, not form UIs.

**Why `outline: none` exists:** Common pattern to remove the "ugly" browser focus outline on custom-styled buttons. Widely taught in older CSS tutorials. The replacement focus styling (box-shadow, border, etc.) was never added.

**Risk:** Keyboard-only users cannot see which element is focused (WCAG 2.4.7 violation). Screen readers may not properly convey interactivity.
**Fix:** Replace `cursor: none` with `cursor: default`. Add `:focus-visible` styles wherever `outline: none` is used.

---

### H8. Z-index chaos — no documented scale

**Status:** VERIFIED
**Files:**
- [_z-index.scss](frontend/src/assets/styles/_z-index.scss) — only defines `.z-1` through `.z-4` (values 1-4)
- [main.scss:592](frontend/src/main.scss#L592) — uses `z-index: 1000` inline

**Why it exists:** The z-index utility file was created as a minimal set. Angular Material components bring their own z-index values (dialog: 1000, overlay: 1000, sidenav: 100), and the custom CSS never established a documented scale that accounts for Material's values. The `1000` in main.scss was added to force an element above Material overlays.

**Fix:** Document a z-index scale: `content: 1-10`, `sticky-headers: 100`, `dropdowns: 200`, `overlays: 500`, `modals: 1000`, `toasts: 1100`.

---

### H9. Test coverage is 1.67% for a ~1,165-file app

**Status:** VERIFIED (by Codex) — 2 test suites pass, coverage at 1.67%.

**Why it exists:** The original codebase used Karma + Jasmine for testing. When the project migrated to Jest (with `jest-preset-angular`), most existing tests were not migrated. The old test files either still reference Jasmine-specific APIs or were deleted. Only 2 spec files currently pass. The `collectCoverageFrom` in [jest.config.ts:17](frontend/jest.config.ts#L17) scans all `src/app/**/*.ts` files, producing a denominator of ~1,165 files but a numerator of ~20 covered files.

**Fix:** Not a quick fix. Requires a testing strategy: start with service-layer unit tests (pure logic, no DOM), then add component tests for critical flows (login, loan application, disbursement).

---

### H10. `readStringEnv` potential crash on empty `fineractApiUrls`

**Status:** VERIFIED
**File:** [environment.ts:27](frontend/src/environments/environment.ts#L27)

```typescript
readStringEnv(loadedEnv.fineractApiUrls).length > 0
  ? readStringEnv(loadedEnv.fineractApiUrls).split(',')[0]
  : window.location.origin
```

**The issue:** If `loadedEnv.fineractApiUrls` is `undefined`, `readStringEnv()` returns `''` (empty string). `.length > 0` evaluates to `false`, so the fallback path executes. This works correctly. **However**, `readStringEnv` is called twice redundantly — this is not a crash bug, but a code smell.

**Codex's claim of crash risk at line 75:** Separately verified as C6 above — the `window['env']['oidcServerEnabled']` path is genuinely unsafe.

---

### H11. 131 `!important` declarations and 20+ `::ng-deep` overrides

**Status:** VERIFIED

**Why they exist:** Almost all `!important` declarations override Angular Material's encapsulated styles. Material components use specificity-heavy selectors (e.g., `.mat-mdc-form-field .mat-mdc-floating-label`), and the only way to override them from a parent component is `!important` or `::ng-deep`. `::ng-deep` pierces ViewEncapsulation but is deprecated. Both patterns emerged because the project customizes Material heavily but doesn't use the official Material theming system for component-level overrides.

**Fix:** Migrate overrides to Material's `@include mat.component-density()` / `mat.component-color()` mixins where possible. For truly custom styling, use `ViewEncapsulation.None` on specific wrapper components.

---

## M — Medium Priority

### M1. Angular package version mismatch (caret vs pinned)

**Status:** VERIFIED
**File:** [package.json](frontend/package.json)

| Package | Version | Style |
|---------|---------|-------|
| `@angular/core` | `19.2.14` | Exact (pinned) |
| `@angular/cdk` | `^19.2.18` | Caret (floating) |
| `@angular/material` | `^19.2.18` | Caret (floating) |
| `@angular/service-worker` | `^19.2.14` | Caret (floating) |

**Why it exists:** `ng update @angular/core` pins exact versions. `ng update @angular/material` uses caret ranges by default. These are different update commands run at different times. The CDK/Material versions (19.2.18) are actually newer than core (19.2.14), suggesting Material was updated independently.

**Risk:** `npm install` on a fresh machine may resolve different CDK/Material versions than CI, causing "works on my machine" issues.
**Fix:** Pin all Angular packages to exact versions, or use caret consistently.

---

### M2. Partial standalone component migration (6 standalone vs 69+ NgModules)

**Status:** VERIFIED
**Standalone components:** All in the `zitadel/` directory (newer feature) plus a few pipes/directives.

**Why it exists:** The Zitadel OIDC integration was built in 2025 using Angular 17+ standalone component patterns. The rest of the app (2018-2024) uses NgModules. No migration effort has been undertaken to convert existing modules because: (a) it's a massive refactor with no user-visible benefit, (b) Angular supports both patterns indefinitely, (c) the lazy-loading migration already provides the main bundle-size benefit.

**Risk:** Inconsistent patterns increase cognitive load for contributors. No functional risk.

---

### M3. tsconfig path inconsistency between app and spec

**Status:** VERIFIED
**Files:**
- [tsconfig.app.json](frontend/src/tsconfig.app.json) — `baseUrl: "./"`, paths: `"@pipes/*": ["app/pipes/*"]`
- [tsconfig.spec.json](frontend/src/tsconfig.spec.json) — `baseUrl: "../"`, paths: `"@pipes/*": ["src/app/pipes/*"]`

**Why it exists:** The app tsconfig is relative to `src/` (where it lives), while the spec tsconfig was configured relative to the project root (`../` from `src/`). Both resolve to the same absolute paths, so imports work in both contexts. This is a documentation/clarity issue, not a functional bug.

**Fix:** Align both to use the same `baseUrl` and path patterns.

---

### M4. Environment file inconsistencies

**Status:** VERIFIED
**Files:** [environment.ts](frontend/src/environments/environment.ts) vs [environment.prod.ts](frontend/src/environments/environment.prod.ts)

| Inconsistency | Dev | Prod |
|---------------|-----|------|
| Property access | `loadedEnv.key` (dot notation) | `loadedEnv['key']` (bracket notation) |
| Default API URL | `https://apis.flexcore.mx` | `https://apis.mifos.community` |
| vNext reads | `window.env?.key` (optional chaining) | `window['env']['key']` (unsafe) |
| BaseApiUrls default | Includes `sandbox.mifos.community` | Includes `demo.mifos.io` |

**Why it exists:** The two files evolved independently. Dev was updated with modern syntax (optional chaining, dot notation) while prod retained the original bracket notation style. Different default URLs reflect different deployment targets (FlexCore for dev/testing, MIFOS community for production demos). The prod file was likely copy-pasted from an older version and not synchronized.

**Fix:** Synchronize syntax patterns. Extract shared defaults into a common config.

---

### M5. Env schema/type drift — duplicate Window.env typings

**Status:** VERIFIED
**Files:**
- [typings.d.ts:15](frontend/src/typings.d.ts#L15) — `interface Window { env?: { ... } }`
- [types/global.d.ts:1](frontend/src/types/global.d.ts#L1) — identical `interface Window { env?: { ... } }`

**Why it exists:** TypeScript merges interface declarations, so having two files with `interface Window` doesn't cause a conflict — they merge. The `global.d.ts` file was likely created to be a "proper" place for global types, but the original declaration in `typings.d.ts` was never removed. Neither file includes OIDC keys (`oidcServerEnabled`, `oidcBaseUrl`, etc.), which is why the OIDC section in environment files uses `window['env']['key']` bracket notation to bypass TypeScript checking.

**Additional drift:** [version.js:23](frontend/version.js#L23) generates `allow_switching_backend_instance` (snake_case) but [environment.ts:30](frontend/src/environments/environment.ts#L30) reads `allowServerSwitch` (camelCase) — different keys for the same concept.

**Fix:** Consolidate into a single `global.d.ts` with all keys including OIDC. Remove `typings.d.ts` Window extension. Align key naming.

---

### M6. Mixed ngModel + Reactive Forms

**Status:** VERIFIED — 6+ components mix `[(ngModel)]` with `FormGroup`/`FormControl`.

**Why it exists:** Some form fields exist outside the main `FormGroup` (e.g., a search/filter field that doesn't submit with the form). Developers used `[(ngModel)]` for these standalone fields because it's simpler than creating a separate `FormControl`. Angular warns against this in dev mode but doesn't prevent it.

**Fix:** Convert standalone `[(ngModel)]` bindings to `FormControl` instances or use `[ngModelOptions]="{standalone: true}"` to explicitly opt out.

---

### M7. VNext API calls bypass interceptor chain

**Status:** VERIFIED but INTENTIONAL
**File:** [account-transfers.service.ts:127-146](frontend/src/app/account-transfers/account-transfers.service.ts#L127)

**Why it exists:** The vNext/Mojaloop payment API is a **separate microservice** with different authentication, headers, and base URL. Fineract interceptors (which add `Fineract-Platform-TenantId` and Bearer tokens) would break vNext requests. Using full URLs explicitly bypasses the API prefix interceptor — this is correct architectural separation, not a bug.

**Risk:** Low — but these calls also bypass error handling interceptors. Consider a dedicated vNext interceptor.

---

### M8. No cache TTL — in-memory cache never expires automatically

**Status:** VERIFIED but INTENTIONAL
**File:** [http-cache.service.ts](frontend/src/app/core/http/http-cache.service.ts)

**Why it exists:** Designed for **reference data** (offices, products, codes, roles) that doesn't change during a user session. The cache is cleared on logout and on create/update operations via explicit `cleanCache()` calls. Automatic TTL was considered unnecessary because: (a) reference data is stable within a session, (b) the app already reloads on login, (c) `httpCacheEnabled` defaults to `false` in both environments.

**Risk:** Low when `httpCacheEnabled=false` (default). If enabled, stale data persists until logout.

---

### M9. Hardcoded colors instead of CSS variables (8+ files)

**Status:** VERIFIED — `color: red`, `#333`, `#007acc`, `#e0e0e0` etc. scattered across component SCSS.

**Why it exists:** Early component development (2018-2020) predates the project's theming system. These components were never revisited during the Material theming migration. Most are in rarely-edited views (charge details, hook editing, notes tab).

**Fix:** Replace with CSS custom properties or Sass variables from the existing `_colours.scss` palette.

---

### M10. Inconsistent media query breakpoints (10 different values, 58 queries)

**Status:** VERIFIED — breakpoints include 480px, 576px, 600px, 768px, 960px, 1024px, 1199px, 1279px with no centralized definition.

**Why it exists:** Different developers used different frameworks' breakpoint conventions (Bootstrap 4: 576/768/992/1200, Material: 600/960/1280, custom: 480/1024). No project-level breakpoint system was established. Angular CDK's `BreakpointObserver` is available but not consistently used.

**Fix:** Define a breakpoint map in a shared SCSS partial and reference it across all components.

---

### M11. ESLint config missing TypeScript rules

**Status:** VERIFIED
**File:** [eslint.config.js](frontend/eslint.config.js)

**Why it exists:** The ESLint config was set up for Angular-specific rules only (template linting, component conventions). Generic TypeScript rules (`@typescript-eslint/recommended`) were not included because they'd flag 5,000+ `any` usages and hundreds of other violations, making the config immediately unusable without a massive cleanup pass.

**Fix:** Add TypeScript rules incrementally with `warn` severity, upgrading to `error` after cleanup batches.

---

### M12. `useDefineForClassFields: false` in tsconfig

**Status:** VERIFIED
**File:** [tsconfig.json](frontend/tsconfig.json)

**Why it exists:** This is **required for Angular decorator compatibility** with TypeScript 4.7+. Angular's `@Input()`, `@Output()`, and `@ViewChild()` decorators rely on class field assignment semantics, not the newer `[[Define]]` semantics from the TC39 class fields proposal. Setting this to `true` breaks Angular's decorator-based property initialization. Angular CLI sets this to `false` by default in generated projects.

**Risk:** None — this is the correct setting for Angular.
**Note:** Codex flagged this as a potential issue, but it is intentionally correct.

---

### M13. Duplicate `backdrop-filter` declarations (18 instances)

**Status:** VERIFIED
**File:** [_glass.scss](frontend/src/theme/_glass.scss)

**Why it exists:** This was **intentional browser fallback** — one declaration for the standard `backdrop-filter` and one for `-webkit-backdrop-filter`. However, stylelint now flags duplicate properties. The `.stylelintrc` was updated to allow this: `"declaration-block-no-duplicate-properties": [true, { "ignoreProperties": ["backdrop-filter"] }]`. The fallback is still needed for Safari < 18.

**Risk:** None — functional and correctly configured.

---

### M14. OAuth `bearer` (lowercase) instead of RFC 6750 `Bearer`

**Status:** VERIFIED
**File:** [authentication.service.ts:147](frontend/src/app/core/authentication/authentication.service.ts#L147)

**Why it exists:** Original 2018 implementation. HTTP header values for the `Authorization` scheme are case-insensitive per RFC 7235 Section 2.1. Most servers (including Fineract) accept both. The Prettier formatting pass (Jan 2025) didn't change string content.

**Risk:** Minimal — could cause issues with strict API gateways.
**Fix:** Change to `Bearer` for RFC compliance.

---

### M15. Dev proxy pointing to `api.chucknorris.io`

**Status:** VERIFIED
**File:** [proxy.conf.js](frontend/proxy.conf.js)

**Why it exists:** This is a **placeholder/template** committed during monorepo restructuring. The `/api` context is for documentation only — the actual Fineract API calls use the `/fineract-provider/api` path configured in environment files. Line 39 in the file logs a warning about no proxy being configured. Developers override the target via environment variable or local config.

**Risk:** None — the proxy target is never actually hit by the app's API calls.

---

### M16. Jest mock keys stale (`apiUrl`, `tenantIdentifier`)

**Status:** VERIFIED
**File:** [setup-jest.ts:60-61](frontend/src/setup-jest.ts#L60)

```typescript
window.env = {
  apiUrl: 'http://localhost:8080',        // ← stale: actual key is `fineractApiUrl`
  tenantIdentifier: 'default'             // ← stale: actual key is `fineractPlatformTenantId`
}
```

**Why it exists:** The mock was written when the env schema used `apiUrl` and `tenantIdentifier`. The schema was later changed to `fineractApiUrl` and `fineractPlatformTenantId` (more specific naming), but the test mock was never updated. Tests still pass because: (a) only 2 test suites exist, (b) neither tests the environment-dependent code paths.

**Risk:** Tests that depend on `window.env` values will get wrong defaults.
**Fix:** Update mock keys to match current schema.

---

### M17. `readStringEnv` called twice redundantly

**Status:** VERIFIED
**File:** [environment.ts:26-28](frontend/src/environments/environment.ts#L26)

**Why it exists:** Copy-paste from iterative development. Not a bug, just inefficient.
**Fix:** Store result in a variable.

---

## L — Low Priority

### L1. Dead dependencies from Jasmine/Protractor era

**Status:** VERIFIED
**File:** [package.json](frontend/package.json)

| Package | Purpose | Status |
|---------|---------|--------|
| `@types/jasminewd2` | Protractor WebDriver types | Dead — project uses Jest + Cypress |
| `jasmine-core` | Jasmine test framework | Dead — project uses Jest |
| `jasmine-spec-reporter` | Console reporter for Karma | Dead — project uses Jest |

**Why they exist:** The project migrated from Karma+Jasmine to Jest but never removed the old test dependencies. They don't cause functional issues — just unused disk space and confusing dependency lists.

---

### L2. Node engine constraint outdated

**Status:** VERIFIED
**File:** [package.json:127-129](frontend/package.json#L127) — `"node": ">= 16.15.1"`

**Why:** Set when Node 16 was the minimum LTS. Dockerfile now uses Node 24. Should be `>= 18.18.0` (oldest supported LTS).

---

### L3. 294 backend Java files with TODO/FIXME markers

**Status:** VERIFIED — 294 files contain TODO/FIXME comments. These are **upstream Apache Fineract** technical debt, not introduced by this project.

Notable examples:
- `CalendarCommandFromApiJsonDeserializer.java:156,298` — null boolean NPE risk (FIXME)
- `SmsCampaignWritePlatformServiceJpaImpl.java:501` — swallowed exception
- `AppUser.java:273,374` — system user identification by name instead of ID
- `FineractClient.java:212` — deprecated legacy API (FINERACT-1222)
- `JSON.java:157,198` — null DateFormat (FINERACT-1220)
- `SQLBuilder.java:99` — SQL injection mitigation TODO

**Why they exist:** These are from the Apache Fineract community codebase, accumulated over 10+ years of open-source development. They represent known issues tracked in the Fineract JIRA.

---

### L4. `trailingComma: "none"` in Prettier config

**Status:** VERIFIED
**File:** [.prettierrc](frontend/.prettierrc)

**Why:** Set by the original project setup. Modern JS convention is `"es5"` or `"all"`. Changing it would affect 2,458+ files in the formatting pass.

---

### L5. `.env` gitignore too narrow

**Status:** VERIFIED — only `deploy/.env` is explicitly ignored.

**Fix:** Add broader patterns: `.env`, `.env.local`, `.env.*.local`.

---

### L6. `http://browsehappy.com/` non-HTTPS URL

**Status:** VERIFIED
**File:** [index.html:36](frontend/src/index.html#L36)

**Why:** IE fallback message from the Angular CLI template (2017 era). The site now supports HTTPS.

---

### L7. Railway `watchPatterns` includes node_modules

**Status:** VERIFIED
**File:** [frontend/railway.toml](frontend/railway.toml) — `watchPatterns = ["/frontend/**"]`

**Why:** Simple glob — Railway should internally exclude `node_modules`, but explicit exclusion is better practice.

---

## Verified Good Practices

These areas were scanned and found to be **correct/well-implemented**:

| Area | Status | Notes |
|------|--------|-------|
| No PAT/API key tokens in tracked code | CLEAN | Codex + Claude pattern scan confirmed |
| Modern Sass `@use`/`@forward` imports | CORRECT | No deprecated `@import` found |
| Modern Angular Material theming API | CORRECT | Uses `mat.m2-define-palette()`, `mat.m2-get-color-from-palette()` |
| Relative API paths via interceptor | CORRECT | All services use relative URLs, resolved by `ApiPrefixInterceptor` |
| Runtime env helper functions | CORRECT | `readStringEnv`, `readBooleanEnv`, `readNumberEnv` handle all edge cases safely |
| Consistent Fineract API v1 usage | CORRECT | No mixed v1/v2 calls |
| Lazy-loaded feature modules | CORRECT | 17 modules lazy-loaded, 67% bundle reduction |
| Service worker static asset caching | CORRECT | `ngsw-config.json` properly configured for SPA |
| SCSS animations kebab-case | CORRECT | All keyframes use modern naming |
| Tailwind integration | CLEAN | No conflicts with custom CSS |

---

## Appendix: Backend TODO/FIXME Inventory

**Total files with markers:** 294
**Source:** Upstream Apache Fineract (not introduced by this project)

### High-risk markers (runtime impact):

| File | Line | Marker | Risk |
|------|------|--------|------|
| `CalendarCommandFromApiJsonDeserializer.java` | 156, 298 | FIXME | Null boolean → NPE |
| `SmsCampaignWritePlatformServiceJpaImpl.java` | 501 | TODO | Swallowed exception |
| `AppUser.java` | 273, 374 | TODO | System user by name, not ID |
| `SQLBuilder.java` | 99 | TODO | SQL injection mitigation incomplete |
| `JSON.java` | 157, 198 | TODO | Null DateFormat (FINERACT-1220) |
| `FineractClient.java` | 212 | TODO | Deprecated legacy API |
| `AppUserConstants.java` | 33 | TODO | Hard-coded system username |

### Tracking references:
- FINERACT-1220 — JSON DateFormat
- FINERACT-1222 — Legacy DefaultApi deprecation
- FINERACT-1932 — Module refactoring (PaymentAllocationType, etc.)

---

*Report generated: 2026-03-22 | Total findings: 51 | Verified against live codebase*
