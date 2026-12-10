# Przebudowa zakładki „Projekty” — plan wdrożenia

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Zastąpić obecną siatkę 14 zrzutów portfolio 12 realnych projektów: lista (2 wyróżnione + 2 sekcje) i podstrona `/projects/:slug` z faktami, opisem, galerią i miejscem na panel CMS.

**Architecture:** Treść w jednym pliku TS (`project-content.ts`) z wymiarami obrazów z generowanego pliku `project-images.generated.ts`. Zrzuty robi skrypt Playwright, skaluje sharp do WebP w kilku szerokościach; komponenty ładują je przez `NgOptimizedImage` z własnym `IMAGE_LOADER`. Lista zostaje w `PagesModule`, nowe komponenty są standalone, podstrona ładowana leniwie (jak `demo`).

**Tech Stack:** Angular 19 (NgModule + standalone), SCSS z tokenami `src/assets/styles/_variables.scss`, Karma/Jasmine, Node ESM scripts, `sharp ^0.35.6`, Playwright (nowa devDependency `playwright`).

**Spec:** `docs/superpowers/specs/2026-12-09-projects-page-redesign-design.md` (§ odwołują się do niego). Teksty opisów: `docs/research_notes/Zakładka portfolio dobre praktyki/sites_visit.md`.

## Global Constraints

- **Żaden URL ani tekst w `src/` i w zrzutach nie wskazuje panelu admina/logowania.** Wzorzec zakazany: `/admin|login|logowanie|manage\.|mawexadmin/i`. Ramka przeglądarki nie pokazuje adresu.
- Ścieżki obrazów zawsze absolutne: `/assets/images/projects/<slug>/<nazwa>-<szerokość>.webp`.
- Szerokości WebP: `desktop` 480, 768, 1080, 1440, 2160; `mobile` 390, 780, 1170; `cms` jak desktop. Bez powiększania (`withoutEnlargement`). WebP `quality: 80`.
- Viewporty zrzutów: desktop 1440×900 `deviceScaleFactor: 2`, mobile 390×844 `deviceScaleFactor: 3`; tylko viewport; `reducedMotion: 'reduce'`; czekać na `document.fonts.ready`.
- Proporcje okładki karty: 16:10 (`aspect-ratio: 16 / 10; object-fit: cover; object-position: top`).
- Linki zewnętrzne: `target="_blank" rel="noopener"` + ukryty tekst „(otwiera się w nowej karcie)”.
- Nie zgadywać faktów: `year`, `facts.scope`, `facts.status` wypełniać tylko danymi od użytkownika (spec §12); puste = nie renderować.
- Ciemny motyw serwisu (tokeny z `_variables.scss`), istniejące `RevealDirective`/`TiltDirective` z `src/app/shared/motion/`.
- Przed pełnym `ng test` / Lighthouse: `pgrep -af "jest|playwright|nx e2e|vitest|karma"` — jeśli działa test innego projektu, czekaj (co minutę, max 15 min). Pojedynczy plik testu (`--include`) można od razu.
- Komenda testu pliku: `npx ng test --watch=false --browsers=ChromeHeadless --include=<ścieżka>`.

## Review Focus

1. **Wejście bezpośrednio / odświeżenie `/projects/mawex`** — obrazy i style muszą się załadować (ścieżki absolutne). Test w Task 3 (loader zwraca URL zaczynający się od `/assets/`).
2. **Przejście „następny →” między podstronami** — Angular używa tej samej instancji komponentu; treść musi się zmienić. Test w Task 6.
3. **Ukryty lub nieistniejący slug w adresie** (`/projects/web-orders`, `/projects/xyz`) — przekierowanie na `/projects`, nie pusta strona. Test w Task 6.
4. **Projekt bez mobile / bez galerii / bez CMS** — żadnych pustych nagłówków sekcji. Test w Task 6.
5. **Klik w kartę z dołu listy** — podstrona otwiera się od góry, a „← Wszystkie realizacje” wraca na listę (scroll restoration). Test w Task 6 (konfiguracja routera) + sprawdzenie ręczne w Task 8.

---

