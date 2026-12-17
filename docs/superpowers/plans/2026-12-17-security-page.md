# Cybersecurity Subpage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a lazy-loaded `/security` page ("Cyberbezpieczeństwo") with services, process, frameworks, a 5-question self-check and FAQ, plus a nav link and a start-page card.

**Architecture:** Copy lives in a typed readonly content file; quiz scoring is pure TS; two standalone components (page + quiz) reuse the existing motion layer. Route uses `loadComponent` like `demo`.

**Tech Stack:** Angular 19 (standalone, signals), PrimeIcons 7, Karma/Jasmine, SCSS with `src/assets/styles` variables/mixins.

**Spec:** `docs/superpowers/specs/2026-12-17-security-page-design.md` — all Polish copy comes verbatim from its §6.

## Global Constraints

- No new dependencies. Reuse `appReveal`, `appTilt`, `app-particle-field` from `src/app/shared/motion/`.
- No mention of studies/university anywhere in copy.
- Every component stylesheet under the 2 kB `anyComponentStyle` warning; `ng build` adds no new warnings.
- Quiz answers in memory only; nothing sent or stored.
- Title `Cyberbezpieczeństwo | ND-Soft`, description from spec §6.1, both restored on destroy.
- Single Karma file: `npx ng test --watch=false --browsers=ChromeHeadless --include=<path>` (run with sandbox disabled, per project memory). Full suite only after checking `pgrep -af "jest|playwright|nx e2e|vitest"`.
- Commits: one line, `feat(security): …` / `test(security): …`, with Co-Authored-By trailer. Stage files by name.

## Review Focus

1. Quiz partially answered → no score shown, no "0/10 Wysokie ryzyko" flash (tests in Tasks 1 and 2).
2. Changing an answer after the result is shown → score and tips update live (Task 2).
3. Reset → all radios unchecked and result hidden (Task 2).
4. "Zobacz usługi" activated by keyboard and with reduced motion → focus/scroll lands on `#uslugi` (Task 3).
5. Leaving `/security` → previous title and description restored (Task 3).

---

### Task 1: Content file and quiz logic

**Files:**
- Create: `src/assets/content/security/security-content.ts`
- Create: `src/assets/content/security/security-content.spec.ts`
- Create: `src/app/pages/security-page/security-quiz.ts`
- Create: `src/app/pages/security-page/security-quiz.spec.ts`

**Interfaces — Produces:**
```ts
// security-content.ts
export type ServiceId = 'audit' | 'secure-dev' | 'hardening' | 'risk' | 'compliance' | 'incidents';
export interface SecurityTile { icon: string; title: string; text: string }
export interface SecurityService extends SecurityTile { id: ServiceId; deliverables: readonly string[]; footnote?: string }
export interface SecurityStep { label: string; description: string; icon: string }
export interface FaqItem { question: string; answer: string }
export interface QuizQuestion { id: string; text: string; tip: string; serviceId: ServiceId }
export interface QuizBand { min: number; max: number; label: string; text: string }
export const securityMeta: { title: string; description: string };
export const audience: readonly SecurityTile[];      // 4, spec §6.3
export const services: readonly SecurityService[];   // 6, spec §6.4, order as spec
export const securitySteps: readonly SecurityStep[]; // 6, spec §6.5
export const frameworks: readonly string[];          // 8, spec §6.6
export const quizQuestions: readonly QuizQuestion[]; // 5, spec §6.7
export const quizBands: readonly QuizBand[];         // 0–4, 5–7, 8–10
export const faq: readonly FaqItem[];                // 6, spec §6.8

// security-quiz.ts
export type QuizAnswer = 0 | 1 | 2;
export type QuizAnswers = Readonly<Record<string, QuizAnswer | undefined>>;
export const QUIZ_OPTIONS: readonly { value: QuizAnswer; label: string }[]; // Tak=2, Częściowo=1, 'Nie / nie wiem'=0
export function isComplete(answers: QuizAnswers, questions?: readonly QuizQuestion[]): boolean;
export function scoreQuiz(answers: QuizAnswers, questions?: readonly QuizQuestion[]): number | null; // null when incomplete
export function bandFor(score: number, bands?: readonly QuizBand[]): QuizBand;
export function tipsFor(answers: QuizAnswers, questions?: readonly QuizQuestion[]): { tip: string; serviceTitle: string }[]; // answers < 2, question order
```

- [ ] **Step 1: Write failing content spec** — `has 4 audience tiles, 6 services, 6 steps, 8 frameworks, 5 questions, 6 faq`; `service ids are unique and every quiz serviceId exists`; `every service has exactly 3 deliverables`; `bands cover 0..10 contiguously without overlap`; `copy never mentions studies` (`JSON.stringify` of all exports not matching `/studi|uczelni|WSZiB|podyplom/i`); `compliance service carries the no-legal-advice footnote`.
- [ ] **Step 2: Write failing quiz spec** — `scoreQuiz returns null until all 5 answered` (4 answers → `null`); `sums points` (all 2 → 10, all 0 → 0, mixed `[2,1,0,2,1]` → 6); `bandFor boundaries` (0,4 → 'Wysokie ryzyko'; 5,7 → 'Są luki do załatania'; 8,10 → 'Dobra baza'); `tipsFor lists only answers below 2 in question order with service title`; `QUIZ_OPTIONS labels and values` exactly `Tak`/2, `Częściowo`/1, `Nie / nie wiem`/0.
- [ ] **Step 3: Run both** — Expected: FAIL (modules missing).
- [ ] **Step 4: Implement both files** with copy verbatim from spec §6.1, §6.3–§6.8. `questions`/`bands` params default to the content exports. All arrays `as const`/`readonly`.
- [ ] **Step 5: Run both** — Expected: PASS.
- [ ] **Step 6: Commit** `feat(security): add page content and quiz scoring`

