# Przebudowa zakładki „Projekty” — portfolio z podstronami projektów

Data: 2026-12-09
Status: zaakceptowany przez użytkownika (2026-12-09)
Materiały: raport `docs/reports/Zakładka portfolio dobre praktyki.md`, notatki z wizyt
`docs/research_notes/Zakładka portfolio dobre praktyki/sites_visit.md` (sekcje 1–12 + „Podsumowanie”), zrzuty kandydackie w `…/screens/`.

## 1. Cel i powód

Obecna zakładka `/projects` to siatka 14 zrzutów z ogólnymi tekstami marketingowymi niezwiązanymi z projektami
(np. Mawex: „Tworzymy strony od podstaw…”), bez nazw projektów, z literówkami. Użytkownik chce **pochwalić się
realnymi realizacjami** przed potencjalnymi klientami (MŚP, parafie, szkoły/przedszkola, firmy transportowe):
każdy projekt ma mieć dobry zrzut, link do działającej strony i konkretny opis tego, co strona/aplikacja robi.

**Sukces:** klient z danej branży (np. proboszcz) w 30 s widzi realizację podobną do swojej potrzeby, rozumie,
co dostał tamten klient (w tym własny panel CMS), i ma jeden oczywisty krok — kontakt. Każdy projekt ma własny
link, który można wysłać klientowi.

## 2. Cele, nie-cele, anty-cele

**Cele**
- Lista = 11 pozycji z `my-projects.md` (bez wpisów `*-Admin`) + PostAI. Usunięte: Invoices, Wareh, Charts, Zawody, Marbud, OldNd.
- Układ A: 2 wyróżnione projekty + siatka kart w dwóch sekcjach + podstrona `/projects/:slug` dla każdego projektu.
- Opisy pisane na podstawie wizyt (szkice w `sites_visit.md`), w formacie „Wyzwanie / Co zrobiliśmy / Efekt”.
- Galeria na podstronie: strona główna, podstrona, mobile, **panel CMS (zrzuty od użytkownika)**.
- Pipeline zrzutów: skrypt Playwright → sharp → WebP w kilku szerokościach + manifest.

**Nie-cele (na teraz)**
- SSR/prerender tras (osobny krok później; aplikacja zostaje CSR).
- Filtrowanie/wyszukiwarka projektów (12 pozycji — wystarczą 2 sekcje).
- Wersja EN zakładki.
- Poprawki na stronach klientów (lista problemów z wizyt jest osobnym zadaniem dla użytkownika).

**Anty-cele (porażka, nawet jeśli „działa”)**
- **Jakikolwiek link lub widoczny adres panelu admina/logowania** (`/admin`, `/mawexadmin`, `manage.*`, `/login`) — w treści, zrzucie (pasek adresu) czy kodzie.
- Dane osobowe na zrzutach (nazwiska i roczniki dzieci u Olimpijczyka, wizerunki osób) bez rozmycia.
- Wymyślone metryki („+300% ruchu”) — tylko fakty z wizyt.
- Pogorszenie wydajności zakładki (LCP, CLS) względem obecnej.
- Publiczny link do PostAI, dopóki klucze API są w `config.js` (patrz §8).

## 3. Rozważone podejścia

| | Podejście | Za | Przeciw |
|---|---|---|---|
| **A (wybrane)** | Wyróżnione + siatka + podstrona `/projects/:slug` | Link do każdego projektu, miejsce na galerię i panel CMS, dostępność prostsza niż w modalu, standard branżowy | Najwięcej pracy (nowa trasa, dłuższe treści); pełne SEO dopiero z prerenderem |
| B | Siatka + rozbudowany modal | Mniej pracy, kontynuacja obecnego wzorca | Brak linku do projektu, niewidoczne dla Google, trudniejszy fokus/klawiatura |
| C | Jedna strona „zygzak” | Prosta | Przy 12 pozycjach bardzo długa, brak miejsca na galerię i CMS |

Użytkownik wybrał A (rekomendacja: jedyne podejście, które daje miejsce na panel CMS i linki do wysłania klientowi).

## 4. Treść — lista projektów

Dwie sekcje. Slug = segment URL i klucz plików graficznych.

**Realizacje dla klientów**

