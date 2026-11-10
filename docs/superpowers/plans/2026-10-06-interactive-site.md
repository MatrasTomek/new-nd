# Interaktywna strona ND Soft — plan implementacji

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ożywić stronę ND Soft warstwą ruchu (reveal, tilt, liczniki, cząsteczki, efekt pisania), sekcją „W liczbach” z wykresami ECharts oraz interaktywnym demo panelu firmy pod `/demo` — bez pogorszenia wydajności.

**Architecture:** Własne, małe standalone dyrektywy i komponenty w `src/app/shared/motion/` (IntersectionObserver + CSS, canvas), wspólna obsługa ECharts w `src/app/shared/charts/` (modularny import `echarts/core`, motyw `nd-dark`, `ChartCardComponent` z providerem ECharts na poziomie komponentu). ECharts trafia wyłącznie do leniwych chunków: strona startowa ładuje go przez `@defer (on viewport)`, `/demo` przez `loadComponent`. Dane demo z czystych, deterministycznych funkcji; opcje wykresów z czystych funkcji (testowalne bez DOM).

**Tech Stack:** Angular 19.1 (NgModule app + nowe elementy standalone, signals, `@defer`), RxJS 7.8, `echarts` 6 + `ngx-echarts` 19, SCSS, Karma/Jasmine (ChromeHeadless), Lighthouse 13 CLI, Playwright MCP do weryfikacji wizualnej.

**Spec:** `docs/superpowers/specs/2026-10-06-interactive-site-design.md`

## Global Constraints

- **Brak commitów.** Użytkownik nie życzy sobie `git commit` bez wyraźnej prośby. Każdy task kończy się krokiem „Checkpoint” (testy zielone, `git status` pokazuje oczekiwane pliki) — **bez commita**.
- Styl kodu jak w repo: tabulatory, pojedyncze cudzysłowy, teksty UI po polsku. Nowe komponenty/dyrektywy: `standalone: true` (jawnie). Istniejące NgModule zostają, z wyjątkiem `StartPageComponent` (przechodzi na standalone w Task 11 — wymagane przez `@defer`).
- `tsconfig` ma `strict`, `noPropertyAccessFromIndexSignature`, `noImplicitReturns` — kod musi się kompilować bez `any` poza plikami `*.spec.ts`.
- ECharts **nigdy** w initial bundle. Budżet: initial total (gzip) ≤ **132.76 kB** (baseline 117.76 kB + 15 kB).
- Budżet stylów komponentu: błąd przy 8 kB (`angular.json` → `anyComponentStyle.maximumError`). Każdy `*.component.scss` < 8 kB; wspólne style ruchu w globalnym `_motion.scss`.
- Każdy element ruchu respektuje `prefers-reduced-motion` przez `MotionPreferenceService`; animujemy tylko `transform`, `translate`, `opacity`.
- Uczciwe dane: demo oznaczone „Dane przykładowe, generowane w Twojej przeglądarce”, fikcyjne nazwy klientów (nie istniejące firmy); wyniki Lighthouse wyłącznie z pomiaru i **po akceptacji użytkownika** (Task 10).
- Komenda testów (cała suita): `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless`. Pojedynczy plik: dodaj `--include <ścieżka-do-spec>`.
- Baseline testów: 37 testów, **1 znany błąd** (`StartPageComponent › should render testimonial placeholders without fabricated quotes` — nieaktualny po commicie 9e7dc1c); naprawiany w Task 11.
- Baseline ND (lokalny `http-server` na `dist/new-nd/browser`, Lighthouse 13 mobile): **Performance 50, Accessibility 85, Best Practices 100, SEO 82**. Po zmianach żadna kategoria nie może spaść (ta sama metoda pomiaru).

## Odstępstwa od specu (uzgodnione w planie)

| Spec                          | Plan                                               | Powód                                                                             |
| ----------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------- |
| Pomiar „PageSpeed Insights”   | Lighthouse 13 CLI (mobile, mediana z 3 przebiegów) | API PSI bez klucza zwraca 429; Lighthouse to ten sam silnik                       |
| `DemoDataService`             | czyste funkcje w `demo-data.ts`                    | brak stanu → serwis zbędny (YAGNI), łatwiejsze testy                              |
| `p-table` / `p-tag` PrimeNG   | natywna `<table>` + badge CSS                      | PrimeNG 19 wymaga `providePrimeNG` + `@primeng/themes`, których projekt nie używa |
| `/demo` jako lazy NgModule    | `loadComponent` standalone                         | ten sam efekt, mniej kodu                                                         |
| `markLine` stanu minimalnego  | nakładający się słupek-kontur „Stan minimalny”     | minimum jest inne dla każdego produktu; jedna linia go nie pokaże                 |
| `p-selectButton` (Lighthouse) | grupa zwykłych przycisków `aria-pressed`           | j.w. (brak motywu PrimeNG) + dostępność z klawiatury                              |

## Review Focus

1. **Wyjście z `/demo` przy włączonym trybie „Na żywo”** — interwał musi się zatrzymać, brak błędów i wycieków (test w Task 9: `fakeAsync` kończy się bez pending timers po `fixture.destroy()`).
2. **Ukryta karta przeglądarki** — tryb na żywo nie generuje danych przy `document.hidden` (test w Task 9), cząsteczki pauzują (test w Task 5).
3. **Filtr statusu dający pustą tabelę** — komunikat „Brak zamówień o tym statusie” (test w Task 9).
4. **Ponowny klik w ten sam status / branżę** — czyści filtr (testy w Task 9 i Task 12).
5. **Bardzo wąski ekran (320 px)** — brak poziomego scrolla na `/` i `/demo`, wykresy mieszczą się w kartach (sprawdzenie w Task 14).

---

## File Structure

| Plik                                                         | Odpowiedzialność                                                                                     |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `src/app/shared/motion/motion-preference.service.ts`         | sygnały `reducedMotion`, `canHover`                                                                  |
| `src/app/shared/motion/in-view.ts`                           | `onFirstVisible`, `watchVisibility` — cienkie opakowania IntersectionObserver                        |
| `src/app/shared/motion/testing/motion-testing.ts`            | `MockIntersectionObserver`, `installMockIntersectionObserver`, `provideMotionStub` (tylko dla specs) |
| `src/app/shared/motion/reveal.directive.ts`                  | `appReveal`                                                                                          |
| `src/app/shared/motion/count-up.directive.ts`                | `appCountUp`                                                                                         |
| `src/app/shared/motion/tilt.directive.ts`                    | `appTilt`                                                                                            |
| `src/app/shared/motion/typewriter.component.ts`              | `app-typewriter`                                                                                     |
| `src/app/shared/motion/particles.ts`                         | czysta fizyka i rysowanie cząsteczek                                                                 |
| `src/app/shared/motion/particle-field.component.ts`          | `app-particle-field` (canvas, pętla, pauza)                                                          |
| `src/assets/styles/_motion.scss`                             | globalne `.reveal`, `.tilt`, `.visually-hidden`                                                      |
| `src/app/shared/charts/nd-dark.theme.ts`                     | paleta i motyw ECharts (bez importu runtime echarts)                                                 |
| `src/app/shared/charts/echarts-core.ts`                      | rejestracja modułów ECharts + motywu                                                                 |
| `src/app/shared/charts/chart-card.component.ts`              | `app-chart-card`                                                                                     |
| `src/app/shared/charts/testing/wait-until.ts`                | helper do testów asynchronicznego renderu                                                            |
| `src/app/pages/demo-page/demo-data.ts`                       | typy + generator danych demo                                                                         |
| `src/app/pages/demo-page/demo-chart-options.ts`              | opcje wykresów demo + `filterOrders`                                                                 |
| `src/app/pages/demo-page/demo-page.component.{ts,html,scss}` | strona `/demo`                                                                                       |
| `src/assets/content/stats/industries.ts`                     | branże → projekty                                                                                    |
| `src/assets/content/stats/lighthouse.ts`                     | wyniki pomiaru                                                                                       |
| `scripts/measure-lighthouse.mjs`                             | powtarzalny pomiar realizacji                                                                        |
| `src/app/pages/start-page/stats-section/*`                   | sekcja „W liczbach” + `stats-chart-options.ts`                                                       |
| `src/app/pages/start-page/demo-teaser/*`                     | teaser demo + `teaser-chart.ts`                                                                      |

---

### Task 1: Fundament ruchu — `MotionPreferenceService`, `in-view`, helpery testowe, `RevealDirective`, `_motion.scss`

**Files:**

- Create: `src/app/shared/motion/motion-preference.service.ts`
- Create: `src/app/shared/motion/motion-preference.service.spec.ts`
- Create: `src/app/shared/motion/in-view.ts`
- Create: `src/app/shared/motion/testing/motion-testing.ts`
- Create: `src/app/shared/motion/reveal.directive.ts`
- Create: `src/app/shared/motion/reveal.directive.spec.ts`
- Create: `src/assets/styles/_motion.scss`
- Modify: `src/assets/styles/index.scss`

**Interfaces:**

- Produces:
    - `MotionPreferenceService { reducedMotion: Signal<boolean>; canHover: Signal<boolean> }` (`providedIn: 'root'`)
    - `onFirstVisible(el: Element, callback: () => void, options?: IntersectionObserverInit): () => void` — zwraca funkcję sprzątającą
    - `watchVisibility(el: Element, callback: (visible: boolean) => void, options?: IntersectionObserverInit): () => void`
    - `MockIntersectionObserver` (statyczne `instances`, `triggerAll(isIntersecting?)`), `installMockIntersectionObserver(): () => void` (zwraca restore), `provideMotionStub(reduced: boolean, canHover?: boolean): Provider`
    - `RevealDirective` — selektor `[appReveal]`, input `revealDelay: number` (ms), klasy hosta `reveal` / `is-visible`
    - Globalne klasy CSS: `.reveal`, `.is-visible`, `.tilt`, `.visually-hidden`

- [ ] **Step 1: Napisz testy serwisu**

`src/app/shared/motion/motion-preference.service.spec.ts`:

```ts
import { TestBed } from '@angular/core/testing';
import { MotionPreferenceService } from './motion-preference.service';

type ChangeListener = (event: { matches: boolean }) => void;

function fakeMediaQuery(matches: boolean) {
	const listeners: ChangeListener[] = [];
	return {
		matches,
		addEventListener: (_type: string, listener: ChangeListener) => listeners.push(listener),
		removeEventListener: () => {},
		emit: (value: boolean) => listeners.forEach((listener) => listener({ matches: value })),
	};
}

describe('MotionPreferenceService', () => {
	it('reads prefers-reduced-motion and hover capability on creation', () => {
		const reduced = fakeMediaQuery(true);
		const hover = fakeMediaQuery(false);
		spyOn(window, 'matchMedia').and.callFake(((query: string) =>
			query.includes('reduced-motion') ? reduced : hover) as unknown as typeof window.matchMedia);

		const service = TestBed.inject(MotionPreferenceService);

		expect(service.reducedMotion()).toBeTrue();
		expect(service.canHover()).toBeFalse();
	});

	it('updates reducedMotion when the media query changes', () => {
		const reduced = fakeMediaQuery(false);
		spyOn(window, 'matchMedia').and.callFake(((query: string) =>
			query.includes('reduced-motion') ? reduced : fakeMediaQuery(true)) as unknown as typeof window.matchMedia);

		const service = TestBed.inject(MotionPreferenceService);
		expect(service.reducedMotion()).toBeFalse();

		reduced.emit(true);
		expect(service.reducedMotion()).toBeTrue();
	});
});
```

- [ ] **Step 2: Uruchom test — ma nie przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/shared/motion/motion-preference.service.spec.ts`
Expected: FAIL — błąd kompilacji „Cannot find module './motion-preference.service'”.

- [ ] **Step 3: Zaimplementuj serwis, `in-view.ts` i helpery testowe**

`src/app/shared/motion/motion-preference.service.ts`:

```ts
import { Injectable, Signal, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class MotionPreferenceService {
	private readonly reducedQuery = MotionPreferenceService.query('(prefers-reduced-motion: reduce)');
	private readonly hoverQuery = MotionPreferenceService.query('(hover: hover) and (pointer: fine)');
	private readonly reduced = signal(this.reducedQuery?.matches ?? false);

	readonly reducedMotion: Signal<boolean> = this.reduced.asReadonly();
	readonly canHover: Signal<boolean> = signal(this.hoverQuery?.matches ?? false).asReadonly();

	constructor() {
		this.reducedQuery?.addEventListener('change', (event) => this.reduced.set(event.matches));
	}

	private static query(media: string): MediaQueryList | null {
		return typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(media) : null;
	}
}
```

`src/app/shared/motion/in-view.ts`:

```ts
const noop = () => {};

export function onFirstVisible(el: Element, callback: () => void, options: IntersectionObserverInit = { threshold: 0.15 }): () => void {
	if (typeof IntersectionObserver === 'undefined') {
		callback();
		return noop;
	}
	const observer = new IntersectionObserver((entries) => {
		if (entries.some((entry) => entry.isIntersecting)) {
			observer.disconnect();
			callback();
		}
	}, options);
	observer.observe(el);
	return () => observer.disconnect();
}

export function watchVisibility(
	el: Element,
	callback: (visible: boolean) => void,
	options: IntersectionObserverInit = { threshold: 0 },
): () => void {
	if (typeof IntersectionObserver === 'undefined') {
		callback(true);
		return noop;
	}
	const observer = new IntersectionObserver((entries) => {
		const last = entries[entries.length - 1];
		if (last) {
			callback(last.isIntersecting);
		}
	}, options);
	observer.observe(el);
	return () => observer.disconnect();
}
```

`src/app/shared/motion/testing/motion-testing.ts`:

```ts
import { Provider, signal } from '@angular/core';
import { MotionPreferenceService } from '../motion-preference.service';

export class MockIntersectionObserver {
	static instances: MockIntersectionObserver[] = [];
	readonly observed = new Set<Element>();

	constructor(
		private readonly callback: IntersectionObserverCallback,
		readonly options?: IntersectionObserverInit,
	) {
		MockIntersectionObserver.instances.push(this);
	}

	observe(el: Element): void {
		this.observed.add(el);
	}

	unobserve(el: Element): void {
		this.observed.delete(el);
	}

	disconnect(): void {
		this.observed.clear();
	}

	takeRecords(): IntersectionObserverEntry[] {
		return [];
	}

	trigger(el: Element, isIntersecting = true): void {
		const entry = { target: el, isIntersecting, intersectionRatio: isIntersecting ? 1 : 0 } as IntersectionObserverEntry;
		this.callback([entry], this as unknown as IntersectionObserver);
	}

	static triggerAll(isIntersecting = true): void {
		for (const observer of [...MockIntersectionObserver.instances]) {
			for (const el of [...observer.observed]) {
				observer.trigger(el, isIntersecting);
			}
		}
	}
}

export function installMockIntersectionObserver(): () => void {
	const original = window.IntersectionObserver;
	MockIntersectionObserver.instances = [];
	(window as unknown as { IntersectionObserver: unknown }).IntersectionObserver = MockIntersectionObserver;
	return () => {
		(window as unknown as { IntersectionObserver: unknown }).IntersectionObserver = original;
	};
}

export function provideMotionStub(reduced: boolean, canHover = true): Provider {
	return {
		provide: MotionPreferenceService,
		useValue: { reducedMotion: signal(reduced).asReadonly(), canHover: signal(canHover).asReadonly() },
	};
}
```

- [ ] **Step 4: Uruchom test serwisu — ma przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/shared/motion/motion-preference.service.spec.ts`
Expected: PASS (2 specs).

- [ ] **Step 5: Napisz testy `RevealDirective`**

`src/app/shared/motion/reveal.directive.spec.ts`:

```ts
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RevealDirective } from './reveal.directive';
import { MockIntersectionObserver, installMockIntersectionObserver, provideMotionStub } from './testing/motion-testing';

@Component({
	standalone: true,
	imports: [RevealDirective],
	template: `<div appReveal [revealDelay]="160">treść</div>`,
})
class HostComponent {}

describe('RevealDirective', () => {
	let restore: () => void;

	beforeEach(() => (restore = installMockIntersectionObserver()));
	afterEach(() => restore());

	function create(reduced: boolean): HTMLElement {
		TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideMotionStub(reduced)] });
		const fixture = TestBed.createComponent(HostComponent);
		fixture.detectChanges();
		return fixture.nativeElement.querySelector('div');
	}

	it('adds the reveal class and the delay variable, hidden until visible', () => {
		const el = create(false);
		expect(el.classList).toContain('reveal');
		expect(el.classList).not.toContain('is-visible');
		expect(el.style.getPropertyValue('--reveal-delay')).toBe('160ms');
	});

	it('becomes visible once it enters the viewport and stops observing', () => {
		const el = create(false);
		MockIntersectionObserver.triggerAll(true);
		expect(el.classList).toContain('is-visible');
		expect(MockIntersectionObserver.instances[0].observed.size).toBe(0);
	});

	it('stays hidden when the intersection callback reports not intersecting', () => {
		const el = create(false);
		MockIntersectionObserver.triggerAll(false);
		expect(el.classList).not.toContain('is-visible');
	});

	it('is visible immediately with reduced motion and creates no observer', () => {
		const el = create(true);
		expect(el.classList).toContain('is-visible');
		expect(MockIntersectionObserver.instances.length).toBe(0);
	});
});
```

- [ ] **Step 6: Uruchom — ma nie przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/shared/motion/reveal.directive.spec.ts`
Expected: FAIL — „Cannot find module './reveal.directive'”.

- [ ] **Step 7: Zaimplementuj dyrektywę i style**

`src/app/shared/motion/reveal.directive.ts`:

```ts
import { Directive, ElementRef, Input, OnDestroy, OnInit, inject } from '@angular/core';
import { MotionPreferenceService } from './motion-preference.service';
import { onFirstVisible } from './in-view';

@Directive({
	selector: '[appReveal]',
	standalone: true,
	host: { class: 'reveal' },
})
export class RevealDirective implements OnInit, OnDestroy {
	@Input() revealDelay = 0;

	private readonly host: HTMLElement = inject(ElementRef).nativeElement;
	private readonly motion = inject(MotionPreferenceService);
	private stop: () => void = () => {};

	ngOnInit(): void {
		this.host.style.setProperty('--reveal-delay', `${this.revealDelay}ms`);
		const show = () => this.host.classList.add('is-visible');
		if (this.motion.reducedMotion()) {
			show();
			return;
		}
		this.stop = onFirstVisible(this.host, show, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });
	}

	ngOnDestroy(): void {
		this.stop();
	}
}
```

`src/assets/styles/_motion.scss` (`.tilt` przed `.reveal`, żeby przy obu klasach wygrywała lista przejść z `.reveal`, która zawiera też `transform` dla tiltu):

```scss
.tilt {
	position: relative;
	transform-style: preserve-3d;
	transition: transform 0.2s ease-out;

	&::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		pointer-events: none;
		background: radial-gradient(circle at var(--glow-x, 50%) var(--glow-y, 50%), rgba(139, 123, 255, 0.28), transparent 60%);
		opacity: var(--glow-opacity, 0);
		transition: opacity 0.3s ease;
	}
}

.reveal {
	opacity: 0;
	translate: 0 24px;
	transition:
		opacity 0.6s ease var(--reveal-delay, 0ms),
		translate 0.6s cubic-bezier(0.22, 1, 0.36, 1) var(--reveal-delay, 0ms),
		transform 0.2s ease-out;

	&.is-visible {
		opacity: 1;
		translate: none;
	}
}

.visually-hidden {
	position: absolute !important;
	width: 1px;
	height: 1px;
	padding: 0;
	margin: -1px;
	overflow: hidden;
	clip: rect(0, 0, 0, 0);
	white-space: nowrap;
	border: 0;
}

@media (prefers-reduced-motion: reduce) {
	.reveal {
		opacity: 1;
		translate: none;
		transition: none;
	}

	.tilt,
	.tilt::after {
		transition: none;
	}
}
```

`src/assets/styles/index.scss` — dopisz na końcu:

```scss
@forward './motion';
```

- [ ] **Step 8: Uruchom testy dyrektywy i całą suitę**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/shared/motion/reveal.directive.spec.ts`
Expected: PASS (4 specs).
Run: pełna suita (komenda z Global Constraints).
Expected: wszystko PASS poza znanym 1 błędem testimonial.

- [ ] **Step 9: Checkpoint (bez commita)**

Run: `git status --short`
Expected: nowe pliki z sekcji Files + zmodyfikowany `index.scss`. Nie commituj.

---

### Task 2: `CountUpDirective`

**Files:**

- Create: `src/app/shared/motion/count-up.directive.ts`
- Create: `src/app/shared/motion/count-up.directive.spec.ts`

**Interfaces:**

- Consumes: `MotionPreferenceService`, `onFirstVisible`, `installMockIntersectionObserver`, `MockIntersectionObserver`, `provideMotionStub` (Task 1)
- Produces: `CountUpDirective` — selektor `[appCountUp]`, inputy: `appCountUp: number` (wymagany), `countUpDuration = 1200`, `countUpDecimals = 0`, `countUpSuffix = ''`. Formatowanie `pl-PL`.

- [ ] **Step 1: Napisz testy**

`src/app/shared/motion/count-up.directive.spec.ts`:

```ts
import { Component } from '@angular/core';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { CountUpDirective } from './count-up.directive';
import { MockIntersectionObserver, installMockIntersectionObserver, provideMotionStub } from './testing/motion-testing';

@Component({
	standalone: true,
	imports: [CountUpDirective],
	template: `<span [appCountUp]="value" [countUpDuration]="400" countUpSuffix=" zł"></span>`,
})
class HostComponent {
	value = 98;
}

describe('CountUpDirective', () => {
	let restore: () => void;

	beforeEach(() => (restore = installMockIntersectionObserver()));
	afterEach(() => restore());

	function create(reduced: boolean) {
		TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideMotionStub(reduced)] });
		const fixture = TestBed.createComponent(HostComponent);
		fixture.detectChanges();
		return { fixture, el: fixture.nativeElement.querySelector('span') as HTMLElement };
	}

	it('shows 0 before the element is visible', () => {
		const { el } = create(false);
		expect(el.textContent).toBe('0 zł');
	});

	it('animates to the target value after becoming visible', fakeAsync(() => {
		const { el } = create(false);
		MockIntersectionObserver.triggerAll(true);
		tick(200);
		const mid = Number(el.textContent!.replace(/\D/g, ''));
		expect(mid).toBeGreaterThan(0);
		expect(mid).toBeLessThan(98);
		tick(400);
		expect(el.textContent).toBe('98 zł');
	}));

	it('animates from the previous value when the input changes after being visible', fakeAsync(() => {
		const { fixture, el } = create(false);
		MockIntersectionObserver.triggerAll(true);
		tick(500);
		fixture.componentInstance.value = 14;
		fixture.detectChanges();
		tick(500);
		expect(el.textContent).toBe('14 zł');
	}));

	it('renders the final value immediately with reduced motion', () => {
		const { el } = create(true);
		expect(el.textContent).toBe('98 zł');
		expect(MockIntersectionObserver.instances.length).toBe(0);
	});
});
```