### Task 1: Pipeline zrzutów (capture + skalowanie + manifest)

**Files:**
- Create: `scripts/project-screens.config.mjs`, `scripts/capture-project-screens.mjs`, `scripts/url-guard.mjs`, `scripts/url-guard.test.mjs`
- Modify: `scripts/make-project-images.mjs` (przepisać), `package.json` (devDependency `playwright`, skrypty `screens:capture`, `screens:build`)

**Interfaces:**
- Produces:
  - `isForbiddenUrl(url: string): boolean` w `scripts/url-guard.mjs` — `true` dla wzorca z Global Constraints.
  - Config: `export const shots: Array<{ slug: string; name: string; url: string; kind: 'desktop'|'mobile'; delayMs?: number; hide?: string[]; blur?: string[]; clickText?: string; scrollTo?: string }>`.
  - Wejście PNG: `docs/project-screens-input/<slug>/<name>.png` (capture zapisuje tu; zrzuty CMS użytkownik wrzuca tu jako `cms-*.png`). Rodzaj z nazwy: `*-mobile` → mobile, `cms-*` → cms, reszta desktop.
  - Wyjście: `src/assets/images/projects/<slug>/<name>-<w>.webp` i `src/assets/content/projects/project-images.generated.ts`:
    ```ts
    export const PROJECT_IMAGES: Record<string, { width: number; height: number; widths: number[] }> = { 'mawex/home-desktop': { … } };
    ```
    gdzie `width/height` = wymiary największego wariantu, klucz `<slug>/<name>`.

- [ ] **Step 1: Test strażnika URL** — `scripts/url-guard.test.mjs` (`node:test`):
  `isForbiddenUrl('https://www.parafia-ryglice.pl/admin/login') === true`, `('https://mawex-biuro.pl/mawexadmin') === true`, `('https://www.manage.parafiamokrzyska.pl/') === true`, `('https://przedszkolemokrzyska.pl/admin/logowanie') === true`, `('https://developerweb.developerweb.pl/login') === true`, `('https://www.nd-soft.pl/demo') === false`, `('https://mawex-biuro.pl/') === false`.
- [ ] **Step 2:** `node --test scripts/url-guard.test.mjs` → FAIL (brak modułu).
- [ ] **Step 3:** Zaimplementować `isForbiddenUrl`.
- [ ] **Step 4:** `node --test scripts/url-guard.test.mjs` → PASS.
- [ ] **Step 5: Config ujęć** — wpisać ujęcia dla 10 widocznych projektów według tabeli „Podsumowanie” w `sites_visit.md` (spec §4). Minimum: `home-desktop` (okładka), `home-mobile`, oraz 1 podstrona desktop tam, gdzie notatki ją polecają (np. `parafia-mokrzyska/ogloszenia-desktop`, `mawex/wypozyczalnia-desktop`, `omega-dulowski/flota-desktop`, `twoja-logistyka` okładka = sekcja usług z `delayMs: 6000`, `nd-soft` okładka = `/demo`, `nd-soft-template/opcje-desktop`, `postai/formularz-desktop`). Olimpijczyk wyniki: `blur` na komórkach z imieniem/nazwiskiem/rocznikiem albo pominąć ujęcie. Web-orders i Payment-App — brak ujęć (ukryte).
- [ ] **Step 6: `capture-project-screens.mjs`** — `node scripts/capture-project-screens.mjs [slug]`: dla każdego ujęcia rzuca błąd, jeśli `isForbiddenUrl(url)` (także po przekierowaniu: sprawdzić `page.url()` po `goto`); klika `clickText` (baner cookies), wstrzykuje CSS `hide` (`visibility:hidden`) i `blur` (`filter: blur(6px)`), przewija do `scrollTo`, czeka `fonts.ready` + `delayMs`, zapisuje PNG viewportu.
- [ ] **Step 7: `make-project-images.mjs`** — czyta `docs/project-screens-input/**.png`, generuje warianty WebP wg Global Constraints, pisze `project-images.generated.ts` (posortowane klucze, nagłówek „plik generowany — nie edytować”).
- [ ] **Step 8: Uruchomić** `npm run screens:capture && npm run screens:build`. Expected: ~25 PNG w `docs/project-screens-input/`, katalogi WebP dla 10 slugów, plik `.generated.ts`. Obejrzeć każdą okładkę (Read na PNG): brak banerów cookies, brak danych dzieci, brak adresu admina.
- [ ] **Step 9: Commit** — skrypty, `package.json`, `package-lock.json`, `src/assets/images/projects/**`, `project-images.generated.ts`. PNG wejściowe: dodać `docs/project-screens-input/` do `.gitignore` (źródła są duże; WebP są w repo).
  `git commit -m "feat(projects): screenshot capture pipeline and generated project images"`

