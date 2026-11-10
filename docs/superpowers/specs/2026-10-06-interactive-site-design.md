# Interaktywna strona ND Soft — animacje i wykresy ECharts

Data: 2026-10-06
Status: projekt zaakceptowany w rozmowie, czeka na review specu

## 1. Cel

Strona jest obecnie statyczna. Chcemy, aby:

- przyciągała uwagę klienta (MŚP, instytucje lokalne) ruchem i interakcją,
- stanowiła **namacalny dowód** umiejętności budowania nowoczesnych aplikacji webowych,
- nie straciła na wydajności, SEO ani dostępności — strona sama jest dowodem jakości.

**Kryterium sukcesu:** po wejściu na stronę klient od razu widzi, że strona „żyje”, ma pod ręką interaktywne demo
aplikacji biznesowej, a wynik Lighthouse samej strony nie spada względem stanu obecnego.

## 2. Decyzje

| Temat | Decyzja |
|---|---|
| Rola wykresów | Oba: małe wykresy „o firmie” na stronie startowej + osobna strona demo dashboardu |
| Dane „o firmie” | (a) branże klientów z `project-content.ts`, (b) wyniki Lighthouse realizacji z publicznym URL |
| Intensywność ruchu | Średnia: reveal przy scrollu, tilt/glow kafelków, liczniki, animowane wykresy + tło cząsteczkowe i efekt pisania w hero. Bez custom kursora i magnetycznych przycisków |
| Scenariusz demo | Panel firmy usługowej: zamówienia, faktury, magazyn (nawiązanie do Orders / Invoices / Wareh) |
| Podejście techniczne | Lekkie i natywne: własne dyrektywy (IntersectionObserver, CSS), własny canvas, `echarts` + `ngx-echarts` z modularnym importem i leniwym ładowaniem. Bez GSAP, tsParticles i `@angular/animations` |

## 3. Architektura

### 3.1 Warstwa ruchu — `src/app/shared/motion/` (standalone)

| Jednostka | Odpowiedzialność | Zależności |
|---|---|---|
| `MotionPreferenceService` | Sygnał `reducedMotion` z `matchMedia('(prefers-reduced-motion: reduce)')`, aktualizowany przy zmianie. Jedyne źródło prawdy dla warstwy ruchu | — |
| `RevealDirective` (`appReveal`) | Dodaje klasę `is-visible` przy wejściu w viewport (jednorazowo, potem `unobserve`). Wejście `[revealDelay]` (ms) ustawiane jako zmienna CSS `--reveal-delay`. Przy reduced motion — `is-visible` od razu. Style bazowe `.reveal` / `.reveal.is-visible` w globalnym `_motion.scss` | IntersectionObserver, serwis |
| `TiltDirective` (`appTilt`) | Na `pointermove` ustawia `transform: perspective() rotateX/Y` (max 6°) oraz zmienne `--glow-x`, `--glow-y` (w %). Reset na `pointerleave`. Aktywna wyłącznie przy `matchMedia('(hover: hover)')` i bez reduced motion. Nasłuch w `NgZone.runOutsideAngular`, aktualizacje w `requestAnimationFrame` | serwis, NgZone |
| `CountUpDirective` (`appCountUp`) | Animuje `textContent` od 0 do `[appCountUp]` (easeOutCubic, 1200 ms) przy wejściu w viewport; przy zmianie wartości animuje od poprzedniej. Reduced motion — wartość końcowa od razu. Formatowanie `Intl.NumberFormat('pl-PL')` | IntersectionObserver, serwis |
| `ParticleFieldComponent` (`app-particle-field`) | Canvas absolutnie pozycjonowany pod treścią hero. Punkty łączone liniami poniżej progu odległości, odpychane przez kursor. Liczba punktów: ~80 desktop, ~35 przy szerokości < 640 px. Uwzględnia `devicePixelRatio`. Pętla `requestAnimationFrame` poza strefą Angulara, pauzowana gdy hero poza viewportem lub `document.hidden`. Reduced motion — jedna statyczna klatka. `aria-hidden="true"` | serwis, NgZone |
| `TypewriterComponent` (`app-typewriter`) | Cyklicznie pisze/kasuje frazy z `[words]`. Pełne zdanie w elemencie `.visually-hidden` dla czytników, animowany span `aria-hidden="true"`. Reduced motion — pokazuje pierwszą frazę bez animacji | RxJS, serwis |

### 3.2 Wykresy — `src/app/shared/charts/`

- `echarts-core.ts` — modularny import z `echarts/core`; rejestracja tylko: `BarChart`, `LineChart`, `PieChart`,
  `GaugeChart`, `GridComponent`, `TooltipComponent`, `LegendComponent`, `DataZoomComponent`, `CanvasRenderer`. Eksportuje provider `provideEchartsCore({ echarts })` dla `ngx-echarts`.