- [ ] **Step 2: Uruchom — ma nie przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/shared/motion/count-up.directive.spec.ts`
Expected: FAIL — „Cannot find module './count-up.directive'”.

- [ ] **Step 3: Zaimplementuj**

`src/app/shared/motion/count-up.directive.ts`:

```ts
import { Directive, ElementRef, Input, NgZone, OnChanges, OnDestroy, OnInit, SimpleChanges, inject } from '@angular/core';
import { MotionPreferenceService } from './motion-preference.service';
import { onFirstVisible } from './in-view';

@Directive({
	selector: '[appCountUp]',
	standalone: true,
})
export class CountUpDirective implements OnInit, OnChanges, OnDestroy {
	@Input({ required: true }) appCountUp = 0;
	@Input() countUpDuration = 1200;
	@Input() countUpDecimals = 0;
	@Input() countUpSuffix = '';

	private readonly host: HTMLElement = inject(ElementRef).nativeElement;
	private readonly motion = inject(MotionPreferenceService);
	private readonly zone = inject(NgZone);
	private visible = false;
	private current = 0;
	private frame = 0;
	private stop: () => void = () => {};

	ngOnInit(): void {
		if (this.motion.reducedMotion()) {
			this.visible = true;
			this.render(this.appCountUp);
			return;
		}
		this.render(0);
		this.stop = onFirstVisible(this.host, () => {
			this.visible = true;
			this.animateTo(this.appCountUp);
		});
	}

	ngOnChanges(changes: SimpleChanges): void {
		const change = changes['appCountUp'];
		if (!change || change.firstChange || !this.visible) {
			return;
		}
		if (this.motion.reducedMotion()) {
			this.render(this.appCountUp);
		} else {
			this.animateTo(this.appCountUp);
		}
	}

	ngOnDestroy(): void {
		this.stop();
		cancelAnimationFrame(this.frame);
	}

	private animateTo(target: number): void {
		cancelAnimationFrame(this.frame);
		const from = this.current;
		const start = Date.now();
		this.zone.runOutsideAngular(() => {
			const step = () => {
				const progress = Math.min(1, (Date.now() - start) / this.countUpDuration);
				const eased = 1 - Math.pow(1 - progress, 3);
				this.render(from + (target - from) * eased);
				if (progress < 1) {
					this.frame = requestAnimationFrame(step);
				}
			};
			this.frame = requestAnimationFrame(step);
		});
	}

	private render(value: number): void {
		this.current = value;
		const formatted = new Intl.NumberFormat('pl-PL', {
			minimumFractionDigits: this.countUpDecimals,
			maximumFractionDigits: this.countUpDecimals,
		}).format(value);
		this.host.textContent = `${formatted}${this.countUpSuffix}`;
	}
}
```

- [ ] **Step 4: Uruchom — ma przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/shared/motion/count-up.directive.spec.ts`
Expected: PASS (4 specs).

- [ ] **Step 5: Checkpoint (bez commita)** — `git status --short` pokazuje 2 nowe pliki.

---

### Task 3: `TiltDirective`

**Files:**

- Create: `src/app/shared/motion/tilt.directive.ts`
- Create: `src/app/shared/motion/tilt.directive.spec.ts`

**Interfaces:**

- Consumes: `MotionPreferenceService`, `provideMotionStub` (Task 1); globalna klasa `.tilt` (Task 1)
- Produces: `TiltDirective` — selektor `[appTilt]`, input `tiltMax = 6` (stopnie); ustawia inline `transform`, `--glow-x`, `--glow-y`, `--glow-opacity`.

- [ ] **Step 1: Napisz testy**

`src/app/shared/motion/tilt.directive.spec.ts`:

```ts
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TiltDirective } from './tilt.directive';
import { provideMotionStub } from './testing/motion-testing';

@Component({
	standalone: true,
	imports: [TiltDirective],
	template: `<div appTilt style="display:block;width:200px;height:100px">karta</div>`,
})
class HostComponent {}

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

describe('TiltDirective', () => {
	function create(reduced: boolean, canHover: boolean): HTMLElement {
		TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideMotionStub(reduced, canHover)] });
		const fixture = TestBed.createComponent(HostComponent);
		fixture.detectChanges();
		const el: HTMLElement = fixture.nativeElement.querySelector('div');
		document.body.appendChild(fixture.nativeElement);
		return el;
	}

	function pointer(el: HTMLElement, type: string, xRatio: number, yRatio: number): void {
		const rect = el.getBoundingClientRect();
		el.dispatchEvent(new PointerEvent(type, { clientX: rect.left + rect.width * xRatio, clientY: rect.top + rect.height * yRatio }));
	}

	afterEach(() => document.querySelectorAll('[ng-version]').forEach((node) => node.remove()));

	it('tilts towards the pointer and moves the glow', async () => {
		const el = create(false, true);
		pointer(el, 'pointermove', 1, 0);
		await nextFrame();
		expect(el.style.transform).toContain('rotateX(6.00deg)');
		expect(el.style.transform).toContain('rotateY(6.00deg)');
		expect(el.style.getPropertyValue('--glow-x')).toBe('100.0%');
		expect(el.style.getPropertyValue('--glow-opacity')).toBe('1');
	});

	it('resets on pointerleave', async () => {
		const el = create(false, true);
		pointer(el, 'pointermove', 0.2, 0.8);
		await nextFrame();
		el.dispatchEvent(new PointerEvent('pointerleave'));
		expect(el.style.transform).toBe('');
		expect(el.style.getPropertyValue('--glow-opacity')).toBe('0');
	});

	it('does nothing on devices without hover', async () => {
		const el = create(false, false);
		pointer(el, 'pointermove', 1, 0);
		await nextFrame();
		expect(el.style.transform).toBe('');
	});

	it('does nothing with reduced motion', async () => {
		const el = create(true, true);
		pointer(el, 'pointermove', 1, 0);
		await nextFrame();
		expect(el.style.transform).toBe('');
	});
});
```

- [ ] **Step 2: Uruchom — ma nie przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/shared/motion/tilt.directive.spec.ts`
Expected: FAIL — „Cannot find module './tilt.directive'”.

- [ ] **Step 3: Zaimplementuj**

`src/app/shared/motion/tilt.directive.ts`:

```ts
import { Directive, ElementRef, Input, NgZone, OnDestroy, OnInit, inject } from '@angular/core';
import { MotionPreferenceService } from './motion-preference.service';

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

@Directive({
	selector: '[appTilt]',
	standalone: true,
	host: { class: 'tilt' },
})
export class TiltDirective implements OnInit, OnDestroy {
	@Input() tiltMax = 6;

	private readonly host: HTMLElement = inject(ElementRef).nativeElement;
	private readonly motion = inject(MotionPreferenceService);
	private readonly zone = inject(NgZone);
	private frame = 0;
	private cleanup: () => void = () => {};

	ngOnInit(): void {
		if (!this.motion.canHover() || this.motion.reducedMotion()) {
			return;
		}
		this.zone.runOutsideAngular(() => {
			const move = (event: PointerEvent) => {
				const rect = this.host.getBoundingClientRect();
				if (!rect.width || !rect.height) {
					return;
				}
				const x = clamp01((event.clientX - rect.left) / rect.width);
				const y = clamp01((event.clientY - rect.top) / rect.height);
				cancelAnimationFrame(this.frame);
				this.frame = requestAnimationFrame(() => this.apply(x, y));
			};
			const leave = () => {
				cancelAnimationFrame(this.frame);
				this.host.style.transform = '';
				this.host.style.setProperty('--glow-opacity', '0');
			};
			this.host.addEventListener('pointermove', move);
			this.host.addEventListener('pointerleave', leave);
			this.cleanup = () => {
				this.host.removeEventListener('pointermove', move);
				this.host.removeEventListener('pointerleave', leave);
			};
		});
	}

	ngOnDestroy(): void {
		cancelAnimationFrame(this.frame);
		this.cleanup();
	}

	private apply(x: number, y: number): void {
		const rotateX = (0.5 - y) * 2 * this.tiltMax;
		const rotateY = (x - 0.5) * 2 * this.tiltMax;
		this.host.style.transform = `perspective(800px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
		this.host.style.setProperty('--glow-x', `${(x * 100).toFixed(1)}%`);
		this.host.style.setProperty('--glow-y', `${(y * 100).toFixed(1)}%`);
		this.host.style.setProperty('--glow-opacity', '1');
	}
}
```

- [ ] **Step 4: Uruchom — ma przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/shared/motion/tilt.directive.spec.ts`
Expected: PASS (4 specs). Jeśli `rotateX(6.00deg)` wychodzi np. `5.99deg` przez zaokrąglenie `getBoundingClientRect`, zmień asercję na wyciągnięcie liczby regexem i `toBeCloseTo(6, 1)` — nie zmieniaj implementacji.

- [ ] **Step 5: Checkpoint (bez commita)**

---

### Task 4: `TypewriterComponent`

**Files:**

- Create: `src/app/shared/motion/typewriter.component.ts`
- Create: `src/app/shared/motion/typewriter.component.spec.ts`

**Interfaces:**

- Consumes: `MotionPreferenceService`, `provideMotionStub` (Task 1); `.visually-hidden` (Task 1)
- Produces: `TypewriterComponent` — selektor `app-typewriter`; signal inputs `words: string[]` (wymagany), `typeDelay = 70`, `deleteDelay = 35`, `holdDelay = 1800`; publiczny sygnał `text: Signal<string>`.

- [ ] **Step 1: Napisz testy**

`src/app/shared/motion/typewriter.component.spec.ts`:

```ts
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TypewriterComponent } from './typewriter.component';
import { provideMotionStub } from './testing/motion-testing';

describe('TypewriterComponent', () => {
	function create(reduced: boolean) {
		TestBed.configureTestingModule({ imports: [TypewriterComponent], providers: [provideMotionStub(reduced)] });
		const fixture = TestBed.createComponent(TypewriterComponent);
		fixture.componentRef.setInput('words', ['ab', 'cd']);
		fixture.componentRef.setInput('typeDelay', 10);
		fixture.componentRef.setInput('deleteDelay', 5);
		fixture.componentRef.setInput('holdDelay', 50);
		fixture.detectChanges();
		return fixture;
	}

	it('types, holds, deletes and moves to the next word', fakeAsync(() => {
		const fixture = create(false);
		const text = fixture.componentInstance.text;
		tick(10);
		expect(text()).toBe('a');
		tick(10);
		expect(text()).toBe('ab');
		tick(49);
		expect(text()).toBe('ab');
		tick(1);
		expect(text()).toBe('a');
		tick(5);
		expect(text()).toBe('');
		tick(5);
		expect(text()).toBe('c');
		fixture.destroy();
	}));

	it('exposes all words to screen readers and hides the animated text', () => {
		const fixture = create(true);
		const hidden: HTMLElement = fixture.nativeElement.querySelector('.visually-hidden');
		const animated: HTMLElement = fixture.nativeElement.querySelector('.typewriter');
		expect(hidden.textContent).toBe('ab, cd');
		expect(animated.getAttribute('aria-hidden')).toBe('true');
	});

	it('shows the first word without animation when motion is reduced', fakeAsync(() => {
		const fixture = create(true);
		expect(fixture.componentInstance.text()).toBe('ab');
		tick(1000);
		expect(fixture.componentInstance.text()).toBe('ab');
	}));

	it('clears its timer on destroy', fakeAsync(() => {
		const fixture = create(false);
		tick(10);
		fixture.destroy();
		tick(1000);
	}));
});
```

- [ ] **Step 2: Uruchom — ma nie przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/shared/motion/typewriter.component.spec.ts`
Expected: FAIL — „Cannot find module './typewriter.component'”.

- [ ] **Step 3: Zaimplementuj**

`src/app/shared/motion/typewriter.component.ts`:

```ts
import { Component, OnDestroy, OnInit, inject, input, signal } from '@angular/core';
import { MotionPreferenceService } from './motion-preference.service';

@Component({
	selector: 'app-typewriter',
	standalone: true,
	template: `<span class="visually-hidden">{{ words().join(', ') }}</span
		><span class="typewriter" aria-hidden="true">{{ text() }}<span class="typewriter__caret"></span></span>`,
	styles: [
		`
			.typewriter {
				background: linear-gradient(90deg, #8b7bff, #ff6fc9);
				-webkit-background-clip: text;
				background-clip: text;
				-webkit-text-fill-color: transparent;
				white-space: nowrap;
			}
			.typewriter__caret {
				display: inline-block;
				width: 2px;
				height: 1em;
				margin-left: 2px;
				vertical-align: -0.1em;
				background: #ff6fc9;
				animation: caret-blink 1s steps(1) infinite;
			}
			@keyframes caret-blink {
				50% {
					opacity: 0;
				}
			}
			@media (prefers-reduced-motion: reduce) {
				.typewriter__caret {
					animation: none;
				}
			}
		`,
	],
})
export class TypewriterComponent implements OnInit, OnDestroy {
	readonly words = input.required<string[]>();
	readonly typeDelay = input(70);
	readonly deleteDelay = input(35);
	readonly holdDelay = input(1800);
	readonly text = signal('');

	private readonly motion = inject(MotionPreferenceService);
	private timer: ReturnType<typeof setTimeout> | undefined;
	private wordIndex = 0;
	private chars = 0;
	private deleting = false;

	ngOnInit(): void {
		const words = this.words();
		if (!words.length) {
			return;
		}
		if (this.motion.reducedMotion()) {
			this.text.set(words[0]);
			return;
		}
		this.schedule(this.typeDelay());
	}

	ngOnDestroy(): void {
		clearTimeout(this.timer);
	}

	private step(): void {
		const word = this.words()[this.wordIndex];
		if (!this.deleting) {
			this.chars++;
			this.text.set(word.slice(0, this.chars));
			if (this.chars === word.length) {
				this.deleting = true;
				this.schedule(this.holdDelay());
				return;
			}
			this.schedule(this.typeDelay());
			return;
		}
		this.chars--;
		this.text.set(word.slice(0, this.chars));
		if (this.chars === 0) {
			this.deleting = false;
			this.wordIndex = (this.wordIndex + 1) % this.words().length;
		}
		this.schedule(this.deleteDelay());
	}

	private schedule(delay: number): void {
		this.timer = setTimeout(() => this.step(), delay);
	}
}
```

- [ ] **Step 4: Uruchom — ma przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/shared/motion/typewriter.component.spec.ts`
Expected: PASS (4 specs).

- [ ] **Step 5: Checkpoint (bez commita)**

---

### Task 5: Tło cząsteczkowe — `particles.ts` + `ParticleFieldComponent`

**Files:**

- Create: `src/app/shared/motion/particles.ts`
- Create: `src/app/shared/motion/particles.spec.ts`
- Create: `src/app/shared/motion/particle-field.component.ts`
- Create: `src/app/shared/motion/particle-field.component.spec.ts`

**Interfaces:**

- Consumes: `MotionPreferenceService`, `watchVisibility`, `installMockIntersectionObserver`, `MockIntersectionObserver`, `provideMotionStub` (Task 1)
- Produces:
    - `interface Particle { x: number; y: number; vx: number; vy: number; baseVx: number; baseVy: number; radius: number }`
    - `particleCount(width: number): number` (35 gdy `< 640`, inaczej 80)
    - `createParticles(count: number, width: number, height: number, rand: () => number): Particle[]`
    - `stepParticles(particles: Particle[], width: number, height: number, pointer: { x: number; y: number }): void` (mutuje)
    - `drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[], width: number, height: number): void`
    - `ParticleFieldComponent` — selektor `app-particle-field`; host absolutnie pozycjonowany (`inset: 0`), nasłuch kursora na elemencie-rodzicu.

- [ ] **Step 1: Napisz testy czystych funkcji**

`src/app/shared/motion/particles.spec.ts`:

```ts
import { Particle, createParticles, particleCount, stepParticles } from './particles';

const particle = (overrides: Partial<Particle>): Particle => ({
	x: 100,
	y: 100,
	vx: 0,
	vy: 0,
	baseVx: 0,
	baseVy: 0,
	radius: 1.5,
	...overrides,
});
const farAway = { x: -9999, y: -9999 };

describe('particles', () => {
	it('uses fewer particles on narrow screens', () => {
		expect(particleCount(375)).toBe(35);
		expect(particleCount(1280)).toBe(80);
	});

	it('creates particles inside the canvas', () => {
		const list = createParticles(50, 300, 200, Math.random);
		expect(list.length).toBe(50);
		list.forEach((p) => {
			expect(p.x).toBeGreaterThanOrEqual(0);
			expect(p.x).toBeLessThanOrEqual(300);
			expect(p.y).toBeGreaterThanOrEqual(0);
			expect(p.y).toBeLessThanOrEqual(200);
		});
	});

	it('pushes particles away from the pointer', () => {
		const p = particle({});
		stepParticles([p], 400, 400, { x: 90, y: 100 });
		expect(p.x).toBeGreaterThan(100);
	});

	it('bounces off the edges and stays inside', () => {
		const p = particle({ x: 1, vx: -3, baseVx: -0.3 });
		for (let i = 0; i < 10; i++) {
			stepParticles([p], 400, 400, farAway);
		}
		expect(p.x).toBeGreaterThanOrEqual(0);
		expect(p.vx).toBeGreaterThan(0);
	});

	it('relaxes back to its base velocity after being pushed', () => {
		const p = particle({ vx: 4, baseVx: 0.2 });
		for (let i = 0; i < 200; i++) {
			stepParticles([p], 100000, 100000, farAway);
		}
		expect(p.vx).toBeCloseTo(0.2, 1);
	});
});
```

- [ ] **Step 2: Uruchom — ma nie przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/shared/motion/particles.spec.ts`
Expected: FAIL — „Cannot find module './particles'”.

- [ ] **Step 3: Zaimplementuj `particles.ts`**

```ts
export interface Particle {
	x: number;
	y: number;
	vx: number;
	vy: number;
	baseVx: number;
	baseVy: number;
	radius: number;
}

const LINK_DISTANCE = 120;
const REPEL_RADIUS = 120;
const REPEL_FORCE = 0.6;
const RELAX = 0.04;
const DOT_COLOR = 'rgba(205, 198, 236, 0.75)';
const LINK_RGB = '139, 123, 255';

export function particleCount(width: number): number {
	return width < 640 ? 35 : 80;
}

export function createParticles(count: number, width: number, height: number, rand: () => number): Particle[] {
	return Array.from({ length: count }, () => {
		const baseVx = (rand() - 0.5) * 0.5;
		const baseVy = (rand() - 0.5) * 0.5;
		return {
			x: rand() * width,
			y: rand() * height,
			vx: baseVx,
			vy: baseVy,
			baseVx,
			baseVy,
			radius: 1 + rand() * 1.5,
		};
	});
}

export function stepParticles(particles: Particle[], width: number, height: number, pointer: { x: number; y: number }): void {
	for (const p of particles) {
		const dx = p.x - pointer.x;
		const dy = p.y - pointer.y;
		const distance = Math.hypot(dx, dy);
		if (distance > 0 && distance < REPEL_RADIUS) {
			const force = (1 - distance / REPEL_RADIUS) * REPEL_FORCE;
			p.vx += (dx / distance) * force;
			p.vy += (dy / distance) * force;
		}
		p.vx += (p.baseVx - p.vx) * RELAX;
		p.vy += (p.baseVy - p.vy) * RELAX;
		p.x += p.vx;
		p.y += p.vy;

		if (p.x < 0 || p.x > width) {
			p.x = Math.min(width, Math.max(0, p.x));
			const direction = p.x === 0 ? 1 : -1;
			p.vx = direction * Math.abs(p.vx);
			p.baseVx = direction * Math.abs(p.baseVx);
		}
		if (p.y < 0 || p.y > height) {
			p.y = Math.min(height, Math.max(0, p.y));
			const direction = p.y === 0 ? 1 : -1;
			p.vy = direction * Math.abs(p.vy);
			p.baseVy = direction * Math.abs(p.baseVy);
		}
	}
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[], width: number, height: number): void {
	ctx.clearRect(0, 0, width, height);
	for (let i = 0; i < particles.length; i++) {
		for (let j = i + 1; j < particles.length; j++) {
			const a = particles[i];
			const b = particles[j];
			const distance = Math.hypot(a.x - b.x, a.y - b.y);
			if (distance < LINK_DISTANCE) {
				ctx.strokeStyle = `rgba(${LINK_RGB}, ${(1 - distance / LINK_DISTANCE) * 0.35})`;
				ctx.lineWidth = 1;
				ctx.beginPath();
				ctx.moveTo(a.x, a.y);
				ctx.lineTo(b.x, b.y);
				ctx.stroke();
			}
		}
	}
	ctx.fillStyle = DOT_COLOR;
	for (const p of particles) {
		ctx.beginPath();
		ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
		ctx.fill();
	}
}
```

- [ ] **Step 4: Uruchom — ma przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/shared/motion/particles.spec.ts`
Expected: PASS (5 specs).

- [ ] **Step 5: Napisz testy komponentu**

`src/app/shared/motion/particle-field.component.spec.ts`:

```ts
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ParticleFieldComponent } from './particle-field.component';
import { MockIntersectionObserver, installMockIntersectionObserver, provideMotionStub } from './testing/motion-testing';

@Component({
	standalone: true,
	imports: [ParticleFieldComponent],
	template: `<div style="position:relative;width:300px;height:200px"><app-particle-field></app-particle-field></div>`,
})
class HostComponent {}