| slug | Nazwa wyświetlana | Branża (etykieta) | Link live | Uwagi |
|---|---|---|---|---|
| `przedszkole-mokrzyska` | Przedszkole w Mokrzyskach | Edukacja | przedszkolemokrzyska.pl | **wyróżniony**; najlepszy desktop i mobile |
| `olimpijczyk-proszowki` | Klub pływacki Olimpijczyk | Sport | olimpijczyk-proszowki.pl | **wyróżniony**; zrzut wyników tylko z rozmyciem |
| `parafia-ryglice` | Parafia w Ryglicach | Parafie | parafia-ryglice.pl | |
| `parafia-mokrzyska` | Parafia w Mokrzyskach | Parafie | parafiamokrzyska.pl | tylko desktop (mobile ma błąd) |
| `mawex` | MAWEX — obsługa przewoźników | Usługi dla firm | mawex-biuro.pl | zrzut wypożyczalni do powtórki |
| `twoja-logistyka` | Twoja Logistyka | Logistyka | twojalogistyka.com.pl | zrzut po ~6 s (animacja hero) |
| `omega-dulowski` | OMEGA-DULOWSKI | Transport | omega-dulowski.ovh | |

**Produkty i aplikacje ND-Soft**

| slug | Nazwa | Typ | Link live | Uwagi |
|---|---|---|---|---|
| `nd-soft` | Strona ND-Soft z demo panelu | Strona firmowa | nd-soft.pl/demo | zrzut `/demo` |
| `nd-soft-template` | Szablon strony firmowej | Produkt | soft-template.developerweb.pl | pokazywać jako szablon |
| `postai` | PostAI | Aplikacja AI | **brak linku do czasu naprawy kluczy** | |
| `web-orders` | WebOrders — obsługa zleceń | Aplikacja webowa | brak (tylko logowanie) | zrzuty i opis od użytkownika |
| `payment-app` | Płatności | Aplikacja webowa | brak (tylko logowanie) | zrzuty i opis od użytkownika |

Wyróżnione: Przedszkole i Olimpijczyk (oba z własnym CMS, najmocniejsze wizualnie). Kolejność w siatce = kolejność w tabeli.

**Opis projektu (model treści):**
- `summary` — 1 zdanie na kartę (120–200 znaków), konkret, bez marketingu.
- `challenge`, `solution` (lista 3–6 punktów: funkcje), `result` — na podstronę; łącznie ~150–300 słów.
  `result` bez liczb, chyba że są w notatkach (np. „ponad 100 tys. odwiedzin” u Parafii Mokrzyska).
- `facts`: klient, branża, zakres (np. „projekt, wdrożenie, CMS”), rok, technologie, status (np. „w produkcji”).
- Forma zwrotu: bezosobowa/„Twój” zgodnie z resztą serwisu (zakładka nie zwraca się wprost do czytelnika poza CTA).
- Źródło tekstów: szkice z `sites_visit.md`, dopracowane; dla Web-orders i Payment-App — tekst od użytkownika.

## 5. Układ i zachowanie

### 5.1 `/projects` — lista
```
Nagłówek: „Realizacje” + 1–2 zdania leadu
[ Wyróżniony 1 (duży kafel, zrzut + nazwa + summary + etykiety) ] [ Wyróżniony 2 ]
H2 „Realizacje dla klientów”   → siatka 3 / 2 / 1 kol. (≥1200 / ≥768 / mobile)
H2 „Produkty i aplikacje ND-Soft” → ta sama siatka
CTA: „Masz podobny projekt? Porozmawiajmy” → /contact
```
- **Karta:** `<li>` z `<article>`; zrzut desktop 16:10 w cienkiej „ramce przeglądarki” (CSS: pasek z trzema kropkami, **bez adresu URL**);
  etykieta branży/typu; `<h3>` z jedynym linkiem (`routerLink` do podstrony) rozciągniętym na całą kartę przez `::after`;
  summary; rok. Link live — **nie na karcie** (tylko na podstronie), by karta miała jeden cel.
- Hover: lekkie uniesienie i cień (istniejąca `TiltDirective`/`RevealDirective` z `shared/motion` — reużyć, respektują reduced motion).
- Motyw: zostaje ciemny styl serwisu (`$darkMeshGradient`, tokeny z `_variables.scss`) — spójność z resztą strony ważniejsza
  niż rekomendacja jasnego tła z raportu. *(decyzja projektanta)*

### 5.2 `/projects/:slug` — podstrona projektu
```
← Wszystkie realizacje
H1 nazwa · etykieta · [Zobacz stronę ↗] (jeśli liveUrl)
Hero: zrzut desktop w ramce + zrzut mobile obok (≥992 px), pod spodem na mobile
Tabela faktów (klient, branża, zakres, rok, technologie, status)
Wyzwanie / Co zrobiliśmy (lista) / Efekt
Galeria: podstrona(y) · mobile · „Panel zarządzania (CMS)” — miniatury, klik = powiększenie (lightbox)
Nawigacja: ← poprzedni | następny →
CTA kontaktowe
```
- Nieznany slug → przekierowanie na `/projects`.
- Tytuł karty przeglądarki per projekt (`Title`), `Meta` description = summary.
- Link live: `target="_blank" rel="noopener"`, ikona + ukryty tekst „(otwiera się w nowej karcie)”.
- Lightbox: PrimeNG `p-image` z podglądem **albo** własny dialog — warunek: fokus wchodzi i wraca, Escape zamyka,
  `aria-modal`. Wybór należy do wykonawcy po sprawdzeniu, czy `p-image` spełnia warunki dostępności.