- `nd-dark.theme.ts` — motyw ECharts z tokenów `_variables.scss`: tło przezroczyste, tekst `#cdc6ec`, linie osi
  `rgba(255,255,255,0.12)`, paleta kategoryczna oparta o `#8b7bff`, `#ff6fc9` i uzupełnienia. Paleta walidowana
  zgodnie z zasadami skilla `dataviz` (kontrast na `#0a0618`, rozróżnialność).
- `ChartCardComponent` (`app-chart-card`) — szklana karta: `[title]`, `[options]`, opcjonalny `[height]`, emituje
  `(chartClick)`. Owija dyrektywę `echarts` z `autoResize`. Przy reduced motion wymusza `animation: false`.

Wszystkie komponenty używające ECharts są standalone, aby `@defer` mógł je wydzielić do osobnego chunka.

### 3.3 Treści — `src/assets/content/stats/`

- `industries.ts` — branże i przypisane projekty (nazwy zgodne z `ProjectItem.name`):

  | Branża | Projekty |
  |---|---|
  | Edukacja i sport | Olimpijczyk, Kinder, Zawody |
  | Usługi dla firm | Mawex, Marbud |
  | Logistyka i transport | Tlog, Omega |
  | Organizacje i parafie | Parish |
  | Aplikacje biznesowe | Orders, Invoices, Wareh, Charts |
  | Własne produkty i AI | PostAI, OldNd |

  Test jednostkowy pilnuje, że każdy projekt z `project-content.ts` jest przypisany dokładnie raz.

- `lighthouse.ts` — `{ measuredAt: string; strategy: 'mobile'; sites: { name; url; performance; accessibility;
  bestPractices; seo }[] }`. Dane z jednorazowego pomiaru Lighthouse 13 CLI (mobile, mediana z 3 przebiegów; API PageSpeed Insights bez klucza zwraca 429), skrypt `scripts/measure-lighthouse.mjs`, dla 8 realizacji z `liveUrl`.
  **Przed publikacją wyniki pokazujemy właścicielowi** — decyzja, czy słabe strony pominąć lub najpierw poprawić.

### 3.4 Routing i nawigacja

- Nowa trasa `demo` → `loadComponent` (standalone `DemoPageComponent`). `StartPageComponent` przechodzi na standalone (wymóg `@defer`).
- Link „Demo” w `nav-bar` i w stopce.

## 4. Strona startowa

| Sekcja | Zmiana |
|---|---|
| Hero | `app-particle-field` w tle. `h1` bez zmian (SEO). `h3` → „Tworzymy nowoczesne” + `app-typewriter` z frazami: strony internetowe / aplikacje webowe / dashboardy / systemy dla firm. CTA: „Zobacz demo” (`/demo`) i „Kontakt” (`/contact`) |
| Co oferujemy | `appReveal` kaskadowo (opóźnienie 80 ms × indeks), `appTilt` z poświatą `radial-gradient` na `--glow-x/y`, uniesienie ikony na hover |
| **Nowa: „W liczbach”** (po „Co oferujemy”) | 3 liczniki `appCountUp`: liczba projektów, liczba branż, średni wynik Lighthouse Performance. Lewa karta: donut „Branże naszych klientów” — klik w wycinek pokazuje listę projektów tej branży z linkiem do `/projects`. Prawa karta: 4 wskaźniki (gauge) Lighthouse — domyślnie średnia, przełącznik (`p-selectButton` lub lista przycisków) pokazuje pojedynczą stronę. Podpis: „Pomiar: Lighthouse 13, urządzenia mobilne, {measuredAt}”. Sekcja w `@defer (on viewport)` z `@placeholder` o stałej wysokości (brak CLS) i `@error` |
| Dlaczego warto nam zaufać | `appReveal` kaskadowo, delikatny `appTilt` |
| Jak pracujemy | Linia łącząca kroki rysuje się przy reveal (CSS `transform: scaleX` → 1), numery kroków zapalają się kolejno |
| **Nowa: teaser demo** (przed referencjami) | Szklana karta z tekstem „Zobacz, jak wygląda aplikacja, którą możemy dla Ciebie zbudować”, mały wykres liniowy „zamówienia na żywo” (nowy punkt co 2 s, tylko gdy karta w viewport i karta przeglądarki widoczna; wyłączony przy reduced motion) i CTA „Otwórz demo”. W `@defer (on viewport)` |
| Referencje | `appReveal` kaskadowo. Bez karuzeli |

## 5. Strona `/demo` — „Panel zarządzania firmą”

### 5.1 Układ

- Nagłówek „Demo: panel zarządzania firmą”, etykieta „Dane przykładowe, generowane w Twojej przeglądarce”, zdanie
  wyjaśniające + link do kontaktu.