describe('ParticleFieldComponent', () => {
	let restore: () => void;

	beforeEach(() => (restore = installMockIntersectionObserver()));
	afterEach(() => restore());

	function create(reduced: boolean) {
		TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideMotionStub(reduced)] });
		const fixture = TestBed.createComponent(HostComponent);
		document.body.appendChild(fixture.nativeElement);
		fixture.detectChanges();
		return fixture;
	}

	afterEach(() => document.querySelectorAll('[ng-version]').forEach((node) => node.remove()));

	it('renders a decorative canvas', () => {
		const fixture = create(true);
		const canvas: HTMLCanvasElement = fixture.nativeElement.querySelector('canvas');
		expect(canvas).toBeTruthy();
		expect(canvas.getAttribute('aria-hidden')).toBe('true');
		expect(canvas.width).toBeGreaterThan(0);
	});

	it('draws a single static frame with reduced motion and never starts a loop', () => {
		const raf = spyOn(window, 'requestAnimationFrame').and.callThrough();
		create(true);
		expect(raf).not.toHaveBeenCalled();
		expect(MockIntersectionObserver.instances.length).toBe(0);
	});

	it('runs only while visible and the document is not hidden', () => {
		const raf = spyOn(window, 'requestAnimationFrame').and.returnValue(1);
		const cancel = spyOn(window, 'cancelAnimationFrame');
		create(false);
		MockIntersectionObserver.triggerAll(true);
		expect(raf).toHaveBeenCalled();

		MockIntersectionObserver.triggerAll(false);
		expect(cancel).toHaveBeenCalled();
	});

	it('pauses when the tab becomes hidden', () => {
		const raf = spyOn(window, 'requestAnimationFrame').and.returnValue(1);
		const cancel = spyOn(window, 'cancelAnimationFrame');
		create(false);
		MockIntersectionObserver.triggerAll(true);
		expect(raf).toHaveBeenCalled();

		spyOnProperty(document, 'hidden').and.returnValue(true);
		document.dispatchEvent(new Event('visibilitychange'));
		expect(cancel).toHaveBeenCalled();
	});

	it('stops the loop and disconnects on destroy', () => {
		spyOn(window, 'requestAnimationFrame').and.returnValue(7);
		const cancel = spyOn(window, 'cancelAnimationFrame');
		const fixture = create(false);
		MockIntersectionObserver.triggerAll(true);
		fixture.destroy();
		expect(cancel).toHaveBeenCalledWith(7);
		expect(MockIntersectionObserver.instances[0].observed.size).toBe(0);
	});
});
```

- [ ] **Step 6: Uruchom — ma nie przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/shared/motion/particle-field.component.spec.ts`
Expected: FAIL — „Cannot find module './particle-field.component'”.

- [ ] **Step 7: Zaimplementuj komponent**

`src/app/shared/motion/particle-field.component.ts`:

```ts
import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild, inject } from '@angular/core';
import { MotionPreferenceService } from './motion-preference.service';
import { watchVisibility } from './in-view';
import { Particle, createParticles, drawParticles, particleCount, stepParticles } from './particles';

const OFFSCREEN = { x: -9999, y: -9999 };

@Component({
	selector: 'app-particle-field',
	standalone: true,
	template: `<canvas #canvas aria-hidden="true"></canvas>`,
	styles: [
		`
			:host {
				position: absolute;
				inset: 0;
				display: block;
				pointer-events: none;
				z-index: 0;
				mask-image: linear-gradient(to bottom, #000 70%, transparent);
			}
			canvas {
				display: block;
				width: 100%;
				height: 100%;
			}
		`,
	],
})
export class ParticleFieldComponent implements AfterViewInit, OnDestroy {
	@ViewChild('canvas', { static: true }) private readonly canvasRef!: ElementRef<HTMLCanvasElement>;

	private readonly host: HTMLElement = inject(ElementRef).nativeElement;
	private readonly motion = inject(MotionPreferenceService);
	private readonly zone = inject(NgZone);
	private ctx: CanvasRenderingContext2D | null = null;
	private particles: Particle[] = [];
	private pointer = OFFSCREEN;
	private width = 0;
	private height = 0;
	private frame = 0;
	private running = false;
	private visible = false;
	private readonly cleanups: Array<() => void> = [];

	ngAfterViewInit(): void {
		this.ctx = this.canvasRef.nativeElement.getContext('2d');
		if (!this.ctx) {
			return;
		}
		this.zone.runOutsideAngular(() => {
			this.resize();
			this.particles = createParticles(particleCount(this.width), this.width, this.height, Math.random);
			if (this.motion.reducedMotion()) {
				this.draw();
				return;
			}
			this.listen();
		});
	}

	ngOnDestroy(): void {
		this.running = false;
		cancelAnimationFrame(this.frame);
		this.cleanups.forEach((cleanup) => cleanup());
	}

	private listen(): void {
		const area = this.host.parentElement ?? this.host;
		const onMove = (event: PointerEvent) => {
			const rect = this.canvasRef.nativeElement.getBoundingClientRect();
			this.pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
		};
		const onLeave = () => (this.pointer = OFFSCREEN);
		const onResize = () => this.resize();
		const onVisibilityChange = () => this.updateRunning();

		area.addEventListener('pointermove', onMove);
		area.addEventListener('pointerleave', onLeave);
		window.addEventListener('resize', onResize);
		document.addEventListener('visibilitychange', onVisibilityChange);
		const stopWatching = watchVisibility(this.host, (visible) => {
			this.visible = visible;
			this.updateRunning();
		});

		this.cleanups.push(
			() => area.removeEventListener('pointermove', onMove),
			() => area.removeEventListener('pointerleave', onLeave),
			() => window.removeEventListener('resize', onResize),
			() => document.removeEventListener('visibilitychange', onVisibilityChange),
			stopWatching,
		);
	}

	private updateRunning(): void {
		const shouldRun = this.visible && !document.hidden;
		if (shouldRun && !this.running) {
			this.running = true;
			this.frame = requestAnimationFrame(this.loop);
		} else if (!shouldRun && this.running) {
			this.running = false;
			cancelAnimationFrame(this.frame);
		}
	}

	private readonly loop = () => {
		if (!this.running) {
			return;
		}
		stepParticles(this.particles, this.width, this.height, this.pointer);
		this.draw();
		this.frame = requestAnimationFrame(this.loop);
	};

	private resize(): void {
		const canvas = this.canvasRef.nativeElement;
		const rect = canvas.getBoundingClientRect();
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		this.width = rect.width;
		this.height = rect.height;
		canvas.width = Math.max(1, Math.round(rect.width * dpr));
		canvas.height = Math.max(1, Math.round(rect.height * dpr));
		this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
	}

	private draw(): void {
		if (this.ctx) {
			drawParticles(this.ctx, this.particles, this.width, this.height);
		}
	}
}
```

- [ ] **Step 8: Uruchom — ma przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/shared/motion/particle-field.component.spec.ts`
Expected: PASS (5 specs).

- [ ] **Step 9: Checkpoint (bez commita)** — pełna suita: jedynie znany błąd testimonial.

---

### Task 6: Infrastruktura ECharts — zależności, motyw `nd-dark`, `ChartCardComponent`

**Files:**

- Modify: `package.json`, `package-lock.json` (przez `npm install`)
- Create: `src/app/shared/charts/nd-dark.theme.ts`
- Create: `src/app/shared/charts/nd-dark.theme.spec.ts`
- Create: `src/app/shared/charts/echarts-core.ts`
- Create: `src/app/shared/charts/chart-card.component.ts`
- Create: `src/app/shared/charts/chart-card.component.spec.ts`
- Create: `src/app/shared/charts/testing/wait-until.ts`

**Interfaces:**

- Consumes: `MotionPreferenceService`, `provideMotionStub` (Task 1)
- Produces:
    - `ND_CHART_PALETTE: readonly string[]` (6 kolorów), `ND_CHART_ALERT: string`, `ND_CHART_TEXT: string`, `ND_CHART_TEXT_STRONG: string`, `ND_DARK_THEME_NAME = 'nd-dark'`, `ND_DARK_THEME: object`
    - `echarts` (re-eksport z `echarts/core` po rejestracji: Bar, Line, Pie, Gauge, Grid, Tooltip, Legend, DataZoom, CanvasRenderer + motyw)
    - `ChartCardComponent` — selektor `app-chart-card`; signal inputs: `options: EChartsCoreOption` (wymagany), `title = ''`, `ariaLabel = ''`, `height = 320`, `variant: 'card' | 'bare' = 'card'`; output `chartClick: ECElementEvent`; publiczny `effectiveOptions: Signal<EChartsCoreOption>`; projekcja `<ng-content>` pod wykresem.
    - `waitUntil(predicate: () => boolean, timeoutMs?: number): Promise<void>`

- [ ] **Step 1: Zainstaluj zależności**

Run: `npm install echarts@^6.1.0 ngx-echarts@^19.0.0`
Expected: instalacja bez błędów peer dependencies (ngx-echarts 19 wymaga `echarts >=5.0.0`).

- [ ] **Step 2: Napisz test motywu**

`src/app/shared/charts/nd-dark.theme.spec.ts`:

```ts
import { ND_CHART_ALERT, ND_CHART_PALETTE, ND_DARK_THEME, ND_DARK_THEME_NAME } from './nd-dark.theme';

describe('nd-dark theme', () => {
	it('defines a six-colour categorical palette of hex colours', () => {
		expect(ND_CHART_PALETTE.length).toBe(6);
		ND_CHART_PALETTE.forEach((color) => expect(color).toMatch(/^#[0-9a-f]{6}$/i));
		expect(new Set(ND_CHART_PALETTE).size).toBe(6);
	});

	it('uses the palette, a transparent background and a distinct alert colour', () => {
		const theme = ND_DARK_THEME as { color: readonly string[]; backgroundColor: string };
		expect(theme.color).toEqual(ND_CHART_PALETTE);
		expect(theme.backgroundColor).toBe('transparent');
		expect(ND_CHART_ALERT).toMatch(/^#[0-9a-f]{6}$/i);
		expect(ND_DARK_THEME_NAME).toBe('nd-dark');
	});
});
```

- [ ] **Step 3: Uruchom — ma nie przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/shared/charts/nd-dark.theme.spec.ts`
Expected: FAIL — „Cannot find module './nd-dark.theme'”.

- [ ] **Step 4: Zwaliduj paletę skillem `dataviz`**

Załaduj skill `dataviz` (narzędzie Skill). Uruchom jego walidator dla kandydującej palety `['#8b7bff', '#ff6fc9', '#4fd1c5', '#f6c453', '#63b3ed', '#c4b5fd']` na tle `#120a2e` (tło szklanej karty na `#0a0618`). Jeśli któryś kolor nie przechodzi (kontrast lub rozróżnialność), zastąp go kolorem zaproponowanym przez walidator, zachowując `#8b7bff` i `#ff6fc9` na pozycjach 0–1 (kolory marki). Wynik walidacji zanotuj w raporcie z tego taska.

- [ ] **Step 5: Zaimplementuj motyw, rejestrację i helper**

`src/app/shared/charts/nd-dark.theme.ts` (wstaw paletę po walidacji z kroku 4):

```ts
export const ND_DARK_THEME_NAME = 'nd-dark';

export const ND_CHART_PALETTE: readonly string[] = ['#8b7bff', '#ff6fc9', '#4fd1c5', '#f6c453', '#63b3ed', '#c4b5fd'];
export const ND_CHART_ALERT = '#ff6fc9';
export const ND_CHART_TEXT = '#cdc6ec';
export const ND_CHART_TEXT_STRONG = '#f5f3ff';

const AXIS_LINE = 'rgba(255, 255, 255, 0.12)';
const SPLIT_LINE = 'rgba(255, 255, 255, 0.06)';

const axis = {
	axisLine: { lineStyle: { color: AXIS_LINE } },
	axisTick: { show: false },
	axisLabel: { color: ND_CHART_TEXT },
	splitLine: { lineStyle: { color: SPLIT_LINE } },
	nameTextStyle: { color: ND_CHART_TEXT },
};

export const ND_DARK_THEME = {
	color: ND_CHART_PALETTE,
	backgroundColor: 'transparent',
	textStyle: { color: ND_CHART_TEXT, fontFamily: 'Roboto, sans-serif' },
	title: { textStyle: { color: ND_CHART_TEXT_STRONG } },
	legend: { textStyle: { color: ND_CHART_TEXT } },
	tooltip: {
		backgroundColor: '#120a2e',
		borderColor: AXIS_LINE,
		textStyle: { color: ND_CHART_TEXT_STRONG },
	},
	categoryAxis: { ...axis, splitLine: { show: false } },
	valueAxis: axis,
	dataZoom: {
		textStyle: { color: ND_CHART_TEXT },
		borderColor: AXIS_LINE,
		fillerColor: 'rgba(139, 123, 255, 0.2)',
		handleStyle: { color: '#8b7bff' },
	},
};
```

`src/app/shared/charts/echarts-core.ts`:

```ts
import * as echarts from 'echarts/core';
import { BarChart, GaugeChart, LineChart, PieChart } from 'echarts/charts';
import { DataZoomComponent, GridComponent, LegendComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { ND_DARK_THEME, ND_DARK_THEME_NAME } from './nd-dark.theme';

echarts.use([
	BarChart,
	LineChart,
	PieChart,
	GaugeChart,
	GridComponent,
	TooltipComponent,
	LegendComponent,
	DataZoomComponent,
	CanvasRenderer,
]);
echarts.registerTheme(ND_DARK_THEME_NAME, ND_DARK_THEME);

export { echarts };
```

`src/app/shared/charts/testing/wait-until.ts`:

```ts
export async function waitUntil(predicate: () => boolean, timeoutMs = 2000): Promise<void> {
	const start = Date.now();
	while (!predicate()) {
		if (Date.now() - start > timeoutMs) {
			throw new Error(`waitUntil: condition not met within ${timeoutMs} ms`);
		}
		await new Promise((resolve) => setTimeout(resolve, 20));
	}
}
```

- [ ] **Step 6: Uruchom test motywu — ma przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/shared/charts/nd-dark.theme.spec.ts`
Expected: PASS (2 specs).

- [ ] **Step 7: Napisz testy `ChartCardComponent`**

`src/app/shared/charts/chart-card.component.spec.ts`:

```ts
import { TestBed } from '@angular/core/testing';
import { ChartCardComponent } from './chart-card.component';
import { provideMotionStub } from '../motion/testing/motion-testing';
import { waitUntil } from './testing/wait-until';

const OPTIONS = {
	xAxis: { type: 'category', data: ['a', 'b'] },
	yAxis: { type: 'value' },
	series: [{ type: 'bar', data: [1, 2] }],
};

describe('ChartCardComponent', () => {
	function create(reduced: boolean) {
		TestBed.configureTestingModule({ imports: [ChartCardComponent], providers: [provideMotionStub(reduced)] });
		const fixture = TestBed.createComponent(ChartCardComponent);
		fixture.componentRef.setInput('options', OPTIONS);
		fixture.componentRef.setInput('title', 'Sprzedaż');
		fixture.componentRef.setInput('height', 200);
		document.body.appendChild(fixture.nativeElement);
		fixture.detectChanges();
		return fixture;
	}

	afterEach(() => document.querySelectorAll('app-chart-card').forEach((node) => node.remove()));

	it('renders the title and an accessible chart container with the given height', () => {
		const fixture = create(false);
		const el: HTMLElement = fixture.nativeElement;
		expect(el.querySelector('.chart-card__title')?.textContent).toBe('Sprzedaż');
		const chart = el.querySelector('.chart-card__chart') as HTMLElement;
		expect(chart.getAttribute('role')).toBe('img');
		expect(chart.getAttribute('aria-label')).toBe('Sprzedaż');
		expect(chart.style.height).toBe('200px');
	});

	it('initialises ECharts and draws a canvas', async () => {
		const fixture = create(false);
		await waitUntil(() => !!fixture.nativeElement.querySelector('canvas'));
		expect(fixture.nativeElement.querySelector('canvas')).toBeTruthy();
	});

	it('passes options through unchanged when motion is allowed', () => {
		const fixture = create(false);
		expect(fixture.componentInstance.effectiveOptions()).toBe(OPTIONS);
	});

	it('disables chart animation with reduced motion', () => {
		const fixture = create(true);
		expect(fixture.componentInstance.effectiveOptions()).toEqual({ ...OPTIONS, animation: false });
	});

	it('drops the card chrome in the bare variant', () => {
		const fixture = create(false);
		fixture.componentRef.setInput('variant', 'bare');
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelector('.chart-card--bare')).toBeTruthy();
	});
});
```

- [ ] **Step 8: Uruchom — ma nie przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/shared/charts/chart-card.component.spec.ts`
Expected: FAIL — „Cannot find module './chart-card.component'”.

- [ ] **Step 9: Zaimplementuj komponent**

`src/app/shared/charts/chart-card.component.ts`. Provider ECharts jest na poziomie komponentu (nie w `AppModule`), więc ECharts trafia tylko do chunków, które importują ten komponent:

```ts
import { Component, computed, inject, input, output } from '@angular/core';
import type { EChartsCoreOption } from 'echarts/core';
import type { ECElementEvent } from 'echarts';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
import { echarts } from './echarts-core';
import { ND_DARK_THEME_NAME } from './nd-dark.theme';
import { MotionPreferenceService } from '../motion/motion-preference.service';

@Component({
	selector: 'app-chart-card',
	standalone: true,
	imports: [NgxEchartsDirective],
	providers: [provideEchartsCore({ echarts })],
	template: `
		<section class="chart-card" [class.chart-card--bare]="variant() === 'bare'">
			@if (title()) {
				<h4 class="chart-card__title">{{ title() }}</h4>
			}
			<div
				class="chart-card__chart"
				echarts
				role="img"
				[attr.aria-label]="ariaLabel() || title()"
				[options]="effectiveOptions()"
				[theme]="theme"
				[autoResize]="true"
				[style.height.px]="height()"
				(chartClick)="chartClick.emit($event)"
			></div>
			<ng-content></ng-content>
		</section>
	`,
	styles: [
		`
			:host {
				display: block;
				min-width: 0;
			}
			.chart-card {
				height: 100%;
				padding: 1.25rem;
				background: rgba(255, 255, 255, 0.06);
				border: 1px solid rgba(255, 255, 255, 0.12);
				border-radius: 0.75rem;
				backdrop-filter: blur(16px);
				-webkit-backdrop-filter: blur(16px);
			}
			.chart-card--bare {
				padding: 0;
				background: none;
				border: 0;
				backdrop-filter: none;
				-webkit-backdrop-filter: none;
			}
			.chart-card__title {
				margin: 0 0 0.75rem;
				font-family: 'Kumbh Sans', sans-serif;
				color: #f5f3ff;
			}
			.chart-card__chart {
				width: 100%;
			}
		`,
	],
})
export class ChartCardComponent {
	readonly options = input.required<EChartsCoreOption>();
	readonly title = input('');
	readonly ariaLabel = input('');
	readonly height = input(320);
	readonly variant = input<'card' | 'bare'>('card');
	readonly chartClick = output<ECElementEvent>();

	readonly theme = ND_DARK_THEME_NAME;
	private readonly motion = inject(MotionPreferenceService);

	readonly effectiveOptions = computed<EChartsCoreOption>(() =>
		this.motion.reducedMotion() ? { ...this.options(), animation: false } : this.options(),
	);
}
```

- [ ] **Step 10: Uruchom — ma przejść; sprawdź build**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/shared/charts/chart-card.component.spec.ts`
Expected: PASS (5 specs).
Jeśli kompilacja zgłasza brak typu `ECElementEvent` w `echarts` 6, zaimportuj go z `echarts/types/dist/shared` albo zdefiniuj lokalnie `type ChartClickEvent = { name: string; data: unknown; dataIndex: number }` i użyj w `output<ChartClickEvent>()` — kolejne taski używają tylko `name` i `data`.
Run: `npx ng build`
Expected: build OK; initial total (gzip) bez zmian względem 117.76 kB (± 0.5 kB), bo nic jeszcze nie importuje `ChartCardComponent`.

- [ ] **Step 11: Checkpoint (bez commita)**

---

### Task 7: Generator danych demo — `demo-data.ts`

**Files:**

- Create: `src/app/pages/demo-page/demo-data.ts`
- Create: `src/app/pages/demo-page/demo-data.spec.ts`

**Interfaces:**

- Produces:
    - `type DemoRange = '7d' | '30d' | '12m'`
    - `type OrderStatus = 'new' | 'processing' | 'shipped' | 'delivered'`
    - `ORDER_STATUSES: readonly OrderStatus[]`, `STATUS_LABELS: Record<OrderStatus, string>`, `RANGE_LABELS: Record<DemoRange, string>`, `RECENT_ORDERS_COUNT = 40`
    - `interface TimePoint { label: string; orders: number; revenue: number }`
    - `interface InvoiceBucket { label: string; paid: number; pending: number; overdue: number }`
    - `interface StockItem { product: string; quantity: number; minimum: number }`
    - `interface DemoOrder { id: string; customer: string; timestamp: number; date: string; amount: number; status: OrderStatus }`
    - `interface DemoDataset { range: DemoRange; series: TimePoint[]; previous: { orders: number; revenue: number }; invoices: InvoiceBucket[]; stock: StockItem[]; orders: DemoOrder[] }`
    - `interface DemoKpis { revenue: number; orders: number; avgOrderValue: number; overdueInvoices: number; revenueChange: number; ordersChange: number; avgOrderValueChange: number }`
    - `mulberry32(seed: number): () => number`
    - `generateDataset(seed: number, range: DemoRange, today: Date): DemoDataset`
    - `nextLiveOrder(dataset: DemoDataset, rand: () => number): DemoDataset` (nie mutuje wejścia)
    - `computeKpis(dataset: DemoDataset): DemoKpis`
    - `countByStatus(orders: DemoOrder[]): Record<OrderStatus, number>`

- [ ] **Step 1: Napisz testy**

`src/app/pages/demo-page/demo-data.spec.ts`:

```ts
import {
	DemoDataset,
	ORDER_STATUSES,
	RECENT_ORDERS_COUNT,
	computeKpis,
	countByStatus,
	generateDataset,
	mulberry32,
	nextLiveOrder,
} from './demo-data';

const TODAY = new Date(2026, 9, 6, 12, 0, 0);