- Sekcja CMS: podpis „Panel zarządzania — klient sam publikuje ogłoszenia, galerie…” (treść per projekt); jeśli brak zrzutów CMS — sekcja się nie renderuje.

### 5.3 Wpływ na resztę serwisu
- `src/assets/content/stats/industries.ts` i jego spec (`industries.spec.ts` wymaga, by każdy projekt portfolio był przypisany do branży):
  zaktualizować `id` na nowe slugi dla pozycji z portfolio; pozycje spoza portfolio (Zawody, Marbud, MexemTrans…) **zostają** w statystykach
  (to liczba klientów, nie portfolio). Linki w `stats-section` mogą prowadzić do `/projects/:slug`, gdy projekt ma podstronę, inaczej do `/projects`.
- `lighthouse.ts` bez zmian.
- Nawigacja (`nav-bar`): „projekty” pozostaje, `routerLinkActive` musi działać także na podstronach.

## 6. Architektura techniczna

- **Model** `src/app/models/project-item.model.ts` — nowy kształt (zastępuje obecny):
  ```ts
  interface ProjectShot { file: string; alt: string; kind: 'desktop' | 'mobile' | 'cms'; caption?: string; width: number; height: number }
  interface ProjectItem {
    slug: string; name: string; group: 'client' | 'product'; featured: boolean;
    label: string; year?: number; summary: string;
    challenge: string; solution: string[]; result: string;
    facts: { client: string; scope?: string; tech: string[]; status?: string };
    liveUrl?: string; cover: ProjectShot; mobile?: ProjectShot; gallery: ProjectShot[];
  }
  ```
- **Treść** `src/assets/content/projects/project-content.ts` — 12 obiektów; wymiary obrazów z manifestu (§7).
- **Trasy** (`app-routing.module.ts`): `projects` → lista, `projects/:slug` → `ProjectDetailPageComponent`
  (standalone, `loadComponent`, jak `demo`). Odczyt sluga przez `ActivatedRoute`/`input()` z `withComponentInputBinding` — do decyzji wykonawcy.
- **Komponenty:** `ProjectsPageComponent` (przepisany), `ProjectCardComponent` (standalone, `shared` lub w `pages/projects-page`),
  `ProjectDetailPageComponent`, `BrowserFrameComponent` (sama ramka CSS wokół `<img>`), lightbox wg §5.2.
- **Obrazy:** `NgOptimizedImage` (`ngSrc`, `width`/`height`, `priority` tylko na pierwszym wyróżnionym kaflu i hero podstrony),
  `ngSrcset` z wygenerowanymi szerokościami przez własny `IMAGE_LOADER` mapujący `(src, width)` → `…/<slug>/<nazwa>-<width>.webp`.
  Ścieżki obrazów jako absolutne `/assets/...` (obecne `../../../assets` nie działają na zagnieżdżonej trasie).
- Stary modal (`item-overview`, `itemSelected$`, `scroll-off`) — usunąć.

## 7. Zrzuty — pipeline

- **Nowy skrypt** `scripts/capture-project-screens.mjs` (Playwright, który jest dostępny w środowisku; dodać jako devDependency jeśli brak):
  lista ujęć w `scripts/project-screens.config.mjs` (slug, url, viewport, opóźnienie, selektory do ukrycia/rozmycia, kliknięcie cookies).
  Viewport desktop 1440×900 @2x, mobile 390×844 @3x; tylko viewport (nie full-page); czekać na `document.fonts.ready` + zadane opóźnienie;
  `reducedMotion: 'reduce'`. Rozmycie danych osobowych przez wstrzyknięty CSS `filter: blur()` na wskazanych selektorach.
  **Nie odwiedza adresów admin/login** (twardy filtr w skrypcie).
- **Rozszerzyć** `scripts/make-project-images.mjs`: wejście PNG (z capture lub od użytkownika — CMS) → WebP q≈80 w szerokościach
  desktop 480/768/1080/1440/2160, mobile 390/780/1170 (bez powiększania) → `src/assets/images/projects/<slug>/` + `manifest.json`
  (plik, szerokości, wymiary). Wymiary w `project-content.ts` brane z manifestu (ręcznie lub generowany plik `.ts`).