### Task 2: Model i treść projektów (+ statystyki branż)

**Files:**
- Modify: `src/app/models/project-item.model.ts` (zastąpić), `src/assets/content/projects/project-content.ts` (zastąpić), `src/assets/content/stats/industries.ts`, `src/assets/content/stats/industries.spec.ts`
- Create: `src/assets/content/projects/project-content.spec.ts`

**Interfaces:**
- Consumes: `PROJECT_IMAGES` (Task 1).
- Produces (`project-item.model.ts`):
  ```ts
  export interface ProjectShot { src: string; alt: string; kind: 'desktop' | 'mobile' | 'cms'; caption?: string; width: number; height: number; widths: number[] }
  export interface ProjectItem {
    slug: string; name: string; group: 'client' | 'product'; featured: boolean; hidden?: boolean;
    label: string; year?: number; summary: string;
    challenge: string; solution: string[]; result: string;
    facts: { client: string; scope?: string; tech: string[]; status?: string };
    liveUrl?: string; cover: ProjectShot; mobile?: ProjectShot; gallery: ProjectShot[];
  }
  ```
  `src` = klucz `<slug>/<name>` (bez szerokości/rozszerzenia).
- Produces (`project-content.ts`): `projectsItems: ProjectItem[]` (12, kolejność jak w spec §4), `visibleProjects: ProjectItem[]` (bez `hidden`), `findProject(slug: string): ProjectItem | undefined` (tylko widoczne), helper `shot(key: string, kind, alt: string, caption?: string): ProjectShot` (bierze wymiary z `PROJECT_IMAGES`, rzuca błąd przy braku klucza).

- [ ] **Step 1: Testy treści** w `project-content.spec.ts`:
  - slugi unikalne i pasują do `/^[a-z0-9-]+$/`;
  - dokładnie 2 `featured`: `przedszkole-mokrzyska`, `olimpijczyk-proszowki`;
  - `visibleProjects` nie zawiera `web-orders`, `payment-app`; `projectsItems.length === 12`;
  - żaden `liveUrl` ani żaden tekst (`JSON.stringify(projectsItems)`) nie pasuje do `/admin|login|logowanie|manage\.|mawexadmin/i`;
  - `postai` nie ma `liveUrl`;
  - każdy `cover` ma `width > 0`, `height > 0`, `widths.length > 0`, niepuste `alt`;
  - `summary.length` w zakresie 120–200 dla widocznych;
  - `findProject('web-orders')` i `findProject('xyz')` → `undefined`.
- [ ] **Step 2:** uruchomić plik → FAIL.
- [ ] **Step 3: Model i treść.** Teksty `summary/challenge/solution/result/facts.client/facts.tech` napisać na podstawie sekcji 1–12 `sites_visit.md` („Szkic opisu”, „Funkcje”, tech hints), bez wymyślonych liczb (wyjątek: „ponad 100 tys. odwiedzin” u Parafii Mokrzyska jest w notatkach). `year/scope/status` pominąć. `label` wg spec §4. `liveUrl` wg §4 (nd-soft → `https://www.nd-soft.pl/demo`; postai, web-orders, payment-app — brak). Web-orders/Payment-App: `hidden: true`, okładka — ujęcie zastępcze z nd-soft (zostaną podmienione po dostarczeniu zrzutów). Sekcja CMS: `gallery` bez `cms` do czasu zrzutów od użytkownika.
- [ ] **Step 4:** test → PASS.
- [ ] **Step 5: Statystyki** — w `industries.ts` zamienić `id` realizacji klientów na slugi (`Olimpijczyk`→`olimpijczyk-proszowki`, `Kinder`→`przedszkole-mokrzyska`, `Mawex`→`mawex`, `Tlog`→`twoja-logistyka`, `Omega`→`omega-dulowski`, `Parish`→`parafia-mokrzyska`, `Parish2`→`parafia-ryglice`); reszta bez zmian. W `industries.spec.ts` pierwszy test: `projectsItems.filter(p => p.group === 'client').forEach(p => expect(assigned).toContain(p.slug))`.
- [ ] **Step 6:** `--include=src/assets/content/stats/industries.spec.ts` i `--include=src/app/pages/start-page/stats-section` → PASS (licznik `projectCount` bez zmian).
- [ ] **Step 7: Commit** `feat(projects): new project model and content for 12 projects`