function expectInvoicesMatchOrders(dataset: DemoDataset): void {
	dataset.series.forEach((point, i) => {
		const bucket = dataset.invoices[i];
		expect(bucket.label).toBe(point.label);
		expect(bucket.paid + bucket.pending + bucket.overdue).toBe(point.orders);
		expect(bucket.paid).toBeGreaterThanOrEqual(0);
	});
}

describe('demo-data', () => {
	it('mulberry32 is deterministic and returns values in [0, 1)', () => {
		const a = mulberry32(42);
		const b = mulberry32(42);
		for (let i = 0; i < 100; i++) {
			const value = a();
			expect(value).toBe(b());
			expect(value).toBeGreaterThanOrEqual(0);
			expect(value).toBeLessThan(1);
		}
	});

	it('generates the same dataset for the same seed and a different one for another seed', () => {
		expect(generateDataset(1, '30d', TODAY)).toEqual(generateDataset(1, '30d', TODAY));
		expect(generateDataset(1, '30d', TODAY)).not.toEqual(generateDataset(2, '30d', TODAY));
	});

	it('creates one point per day or month depending on the range', () => {
		expect(generateDataset(1, '7d', TODAY).series.length).toBe(7);
		expect(generateDataset(1, '30d', TODAY).series.length).toBe(30);
		const year = generateDataset(1, '12m', TODAY);
		expect(year.series.length).toBe(12);
		expect(year.series[11].label).toBe('10.2026');
		expect(generateDataset(1, '7d', TODAY).series[6].label).toBe('06.10');
	});

	it('keeps invoices consistent with orders, values positive, 40 orders and 10 products', () => {
		for (const range of ['7d', '30d', '12m'] as const) {
			const dataset = generateDataset(7, range, TODAY);
			expectInvoicesMatchOrders(dataset);
			dataset.series.forEach((p) => {
				expect(p.orders).toBeGreaterThan(0);
				expect(p.revenue).toBeGreaterThan(0);
			});
			expect(dataset.orders.length).toBe(RECENT_ORDERS_COUNT);
			expect(dataset.stock.length).toBe(10);
		}
	});

	it('lists orders from newest to oldest', () => {
		const { orders } = generateDataset(3, '30d', TODAY);
		for (let i = 1; i < orders.length; i++) {
			expect(orders[i - 1].timestamp).toBeGreaterThan(orders[i].timestamp);
		}
	});

	it('has at least one product below its minimum stock for most seeds', () => {
		const withShortage = [1, 2, 3, 4, 5].filter((seed) =>
			generateDataset(seed, '30d', TODAY).stock.some((item) => item.quantity < item.minimum),
		);
		expect(withShortage.length).toBeGreaterThanOrEqual(3);
	});

	it('computes KPIs from the series and invoices', () => {
		const dataset = generateDataset(5, '30d', TODAY);
		const kpis = computeKpis(dataset);
		const orders = dataset.series.reduce((sum, p) => sum + p.orders, 0);
		const revenue = dataset.series.reduce((sum, p) => sum + p.revenue, 0);
		expect(kpis.orders).toBe(orders);
		expect(kpis.revenue).toBe(revenue);
		expect(kpis.avgOrderValue).toBe(Math.round(revenue / orders));
		expect(kpis.overdueInvoices).toBe(dataset.invoices.reduce((sum, b) => sum + b.overdue, 0));
		expect(kpis.ordersChange).toBe(Math.round(((orders - dataset.previous.orders) / dataset.previous.orders) * 1000) / 10);
	});

	it('counts statuses across all recent orders', () => {
		const counts = countByStatus(generateDataset(9, '30d', TODAY).orders);
		expect(ORDER_STATUSES.reduce((sum, s) => sum + counts[s], 0)).toBe(RECENT_ORDERS_COUNT);
	});

	it('nextLiveOrder adds a new order without mutating the input and keeps totals consistent', () => {
		const dataset = generateDataset(11, '7d', TODAY);
		const snapshot = JSON.parse(JSON.stringify(dataset));
		const next = nextLiveOrder(dataset, mulberry32(99));

		expect(dataset).toEqual(snapshot);
		expect(next.orders.length).toBe(RECENT_ORDERS_COUNT);
		expect(next.orders[0].status).toBe('new');
		expect(next.orders[0].timestamp).toBeGreaterThan(dataset.orders[0].timestamp);
		expect(next.orders[0].id).not.toBe(dataset.orders[0].id);
		expect(next.orders[1]).toEqual(dataset.orders[0]);
		expect(computeKpis(next).orders).toBe(computeKpis(dataset).orders + 1);
		expect(computeKpis(next).revenue).toBe(computeKpis(dataset).revenue + next.orders[0].amount);
		expectInvoicesMatchOrders(next);
	});
});
```

- [ ] **Step 2: Uruchom — ma nie przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/pages/demo-page/demo-data.spec.ts`
Expected: FAIL — „Cannot find module './demo-data'”.

- [ ] **Step 3: Zaimplementuj**

`src/app/pages/demo-page/demo-data.ts`:

```ts
export type DemoRange = '7d' | '30d' | '12m';
export type OrderStatus = 'new' | 'processing' | 'shipped' | 'delivered';

export const ORDER_STATUSES: readonly OrderStatus[] = ['new', 'processing', 'shipped', 'delivered'];
export const STATUS_LABELS: Record<OrderStatus, string> = {
	new: 'Nowe',
	processing: 'W realizacji',
	shipped: 'Wysłane',
	delivered: 'Dostarczone',
};
export const RANGE_LABELS: Record<DemoRange, string> = { '7d': '7 dni', '30d': '30 dni', '12m': '12 miesięcy' };
export const RECENT_ORDERS_COUNT = 40;

export interface TimePoint {
	label: string;
	orders: number;
	revenue: number;
}

export interface InvoiceBucket {
	label: string;
	paid: number;
	pending: number;
	overdue: number;
}

export interface StockItem {
	product: string;
	quantity: number;
	minimum: number;
}

export interface DemoOrder {
	id: string;
	customer: string;
	timestamp: number;
	date: string;
	amount: number;
	status: OrderStatus;
}

export interface DemoDataset {
	range: DemoRange;
	series: TimePoint[];
	previous: { orders: number; revenue: number };
	invoices: InvoiceBucket[];
	stock: StockItem[];
	orders: DemoOrder[];
}

export interface DemoKpis {
	revenue: number;
	orders: number;
	avgOrderValue: number;
	overdueInvoices: number;
	revenueChange: number;
	ordersChange: number;
	avgOrderValueChange: number;
}

// Fikcyjni klienci — celowo nie są to nazwy istniejących firm.
const CUSTOMERS = [
	'Alfa Sp. z o.o.',
	'Beta Serwis',
	'Gamma Trans',
	'Delta Budownictwo',
	'Sigma Handel',
	'Kappa Studio',
	'Lambda Med',
	'Theta Druk',
	'Zeta Instal',
	'Jota Meble',
];

const PRODUCTS = [
	'Karton 40×30',
	'Folia stretch',
	'Taśma pakowa',
	'Paleta EUR',
	'Etykiety A6',
	'Wypełniacz',
	'Koperta bąbelkowa',
	'Skaner ręczny',
	'Drukarka etykiet',
	'Rękawice robocze',
];

interface RangeConfig {
	points: number;
	unit: 'day' | 'month';
	baseOrders: number;
}

const RANGE_CONFIG: Record<DemoRange, RangeConfig> = {
	'7d': { points: 7, unit: 'day', baseOrders: 24 },
	'30d': { points: 30, unit: 'day', baseOrders: 24 },
	'12m': { points: 12, unit: 'month', baseOrders: 720 },
};

const HOUR_MS = 3_600_000;
const MINUTE_MS = 60_000;

export function mulberry32(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const pad = (value: number) => String(value).padStart(2, '0');
const between = (rand: () => number, min: number, max: number) => min + (max - min) * rand();
const intBetween = (rand: () => number, min: number, max: number) => Math.floor(between(rand, min, max + 1));
const pick = <T>(rand: () => number, items: readonly T[]): T => items[intBetween(rand, 0, items.length - 1)];

function pointDate(today: Date, unit: RangeConfig['unit'], offset: number): Date {
	return unit === 'day'
		? new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset)
		: new Date(today.getFullYear(), today.getMonth() - offset, 1);
}

function formatLabel(date: Date, unit: RangeConfig['unit']): string {
	return unit === 'day' ? `${pad(date.getDate())}.${pad(date.getMonth() + 1)}` : `${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
}