### Task 2: Quiz component

**Files:**
- Create: `src/app/pages/security-page/security-quiz/security-quiz.component.{ts,html,scss,spec.ts}`

**Interfaces — Consumes:** Task 1. **Produces:** selector `app-security-quiz`, standalone, no inputs.

Component: `answers = signal<QuizAnswers>({})`, `score = computed(scoreQuiz)`, `band`, `tips` computed; `answer(id, value)`, `reset()`. Each question is a `<fieldset>` with `<legend>` and native radios `name="q-<id>"`. Result container `aria-live="polite"` always in DOM, content only when `score() !== null`. CTA `routerLink="/contact"` text `Porozmawiajmy o wyniku`. Reset button `Zacznij od nowa` (type=button) visible once any answer given; after reset, focus moves to the first radio.

- [ ] **Step 1: Failing spec** — `renders 5 fieldsets with legends and 3 radios each`; `shows no result until all answered` (answer 4 → `.quiz-result__score` absent); `shows 6 / 10 and band label for [2,1,0,2,1]`; `updates score when an answer changes after result`; `lists tips for answers below 2`; `reset unchecks every radio and hides the result`; `result region has aria-live="polite"`; `CTA links to /contact`.
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement**; styles: glass card, radio options as pill labels ≥44 px tall, visible `:focus-visible` outline.
- [ ] **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(security): add self-check quiz component`

### Task 3: Security page, route, title/meta

**Files:**
- Create: `src/app/pages/security-page/security-page.component.{ts,html,scss,spec.ts}`
- Modify: `src/app/app-routing.module.ts` (add `{ path: 'security', loadComponent: … SecurityPageComponent }` after `offer`)

**Interfaces — Consumes:** Task 1 exports, `app-security-quiz`. **Produces:** `SecurityPageComponent`.

Sections per spec §5 in order; headings: one `h1` (hero), `h2` per section, `h3` per card. Wrapper class `security-page` mirrors `.start-page-wrapper` (dark mesh gradient, padding). Hero contains `app-particle-field`. Services section `id="uslugi"` with `tabindex="-1"`. "Zobacz usługi" is a `<button type="button">` calling `scrollToServices()`: `scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })` then `focus({ preventScroll: true })` — reduced motion from `MotionPreferenceService`. FAQ via `<details><summary>`. Title/meta set in constructor and restored via `DestroyRef`, same as `project-detail-page.component.ts:63-80`. If the page stylesheet exceeds 2 kB, extract the services grid into `security-services/` component (builder's call).

- [ ] **Step 1: Failing spec** (use `RouterTestingHarness` with a stub route `''` + `security`, `installMockIntersectionObserver`, `provideMotionStub(true)`): `renders h1 'Bezpieczne strony i aplikacje — od kodu po ludzi'`; `renders 4 audience tiles, 6 service cards each with 3 deliverables, 6 steps, 8 chips, 6 details`; `hero CTA links to /contact`; `Zobacz usługi scrolls and focuses #uslugi` (spy on `scrollIntoView`, expect `behavior: 'auto'` under reduced motion and `document.activeElement.id === 'uslugi'`); `sets title and description`; `restores previous title and description after navigating away`; `contains app-security-quiz`; `final CTA links to /contact`.
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement** page + route.
- [ ] **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(security): add cybersecurity page and route`

### Task 4: Nav link and start-page card

**Files:**
- Modify: `src/app/shared/nav-bar/nav-bar.component.html`, `nav-bar.component.spec.ts`
- Modify: `src/app/pages/start-page/start-page.component.{html,scss,spec.ts}`

- [ ] **Step 1: Failing specs** — nav: `has a 'bezpieczeństwo' link to /security between oferta and projekty`. Start page: update existing test to expect 5 `.offer__item` and 5 `.pi`; new `security card links to /security and shows 'Dowiedz się więcej'`.
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement** — nav `<li class="ml-4"><a routerLink="security" …>bezpieczeństwo</a></li>`. Start card: `<a class="offer__item offer__item--link mb-4" routerLink="/security" appReveal appTilt [revealDelay]="320">` with `pi pi-lock`, H4 and text from spec §6.10, `<span class="offer__more">Dowiedz się więcej →</span>`. SCSS: five cards balanced on desktop (`flex: 1 1 calc(20% - 1.5rem)` at the widest breakpoint, existing wrapping below) — verify no lone full-width card at 1280 px and 1024 px.
- [ ] **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(security): link security page from nav and start page`

### Task 5: Verification

- [ ] **Step 1:** Full Karma suite (after pgrep check) — all green.
- [ ] **Step 2:** `npx ng build` — success, no new budget warnings (compare to `main`).
- [ ] **Step 3:** Prettier check on changed files: `npx prettier --check <files>`.
- [ ] **Step 4:** Playwright via `ng serve`: `/security` at 1280 px and 375 px (screenshots), keyboard: Tab to "Zobacz usługi" + Enter, fill quiz with keyboard, open FAQ with Enter; emulate `prefers-reduced-motion`; start page at 1280/1024 px for card layout; console has no errors.
- [ ] **Step 5:** Independent review of the branch diff → fix → second review.
- [ ] **Step 6:** Progress notes `docs/superpowers/specs/2026-12-17-security-page-PROGRESS.md` (English: what reviews caught, decisions). Commit `docs(security): add progress notes`.