### Task 3: Loader obrazów i ramka przeglądarki

**Files:**
- Create: `src/app/pages/projects-page/project-image.loader.ts` (+ `.spec.ts`), `src/app/pages/projects-page/browser-frame/browser-frame.component.{ts,html,scss,spec.ts}`

**Interfaces:**
- Produces:
  - `projectImageLoader(config: ImageLoaderConfig): string` → `/assets/images/projects/${src}-${width ?? config.loaderParams?.['fallbackWidth']}.webp`; `PROJECT_IMAGE_LOADER_PROVIDER = { provide: IMAGE_LOADER, useValue: projectImageLoader }`.
  - `srcsetFor(shot: ProjectShot): string` → `"480w, 768w, …"` z `shot.widths`.
  - `BrowserFrameComponent` (standalone, selector `app-browser-frame`, `@Input() variant: 'desktop' | 'mobile' = 'desktop'`, treść przez `<ng-content>`): pasek z trzema kropkami (`aria-hidden="true"`), bez pola adresu; wariant mobile = zaokrąglona ramka telefonu.

- [ ] **Step 1: Testy** — loader: `({ src: 'mawex/home-desktop', width: 768 })` → `'/assets/images/projects/mawex/home-desktop-768.webp'`; bez `width` z `loaderParams: { fallbackWidth: 1440 }` → `…-1440.webp`; wynik zawsze zaczyna się od `/assets/`. `srcsetFor({ widths: [480, 768] } as ProjectShot)` → `'480w, 768w'`. Ramka: renderuje projekcję, ma 3 elementy `.browser-frame__dot`, nie zawiera tekstu `http`.
- [ ] **Step 2:** FAIL → **Step 3:** implementacja → **Step 4:** PASS (`--include=src/app/pages/projects-page/project-image.loader.spec.ts`, `--include=src/app/pages/projects-page/browser-frame`).
- [ ] **Step 5: Commit** `feat(projects): image loader and browser frame`

### Task 4: Karta projektu

**Files:**
- Create: `src/app/pages/projects-page/project-card/project-card.component.{ts,html,scss,spec.ts}`

**Interfaces:**
- Consumes: `ProjectItem`, `BrowserFrameComponent`, `projectImageLoader`, `srcsetFor`, `RevealDirective`, `TiltDirective`.
- Produces: `ProjectCardComponent` (standalone, selector `app-project-card`), wejścia `project = input.required<ProjectItem>()`, `featured = input(false)`, `priority = input(false)`. Provider `PROJECT_IMAGE_LOADER_PROVIDER` w komponencie.