- Pasek sterowania: zakres (`7d` / `30d` / `12m`), przełącznik „Na żywo”, przycisk „Losuj nowe dane”.
- Siatka kart: 3 kolumny desktop, 2 tablet, 1 mobile.

| Karta | Wykres | Interakcja |
|---|---|---|
| KPI ×4 | Przychód, liczba zamówień, średnia wartość zamówienia, zaległe faktury; sparkline + zmiana % vs poprzedni okres | `appCountUp` przy zmianie danych |
| Zamówienia i przychód | linia (przychód) + słupki (zamówienia), dwie osie Y | `dataZoom` (inside + slider na desktop), tooltip; w trybie na żywo nowy punkt co 2 s |
| Status zamówień | donut: nowe / w realizacji / wysłane / dostarczone | klik w wycinek ustawia `statusFilter` (ponowny klik czyści) |
| Faktury | słupki skumulowane: opłacone / oczekujące / przeterminowane, per okres | toggle serii w legendzie |
| Stany magazynowe | poziome słupki ~10 produktów + nakładający się słupek-kontur „Stan minimalny”; poniżej minimum w kolorze akcentu | tooltip „do zamówienia: N szt.” |
| Ostatnie zamówienia | natywna `<table>` (PrimeNG nie ma skonfigurowanego motywu), 8 wierszy, status jako badge CSS | filtr z `statusFilter`, sortowanie kolumn |

### 5.2 Dane i stan

- `demo-data.ts` — generator deterministyczny (PRNG `mulberry32` z seedem). Funkcje czyste:
  `generateDataset(seed, range, today) → DemoDataset` oraz `nextLiveOrder(dataset, rand) → DemoDataset`
  (tryb na żywo dopisuje nowe zamówienie do bieżącego okresu).
  `DemoDataset` zawiera serie czasowe, statusy, faktury, magazyn i listę zamówień — spójne ze sobą
  (suma zamówień w seriach = liczba w KPI, rozkład statusów = statusy w tabeli).
- `DemoPageComponent` trzyma stan w sygnałach: `seed`, `range`, `live`, `statusFilter`; `dataset` i opcje wykresów
  jako `computed`. Opcje wykresów budowane przez czyste funkcje w `demo-chart-options.ts` (testowalne bez DOM).
- Tryb na żywo: `interval(2000)` aktywny tylko gdy `live() && !document.hidden && !reducedMotion`; sprzątany
  przez `takeUntilDestroyed`.

### 5.3 Błędy i brzegi

- Nieudane ładowanie chunka ECharts → `@error` z komunikatem i przyciskiem „Spróbuj ponownie” (reload). Wykresy demo
  w `@defer (on immediate)`.
- `autoResize` na wszystkich wykresach; na < 640 px slider `dataZoom` ukryty.
- Pusta tabela po filtrze → komunikat „Brak zamówień o tym statusie”.

## 6. Wydajność i dostępność

- ECharts poza głównym bundlem: strona startowa przez `@defer (on viewport)`, `/demo` przez lazy module.
- Budżet: przyrost initial bundle < 15 kB gzip — porównanie `ng build` przed/po.
- Animacje tylko na `transform` / `opacity`; canvas i tilt poza strefą Angulara.
- `prefers-reduced-motion` respektowane przez każdą jednostkę ruchu (pkt 3.1) i wykresy.
- Lighthouse strony ND (mobile) po zmianach nie niższy niż przed — pomiar przed i po.
- Elementy dekoracyjne `aria-hidden`; wykresy mają `aria-label` z krótkim opisem; interakcje dostępne także z klawiatury
  (przełączniki i filtry jako zwykłe przyciski, nie tylko klik w wykres).

## 7. Testy

- Jednostkowe: `MotionPreferenceService`; `RevealDirective`, `CountUpDirective` (mock IntersectionObserver, reduced
  motion); `TiltDirective` (brak hover, reduced motion); `TypewriterComponent` (fakeAsync); `DemoDataService`
  (`demo-data.ts`: determinizm dla seeda, zakresy, spójność sum); `demo-chart-options` (filtr statusu, zakresy); `industries.ts`
  (pokrycie wszystkich projektów dokładnie raz).
- Komponentowe: `StartPageComponent` i `DemoPageComponent` renderują się ze stubem ECharts; istniejące specy dalej
  przechodzą.
- Weryfikacja: Playwright — zrzuty strony startowej i `/demo` (desktop + mobile), sprawdzenie konsoli; Lighthouse
  strony ND przed i po.

## 8. Poza zakresem

Zapisywanie stanu demo, eksport CSV/PDF, tryb jasny, prawdziwy backend, i18n, karuzela referencji, custom kursor,
magnetyczne przyciski, automatyczne odświeżanie danych Lighthouse.

## 9. Nowe zależności

- `echarts` (5.x/6.x — wersja zgodna z `ngx-echarts`)
- `ngx-echarts` (wersja zgodna z Angular 19)