function formatDateTime(timestamp: number): string {
	const d = new Date(timestamp);
	return `${pad(d.getDate())}.${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function orderId(year: number, sequence: number): string {
	return `ZAM/${year}/${String(sequence).padStart(5, '0')}`;
}

function nextOrderId(id: string): string {
	const slash = id.lastIndexOf('/');
	const sequence = Number(id.slice(slash + 1)) + 1;
	return `${id.slice(0, slash + 1)}${String(sequence).padStart(5, '0')}`;
}

function pickStatus(age: number, rand: () => number): OrderStatus {
	const score = rand() * 0.35 + age * 0.75;
	if (score < 0.2) return 'new';
	if (score < 0.45) return 'processing';
	if (score < 0.7) return 'shipped';
	return 'delivered';
}

function sumSeries(series: TimePoint[]): { orders: number; revenue: number } {
	return series.reduce((sum, p) => ({ orders: sum.orders + p.orders, revenue: sum.revenue + p.revenue }), {
		orders: 0,
		revenue: 0,
	});
}

const pctChange = (current: number, previous: number) => (previous ? Math.round(((current - previous) / previous) * 1000) / 10 : 0);

export function generateDataset(seed: number, range: DemoRange, today: Date): DemoDataset {
	const rand = mulberry32(seed);
	const config = RANGE_CONFIG[range];
	const series: TimePoint[] = [];
	const invoices: InvoiceBucket[] = [];

	for (let offset = config.points - 1; offset >= 0; offset--) {
		const date = pointDate(today, config.unit, offset);
		const progress = (config.points - 1 - offset) / Math.max(1, config.points - 1);
		const weekend = config.unit === 'day' && (date.getDay() === 0 || date.getDay() === 6);
		const orders = Math.max(1, Math.round(config.baseOrders * (0.85 + 0.3 * progress) * (weekend ? 0.6 : 1) * between(rand, 0.8, 1.2)));
		const label = formatLabel(date, config.unit);
		series.push({ label, orders, revenue: Math.round(orders * between(rand, 180, 260)) });

		const overdue = Math.round(orders * (1 - progress) * between(rand, 0, 0.08));
		const pending = Math.round((orders - overdue) * (0.1 + 0.6 * progress) * between(rand, 0.7, 1));
		invoices.push({ label, paid: orders - overdue - pending, pending, overdue });
	}

	const totals = sumSeries(series);
	const previous = {
		orders: Math.round(totals.orders * between(rand, 0.82, 1.05)),
		revenue: Math.round(totals.revenue * between(rand, 0.8, 1.05)),
	};

	const stock = PRODUCTS.map((product) => {
		const minimum = intBetween(rand, 5, 20) * 10;
		return { product, minimum, quantity: Math.round(minimum * between(rand, 0.3, 2.5)) };
	});

	const firstSequence = intBetween(rand, 4000, 6000);
	const orders: DemoOrder[] = [];
	let timestamp = today.getTime();
	for (let i = 0; i < RECENT_ORDERS_COUNT; i++) {
		timestamp -= 2 * HOUR_MS + intBetween(rand, 0, 120) * MINUTE_MS;
		orders.push({
			id: orderId(today.getFullYear(), firstSequence - i),
			customer: pick(rand, CUSTOMERS),
			timestamp,
			date: formatDateTime(timestamp),
			amount: Math.round(between(rand, 80, 1200)),
			status: pickStatus(i / (RECENT_ORDERS_COUNT - 1), rand),
		});
	}

	return { range, series, previous, invoices, stock, orders };
}

export function nextLiveOrder(dataset: DemoDataset, rand: () => number): DemoDataset {
	const latest = dataset.orders[0];
	const timestamp = latest.timestamp + intBetween(rand, 1, 20) * MINUTE_MS;
	const order: DemoOrder = {
		id: nextOrderId(latest.id),
		customer: pick(rand, CUSTOMERS),
		timestamp,
		date: formatDateTime(timestamp),
		amount: Math.round(between(rand, 80, 1200)),
		status: 'new',
	};
	const last = dataset.series.length - 1;
	return {
		...dataset,
		series: dataset.series.map((p, i) => (i === last ? { ...p, orders: p.orders + 1, revenue: p.revenue + order.amount } : p)),
		invoices: dataset.invoices.map((b, i) => (i === last ? { ...b, pending: b.pending + 1 } : b)),
		orders: [order, ...dataset.orders].slice(0, RECENT_ORDERS_COUNT),
	};
}

export function computeKpis(dataset: DemoDataset): DemoKpis {
	const { orders, revenue } = sumSeries(dataset.series);
	const avg = orders ? revenue / orders : 0;
	const previousAvg = dataset.previous.orders ? dataset.previous.revenue / dataset.previous.orders : 0;
	return {
		revenue,
		orders,
		avgOrderValue: Math.round(avg),
		overdueInvoices: dataset.invoices.reduce((sum, b) => sum + b.overdue, 0),
		revenueChange: pctChange(revenue, dataset.previous.revenue),
		ordersChange: pctChange(orders, dataset.previous.orders),
		avgOrderValueChange: pctChange(avg, previousAvg),
	};
}

export function countByStatus(orders: DemoOrder[]): Record<OrderStatus, number> {
	const counts: Record<OrderStatus, number> = { new: 0, processing: 0, shipped: 0, delivered: 0 };
	orders.forEach((order) => counts[order.status]++);
	return counts;
}
```

- [ ] **Step 4: Uruchom — ma przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/pages/demo-page/demo-data.spec.ts`
Expected: PASS (9 specs).

- [ ] **Step 5: Checkpoint (bez commita)**

---

### Task 8: Opcje wykresów demo — `demo-chart-options.ts`

**Files:**

- Create: `src/app/pages/demo-page/demo-chart-options.ts`
- Create: `src/app/pages/demo-page/demo-chart-options.spec.ts`

**Interfaces:**

- Consumes: typy i stałe z `demo-data.ts` (Task 7); `ND_CHART_PALETTE`, `ND_CHART_ALERT`, `ND_CHART_TEXT` (Task 6)
- Produces:
    - `type OrderSortKey = 'date' | 'customer' | 'amount'`; `interface OrderSort { key: OrderSortKey; dir: 'asc' | 'desc' }`
    - `revenueOrdersOptions(series: TimePoint[], compact: boolean): EChartsCoreOption`
    - `statusOptions(counts: Record<OrderStatus, number>, active: OrderStatus | null): EChartsCoreOption` — elementy danych mają pole `status`
    - `invoicesOptions(buckets: InvoiceBucket[]): EChartsCoreOption`
    - `stockOptions(stock: StockItem[]): EChartsCoreOption`
    - `sparklineOptions(values: number[], color: string): EChartsCoreOption`
    - `filterOrders(orders: DemoOrder[], status: OrderStatus | null, sort: OrderSort, limit?: number): DemoOrder[]` (domyślnie 8)

- [ ] **Step 1: Napisz testy**

`src/app/pages/demo-page/demo-chart-options.spec.ts`:

```ts
import { DemoOrder, StockItem, generateDataset } from './demo-data';
import { filterOrders, invoicesOptions, revenueOrdersOptions, sparklineOptions, statusOptions, stockOptions } from './demo-chart-options';
import { ND_CHART_ALERT, ND_CHART_PALETTE } from '../../shared/charts/nd-dark.theme';

// Opcje ECharts są luźno typowane — w testach czytamy je jako any.
/* eslint-disable @typescript-eslint/no-explicit-any */
const TODAY = new Date(2026, 9, 6, 12, 0, 0);
const dataset = generateDataset(21, '30d', TODAY);

const order = (overrides: Partial<DemoOrder>): DemoOrder => ({
	id: 'ZAM/2026/00001',
	customer: 'Alfa Sp. z o.o.',
	timestamp: 0,
	date: '',
	amount: 100,
	status: 'new',
	...overrides,
});

describe('demo-chart-options', () => {
	it('revenueOrdersOptions plots orders as bars on the second axis and revenue as a line', () => {
		const o = revenueOrdersOptions(dataset.series, false) as any;
		expect(o.xAxis.data.length).toBe(30);
		expect(o.yAxis.length).toBe(2);
		const bar = o.series.find((s: any) => s.type === 'bar');
		const line = o.series.find((s: any) => s.type === 'line');
		expect(bar.yAxisIndex).toBe(1);
		expect(bar.data).toEqual(dataset.series.map((p) => p.orders));
		expect(line.data).toEqual(dataset.series.map((p) => p.revenue));
	});

	it('revenueOrdersOptions shows the zoom slider only on wide screens', () => {
		const wide = revenueOrdersOptions(dataset.series, false) as any;
		const compact = revenueOrdersOptions(dataset.series, true) as any;
		expect(wide.dataZoom.some((z: any) => z.type === 'slider')).toBeTrue();
		expect(compact.dataZoom.some((z: any) => z.type === 'slider')).toBeFalse();
	});

	it('statusOptions carries the status key and dims inactive slices', () => {
		const o = statusOptions({ new: 1, processing: 2, shipped: 3, delivered: 4 }, 'shipped') as any;
		const data = o.series[0].data;
		expect(data.map((d: any) => d.status)).toEqual(['new', 'processing', 'shipped', 'delivered']);
		expect(data.map((d: any) => d.value)).toEqual([1, 2, 3, 4]);
		expect(data[2].itemStyle.opacity).toBe(1);
		expect(data[0].itemStyle.opacity).toBeLessThan(1);
	});

	it('statusOptions shows all slices at full opacity without a filter', () => {
		const o = statusOptions({ new: 1, processing: 2, shipped: 3, delivered: 4 }, null) as any;
		o.series[0].data.forEach((d: any) => expect(d.itemStyle.opacity).toBe(1));
	});

	it('invoicesOptions stacks paid, pending and overdue per bucket', () => {
		const o = invoicesOptions(dataset.invoices) as any;
		expect(o.series.length).toBe(3);
		o.series.forEach((s: any) => expect(s.stack).toBe('invoices'));
		expect(o.series[2].data).toEqual(dataset.invoices.map((b) => b.overdue));
	});

	it('stockOptions highlights products below minimum and sorts the most critical first', () => {
		const stock: StockItem[] = [
			{ product: 'A', quantity: 300, minimum: 100 },
			{ product: 'B', quantity: 20, minimum: 100 },
		];
		const o = stockOptions(stock) as any;
		// Oś kategorii poziomych słupków rysuje się od dołu, więc najbardziej krytyczny produkt jest ostatni.
		expect(o.yAxis.data).toEqual(['A', 'B']);
		const quantities = o.series[0].data;
		expect(quantities[1].itemStyle.color).toBe(ND_CHART_ALERT);
		expect(quantities[0].itemStyle.color).toBe(ND_CHART_PALETTE[0]);
		expect(o.series[1].data).toEqual([100, 100]);
		expect(o.series[1].barGap).toBe('-100%');
	});

	it('sparklineOptions hides axes and tooltip', () => {
		const o = sparklineOptions([1, 2, 3], '#8b7bff') as any;
		expect(o.xAxis.show).toBeFalse();
		expect(o.yAxis.show).toBeFalse();
		expect(o.series[0].data).toEqual([1, 2, 3]);
	});

	it('filterOrders filters by status, sorts and limits', () => {
		const orders = [
			order({ id: '1', status: 'new', amount: 300, timestamp: 1 }),
			order({ id: '2', status: 'shipped', amount: 100, timestamp: 2 }),
			order({ id: '3', status: 'new', amount: 200, timestamp: 3 }),
		];
		expect(filterOrders(orders, 'new', { key: 'amount', dir: 'asc' }).map((o) => o.id)).toEqual(['3', '1']);
		expect(filterOrders(orders, null, { key: 'date', dir: 'desc' }).map((o) => o.id)).toEqual(['3', '2', '1']);
		expect(filterOrders(orders, null, { key: 'date', dir: 'desc' }, 2).length).toBe(2);
	});

	it('filterOrders returns an empty list when no order has the status', () => {
		expect(filterOrders([order({ status: 'new' })], 'delivered', { key: 'date', dir: 'desc' })).toEqual([]);
	});

	it('filterOrders does not mutate the input', () => {
		const orders = [order({ id: '1', timestamp: 1 }), order({ id: '2', timestamp: 2 })];
		filterOrders(orders, null, { key: 'date', dir: 'desc' });
		expect(orders.map((o) => o.id)).toEqual(['1', '2']);
	});
});
```

- [ ] **Step 2: Uruchom — ma nie przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/pages/demo-page/demo-chart-options.spec.ts`
Expected: FAIL — „Cannot find module './demo-chart-options'”.

- [ ] **Step 3: Zaimplementuj**

`src/app/pages/demo-page/demo-chart-options.ts`:

```ts
import type { EChartsCoreOption } from 'echarts/core';
import { ND_CHART_ALERT, ND_CHART_PALETTE, ND_CHART_TEXT } from '../../shared/charts/nd-dark.theme';
import { DemoOrder, InvoiceBucket, ORDER_STATUSES, OrderStatus, STATUS_LABELS, StockItem, TimePoint } from './demo-data';

export type OrderSortKey = 'date' | 'customer' | 'amount';

export interface OrderSort {
	key: OrderSortKey;
	dir: 'asc' | 'desc';
}

const formatThousands = (value: number) => (value >= 1000 ? `${Math.round(value / 1000)} tys.` : String(value));

export function revenueOrdersOptions(series: TimePoint[], compact: boolean): EChartsCoreOption {
	return {
		tooltip: { trigger: 'axis' },
		legend: { top: 0, data: ['Przychód', 'Zamówienia'] },
		grid: { left: 56, right: 44, top: 40, bottom: compact ? 24 : 64 },
		xAxis: { type: 'category', data: series.map((p) => p.label) },
		yAxis: [
			{ type: 'value', name: 'zł', axisLabel: { formatter: formatThousands } },
			{ type: 'value', name: 'szt.', splitLine: { show: false } },
		],
		dataZoom: compact ? [{ type: 'inside' }] : [{ type: 'inside' }, { type: 'slider', height: 18, bottom: 12 }],
		series: [
			{
				name: 'Zamówienia',
				type: 'bar',
				yAxisIndex: 1,
				barMaxWidth: 18,
				itemStyle: { color: ND_CHART_PALETTE[0], borderRadius: [4, 4, 0, 0] },
				data: series.map((p) => p.orders),
			},
			{
				name: 'Przychód',
				type: 'line',
				smooth: true,
				showSymbol: false,
				itemStyle: { color: ND_CHART_PALETTE[1] },
				areaStyle: { opacity: 0.15 },
				data: series.map((p) => p.revenue),
			},
		],
	};
}

export function statusOptions(counts: Record<OrderStatus, number>, active: OrderStatus | null): EChartsCoreOption {
	return {
		tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
		legend: { bottom: 0 },
		series: [
			{
				type: 'pie',
				radius: ['55%', '80%'],
				center: ['50%', '45%'],
				label: { show: false },
				emphasis: { label: { show: true, fontSize: 16, formatter: '{b}\n{c}' } },
				data: ORDER_STATUSES.map((status, i) => ({
					name: STATUS_LABELS[status],
					value: counts[status],
					status,
					itemStyle: { color: ND_CHART_PALETTE[i], opacity: active && active !== status ? 0.35 : 1 },
				})),
			},
		],
	};
}

export function invoicesOptions(buckets: InvoiceBucket[]): EChartsCoreOption {
	const bar = (name: string, color: string, data: number[]) => ({
		name,
		type: 'bar',
		stack: 'invoices',
		barMaxWidth: 18,
		itemStyle: { color },
		data,
	});
	return {
		tooltip: { trigger: 'axis' },
		legend: { top: 0 },
		grid: { left: 40, right: 16, top: 40, bottom: 24 },
		xAxis: { type: 'category', data: buckets.map((b) => b.label) },
		yAxis: { type: 'value' },
		series: [
			bar(
				'Opłacone',
				ND_CHART_PALETTE[2],
				buckets.map((b) => b.paid),
			),
			bar(
				'Oczekujące',
				ND_CHART_PALETTE[3],
				buckets.map((b) => b.pending),
			),
			bar(
				'Przeterminowane',
				ND_CHART_ALERT,
				buckets.map((b) => b.overdue),
			),
		],
	};
}

export function stockOptions(stock: StockItem[]): EChartsCoreOption {
	// Najbardziej krytyczne (najniższy stosunek stanu do minimum) na górze wykresu = na końcu osi kategorii.
	const sorted = [...stock].sort((a, b) => b.quantity / b.minimum - a.quantity / a.minimum);
	return {
		tooltip: {
			trigger: 'axis',
			formatter: (params: Array<{ dataIndex: number }>) => {
				const item = sorted[params[0].dataIndex];
				const shortage = item.minimum - item.quantity;
				return [
					item.product,
					`Stan: ${item.quantity} szt.`,
					`Minimum: ${item.minimum} szt.`,
					...(shortage > 0 ? [`Do zamówienia: ${shortage} szt.`] : []),
				].join('<br/>');
			},
		},
		legend: { top: 0, data: ['Stan', 'Stan minimalny'] },
		grid: { left: 120, right: 16, top: 36, bottom: 24 },
		xAxis: { type: 'value' },
		yAxis: { type: 'category', data: sorted.map((s) => s.product) },
		series: [
			{
				name: 'Stan',
				type: 'bar',
				barMaxWidth: 14,
				data: sorted.map((s) => ({
					value: s.quantity,
					itemStyle: { color: s.quantity < s.minimum ? ND_CHART_ALERT : ND_CHART_PALETTE[0] },
				})),
			},
			{
				name: 'Stan minimalny',
				type: 'bar',
				barGap: '-100%',
				barMaxWidth: 14,
				z: 3,
				itemStyle: { color: 'transparent', borderColor: ND_CHART_TEXT, borderType: 'dashed', borderWidth: 1 },
				data: sorted.map((s) => s.minimum),
			},
		],
	};
}

export function sparklineOptions(values: number[], color: string): EChartsCoreOption {
	return {
		grid: { left: 0, right: 0, top: 4, bottom: 4 },
		tooltip: { show: false },
		xAxis: { type: 'category', show: false, boundaryGap: false, data: values.map((_, i) => i) },
		yAxis: { type: 'value', show: false, scale: true },
		series: [
			{
				type: 'line',
				smooth: true,
				showSymbol: false,
				lineStyle: { width: 2, color },
				areaStyle: { color, opacity: 0.15 },
				data: values,
			},
		],
	};
}

export function filterOrders(orders: DemoOrder[], status: OrderStatus | null, sort: OrderSort, limit = 8): DemoOrder[] {
	const direction = sort.dir === 'asc' ? 1 : -1;
	const compare = (a: DemoOrder, b: DemoOrder): number => {
		switch (sort.key) {
			case 'amount':
				return (a.amount - b.amount) * direction;
			case 'customer':
				return a.customer.localeCompare(b.customer, 'pl') * direction;
			default:
				return (a.timestamp - b.timestamp) * direction;
		}
	};
	return orders
		.filter((o) => !status || o.status === status)
		.sort(compare)
		.slice(0, limit);
}
```

Uwaga: `.filter()` tworzy nową tablicę, więc `.sort()` nie mutuje wejścia.

- [ ] **Step 4: Uruchom — ma przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/pages/demo-page/demo-chart-options.spec.ts`
Expected: PASS (10 specs).

- [ ] **Step 5: Checkpoint (bez commita)**

---

### Task 9: Strona `/demo` + trasa + linki w nawigacji i stopce

**Files:**

- Create: `src/app/pages/demo-page/demo-page.component.ts`
- Create: `src/app/pages/demo-page/demo-page.component.html`
- Create: `src/app/pages/demo-page/demo-page.component.scss`
- Create: `src/app/pages/demo-page/demo-page.component.spec.ts`
- Modify: `src/app/app-routing.module.ts` (nowa trasa po `projects`)
- Modify: `src/app/shared/nav-bar/nav-bar.component.html` (nowy `<li>` przed „kontakt”)
- Modify: `src/app/shared/footer/footer.component.html` (nowy `<li>` po „Kontakt”)

**Interfaces:**

- Consumes: wszystko z Task 7 i 8; `ChartCardComponent`, `ND_CHART_PALETTE`, `ND_CHART_ALERT` (Task 6); `CountUpDirective` (Task 2); `RevealDirective` (Task 1); `MotionPreferenceService`, `provideMotionStub`, `installMockIntersectionObserver` (Task 1)
- Produces: `DemoPageComponent` (standalone, `selector: 'app-demo-page'`) z publicznymi: `range`, `seed`, `live`, `statusFilter`, `sort` (`WritableSignal`), `dataset` (`WritableSignal<DemoDataset>`, `linkedSignal`), `kpis`, `kpiTiles`, `visibleOrders`, `liveAvailable` (`Signal`), metody `setRange(range)`, `toggleLive()`, `randomize()`, `toggleStatus(status)`, `onStatusChartClick(event)`, `sortBy(key)`; stała `LIVE_INTERVAL_MS = 2000`.

- [ ] **Step 1: Napisz testy**

`src/app/pages/demo-page/demo-page.component.spec.ts`:

```ts
import { ComponentFixture, DeferBlockBehavior, DeferBlockState, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoPageComponent, LIVE_INTERVAL_MS } from './demo-page.component';
import { installMockIntersectionObserver, provideMotionStub } from '../../shared/motion/testing/motion-testing';

describe('DemoPageComponent', () => {
	let restore: () => void;
	let fixture: ComponentFixture<DemoPageComponent>;
	let component: DemoPageComponent;

	function setup(reduced = false): void {
		TestBed.configureTestingModule({
			imports: [DemoPageComponent],
			providers: [provideRouter([]), provideMotionStub(reduced)],
			deferBlockBehavior: DeferBlockBehavior.Manual,
		});
		fixture = TestBed.createComponent(DemoPageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	}

	async function renderCharts(): Promise<void> {
		const [block] = await fixture.getDeferBlocks();
		await block.render(DeferBlockState.Complete);
		fixture.detectChanges();
	}

	const el = () => fixture.nativeElement as HTMLElement;

	beforeEach(() => (restore = installMockIntersectionObserver()));
	afterEach(() => restore());

	describe('page', () => {
		beforeEach(() => setup());

		it('labels the data as sample data generated in the browser', () => {
			expect(el().querySelector('h1')?.textContent).toContain('Demo');
			expect(el().textContent).toContain('Dane przykładowe');
		});

		it('switches the range and regenerates the series', () => {
			const button = [...el().querySelectorAll<HTMLButtonElement>('.demo-controls__range button')].find(
				(b) => b.textContent?.trim() === '7 dni',
			)!;
			button.click();
			fixture.detectChanges();
			expect(component.range()).toBe('7d');
			expect(component.dataset().series.length).toBe(7);
			expect(button.getAttribute('aria-pressed')).toBe('true');
		});

		it('randomize changes the seed and clears the status filter', () => {
			const seed = component.seed();
			component.toggleStatus('new');
			component.randomize();
			expect(component.seed()).not.toBe(seed);
			expect(component.statusFilter()).toBeNull();
		});

		it('clicking the same status twice clears the filter', () => {
			component.toggleStatus('shipped');
			expect(component.statusFilter()).toBe('shipped');
			component.toggleStatus('shipped');
			expect(component.statusFilter()).toBeNull();
		});

		it('maps a donut click to the status filter', () => {
			component.onStatusChartClick({ data: { status: 'delivered' } } as never);
			expect(component.statusFilter()).toBe('delivered');
		});
	});

	describe('charts and table', () => {
		beforeEach(async () => {
			setup();
			await renderCharts();
		});

		it('renders KPI tiles, chart cards and 8 table rows', () => {
			expect(el().querySelectorAll('.kpi').length).toBe(4);
			expect(el().querySelectorAll('app-chart-card').length).toBeGreaterThanOrEqual(8);
			expect(el().querySelectorAll('.orders-table tbody tr').length).toBe(8);
		});

		it('filters the table with the keyboard-accessible status buttons', () => {
			const button = [...el().querySelectorAll<HTMLButtonElement>('.status-filter button')].find((b) =>
				b.textContent?.includes('Dostarczone'),
			)!;
			button.click();
			fixture.detectChanges();
			expect(button.getAttribute('aria-pressed')).toBe('true');
			el()
				.querySelectorAll('.orders-table tbody .badge')
				.forEach((badge) => expect(badge.textContent?.trim()).toBe('Dostarczone'));
		});

		it('shows a message when no order has the selected status', () => {
			const dataset = component.dataset();
			component.dataset.set({ ...dataset, orders: dataset.orders.map((o) => ({ ...o, status: 'delivered' as const })) });
			component.toggleStatus('new');
			fixture.detectChanges();
			expect(el().querySelector('.orders-table__empty')?.textContent).toContain('Brak zamówień o tym statusie');
		});

		it('sorts the table by amount when the column header is clicked', () => {
			const header = el().querySelector<HTMLButtonElement>('[data-sort="amount"]')!;
			header.click();
			fixture.detectChanges();
			const amounts = component.visibleOrders().map((o) => o.amount);
			expect(amounts).toEqual([...amounts].sort((a, b) => b - a));
		});
	});

	describe('live mode', () => {
		it('adds an order every interval while on and stops when switched off', fakeAsync(() => {
			setup();
			const before = component.kpis().orders;
			component.toggleLive();
			fixture.detectChanges();
			tick(LIVE_INTERVAL_MS);
			expect(component.kpis().orders).toBe(before + 1);

			component.toggleLive();
			fixture.detectChanges();
			tick(LIVE_INTERVAL_MS * 3);
			expect(component.kpis().orders).toBe(before + 1);
		}));

		it('does not add orders while the tab is hidden', fakeAsync(() => {
			setup();
			spyOnProperty(document, 'hidden').and.returnValue(true);
			const before = component.kpis().orders;
			component.toggleLive();
			fixture.detectChanges();
			tick(LIVE_INTERVAL_MS * 2);
			expect(component.kpis().orders).toBe(before);
			component.toggleLive();
			fixture.detectChanges();
		}));

		it('stops the interval when the page is destroyed', fakeAsync(() => {
			setup();
			component.toggleLive();
			fixture.detectChanges();
			tick(LIVE_INTERVAL_MS);
			fixture.destroy();
			// fakeAsync zgłosi błąd, jeśli interwał nadal by działał.
		}));

		it('is unavailable with reduced motion', fakeAsync(() => {
			setup(true);
			expect(component.liveAvailable()).toBeFalse();
			const before = component.kpis().orders;
			component.toggleLive();
			fixture.detectChanges();
			tick(LIVE_INTERVAL_MS * 2);
			expect(component.kpis().orders).toBe(before);
			expect(el().querySelector<HTMLButtonElement>('.demo-controls__live')?.disabled).toBeTrue();
		}));
	});
});
```

- [ ] **Step 2: Uruchom — ma nie przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/pages/demo-page/demo-page.component.spec.ts`
Expected: FAIL — „Cannot find module './demo-page.component'”.

- [ ] **Step 3: Zaimplementuj komponent**

`src/app/pages/demo-page/demo-page.component.ts`:

```ts
import { Component, DestroyRef, computed, effect, inject, linkedSignal, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription, filter, interval } from 'rxjs';
import type { EChartsCoreOption } from 'echarts/core';
import { ChartCardComponent } from '../../shared/charts/chart-card.component';
import { ND_CHART_ALERT, ND_CHART_PALETTE } from '../../shared/charts/nd-dark.theme';
import { CountUpDirective } from '../../shared/motion/count-up.directive';
import { RevealDirective } from '../../shared/motion/reveal.directive';
import { MotionPreferenceService } from '../../shared/motion/motion-preference.service';
import {
	DemoRange,
	ORDER_STATUSES,
	OrderStatus,
	RANGE_LABELS,
	STATUS_LABELS,
	computeKpis,
	countByStatus,
	generateDataset,
	nextLiveOrder,
} from './demo-data';
import {
	OrderSort,
	OrderSortKey,
	filterOrders,
	invoicesOptions,
	revenueOrdersOptions,
	sparklineOptions,
	statusOptions,
	stockOptions,
} from './demo-chart-options';

export const LIVE_INTERVAL_MS = 2000;
const INITIAL_SEED = 20261006;

interface KpiTile {
	label: string;
	value: number;
	suffix: string;
	change: number | null;
	spark: EChartsCoreOption;
}

@Component({
	selector: 'app-demo-page',
	standalone: true,
	imports: [ChartCardComponent, CountUpDirective, RevealDirective, RouterLink],
	templateUrl: './demo-page.component.html',
	styleUrls: ['./demo-page.component.scss'],
})
export class DemoPageComponent {
	readonly ranges: DemoRange[] = ['7d', '30d', '12m'];
	readonly rangeLabels = RANGE_LABELS;
	readonly statuses = ORDER_STATUSES;
	readonly statusLabels = STATUS_LABELS;

	private readonly motion = inject(MotionPreferenceService);
	private readonly today = new Date();
	private readonly narrowQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(max-width: 639px)') : null;

	readonly range = signal<DemoRange>('30d');
	readonly seed = signal(INITIAL_SEED);
	readonly live = signal(false);
	readonly statusFilter = signal<OrderStatus | null>(null);
	readonly sort = signal<OrderSort>({ key: 'date', dir: 'desc' });
	readonly compact = signal(this.narrowQuery?.matches ?? false);
	readonly liveAvailable = computed(() => !this.motion.reducedMotion());

	readonly dataset = linkedSignal(() => generateDataset(this.seed(), this.range(), this.today));
	readonly kpis = computed(() => computeKpis(this.dataset()));
	readonly statusCounts = computed(() => countByStatus(this.dataset().orders));
	readonly visibleOrders = computed(() => filterOrders(this.dataset().orders, this.statusFilter(), this.sort()));

	readonly revenueChart = computed(() => revenueOrdersOptions(this.dataset().series, this.compact()));
	readonly statusChart = computed(() => statusOptions(this.statusCounts(), this.statusFilter()));
	readonly invoicesChart = computed(() => invoicesOptions(this.dataset().invoices));
	readonly stockChart = computed(() => stockOptions(this.dataset().stock));

	readonly kpiTiles = computed<KpiTile[]>(() => {
		const k = this.kpis();
		const { series, invoices } = this.dataset();
		return [
			{
				label: 'Przychód',
				value: k.revenue,
				suffix: ' zł',
				change: k.revenueChange,
				spark: sparklineOptions(
					series.map((p) => p.revenue),
					ND_CHART_PALETTE[1],
				),
			},
			{
				label: 'Zamówienia',
				value: k.orders,
				suffix: '',
				change: k.ordersChange,
				spark: sparklineOptions(
					series.map((p) => p.orders),
					ND_CHART_PALETTE[0],
				),
			},
			{
				label: 'Średnia wartość zamówienia',
				value: k.avgOrderValue,
				suffix: ' zł',
				change: k.avgOrderValueChange,
				spark: sparklineOptions(
					series.map((p) => Math.round(p.revenue / p.orders)),
					ND_CHART_PALETTE[4],
				),
			},
			{
				label: 'Przeterminowane faktury',
				value: k.overdueInvoices,
				suffix: '',
				change: null,
				spark: sparklineOptions(
					invoices.map((b) => b.overdue),
					ND_CHART_ALERT,
				),
			},
		];
	});

	constructor() {
		const destroyRef = inject(DestroyRef);
		let liveSubscription: Subscription | null = null;

		effect(() => {
			const running = this.live() && this.liveAvailable();
			untracked(() => {
				liveSubscription?.unsubscribe();
				liveSubscription = running
					? interval(LIVE_INTERVAL_MS)
							.pipe(filter(() => !document.hidden))
							.subscribe(() => this.dataset.update((d) => nextLiveOrder(d, Math.random)))
					: null;
			});
		});

		const onNarrowChange = (event: MediaQueryListEvent) => this.compact.set(event.matches);
		this.narrowQuery?.addEventListener('change', onNarrowChange);

		destroyRef.onDestroy(() => {
			liveSubscription?.unsubscribe();
			this.narrowQuery?.removeEventListener('change', onNarrowChange);
		});
	}

	setRange(range: DemoRange): void {
		this.range.set(range);
	}

	toggleLive(): void {
		if (this.liveAvailable()) {
			this.live.update((on) => !on);
		}
	}

	randomize(): void {
		this.seed.set(Math.floor(Math.random() * 1_000_000_000));
		this.statusFilter.set(null);
	}

	toggleStatus(status: OrderStatus): void {
		this.statusFilter.update((current) => (current === status ? null : status));
	}

	onStatusChartClick(event: { data?: unknown }): void {
		const status = (event.data as { status?: OrderStatus } | undefined)?.status;
		if (status) {
			this.toggleStatus(status);
		}
	}

	sortBy(key: OrderSortKey): void {
		this.sort.update((current) => ({
			key,
			dir: current.key === key && current.dir === 'desc' ? 'asc' : 'desc',
		}));
	}

	reload(): void {
		window.location.reload();
	}
}
```

Uwaga: test „tab hidden” w trybie `untracked` – `document.hidden` czytane przy każdym ticku, więc spy działa. Test „does not add orders while hidden” na końcu wyłącza live, żeby fakeAsync nie zgłaszał aktywnego interwału.

`src/app/pages/demo-page/demo-page.component.html`:

```html
<div class="page-wrapper">
	<div class="demo-page">
		<header class="demo-page__header" appReveal>
			<span class="demo-page__badge">Dane przykładowe, generowane w Twojej przeglądarce</span>
			<h1>Demo: panel zarządzania firmą</h1>
			<p>
				Tak może wyglądać aplikacja dla Twojej firmy: zamówienia, faktury i magazyn w jednym miejscu, z filtrami i danymi
				odświeżanymi na żywo. <a routerLink="/contact">Porozmawiajmy o Twoim projekcie</a>.
			</p>
		</header>

		<div class="demo-controls" role="toolbar" aria-label="Ustawienia panelu">
			<div class="demo-controls__range" role="group" aria-label="Zakres danych">
				@for (r of ranges; track r) {
				<button type="button" [class.is-active]="range() === r" [attr.aria-pressed]="range() === r" (click)="setRange(r)">
					{{ rangeLabels[r] }}
				</button>
				}
			</div>
			<button
				type="button"
				class="demo-controls__live"
				[class.is-active]="live()"
				[attr.aria-pressed]="live()"
				[disabled]="!liveAvailable()"
				[title]="liveAvailable() ? '' : 'Wyłączone — w systemie włączono ograniczenie ruchu'"
				(click)="toggleLive()"
			>
				<span class="demo-controls__dot" aria-hidden="true"></span> Na żywo
			</button>
			<button type="button" class="demo-controls__random" (click)="randomize()">
				<i class="pi pi-refresh" aria-hidden="true"></i> Losuj nowe dane
			</button>
		</div>

		@defer (on immediate) {
		<div class="kpis">
			@for (tile of kpiTiles(); track tile.label) {
			<div class="kpi">
				<span class="kpi__label">{{ tile.label }}</span>
				<span class="kpi__value" [appCountUp]="tile.value" [countUpSuffix]="tile.suffix" [countUpDuration]="600"></span>
				@if (tile.change !== null) {
				<span class="kpi__change" [class.kpi__change--down]="tile.change < 0">
					{{ tile.change > 0 ? '+' : '' }}{{ tile.change }}% vs poprzedni okres
				</span>
				}
				<app-chart-card variant="bare" [options]="tile.spark" [height]="48" [ariaLabel]="'Trend: ' + tile.label"></app-chart-card>
			</div>
			}
		</div>

		<div class="demo-grid">
			<app-chart-card
				class="demo-grid__wide"
				title="Zamówienia i przychód"
				ariaLabel="Wykres zamówień (słupki) i przychodu (linia) w wybranym okresie"
				[options]="revenueChart()"
				[height]="340"
			></app-chart-card>

			<app-chart-card
				title="Status ostatnich 40 zamówień"
				ariaLabel="Wykres pierścieniowy statusów zamówień"
				[options]="statusChart()"
				[height]="280"
				(chartClick)="onStatusChartClick($event)"
			>
				<div class="status-filter" role="group" aria-label="Filtruj tabelę po statusie">
					@for (s of statuses; track s) {
					<button
						type="button"
						[class.is-active]="statusFilter() === s"
						[attr.aria-pressed]="statusFilter() === s"
						(click)="toggleStatus(s)"
					>
						{{ statusLabels[s] }} ({{ statusCounts()[s] }})
					</button>
					}
				</div>
			</app-chart-card>

			<app-chart-card
				title="Faktury"
				ariaLabel="Słupki skumulowane: faktury opłacone, oczekujące i przeterminowane"
				[options]="invoicesChart()"
				[height]="300"
			></app-chart-card>

			<app-chart-card
				title="Stany magazynowe"
				ariaLabel="Poziome słupki stanów magazynowych z zaznaczonym stanem minimalnym"
				[options]="stockChart()"
				[height]="360"
			></app-chart-card>

			<section class="orders-table demo-grid__full" aria-labelledby="orders-title">
				<h4 id="orders-title">
					Ostatnie zamówienia @if (statusFilter(); as s) {
					<span class="orders-table__filter">— {{ statusLabels[s] }}</span>
					}
				</h4>
				<div class="orders-table__scroll">
					<table>
						<thead>
							<tr>
								<th scope="col">Numer</th>
								<th scope="col"><button type="button" data-sort="customer" (click)="sortBy('customer')">Klient</button></th>
								<th scope="col"><button type="button" data-sort="date" (click)="sortBy('date')">Data</button></th>
								<th scope="col" class="num">
									<button type="button" data-sort="amount" (click)="sortBy('amount')">Kwota</button>
								</th>
								<th scope="col">Status</th>
							</tr>
						</thead>
						<tbody>
							@for (order of visibleOrders(); track order.id) {
							<tr>
								<td>{{ order.id }}</td>
								<td>{{ order.customer }}</td>
								<td>{{ order.date }}</td>
								<td class="num">{{ order.amount }} zł</td>
								<td><span class="badge badge--{{ order.status }}">{{ statusLabels[order.status] }}</span></td>
							</tr>
							} @empty {
							<tr>
								<td colspan="5" class="orders-table__empty">Brak zamówień o tym statusie.</td>
							</tr>
							}
						</tbody>
					</table>
				</div>
			</section>
		</div>
		} @placeholder {
		<div class="demo-skeleton" aria-hidden="true"></div>
		} @loading (minimum 200ms) {
		<div class="demo-skeleton" aria-busy="true"></div>
		} @error {
		<div class="demo-error" role="alert">
			<p>Nie udało się załadować wykresów. Sprawdź połączenie z internetem.</p>
			<button type="button" (click)="reload()">Spróbuj ponownie</button>
		</div>
		}
	</div>
</div>
```

`src/app/pages/demo-page/demo-page.component.scss` (musi zostać < 8 kB):

```scss
@use '../../../assets/styles/variables' as *;
@use '../../../assets/styles/mixins' as *;
@use 'sass:map';

.demo-page {
	background: $darkMeshGradient;
	color: $textOnDark;
	padding: 2rem 5% 4rem;
	border-radius: $ownRadius;

	&__header {
		max-width: 760px;

		h1 {
			font-family: $headingFont;
			font-size: $m-fz;
			margin: 0.75rem 0;
		}

		p {
			color: $textOnDarkMuted;
			line-height: 1.7;
		}

		a {
			color: #ff6fc9;
			text-decoration: underline;
		}
	}

	&__badge {
		display: inline-block;
		padding: 0.25rem 0.75rem;
		border: 1px solid $glassBorder;
		border-radius: 999px;
		font-family: $codeAccentFont;
		font-size: 0.8rem;
		color: $textOnDarkMuted;
	}
}

%control-button {
	min-height: 44px;
	padding: 0.5rem 1rem;
	border: 1px solid $glassBorder;
	border-radius: 999px;
	background: $glassBg;
	color: $textOnDark;
	font: inherit;
	cursor: pointer;

	&.is-active {
		background: $accentGradient;
		color: $darkBg;
		border-color: transparent;
	}

	&:focus-visible {
		outline: 2px solid #ff6fc9;
		outline-offset: 2px;
	}

	&:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
}

.demo-controls {
	display: flex;
	flex-wrap: wrap;
	gap: 0.75rem;
	margin: 1.5rem 0;

	&__range {
		display: flex;
		gap: 0.5rem;
	}

	button {
		@extend %control-button;
	}

	&__dot {
		display: inline-block;
		width: 8px;
		height: 8px;
		margin-right: 0.25rem;
		border-radius: 50%;
		background: $textOnDarkMuted;
	}

	&__live.is-active &__dot {
		background: #4fd1c5;
		box-shadow: 0 0 8px #4fd1c5;
	}
}

.kpis {
	display: grid;
	grid-template-columns: 1fr;
	gap: 1rem;
	margin-bottom: 1rem;
}

.kpi {
	@include glass-panel;
	display: flex;
	flex-direction: column;
	gap: 0.25rem;
	padding: 1rem 1.25rem;

	&__label {
		color: $textOnDarkMuted;
		font-size: 0.9rem;
	}

	&__value {
		font-family: $headingFont;
		font-size: $l-fz;
		font-weight: 700;
	}

	&__change {
		font-size: 0.85rem;
		color: #4fd1c5;

		&--down {
			color: #ff6fc9;
		}
	}
}

.demo-grid {
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	gap: 1rem;
}

.status-filter {
	display: flex;
	flex-wrap: wrap;
	gap: 0.5rem;
	margin-top: 0.75rem;

	button {
		@extend %control-button;
		min-height: 36px;
		padding: 0.25rem 0.75rem;
		font-size: 0.85rem;
	}
}

.orders-table {
	@include glass-panel;
	padding: 1.25rem;

	h4 {
		font-family: $headingFont;
		margin: 0 0 0.75rem;
	}

	&__filter {
		color: #ff6fc9;
		font-weight: 400;
	}

	&__scroll {
		overflow-x: auto;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.9rem;
	}

	th,
	td {
		padding: 0.6rem 0.5rem;
		text-align: left;
		border-bottom: 1px solid $glassBorder;
		white-space: nowrap;
	}

	th button {
		background: none;
		border: 0;
		padding: 0;
		color: $textOnDarkMuted;
		font: inherit;
		cursor: pointer;
		text-decoration: underline dotted;
	}

	.num {
		text-align: right;
	}

	&__empty {
		text-align: center;
		color: $textOnDarkMuted;
	}
}

.badge {
	padding: 0.15rem 0.6rem;
	border-radius: 999px;
	font-size: 0.8rem;
	color: $darkBg;

	&--new {
		background: #8b7bff;
	}
	&--processing {
		background: #ff6fc9;
	}
	&--shipped {
		background: #4fd1c5;
	}
	&--delivered {
		background: #f6c453;
	}
}

.demo-skeleton {
	@include glass-panel;
	min-height: 900px;
}

.demo-error {
	@include glass-panel;
	padding: 2rem;
	text-align: center;

	button {
		@extend %control-button;
		margin-top: 1rem;
	}
}

@media screen and (min-width: map.get($break-points, small)) {
	.kpis {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.demo-grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));

		&__wide,
		&__full {
			grid-column: 1 / -1;
		}
	}
}

@media screen and (min-width: map.get($break-points, large)) {
	.demo-page__header h1 {
		font-size: $x-fz;
	}

	.kpis {
		grid-template-columns: repeat(4, minmax(0, 1fr));
	}

	.demo-grid {
		grid-template-columns: repeat(3, minmax(0, 1fr));

		&__wide {
			grid-column: span 2;
		}
	}
}
```

Kolory badge statusów odpowiadają kolejności `ND_CHART_PALETTE[0..3]` po walidacji z Task 6 — jeśli paleta się zmieniła, zaktualizuj te 4 wartości.

- [ ] **Step 4: Dodaj trasę i linki**

`src/app/app-routing.module.ts` — w tablicy `routes` po obiekcie `projects`:

```ts
	{
		path: 'demo',
		loadComponent: () => import('./pages/demo-page/demo-page.component').then((m) => m.DemoPageComponent),
	},
```

`src/app/shared/nav-bar/nav-bar.component.html` — przed `<li class="ml-4 log-out">`:

```html
<li class="ml-4">
	<a routerLink="demo" routerLinkActive="router-link-active" (click)="toggleMenu()">demo</a>
</li>
```

`src/app/shared/footer/footer.component.html` — po `<li ...><a routerLink="/contact">Kontakt</a></li>`:

```html
<li style="cursor: pointer"><a routerLink="/demo">Demo</a></li>
```

- [ ] **Step 5: Uruchom testy strony i całą suitę**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/pages/demo-page/demo-page.component.spec.ts`
Expected: PASS (13 specs).
Run: pełna suita.
Expected: tylko znany błąd testimonial.

- [ ] **Step 6: Sprawdź build i podział chunków**

Run: `npx ng build 2>&1 | grep -E "Initial total|demo-page|WARNING.*demo|ERROR"`
Expected: `Initial total` (gzip) ≤ 132.76 kB; w sekcji „Lazy chunk files” jest chunk `demo-page-component`; brak błędu budżetu stylów dla `demo-page.component.scss`.

- [ ] **Step 7: Checkpoint (bez commita)**

---

### Task 10: Dane „o firmie” — `industries.ts`, pomiar Lighthouse, `lighthouse.ts` (z bramką użytkownika)

**Files:**

- Create: `src/assets/content/stats/industries.ts`
- Create: `src/assets/content/stats/industries.spec.ts`
- Create: `scripts/measure-lighthouse.mjs`
- Create: `src/assets/content/stats/lighthouse.ts`

**Interfaces:**

- Consumes: `projectsItems` z `src/assets/content/projects/project-content.ts`
- Produces:
    - `interface IndustryProject { id: string; label: string }` (`id` = `ProjectItem.name`)
    - `interface IndustryGroup { name: string; projects: IndustryProject[] }`
    - `industries: IndustryGroup[]`
    - `interface LighthouseScores { performance: number; accessibility: number; bestPractices: number; seo: number }`
    - `interface LighthouseSite extends LighthouseScores { name: string; url: string }`
    - `interface LighthouseReport { tool: string; measuredAt: string; strategy: 'mobile'; sites: LighthouseSite[] }`
    - `lighthouseReport: LighthouseReport`

- [ ] **Step 1: Napisz test pokrycia branż**

`src/assets/content/stats/industries.spec.ts`:

```ts
import { industries } from './industries';
import { projectsItems } from '../projects/project-content';

describe('industries', () => {
	it('assigns every project exactly once and references no unknown projects', () => {
		const assigned = industries.flatMap((group) => group.projects.map((p) => p.id));
		const projectNames = projectsItems.map((p) => p.name);
		expect([...assigned].sort()).toEqual([...projectNames].sort());
		expect(new Set(assigned).size).toBe(assigned.length);
	});

	it('has six non-empty industries with human-readable labels', () => {
		expect(industries.length).toBe(6);
		industries.forEach((group) => {
			expect(group.projects.length).toBeGreaterThan(0);
			group.projects.forEach((p) => expect(p.label.length).toBeGreaterThan(0));
		});
	});
});
```

- [ ] **Step 2: Uruchom — ma nie przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/assets/content/stats/industries.spec.ts`
Expected: FAIL — „Cannot find module './industries'”.

- [ ] **Step 3: Zaimplementuj `industries.ts`**

```ts
export interface IndustryProject {
	/** Odpowiada `ProjectItem.name` w project-content.ts */
	id: string;
	label: string;
}

export interface IndustryGroup {
	name: string;
	projects: IndustryProject[];
}

export const industries: IndustryGroup[] = [
	{
		name: 'Edukacja i sport',
		projects: [
			{ id: 'Olimpijczyk', label: 'Stowarzyszenie Olimpijczyk Proszówki' },
			{ id: 'Kinder', label: 'Przedszkole Mokrzyska' },
			{ id: 'Zawody', label: 'Zawody sportowe' },
		],
	},
	{
		name: 'Usługi dla firm',
		projects: [
			{ id: 'Mawex', label: 'Mawex — biuro rachunkowe' },
			{ id: 'Marbud', label: 'Marbud' },
		],
	},
	{
		name: 'Logistyka i transport',
		projects: [
			{ id: 'Tlog', label: 'Twoja Logistyka' },
			{ id: 'Omega', label: 'OMEGA Dulowski' },
		],
	},
	{
		name: 'Organizacje i parafie',
		projects: [{ id: 'Parish', label: 'Parafia Mokrzyska' }],
	},
	{
		name: 'Aplikacje biznesowe',
		projects: [
			{ id: 'Orders', label: 'System zamówień' },
			{ id: 'Invoices', label: 'System faktur' },
			{ id: 'Wareh', label: 'System magazynowy' },
			{ id: 'Charts', label: 'Panel raportowy' },
		],
	},
	{
		name: 'Własne produkty i AI',
		projects: [
			{ id: 'PostAI', label: 'PostAI' },
			{ id: 'OldNd', label: 'Poprzednia strona ND' },
		],
	},
];
```

- [ ] **Step 4: Uruchom — ma przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/assets/content/stats/industries.spec.ts`
Expected: PASS (2 specs).

- [ ] **Step 5: Napisz skrypt pomiaru**

`scripts/measure-lighthouse.mjs`:

```js
// Mierzy realizacje ND Lighthouse'em (mobile) i wypisuje medianę z RUNS przebiegów jako JSON.
// Użycie: RUNS=3 node scripts/measure-lighthouse.mjs > lighthouse-results.json
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SITES = [
	{ name: 'Stowarzyszenie Olimpijczyk', url: 'https://www.olimpijczyk-proszowki.pl/' },
	{ name: 'Przedszkole Mokrzyska', url: 'https://www.przedszkolemokrzyska.pl/' },
	{ name: 'Mawex', url: 'https://www.mawex-biuro.pl/' },
	{ name: 'OMEGA Dulowski', url: 'https://omega-dulowski.ovh/' },
	{ name: 'Parafia Mokrzyska', url: 'https://parafiamokrzyska.pl/' },
	{ name: 'Twoja Logistyka', url: 'https://www.twojalogistyka.com.pl/' },
	{ name: 'PostAI', url: 'https://www.developerweb.pl/' },
	{ name: 'Zawody sportowe', url: 'https://www.zawody.developerweb.pl/#/' },
];
const CATEGORIES = { performance: 'performance', accessibility: 'accessibility', bestPractices: 'best-practices', seo: 'seo' };
const RUNS = Number(process.env.RUNS ?? 3);
const dir = mkdtempSync(join(tmpdir(), 'nd-lighthouse-'));
const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

const results = [];
for (const site of SITES) {
	const runs = [];
	for (let i = 0; i < RUNS; i++) {
		const output = join(dir, `${results.length}-${i}.json`);
		try {
			execFileSync(
				'npx',
				[
					'--yes',
					'lighthouse@13',
					site.url,
					'--quiet',
					'--output=json',
					`--output-path=${output}`,
					'--chrome-flags=--headless=new --no-sandbox',
				],
				{ stdio: 'ignore', env: { ...process.env, CHROME_PATH: process.env.CHROME_PATH ?? '/usr/bin/google-chrome' } },
			);
			const report = JSON.parse(readFileSync(output, 'utf8'));
			const scores = Object.fromEntries(Object.entries(CATEGORIES).map(([key, id]) => [key, report.categories[id]?.score]));
			if (Object.values(scores).some((score) => typeof score !== 'number')) {
				throw new Error('missing category score');
			}
			runs.push(Object.fromEntries(Object.entries(scores).map(([key, score]) => [key, Math.round(score * 100)])));
		} catch (error) {
			console.error(`! ${site.name} — przebieg ${i + 1} nieudany: ${error.message}`);
		}
	}
	if (!runs.length) {
		console.error(`! ${site.name} — brak udanych przebiegów, pominięto`);
		continue;
	}
	results.push({
		...site,
		...Object.fromEntries(Object.keys(CATEGORIES).map((key) => [key, median(runs.map((run) => run[key]))])),
	});
	console.error(`✓ ${site.name}`);
}

console.log(JSON.stringify({ tool: 'Lighthouse 13', strategy: 'mobile', runs: RUNS, sites: results }, null, '\t'));
```

- [ ] **Step 6: Uruchom pomiar (w tle, ok. 10–15 min)**

Run (w tle): `RUNS=3 node scripts/measure-lighthouse.mjs > /tmp/claude-1000/-c-Users-matra-CODE-nd-soft-website/c93249f9-c5b4-4be3-a239-732d1a7a68ef/scratchpad/lighthouse-results.json`
Expected: na stderr `✓` dla każdej strony; plik z wynikami. Jeśli strona jest blokowana przez firewall (HTTP 403 w odpowiedzi), poproś użytkownika o zezwolenie zgodnie z sekcją „Network access” w CLAUDE.md.

- [ ] **Step 7: BRAMKA — pokaż wyniki użytkownikowi i poczekaj na decyzję**

Pokaż tabelę: strona × (Performance, Accessibility, Best Practices, SEO) + średnią. Zapytaj, czy:
(a) publikujemy wszystkie, (b) pomijamy wybrane strony, (c) najpierw poprawiamy słabe strony (poza zakresem tego planu), (d) rezygnujemy z karty Lighthouse (wtedy w Task 12 karta i licznik Lighthouse znikają, a trzeci licznik to „lat doświadczenia” — wartość od użytkownika).
**Nie przechodź dalej bez odpowiedzi.**

- [ ] **Step 8: Zapisz `lighthouse.ts` z zaakceptowanymi wynikami**

`src/assets/content/stats/lighthouse.ts` — wartości liczbowe i lista stron **wyłącznie** z pliku wyników i decyzji z kroku 7; `measuredAt` to miesiąc pomiaru słownie:

```ts
export interface LighthouseScores {
	performance: number;
	accessibility: number;
	bestPractices: number;
	seo: number;
}

export interface LighthouseSite extends LighthouseScores {
	name: string;
	url: string;
}

export interface LighthouseReport {
	tool: string;
	measuredAt: string;
	strategy: 'mobile';
	sites: LighthouseSite[];
}

// Wygenerowane przez scripts/measure-lighthouse.mjs (mediana z 3 przebiegów). Aktualizacja: uruchom skrypt ponownie.
export const lighthouseReport: LighthouseReport = {
	tool: 'Lighthouse 13',
	measuredAt: 'październik 2026',
	strategy: 'mobile',
	sites: [
		// Jeden obiekt na stronę z pliku wyników, np.:
		// { name: 'Mawex', url: 'https://www.mawex-biuro.pl/', performance: <z pomiaru>, accessibility: <z pomiaru>, bestPractices: <z pomiaru>, seo: <z pomiaru> },
	],
};
```

Komentarz z przykładem usuń po wklejeniu rzeczywistych obiektów. Tablica `sites` nie może być pusta, chyba że w kroku 7 wybrano (d) — wtedy nie twórz tego pliku.

- [ ] **Step 9: Checkpoint (bez commita)** — `npx ng build` przechodzi.

---

### Task 11: Strona startowa — standalone, hero (cząsteczki, efekt pisania, CTA), reveal/tilt, linia procesu

**Files:**

- Modify: `src/app/pages/start-page/start-page.component.ts`
- Modify: `src/app/pages/start-page/start-page.component.html`
- Modify: `src/app/pages/start-page/start-page.component.scss`
- Modify: `src/app/pages/start-page/start-page.component.spec.ts`
- Modify: `src/app/pages/pages.module.ts` (usuń `StartPageComponent` z importu i `declarations`)

**Interfaces:**

- Consumes: `RevealDirective`, `TiltDirective`, `TypewriterComponent`, `ParticleFieldComponent`, `provideMotionStub`, `installMockIntersectionObserver` (Task 1–5)
- Produces: `StartPageComponent` standalone (selektor bez zmian), pole `heroWords: string[]`. Trasa `''` w `app-routing.module.ts` działa bez zmian (import klasy pozostaje).

- [ ] **Step 1: Zaktualizuj testy (nowe asercje + naprawa nieaktualnego testu)**

Zastąp całą zawartość `src/app/pages/start-page/start-page.component.spec.ts`:

```ts
import { ComponentFixture, DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { StartPageComponent } from './start-page.component';
import { installMockIntersectionObserver, provideMotionStub } from '../../shared/motion/testing/motion-testing';

describe('StartPageComponent', () => {
	let component: StartPageComponent;
	let fixture: ComponentFixture<StartPageComponent>;
	let restore: () => void;

	beforeEach(() => {
		restore = installMockIntersectionObserver();
		TestBed.configureTestingModule({
			imports: [StartPageComponent],
			providers: [provideRouter([]), provideMotionStub(true)],
			deferBlockBehavior: DeferBlockBehavior.Manual,
		});
		fixture = TestBed.createComponent(StartPageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	afterEach(() => restore());

	const el = () => fixture.nativeElement as HTMLElement;

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should not render a gradient text-fill heading in the hero', () => {
		const h1: HTMLElement = el().querySelector('.start-page-wrapper__title h1')!;
		expect(getComputedStyle(h1).webkitBackgroundClip).not.toBe('text');
	});

	it('keeps the SEO heading text unchanged', () => {
		expect(el().querySelector('h1')?.textContent).toContain('Profesjonalne Rozwiązania Webowe dla Twojego Biznesu');
	});

	it('renders the particle background and the typewriter in the hero', () => {
		expect(el().querySelector('.hero app-particle-field')).toBeTruthy();
		const typewriter = el().querySelector('.start-page-wrapper__sub-title app-typewriter');
		expect(typewriter).toBeTruthy();
		expect(typewriter?.querySelector('.visually-hidden')?.textContent).toContain('aplikacje webowe');
	});

	it('links the hero CTAs to the demo and the contact page', () => {
		const links = [...el().querySelectorAll<HTMLAnchorElement>('.hero__actions a')].map((a) => a.getAttribute('href'));
		expect(links).toEqual(['/demo', '/contact']);
	});

	it('should render offer cards without stock videos, revealed and tilted', () => {
		expect(el().querySelectorAll('.start-page-wrapper__offer video').length).toBe(0);
		const items = el().querySelectorAll('.start-page-wrapper__offer .offer__item');
		expect(items.length).toBe(4);
		items.forEach((item) => {
			expect(item.classList).toContain('reveal');
			expect(item.classList).toContain('tilt');
		});
		expect(el().querySelectorAll('.start-page-wrapper__offer .offer__item .pi').length).toBe(4);
	});

	it('should render trust section as icon cards without background photos', () => {
		expect(el().querySelectorAll('.trust-image').length).toBe(0);
		expect(el().querySelectorAll('.start-page-wrapper__trust .trust__item').length).toBe(4);
	});

	it('should render 4 process steps on a revealable track', () => {
		const steps = el().querySelectorAll('.process-section .process-step');
		expect(steps.length).toBe(4);
		expect(steps[0].textContent).toContain('Brief');
		expect(el().querySelector('.process-section__steps')?.classList).toContain('reveal');
	});

	it('should render testimonials with a quote and an author', () => {
		const cards = el().querySelectorAll('.testimonials-section .testimonial-card');
		expect(cards.length).toBe(component.testimonialPlaceholders.length);
		cards.forEach((card) => {
			expect(card.querySelector('p')?.textContent?.trim().length).toBeGreaterThan(0);
			expect(card.querySelector('span')?.textContent?.trim().length).toBeGreaterThan(0);
		});
	});
});
```

- [ ] **Step 2: Uruchom — ma nie przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/pages/start-page/start-page.component.spec.ts`
Expected: FAIL — błąd kompilacji (`StartPageComponent` nie jest standalone, nie może być w `imports`).

- [ ] **Step 3: Przełącz komponent na standalone**

`src/app/pages/start-page/start-page.component.ts` — zmień dekorator i importy (dane `processSteps` i `testimonialPlaceholders` bez zmian), dodaj `heroWords`:

```ts
import { Component } from '@angular/core';
import { NgFor } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../shared/motion/reveal.directive';
import { TiltDirective } from '../../shared/motion/tilt.directive';
import { TypewriterComponent } from '../../shared/motion/typewriter.component';
import { ParticleFieldComponent } from '../../shared/motion/particle-field.component';

interface ProcessStep {
	label: string;
	description: string;
	icon: string;
}

@Component({
	selector: 'app-start-page',
	templateUrl: './start-page.component.html',
	styleUrls: ['./start-page.component.scss'],
	standalone: true,
	imports: [NgFor, RouterLink, RevealDirective, TiltDirective, TypewriterComponent, ParticleFieldComponent],
})
export class StartPageComponent {
	heroWords = ['strony internetowe', 'aplikacje webowe', 'dashboardy', 'systemy dla firm'];

	// processSteps i testimonialPlaceholders — bez zmian
```

`src/app/pages/pages.module.ts` — usuń linię `import { StartPageComponent } ...` oraz `StartPageComponent,` z `declarations`.

- [ ] **Step 4: Zaktualizuj szablon**

W `src/app/pages/start-page/start-page.component.html`:

Zastąp blok `<div class="start-page-wrapper__hero">…</div>` (od otwarcia do zamknięcia, łącznie z akapitem `__info`):

```html
<div class="start-page-wrapper__hero hero">
	<app-particle-field></app-particle-field>
	<div class="hero__content">
		<span class="eyebrow">NDSOFT Sp. z o.o.</span>
		<div class="start-page-wrapper__title">
			<h1>Profesjonalne Rozwiązania Webowe dla Twojego Biznesu</h1>
		</div>
		<div class="start-page-wrapper__sub-title mt-4">
			<h3>Tworzymy nowoczesne <app-typewriter [words]="heroWords"></app-typewriter></h3>
		</div>
		<div class="start-page-wrapper__info mt-6">
			<p>
				W ND specjalizujemy się w projektowaniu i wdrażaniu innowacyjnych stron internetowych, które pomagają firmom rozwijać się w
				cyfrowym świecie. Nasze projekty łączą nowoczesny design z najnowszymi technologiami, aby zapewnić najwyższą jakość i
				funkcjonalność.
			</p>
		</div>
		<div class="hero__actions mt-5">
			<a class="hero__cta hero__cta--primary" routerLink="/demo">Zobacz demo</a>
			<a class="hero__cta" routerLink="/contact">Kontakt</a>
		</div>
	</div>
</div>
```

W sekcji oferty dodaj do każdego z 4 elementów `<div class="offer__item mb-4">` atrybuty `appReveal appTilt [revealDelay]="N"`, gdzie N = 0, 80, 160, 240 kolejno, np.:

```html
<div class="offer__item mb-4" appReveal appTilt [revealDelay]="0"></div>
```

W sekcji zaufania dodaj do 4 elementów `<div class="trust__item">` `appReveal appTilt [tiltMax]="4" [revealDelay]="N"` (N = 0, 80, 160, 240).

W sekcji procesu:

```html
<div class="process-section__steps" appReveal>
	<div class="process-step" *ngFor="let step of processSteps; let i = index" appReveal [revealDelay]="300 + i * 200"></div>
</div>
```

W referencjach:

```html
<div
	class="testimonial-card flex flex-column"
	*ngFor="let item of testimonialPlaceholders; let i = index"
	appReveal
	[revealDelay]="i * 80"
></div>
```

- [ ] **Step 5: Dodaj style hero, CTA i linii procesu**

W `src/app/pages/start-page/start-page.component.scss` wewnątrz `.start-page-wrapper` zastąp blok `&__hero { … }`:

```scss
&__hero {
	position: relative;
	padding: 1rem 0 2.5rem;

	.hero__content {
		position: relative;
		z-index: 1;
	}

	.eyebrow {
		display: block;
		font-family: $codeAccentFont;
		color: $hightLightColor;
		letter-spacing: 2px;
		text-transform: uppercase;
		font-size: $xxs-fz;
		margin-bottom: 0.5rem;
	}

	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}

	.hero__cta {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 0.6rem 1.5rem;
		border: 1px solid $glassBorder;
		border-radius: 999px;
		color: $textOnDark;
		font-family: $headingFont;
		font-weight: 700;
		transition:
			transform $transition,
			box-shadow $transition;

		&:hover,
		&:focus-visible {
			transform: translateY(-2px);
			box-shadow: 0 8px 24px rgba(139, 123, 255, 0.35);
		}

		&--primary {
			background: $accentGradient;
			border-color: transparent;
			color: $darkBg;
		}
	}
}
```

W bloku `.process-section` dodaj (obok istniejących reguł):

```scss
&__steps {
	position: relative;

	&::before {
		content: '';
		position: absolute;
		left: 1.5rem;
		top: 0;
		bottom: 0;
		width: 2px;
		background: $accentGradient;
		transform: scaleY(0);
		transform-origin: top;
		transition: transform 1.2s ease 0.2s;
	}

	&.is-visible::before {
		transform: none;
	}
}

.process-step {
	z-index: 1;

	&__index {
		color: $textOnDarkMuted;
		transition:
			color 0.4s ease var(--reveal-delay, 0ms),
			text-shadow 0.4s ease var(--reveal-delay, 0ms);
	}

	&.is-visible .process-step__index {
		color: $hightLightColor;
		text-shadow: 0 0 12px rgba(255, 111, 201, 0.8);
	}
}
```

Uwaga: istniejąca reguła `.process-step { … position: relative; }` i `&__index { … color: $hightLightColor; … }` — usuń z niej `color: $hightLightColor;`, żeby numer startował jako przygaszony. Istniejące `&__steps { display: flex; flex-direction: column; gap: 1rem; }` połącz z nowym blokiem `&__steps` (jeden blok).

W media query `large` w `.process-section__steps` dodaj poziomą linię:

```scss
.process-section__steps {
	flex-direction: row;

	&::before {
		left: 0;
		right: 0;
		top: 2.1rem;
		bottom: auto;
		width: auto;
		height: 2px;
		transform: scaleX(0);
		transform-origin: left;
	}

	&.is-visible::before {
		transform: none;
	}

	.process-step {
		flex: 1;
	}
}
```

Na końcu pliku (poza `.start-page-wrapper`):

```scss
@media (prefers-reduced-motion: reduce) {
	.start-page-wrapper .process-section__steps::before {
		transform: none;
		transition: none;
	}
}
```

- [ ] **Step 6: Uruchom testy strony, pełną suitę i build**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/pages/start-page/start-page.component.spec.ts`
Expected: PASS (9 specs).
Run: pełna suita.
Expected: **0 błędów** (znany błąd testimonial naprawiony).
Run: `npx ng build 2>&1 | grep -E "Initial total|start-page.component.scss|ERROR"`
Expected: initial total (gzip) ≤ 132.76 kB; `start-page.component.scss` < 8 kB (ostrzeżenie > 2 kB jest akceptowalne, jak dotąd).

- [ ] **Step 7: Checkpoint (bez commita)**

---

### Task 12: Sekcja „W liczbach” (`@defer (on viewport)`)

**Files:**

- Create: `src/app/pages/start-page/stats-section/stats-chart-options.ts`
- Create: `src/app/pages/start-page/stats-section/stats-chart-options.spec.ts`
- Create: `src/app/pages/start-page/stats-section/stats-section.component.ts`
- Create: `src/app/pages/start-page/stats-section/stats-section.component.html`
- Create: `src/app/pages/start-page/stats-section/stats-section.component.scss`
- Create: `src/app/pages/start-page/stats-section/stats-section.component.spec.ts`
- Modify: `src/app/pages/start-page/start-page.component.{ts,html,scss,spec.ts}`

**Interfaces:**

- Consumes: `industries`, `IndustryGroup` (Task 10); `lighthouseReport`, `LighthouseScores`, `LighthouseSite` (Task 10); `ChartCardComponent`, `ND_CHART_PALETTE`, `ND_CHART_ALERT` (Task 6); `CountUpDirective` (Task 2); `RevealDirective` (Task 1)
- Produces:
    - `averageScores(sites: LighthouseScores[]): LighthouseScores` (zaokrąglone do całości)
    - `scoreColor(score: number): string`
    - `industryChartOptions(groups: IndustryGroup[], selected: string | null): EChartsCoreOption`
    - `lighthouseGaugeOptions(scores: LighthouseScores): EChartsCoreOption`
    - `StatsSectionComponent` — selektor `app-stats-section`; publiczne `selectedIndustry`, `selectedSite` (`WritableSignal<string | null>`), `selectedProjects`, `scores` (`Signal`), metody `selectIndustry(name: string)`, `selectSite(name: string | null)`

Jeśli w Task 10 wybrano wariant (d) „bez Lighthouse”: pomiń `lighthouseGaugeOptions`, `averageScores`, `scoreColor`, drugą kartę i trzeci licznik zastąp licznikiem „lat doświadczenia” (wartość od użytkownika, stała w komponencie) — i odpowiednio usuń testy Lighthouse.

- [ ] **Step 1: Napisz testy opcji**

`src/app/pages/start-page/stats-section/stats-chart-options.spec.ts`:

```ts
import { averageScores, industryChartOptions, lighthouseGaugeOptions, scoreColor } from './stats-chart-options';
import { IndustryGroup } from '../../../../assets/content/stats/industries';

/* eslint-disable @typescript-eslint/no-explicit-any */
const groups: IndustryGroup[] = [
	{
		name: 'A',
		projects: [
			{ id: 'a1', label: 'A1' },
			{ id: 'a2', label: 'A2' },
		],
	},
	{ name: 'B', projects: [{ id: 'b1', label: 'B1' }] },
];

describe('stats-chart-options', () => {
	it('averages and rounds Lighthouse scores', () => {
		expect(
			averageScores([
				{ performance: 90, accessibility: 100, bestPractices: 95, seo: 91 },
				{ performance: 81, accessibility: 90, bestPractices: 100, seo: 100 },
			]),
		).toEqual({ performance: 86, accessibility: 95, bestPractices: 98, seo: 96 });
	});

	it('colours scores by Lighthouse bands', () => {
		expect(scoreColor(95)).not.toBe(scoreColor(70));
		expect(scoreColor(70)).not.toBe(scoreColor(30));
		expect(scoreColor(90)).toBe(scoreColor(100));
		expect(scoreColor(50)).toBe(scoreColor(89));
	});

	it('industryChartOptions counts projects per industry and offsets the selected slice', () => {
		const o = industryChartOptions(groups, 'B') as any;
		const data = o.series[0].data;
		expect(data.map((d: any) => [d.name, d.value])).toEqual([
			['A', 2],
			['B', 1],
		]);
		expect(data[1].selected).toBeTrue();
		expect(data[0].selected).toBeFalse();
	});

	it('lighthouseGaugeOptions draws four gauges with the scores', () => {
		const o = lighthouseGaugeOptions({ performance: 91, accessibility: 88, bestPractices: 100, seo: 45 }) as any;
		expect(o.series.length).toBe(4);
		expect(o.series.map((s: any) => s.data[0].value)).toEqual([91, 88, 100, 45]);
		expect(o.series.map((s: any) => s.data[0].name)).toEqual(['Wydajność', 'Dostępność', 'Dobre praktyki', 'SEO']);
	});
});
```

- [ ] **Step 2: Uruchom — ma nie przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/pages/start-page/stats-section/stats-chart-options.spec.ts`
Expected: FAIL — „Cannot find module './stats-chart-options'”.

- [ ] **Step 3: Zaimplementuj opcje**

`src/app/pages/start-page/stats-section/stats-chart-options.ts`:

```ts
import type { EChartsCoreOption } from 'echarts/core';
import { IndustryGroup } from '../../../../assets/content/stats/industries';
import { LighthouseScores } from '../../../../assets/content/stats/lighthouse';
import { ND_CHART_ALERT, ND_CHART_PALETTE, ND_CHART_TEXT, ND_CHART_TEXT_STRONG } from '../../../shared/charts/nd-dark.theme';

const GAUGES: Array<{ key: keyof LighthouseScores; name: string; center: [string, string] }> = [
	{ key: 'performance', name: 'Wydajność', center: ['25%', '30%'] },
	{ key: 'accessibility', name: 'Dostępność', center: ['75%', '30%'] },
	{ key: 'bestPractices', name: 'Dobre praktyki', center: ['25%', '78%'] },
	{ key: 'seo', name: 'SEO', center: ['75%', '78%'] },
];

export function averageScores(sites: LighthouseScores[]): LighthouseScores {
	const avg = (key: keyof LighthouseScores) => (sites.length ? Math.round(sites.reduce((sum, s) => sum + s[key], 0) / sites.length) : 0);
	return {
		performance: avg('performance'),
		accessibility: avg('accessibility'),
		bestPractices: avg('bestPractices'),
		seo: avg('seo'),
	};
}

export function scoreColor(score: number): string {
	if (score >= 90) return ND_CHART_PALETTE[2];
	if (score >= 50) return ND_CHART_PALETTE[3];
	return ND_CHART_ALERT;
}

export function industryChartOptions(groups: IndustryGroup[], selected: string | null): EChartsCoreOption {
	return {
		tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
		series: [
			{
				type: 'pie',
				radius: ['50%', '78%'],
				selectedMode: 'single',
				selectedOffset: 8,
				label: { show: false },
				emphasis: { label: { show: true, fontSize: 14, color: ND_CHART_TEXT_STRONG, formatter: '{b}\n{c}' } },
				data: groups.map((group) => ({
					name: group.name,
					value: group.projects.length,
					selected: group.name === selected,
				})),
			},
		],
	};
}

export function lighthouseGaugeOptions(scores: LighthouseScores): EChartsCoreOption {
	return {
		series: GAUGES.map((gauge) => {
			const value = scores[gauge.key];
			return {
				type: 'gauge',
				center: gauge.center,
				radius: '34%',
				startAngle: 90,
				endAngle: -270,
				min: 0,
				max: 100,
				pointer: { show: false },
				progress: { show: true, roundCap: true, width: 8, itemStyle: { color: scoreColor(value) } },
				axisLine: { lineStyle: { width: 8, color: [[1, 'rgba(255, 255, 255, 0.08)']] } },
				axisTick: { show: false },
				splitLine: { show: false },
				axisLabel: { show: false },
				title: { offsetCenter: [0, '135%'], color: ND_CHART_TEXT, fontSize: 12 },
				detail: { offsetCenter: [0, 0], color: ND_CHART_TEXT_STRONG, fontSize: 22, fontWeight: 700, formatter: '{value}' },
				data: [{ value, name: gauge.name }],
			};
		}),
	};
}
```

- [ ] **Step 4: Uruchom — ma przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/pages/start-page/stats-section/stats-chart-options.spec.ts`
Expected: PASS (4 specs).

- [ ] **Step 5: Napisz testy komponentu**

`src/app/pages/start-page/stats-section/stats-section.component.spec.ts`:

```ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { StatsSectionComponent } from './stats-section.component';
import { installMockIntersectionObserver, provideMotionStub } from '../../../shared/motion/testing/motion-testing';
import { lighthouseReport } from '../../../../assets/content/stats/lighthouse';

describe('StatsSectionComponent', () => {
	let fixture: ComponentFixture<StatsSectionComponent>;
	let restore: () => void;
	const el = () => fixture.nativeElement as HTMLElement;
	const button = (selector: string, text: string) =>
		[...el().querySelectorAll<HTMLButtonElement>(selector)].find((b) => b.textContent?.includes(text))!;

	beforeEach(() => {
		restore = installMockIntersectionObserver();
		TestBed.configureTestingModule({
			imports: [StatsSectionComponent],
			providers: [provideRouter([]), provideMotionStub(true)],
		});
		fixture = TestBed.createComponent(StatsSectionComponent);
		fixture.detectChanges();
	});

	afterEach(() => restore());

	it('shows project and industry counters', () => {
		const values = [...el().querySelectorAll('.stats__value')].map((v) => v.textContent?.trim());
		expect(values[0]).toBe('14');
		expect(values[1]).toBe('6');
	});

	it('lists the projects of an industry selected with the keyboard-accessible chips', () => {
		const chip = button('.stats__chips--industries button', 'Logistyka i transport');
		chip.click();
		fixture.detectChanges();
		expect(chip.getAttribute('aria-pressed')).toBe('true');
		const items = [...el().querySelectorAll('.stats__projects a')].map((a) => a.textContent?.trim());
		expect(items).toEqual(['Twoja Logistyka', 'OMEGA Dulowski']);
		expect(el().querySelector('.stats__projects a')?.getAttribute('href')).toBe('/projects');
	});

	it('clears the industry selection when the same chip is clicked again', () => {
		const chip = button('.stats__chips--industries button', 'Logistyka i transport');
		chip.click();
		chip.click();
		fixture.detectChanges();
		expect(el().querySelector('.stats__projects')).toBeNull();
	});

	it('maps a donut click to the industry selection', () => {
		fixture.componentInstance.selectIndustry('Edukacja i sport');
		expect(fixture.componentInstance.selectedProjects().length).toBe(3);
	});

	it('switches Lighthouse scores between the average and a single site', () => {
		const site = lighthouseReport.sites[0];
		button('.stats__chips--sites button', site.name).click();
		fixture.detectChanges();
		expect(fixture.componentInstance.scores().performance).toBe(site.performance);
		button('.stats__chips--sites button', 'Średnia').click();
		fixture.detectChanges();
		expect(fixture.componentInstance.selectedSite()).toBeNull();
	});

	it('shows how and when the scores were measured', () => {
		const caption = el().querySelector('.stats__caption')?.textContent ?? '';
		expect(caption).toContain(lighthouseReport.tool);
		expect(caption).toContain(lighthouseReport.measuredAt);
	});
});
```

- [ ] **Step 6: Uruchom — ma nie przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/pages/start-page/stats-section/stats-section.component.spec.ts`
Expected: FAIL — „Cannot find module './stats-section.component'”.

- [ ] **Step 7: Zaimplementuj komponent**

`src/app/pages/start-page/stats-section/stats-section.component.ts`:

```ts
import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ChartCardComponent } from '../../../shared/charts/chart-card.component';
import { CountUpDirective } from '../../../shared/motion/count-up.directive';
import { RevealDirective } from '../../../shared/motion/reveal.directive';
import { industries } from '../../../../assets/content/stats/industries';
import { lighthouseReport } from '../../../../assets/content/stats/lighthouse';
import { averageScores, industryChartOptions, lighthouseGaugeOptions } from './stats-chart-options';

@Component({
	selector: 'app-stats-section',
	standalone: true,
	imports: [ChartCardComponent, CountUpDirective, RevealDirective, RouterLink],
	templateUrl: './stats-section.component.html',
	styleUrls: ['./stats-section.component.scss'],
})
export class StatsSectionComponent {
	readonly industries = industries;
	readonly report = lighthouseReport;
	readonly projectCount = industries.reduce((sum, group) => sum + group.projects.length, 0);
	readonly average = averageScores(lighthouseReport.sites);

	readonly selectedIndustry = signal<string | null>(null);
	readonly selectedSite = signal<string | null>(null);

	readonly industryOptions = computed(() => industryChartOptions(this.industries, this.selectedIndustry()));
	readonly selectedProjects = computed(() => this.industries.find((group) => group.name === this.selectedIndustry())?.projects ?? []);
	readonly scores = computed(() => {
		const name = this.selectedSite();
		return this.report.sites.find((site) => site.name === name) ?? this.average;
	});
	readonly gaugeOptions = computed(() => lighthouseGaugeOptions(this.scores()));

	selectIndustry(name: string): void {
		this.selectedIndustry.update((current) => (current === name ? null : name));
	}

	selectSite(name: string | null): void {
		this.selectedSite.set(name);
	}
}
```

`src/app/pages/start-page/stats-section/stats-section.component.html`:

```html
<section class="stats" appReveal aria-labelledby="stats-title">
	<h3 id="stats-title" class="mb-3">W liczbach</h3>

	<div class="stats__counters">
		<div class="stats__counter">
			<span class="stats__value" [appCountUp]="projectCount"></span>
			<span class="stats__label">zrealizowane projekty</span>
		</div>
		<div class="stats__counter">
			<span class="stats__value" [appCountUp]="industries.length"></span>
			<span class="stats__label">branż naszych klientów</span>
		</div>
		<div class="stats__counter">
			<span class="stats__value" [appCountUp]="average.performance"></span>
			<span class="stats__label">średnia wydajność stron (Lighthouse)</span>
		</div>
	</div>

	<div class="stats__charts">
		<app-chart-card
			title="Branże naszych klientów"
			ariaLabel="Wykres pierścieniowy: liczba projektów w poszczególnych branżach"
			[options]="industryOptions()"
			[height]="280"
			(chartClick)="selectIndustry($event.name)"
		>
			<div class="stats__chips stats__chips--industries" role="group" aria-label="Wybierz branżę">
				@for (group of industries; track group.name) {
				<button
					type="button"
					[class.is-active]="selectedIndustry() === group.name"
					[attr.aria-pressed]="selectedIndustry() === group.name"
					(click)="selectIndustry(group.name)"
				>
					{{ group.name }} ({{ group.projects.length }})
				</button>
				}
			</div>
			@if (selectedProjects().length) {
			<ul class="stats__projects" aria-live="polite">
				@for (project of selectedProjects(); track project.id) {
				<li><a routerLink="/projects">{{ project.label }}</a></li>
				}
			</ul>
			}
		</app-chart-card>

		<app-chart-card
			title="Wydajność naszych realizacji"
			ariaLabel="Wskaźniki Lighthouse: wydajność, dostępność, dobre praktyki i SEO"
			[options]="gaugeOptions()"
			[height]="320"
		>
			<div class="stats__chips stats__chips--sites" role="group" aria-label="Wybierz stronę">
				<button
					type="button"
					[class.is-active]="selectedSite() === null"
					[attr.aria-pressed]="selectedSite() === null"
					(click)="selectSite(null)"
				>
					Średnia
				</button>
				@for (site of report.sites; track site.name) {
				<button
					type="button"
					[class.is-active]="selectedSite() === site.name"
					[attr.aria-pressed]="selectedSite() === site.name"
					(click)="selectSite(site.name)"
				>
					{{ site.name }}
				</button>
				}
			</div>
			<p class="stats__caption">Pomiar: {{ report.tool }}, urządzenia mobilne, {{ report.measuredAt }}</p>
		</app-chart-card>
	</div>
</section>
```

`src/app/pages/start-page/stats-section/stats-section.component.scss`:

```scss
@use '../../../../assets/styles/variables' as *;
@use '../../../../assets/styles/mixins' as *;
@use 'sass:map';

:host {
	display: block;
	min-height: var(--stats-min-height, 1150px);
}

.stats {
	h3 {
		font-family: $headingFont;
		color: $textOnDark;
	}

	&__counters {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
		gap: 1rem;
		margin-bottom: 1rem;
	}

	&__counter {
		@include glass-panel;
		padding: 1.25rem;
		text-align: center;
	}

	&__value {
		display: block;
		font-family: $headingFont;
		font-size: $x-fz;
		font-weight: 700;
		background: $accentGradient;
		-webkit-background-clip: text;
		background-clip: text;
		-webkit-text-fill-color: transparent;
	}

	&__label {
		color: $textOnDarkMuted;
		font-size: 0.9rem;
	}

	&__charts {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1rem;
	}

	&__chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 0.75rem;

		button {
			min-height: 36px;
			padding: 0.25rem 0.75rem;
			border: 1px solid $glassBorder;
			border-radius: 999px;
			background: $glassBg;
			color: $textOnDark;
			font: inherit;
			font-size: 0.85rem;
			cursor: pointer;

			&.is-active {
				background: $accentGradient;
				color: $darkBg;
				border-color: transparent;
			}

			&:focus-visible {
				outline: 2px solid #ff6fc9;
				outline-offset: 2px;
			}
		}
	}

	&__projects {
		margin: 0.75rem 0 0;
		padding-left: 1.25rem;

		a {
			color: $textOnDark;
			text-decoration: underline;
		}
	}

	&__caption {
		margin: 0.75rem 0 0;
		font-size: 0.8rem;
		color: $textOnDarkMuted;
	}
}

@media screen and (min-width: map.get($break-points, large)) {
	:host {
		--stats-min-height: 640px;
	}

	.stats__charts {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}
```

- [ ] **Step 8: Uruchom testy komponentu — mają przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/pages/start-page/stats-section/stats-section.component.spec.ts`
Expected: PASS (6 specs).

- [ ] **Step 9: Wstaw sekcję do strony startowej z `@defer`**

`start-page.component.ts` — dodaj import i wpis w `imports`:

```ts
import { StatsSectionComponent } from './stats-section/stats-section.component';
// ...
	imports: [NgFor, RouterLink, RevealDirective, TiltDirective, TypewriterComponent, ParticleFieldComponent, StatsSectionComponent],
```

`start-page.component.html` — bezpośrednio po zamknięciu `<div class="start-page-wrapper__offer mt-6">…</div>`:

```html
<div class="stats-slot mt-6">
	@defer (on viewport) {
	<app-stats-section></app-stats-section>
	} @placeholder {
	<div class="stats-placeholder" aria-hidden="true"></div>
	} @error {
	<p class="stats-error">Nie udało się załadować wykresów.</p>
	}
</div>
```

`start-page.component.scss` — wewnątrz `.start-page-wrapper` (wysokość jak `:host` sekcji, żeby uniknąć przesunięć układu):

```scss
.stats-placeholder {
	min-height: 1150px;
}

.stats-error {
	color: $textOnDarkMuted;
}
```

i w media query `large`:

```scss
.stats-placeholder {
	min-height: 640px;
}
```

`start-page.component.spec.ts` — dodaj test:

```ts
it('defers the stats section until it scrolls into view', async () => {
	expect(el().querySelector('.stats-placeholder')).toBeTruthy();
	expect(el().querySelector('app-stats-section')).toBeNull();
	const blocks = await fixture.getDeferBlocks();
	expect(blocks.length).toBe(1);
});
```

- [ ] **Step 10: Uruchom pełną suitę i build**

Run: pełna suita. Expected: 0 błędów.
Run: `npx ng build 2>&1 | grep -E "Initial total|stats-section|ERROR"`
Expected: initial total (gzip) ≤ 132.76 kB; jest leniwy chunk ze `stats-section`.

- [ ] **Step 11: Checkpoint (bez commita)**

---

### Task 13: Teaser demo na stronie startowej (`@defer (on viewport)`)

**Files:**

- Create: `src/app/pages/start-page/demo-teaser/teaser-chart.ts`
- Create: `src/app/pages/start-page/demo-teaser/teaser-chart.spec.ts`
- Create: `src/app/pages/start-page/demo-teaser/demo-teaser.component.ts`
- Create: `src/app/pages/start-page/demo-teaser/demo-teaser.component.spec.ts`
- Modify: `src/app/pages/start-page/start-page.component.{ts,html,spec.ts}`

**Interfaces:**

- Consumes: `mulberry32` (Task 7); `ChartCardComponent`, `ND_CHART_PALETTE` (Task 6); `MotionPreferenceService`, `watchVisibility`, `RevealDirective`, helpery testowe (Task 1)
- Produces:
    - `TEASER_POINTS = 20`, `TEASER_INTERVAL_MS = 2000`
    - `initialTeaserPoints(rand: () => number): number[]`
    - `nextTeaserValue(last: number, rand: () => number): number` (wynik w `[5, 60]`)
    - `teaserLineOptions(points: number[]): EChartsCoreOption`
    - `DemoTeaserComponent` — selektor `app-demo-teaser`; publiczny `points: Signal<number[]>`

- [ ] **Step 1: Napisz testy funkcji**

`src/app/pages/start-page/demo-teaser/teaser-chart.spec.ts`:

```ts
import { TEASER_POINTS, initialTeaserPoints, nextTeaserValue, teaserLineOptions } from './teaser-chart';
import { mulberry32 } from '../../demo-page/demo-data';

/* eslint-disable @typescript-eslint/no-explicit-any */
describe('teaser-chart', () => {
	it('creates a deterministic series of TEASER_POINTS values', () => {
		expect(initialTeaserPoints(mulberry32(7))).toEqual(initialTeaserPoints(mulberry32(7)));
		expect(initialTeaserPoints(mulberry32(7)).length).toBe(TEASER_POINTS);
	});

	it('keeps the next value within bounds', () => {
		const rand = mulberry32(3);
		for (let i = 0; i < 200; i++) {
			const value = nextTeaserValue(i % 2 ? 5 : 60, rand);
			expect(value).toBeGreaterThanOrEqual(5);
			expect(value).toBeLessThanOrEqual(60);
		}
	});

	it('plots the points as a smooth line', () => {
		const o = teaserLineOptions([1, 2, 3]) as any;
		expect(o.series[0].type).toBe('line');
		expect(o.series[0].data).toEqual([1, 2, 3]);
	});
});
```

- [ ] **Step 2: Uruchom — ma nie przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/pages/start-page/demo-teaser/teaser-chart.spec.ts`
Expected: FAIL — „Cannot find module './teaser-chart'”.

- [ ] **Step 3: Zaimplementuj `teaser-chart.ts`**

```ts
import type { EChartsCoreOption } from 'echarts/core';
import { ND_CHART_PALETTE } from '../../../shared/charts/nd-dark.theme';

export const TEASER_POINTS = 20;
export const TEASER_INTERVAL_MS = 2000;
const MIN = 5;
const MAX = 60;

export function nextTeaserValue(last: number, rand: () => number): number {
	const next = Math.round(last + (rand() - 0.45) * 12);
	return Math.min(MAX, Math.max(MIN, next));
}

export function initialTeaserPoints(rand: () => number): number[] {
	const points = [25];
	while (points.length < TEASER_POINTS) {
		points.push(nextTeaserValue(points[points.length - 1], rand));
	}
	return points;
}

export function teaserLineOptions(points: number[]): EChartsCoreOption {
	return {
		grid: { left: 32, right: 8, top: 16, bottom: 24 },
		tooltip: { trigger: 'axis', formatter: '{c} zamówień' },
		xAxis: { type: 'category', boundaryGap: false, axisLabel: { show: false }, data: points.map((_, i) => i) },
		yAxis: { type: 'value', min: 0, max: MAX },
		series: [
			{
				type: 'line',
				smooth: true,
				showSymbol: false,
				lineStyle: { width: 3, color: ND_CHART_PALETTE[1] },
				areaStyle: { color: ND_CHART_PALETTE[0], opacity: 0.2 },
				data: points,
			},
		],
	};
}
```

- [ ] **Step 4: Uruchom — ma przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/pages/start-page/demo-teaser/teaser-chart.spec.ts`
Expected: PASS (3 specs).

- [ ] **Step 5: Napisz testy komponentu**

`src/app/pages/start-page/demo-teaser/demo-teaser.component.spec.ts`:

```ts
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoTeaserComponent } from './demo-teaser.component';
import { TEASER_INTERVAL_MS } from './teaser-chart';
import {
	MockIntersectionObserver,
	installMockIntersectionObserver,
	provideMotionStub,
} from '../../../shared/motion/testing/motion-testing';

describe('DemoTeaserComponent', () => {
	let restore: () => void;

	beforeEach(() => (restore = installMockIntersectionObserver()));
	afterEach(() => restore());

	function create(reduced: boolean) {
		TestBed.configureTestingModule({
			imports: [DemoTeaserComponent],
			providers: [provideRouter([]), provideMotionStub(reduced)],
		});
		// Wykres nie jest tu potrzebny — podmieniamy kartę na pusty szablon, żeby ECharts nie startował w fakeAsync.
		TestBed.overrideComponent(DemoTeaserComponent, {
			set: { imports: [], template: '<a href="/demo" class="teaser__cta">Otwórz demo</a>' },
		});
		const fixture = TestBed.createComponent(DemoTeaserComponent);
		fixture.detectChanges();
		return fixture;
	}

	it('adds a point every interval while visible, keeping a fixed window', fakeAsync(() => {
		const fixture = create(false);
		const before = fixture.componentInstance.points();
		MockIntersectionObserver.triggerAll(true);
		tick(TEASER_INTERVAL_MS);
		const after = fixture.componentInstance.points();
		expect(after.length).toBe(before.length);
		expect(after.slice(0, -1)).toEqual(before.slice(1));
		fixture.destroy();
	}));

	it('does not update while scrolled out of view', fakeAsync(() => {
		const fixture = create(false);
		const before = fixture.componentInstance.points();
		MockIntersectionObserver.triggerAll(false);
		tick(TEASER_INTERVAL_MS * 2);
		expect(fixture.componentInstance.points()).toEqual(before);
		fixture.destroy();
	}));

	it('stays static with reduced motion', fakeAsync(() => {
		const fixture = create(true);
		const before = fixture.componentInstance.points();
		tick(TEASER_INTERVAL_MS * 2);
		expect(fixture.componentInstance.points()).toEqual(before);
		fixture.destroy();
	}));
});
```

Oraz osobny test renderu z prawdziwym szablonem (dopisz w tym samym pliku):

```ts
describe('DemoTeaserComponent template', () => {
	it('links to the demo and renders the live chart card', () => {
		const restore = installMockIntersectionObserver();
		TestBed.configureTestingModule({
			imports: [DemoTeaserComponent],
			providers: [provideRouter([]), provideMotionStub(true)],
		});
		const fixture = TestBed.createComponent(DemoTeaserComponent);
		fixture.detectChanges();
		const el = fixture.nativeElement as HTMLElement;
		expect(el.querySelector('.teaser__cta')?.getAttribute('href')).toBe('/demo');
		expect(el.querySelector('app-chart-card')).toBeTruthy();
		fixture.destroy();
		restore();
	});
});
```

- [ ] **Step 6: Uruchom — ma nie przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/pages/start-page/demo-teaser/demo-teaser.component.spec.ts`
Expected: FAIL — „Cannot find module './demo-teaser.component'”.

- [ ] **Step 7: Zaimplementuj komponent**

`src/app/pages/start-page/demo-teaser/demo-teaser.component.ts`:

```ts
import { AfterViewInit, Component, DestroyRef, ElementRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { filter, interval } from 'rxjs';
import { ChartCardComponent } from '../../../shared/charts/chart-card.component';
import { RevealDirective } from '../../../shared/motion/reveal.directive';
import { MotionPreferenceService } from '../../../shared/motion/motion-preference.service';
import { watchVisibility } from '../../../shared/motion/in-view';
import { mulberry32 } from '../../demo-page/demo-data';
import { TEASER_INTERVAL_MS, initialTeaserPoints, nextTeaserValue, teaserLineOptions } from './teaser-chart';

@Component({
	selector: 'app-demo-teaser',
	standalone: true,
	imports: [ChartCardComponent, RevealDirective, RouterLink],
	template: `
		<section class="teaser" appReveal aria-labelledby="teaser-title">
			<div class="teaser__text">
				<span class="teaser__eyebrow">Demo na żywo</span>
				<h3 id="teaser-title">Zobacz, jak wygląda aplikacja, którą możemy dla Ciebie zbudować</h3>
				<p>Interaktywny panel zamówień, faktur i magazynu — z filtrami, zoomem i danymi odświeżanymi na żywo.</p>
				<a class="teaser__cta" routerLink="/demo">Otwórz demo</a>
			</div>
			<app-chart-card
				class="teaser__chart"
				title="Zamówienia na żywo"
				ariaLabel="Wykres liniowy przykładowych zamówień aktualizowany na żywo"
				[options]="options()"
				[height]="220"
			></app-chart-card>
		</section>
	`,
	styles: [
		`
			.teaser {
				display: grid;
				grid-template-columns: minmax(0, 1fr);
				gap: 1.5rem;
				align-items: center;
				padding: 1.5rem;
				border-radius: 0.75rem;
				border: 1px solid rgba(255, 255, 255, 0.12);
				background: radial-gradient(circle at 0% 0%, rgba(139, 123, 255, 0.25), transparent 55%), rgba(255, 255, 255, 0.04);
			}
			.teaser__eyebrow {
				font-family: 'Fira', monospace;
				font-size: 0.8rem;
				letter-spacing: 2px;
				text-transform: uppercase;
				color: #ff6fc9;
			}
			h3 {
				margin: 0.5rem 0;
				font-family: 'Kumbh Sans', sans-serif;
				color: #f5f3ff;
			}
			p {
				color: #cdc6ec;
			}
			.teaser__cta {
				display: inline-flex;
				align-items: center;
				min-height: 44px;
				margin-top: 1rem;
				padding: 0.6rem 1.5rem;
				border-radius: 999px;
				background: linear-gradient(90deg, #8b7bff, #ff6fc9);
				color: #0a0618;
				font-weight: 700;
			}
			@media (min-width: 1020px) {
				.teaser {
					grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
				}
			}
		`,
	],
})
export class DemoTeaserComponent implements AfterViewInit {
	readonly points = signal(initialTeaserPoints(mulberry32(7)));
	readonly options = computed(() => teaserLineOptions(this.points()));

	private readonly host: HTMLElement = inject(ElementRef).nativeElement;
	private readonly motion = inject(MotionPreferenceService);
	private readonly destroyRef = inject(DestroyRef);
	private visible = false;

	ngAfterViewInit(): void {
		if (this.motion.reducedMotion()) {
			return;
		}
		const stopWatching = watchVisibility(this.host, (visible) => (this.visible = visible));
		this.destroyRef.onDestroy(stopWatching);
		interval(TEASER_INTERVAL_MS)
			.pipe(
				filter(() => this.visible && !document.hidden),
				takeUntilDestroyed(this.destroyRef),
			)
			.subscribe(() => this.points.update((points) => [...points.slice(1), nextTeaserValue(points[points.length - 1], Math.random)]));
	}
}
```

- [ ] **Step 8: Uruchom — ma przejść**

Run: `CHROME_BIN=/usr/bin/google-chrome npx ng test --watch=false --browsers=ChromeHeadless --include src/app/pages/start-page/demo-teaser/demo-teaser.component.spec.ts`
Expected: PASS (4 specs).

- [ ] **Step 9: Wstaw teaser na stronę startową**

`start-page.component.ts` — dodaj `import { DemoTeaserComponent } from './demo-teaser/demo-teaser.component';` i `DemoTeaserComponent` na końcu tablicy `imports`.

`start-page.component.html` — bezpośrednio przed `<div class="testimonials-section mt-6">`:

```html
<div class="teaser-slot mt-6">
	@defer (on viewport) {
	<app-demo-teaser></app-demo-teaser>
	} @placeholder {
	<div class="teaser-placeholder" aria-hidden="true"></div>
	}
</div>
```

`start-page.component.scss` — wewnątrz `.start-page-wrapper`:

```scss
.teaser-placeholder {
	min-height: 520px;
}
```

i w media query `large`:

```scss
.teaser-placeholder {
	min-height: 300px;
}
```

`start-page.component.spec.ts` — w teście `defers the stats section…` zmień oczekiwaną liczbę bloków na `2` i nazwę testu na `'defers the stats section and the demo teaser until they scroll into view'`; dodaj `expect(el().querySelector('.teaser-placeholder')).toBeTruthy();`.

- [ ] **Step 10: Uruchom pełną suitę i build**

Run: pełna suita. Expected: 0 błędów.
Run: `npx ng build 2>&1 | grep -E "Initial total|ERROR"`
Expected: initial total (gzip) ≤ 132.76 kB.

- [ ] **Step 11: Checkpoint (bez commita)**

---

### Task 14: Weryfikacja końcowa — bundle, Lighthouse ND przed/po, Playwright, 320 px

**Files:** brak zmian w kodzie, chyba że weryfikacja wykryje problem (wtedy poprawka + test w odpowiednim pliku, zgodnie z TDD).

- [ ] **Step 1: Bundle — ECharts poza initial**

Run: `npx ng build --stats-json 2>&1 | grep -E "Initial total"`
Expected: initial total (gzip) ≤ 132.76 kB.
Run:

```bash
node -e "
const s = require('./dist/new-nd/stats.json');
const withEcharts = Object.entries(s.outputs).filter(([, o]) => Object.keys(o.inputs || {}).some((i) => i.includes('node_modules/echarts') || i.includes('node_modules/zrender'))).map(([f]) => f);
console.log(withEcharts.join('\n'));
"
```

Expected: wypisane pliki to wyłącznie chunki z sekcji „Lazy chunk files” wyjścia `ng build` (żaden `main-*.js` ani `polyfills-*.js`).

- [ ] **Step 2: Lighthouse ND po zmianach (ta sama metoda co baseline)**

Run (w tle): `npx --yes http-server dist/new-nd/browser -p 4300 -s --proxy "http://localhost:4300?"`
Run: `CHROME_PATH=/usr/bin/google-chrome npx --yes lighthouse@13 http://localhost:4300/ --quiet --chrome-flags="--headless=new --no-sandbox" --output=json --output-path=<scratchpad>/nd-after.json` oraz to samo dla `http://localhost:4300/demo` (`nd-after-demo.json`).
Expected (`/`): Performance ≥ 50, Accessibility ≥ 85, Best Practices ≥ 100, SEO ≥ 82. Jeśli któraś kategoria spadła — przeanalizuj audyty z raportu (CLS od placeholderów, kontrast nowych kolorów) i popraw przed zakończeniem.

- [ ] **Step 3: Weryfikacja wizualna Playwright (desktop 1440×900 i mobile 375×812)**

Dla `/` i `/demo`: nawiguj, przewiń do końca strony (żeby uruchomić `@defer`), zrób zrzut pełnej strony, odczytaj `browser_console_messages` — **brak błędów**. Sprawdź wzrokowo: cząsteczki w hero, kursor pisania, kafelki pojawiają się, donut i wskaźniki czytelne, legenda i etykiety osi nie wychodzą poza karty, tabela demo czytelna.
Na `/demo` kliknij „Na żywo” i po 5 s potwierdź wzrost liczby zamówień; kliknij wycinek donuta i potwierdź filtr tabeli.

- [ ] **Step 4: Bardzo wąski ekran (Review Focus #5)**

Playwright, viewport 320×640, dla `/` i `/demo` po przewinięciu:

```js
() => document.documentElement.scrollWidth <= window.innerWidth;
```

Expected: `true` na obu stronach. Jeśli `false` — znajdź element (`[...document.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > innerWidth)`), popraw style (np. `min-width: 0`, `flex-wrap`), dodaj zrzut przed/po.

- [ ] **Step 5: Reduced motion**

Playwright: `browser_emulate_media` z `reducedMotion: 'reduce'`, odśwież `/` i `/demo`. Expected: treść widoczna od razu (brak elementów z `opacity: 0`), przycisk „Na żywo” wyłączony z podpowiedzią, kursor pisania nie miga, brak błędów w konsoli.

- [ ] **Step 6: Pełna suita testów i raport**

Run: pełna suita. Expected: 0 błędów.
Zatrzymaj `http-server`. Przygotuj dla użytkownika podsumowanie: rozmiar initial przed/po, Lighthouse ND przed/po (`/` i `/demo`), zrzuty ekranu, lista odstępstw od specu. **Nie commituj** — zapytaj użytkownika, czy chce commit/PR.