- [ ] **Step 1: Testy:** `<article>` zawiera `<h3>` z dokładnie jednym `<a>` o `href` `/projects/<slug>`; brak innych `<a>` w karcie (link live nie na karcie); obraz okładki ma `alt` z treści, atrybuty `width/height`, `ngSrcset`; `priority=true` → `fetchpriority="high"`, inaczej `loading="lazy"`; `year` renderowany tylko gdy jest; `featured=true` dodaje klasę `project-card--featured`.
- [ ] **Step 2:** FAIL → **Step 3:** implementacja (link rozciągnięty `::after` na całą kartę; widoczny focus na karcie przez `:focus-within`; `sizes`: featured `(min-width: 992px) 50vw, 100vw`, zwykła `(min-width: 1200px) 33vw, (min-width: 768px) 50vw, 100vw`) → **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(projects): project card`

### Task 5: Strona listy `/projects`

**Files:**
- Modify: `src/app/pages/projects-page/projects-page.component.{ts,html,scss,spec.ts}` (przepisać; usunąć modal `item-overview`, `itemSelected$`, `scroll-off`), `src/app/pages/pages.module.ts` (import `ProjectCardComponent`)

**Interfaces:**
- Consumes: `visibleProjects`, `ProjectCardComponent`.
- Produces: `ProjectsPageComponent` z polami `featured: ProjectItem[]`, `clients: ProjectItem[]` (client, nie featured), `products: ProjectItem[]`.

- [ ] **Step 1: Testy (zastąpić stary spec):** jeden `<h1>`; 2 karty `.projects__featured app-project-card`; sekcje z `<h2>` „Realizacje dla klientów” i „Produkty i aplikacje ND-Soft”, każda jako `<ul>` z `<li>`; łączna liczba kart = `visibleProjects.length`; tylko pierwsza karta featured ma `priority`; brak elementu `.item-overview`; CTA `a[href="/contact"]` z tekstem „Porozmawiajmy”.
- [ ] **Step 2:** FAIL → **Step 3:** implementacja (siatka 3/2/1 kol. przy ≥1200/≥768/mobile; featured 2/1 kol.; lead 1–2 zdania o realizacjach z własnym CMS) → **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(projects): new projects list page`

### Task 6: Podstrona `/projects/:slug`

**Files:**
- Create: `src/app/pages/project-detail-page/project-detail-page.component.{ts,html,scss,spec.ts}`
- Modify: `src/app/app-routing.module.ts` (trasa `projects/:slug` z `loadComponent`; `RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled', bindToComponentInputs: true })` — `bindToComponentInputs` to opcja `ExtraOptions` w Angular 19)

**Interfaces:**
- Consumes: `findProject`, `visibleProjects`, `BrowserFrameComponent`, loader, `GalleryLightboxComponent` (Task 7 — w tym tasku galeria renderuje miniatury jako `<button>` z `(click)="open(index)"`; `open` na razie ustawia `activeIndex = signal<number | null>`).
- Produces: `ProjectDetailPageComponent` (standalone) z `slug = input.required<string>()`, `project = computed(...)`, `prev/next = computed<ProjectItem | null>` (wśród `visibleProjects`, bez zawijania), `activeIndex`.

- [ ] **Step 1: Testy** (TestBed z `provideRouter([...])` i `RouterTestingHarness`):
  - `/projects/mawex` → `<h1>` = `name`; `document.title` zawiera nazwę projektu i „ND-Soft”; `meta[name=description]` = `summary`;
  - nawigacja `/projects/mawex` → `/projects/twoja-logistyka` na tej samej instancji zmienia `<h1>` (Review Focus 2);
  - `/projects/web-orders` i `/projects/xyz` → końcowy URL `/projects` (Review Focus 3);
  - link live: `target="_blank"`, `rel="noopener"`, ukryty tekst „(otwiera się w nowej karcie)”; projekt bez `liveUrl` (postai) — brak linku;
  - projekt bez `mobile`, bez `gallery` i bez `cms` → brak `.project-detail__mobile`, `.project-detail__gallery`, `.project-detail__cms` (Review Focus 4; użyć danych testowych przez podmianę providera treści albo wybrać istniejący projekt spełniający warunek);
  - tabela faktów nie renderuje wierszy dla pustych `year/scope/status`;
  - pierwszy projekt nie ma „← poprzedni”, ostatni nie ma „następny →”;
  - router ma `scrollPositionRestoration === 'enabled'` (Review Focus 5).