- **Zrzuty CMS od użytkownika:** PNG wrzucane do `docs/project-screens-input/<slug>/cms-*.png` (poza `src`), z **przyciętym paskiem adresu**
  i fikcyjnymi/rozmytymi danymi. Skrypt je tylko przetwarza.
- Stare obrazy `src/assets/images/project-page/*` — usunąć po przejściu na nowe.
- Kandydackie zrzuty z wizyt (`screens/`) służą tylko do wyboru kadrów; finalne powstają ze skryptu.

## 8. Ryzyka i zależności

- **PostAI:** publiczny `config.js` z kluczami Groq/Pixabay/Serper. Dopóki użytkownik nie przeniesie kluczy za backend — karta i podstrona bez `liveUrl`.
- **Web-orders, Payment-App:** bez zrzutów i opisów od użytkownika nie da się ich opisać — do tego czasu ukryte (flaga `hidden` w treści lub pominięcie).
- **ND-Soft-template:** pusta sekcja Kontakt i placeholdery — użytkownik decyduje, czy poprawia przed publikacją.
- **Zgody klientów** na pokazanie realizacji i panelu — po stronie użytkownika.
- **Dane osobowe:** Olimpijczyk (wyniki dzieci) — rozmycie albo inny kadr; parafie/przedszkole — sprawdzić zrzuty pod kątem wizerunków.
- Brak SSR → meta tagi per projekt nie trafią do podglądów linków w social media (świadomie odłożone).

## 9. Testy i weryfikacja

- Testy jednostkowe (Karma/Jasmine, istniejący styl): unikalne slugi; każdy projekt ma `cover` z wymiarami; `liveUrl` nie zawiera
  `admin|login|manage` (test anty-celu); lista renderuje 2 wyróżnione + 2 sekcje; podstrona renderuje fakty i galerię,
  ukrywa sekcję CMS bez zrzutów; nieznany slug przekierowuje; `industries.spec.ts` przechodzi po zmianie id.
- Ręcznie: klawiatura (Tab przez karty, lightbox), reduced motion, 390 px bez poziomego przewijania.
- Lighthouse `/projects` mobile: nie gorzej niż obecnie; cel Perf ≥ 90, A11y = 100, CLS ≤ 0,1.

## 10. Decyzje projektanta (do sprawdzenia przez użytkownika)

1. Trasa zostaje angielska: `/projects/:slug` (spójnie z `/offer`, `/contact`).
2. Ciemny motyw serwisu zamiast jasnego tła z raportu.
3. Wyróżnione: Przedszkole + Olimpijczyk.
4. Podział na „Realizacje dla klientów” i „Produkty i aplikacje ND-Soft”; ND-Soft (z demo) w produktach.
5. Link live tylko na podstronie, nie na karcie.
6. Web-orders i Payment-App ukryte, dopóki nie ma zrzutów/opisu; PostAI bez linku, dopóki klucze są publiczne.
7. Statystyki na stronie głównej dalej liczą też projekty spoza portfolio.
8. `industries.spec.ts` po zmianie: wymóg przypisania do branży dotyczy tylko projektów `group: 'client'`. Produkty nie trafiają do statystyk
   (licznik na stronie głównej się nie zmienia). Istniejące `id` w `industries.ts` dla realizacji klientów zmieniamy na nowe slugi;
   `Orders`, `Invoices` itd. zostają bez zmian.
9. ND-Soft-template idzie na żywo jako produkt (strona działa i dobrze wygląda); poprawki Kontaktu/placeholderów — osobno, po stronie użytkownika.
10. Zrzuty ze stron publicznych robi skrypt w ramach wdrożenia i commitujemy gotowe WebP + manifest. Zrzuty CMS dochodzą później —
    sekcja CMS po prostu się nie renderuje, dopóki ich nie ma. Stare `project-page/*` usuwamy w tym samym wdrożeniu.
11. Pola `year`, `facts.scope`, `facts.status` są **opcjonalne** w modelu; karta i tabela faktów pokazują tylko to, co wypełnione.
    Wartości podaje użytkownik (patrz §12) — nie zgadujemy.

## 11. Zostawione wykonawcy

Szczegóły CSS ramki przeglądarki i siatki, wybór lightboxa (`p-image` vs własny), sposób bindowania sluga, generowanie
wymiarów z manifestu (ręcznie vs plik `.ts`), dokładne kadry i opóźnienia w konfiguracji zrzutów, redakcja tekstów na bazie szkiców.

## 12. Dane od użytkownika (wejście do wdrożenia)

| slug | rok wdrożenia | zakres prac ND-Soft | status |
|---|---|---|---|
| (do uzupełnienia dla każdego z 12 projektów) | | | |

Oraz: zrzuty CMS (wg §7) i opisy Web-orders / Payment-App.