- [ ] **Step 2:** FAIL → **Step 3:** implementacja: przekierowanie przez `Router.navigate(['/projects'], { replaceUrl: true })` w `effect`, gdy `project()` jest `undefined`; `Title`/`Meta` w `effect`; hero: okładka w ramce desktop + mobile w ramce telefonu (obok ≥992 px); sekcje Wyzwanie / Co zrobiliśmy (`<ul>`) / Efekt; galeria; sekcja CMS z podpisem `caption`; nawigacja prev/next; CTA `/contact`. Sprawdzić `nav-bar`: `routerLinkActive` na „projekty” aktywny również na `/projects/mawex` (domyślnie `exact: false` — potwierdzić w teście nav-bar lub ręcznie).
- [ ] **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(projects): project detail page with routing`

### Task 7: Lightbox galerii

**Files:**
- Create: `src/app/pages/project-detail-page/gallery-lightbox/gallery-lightbox.component.{ts,html,scss,spec.ts}`
- Modify: `project-detail-page.component.html/.ts` (podpięcie)

**Interfaces:**
- Consumes: `ProjectShot[]`, `activeIndex` z Task 6.
- Produces: `GalleryLightboxComponent` (standalone), `shots = input.required<ProjectShot[]>()`, `index = model<number | null>()`. Własny dialog na `<dialog>` + `showModal()` (natywny focus trap i Escape) — **nie** `p-image` (decyzja planu: przewidywalny powrót fokusu, mniej zależności).

- [ ] **Step 1: Testy:** ustawienie `index=1` otwiera `dialog[open]` z `aria-label` = `caption ?? alt`; strzałki ←/→ i przyciski zmieniają obraz (bez zawijania); Escape i przycisk „Zamknij” ustawiają `index` na `null`; po zamknięciu fokus wraca na miniaturę, która otworzyła podgląd; obraz w lightboxie używa największego wariantu.
- [ ] **Step 2:** FAIL → **Step 3:** implementacja → **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(projects): accessible gallery lightbox`

### Task 8: Sprzątanie i weryfikacja całości

**Files:**
- Delete: `src/assets/images/project-page/` (cały katalog, łącznie z `.claude` jeśli to placeholder sandboxa — **nie** usuwać, jeśli ma treść; zgłosić)
- Modify: `my-projects.md` (dopisać PostAI pod `#PostAI` z url `https://www.developerweb.pl/`), `docs/superpowers/specs/2026-12-09-projects-page-redesign-PROGRESS.md` (stan: wdrożone, co czeka na użytkownika)

- [ ] **Step 1:** `grep -rn "project-page/" src` → brak wyników; usunąć katalog.
- [ ] **Step 2:** `grep -rniE "admin|login|logowanie|manage\.|mawexadmin" src/app src/assets/content` → brak trafień poza testami strażnika.
- [ ] **Step 3:** pełny `npx ng test --watch=false --browsers=ChromeHeadless` (po sprawdzeniu `pgrep`, Global Constraints) → wszystkie PASS; `npx ng build` → bez błędów i bez przekroczeń budżetów.
- [ ] **Step 4: Ręcznie** (`ng serve` + Playwright MCP): `/projects` i 3 podstrony na 1440×900 i 390×844 — brak poziomego przewijania; Tab przez karty widoczny focus; lightbox z klawiatury; klik w kartę z dołu listy → podstrona od góry; odświeżenie `/projects/mawex` ładuje obrazy; reduced motion bez animacji.
- [ ] **Step 5:** Lighthouse mobile `/projects` na buildzie produkcyjnym (`scripts/measure-lighthouse.mjs` lub `npx lighthouse`): cel Perf ≥ 90, A11y = 100, CLS ≤ 0,1; zapisać wyniki w PROGRESS.
- [ ] **Step 6: Commit** `chore(projects): remove old project images, update docs`

## Po wdrożeniu (czeka na użytkownika)

- Zrzuty CMS → `docs/project-screens-input/<slug>/cms-*.png` (przycięty pasek adresu, fikcyjne/rozmyte dane) → `npm run screens:build` → dopisać `shot('<slug>/cms-…', 'cms', alt, caption)` do `gallery`.
- Web-orders, Payment-App: zrzuty + opis → zdjąć `hidden`.
- Rok / zakres / status (spec §12) → uzupełnić `year`, `facts.scope`, `facts.status`.
- PostAI: po przeniesieniu kluczy API za backend dodać `liveUrl`.
