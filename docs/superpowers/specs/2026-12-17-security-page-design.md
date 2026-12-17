# Cybersecurity subpage ("Cyberbezpieczeństwo") — design

Date: 2026-12-17
Status: approved in conversation (scope and layout); page copy below is part of the design.

## 1. Intent

ND Soft builds websites and web apps for small businesses, schools, kindergartens and parishes. The owner is
completing a postgraduate programme "Specjalista ds. cyberbezpieczeństwa" (WSZiB, 184 h: security testing,
ethical hacking, cloud security, incident handling, risk & business continuity, ISO 27001/31000/22301, Secure SDLC,
CTI/OSINT, forensics, KSC law). The company wants to sell security services built on those skills.

The subpage must:

- present the security services to existing and new clients in plain language (not SOC jargon),
- give a new reason to get in touch (CTA to `/contact`),
- prove competence by itself (interactive self-check, clear process, honest scope).

**Decisions from the conversation**

| Topic | Decision |
|---|---|
| Which services | All of them, offered now (no "coming soon") |
| Mention of the studies | None. No university, no programme name, no hours |
| Layout | 8 sections (hero, audience, services, process, frameworks, self-check, FAQ, CTA) + card on the start page + nav link |

## 2. Goals, non-goals, anti-goals

**Goals:** clear service list with "what you get" for each; a process that makes written authorisation explicit;
a 5-question self-check that ends in a contact CTA; page matches the site's dark glass look and motion layer.

**Non-goals:** prices, online booking, an English version, a blog, a downloadable sample report.

**Anti-goals (failure even if it works):**
- claiming certifications, accreditations or legal advice the company does not have;
- any wording suggesting testing without the owner's written consent;
- the self-check sending answers anywhere (it is 100 % client-side; the page says so);
- fear-mongering copy or invented statistics;
- regressing Lighthouse / initial bundle (page is lazy-loaded).

## 3. Constraints (from the project)

- Angular 19, standalone components for new pages (like `demo`, `projects/:slug`), lazy `loadComponent`.
- Reuse `src/app/shared/motion/` (`appReveal`, `appTilt`, `ParticleFieldComponent`) and PrimeIcons. No new deps.
- Style budget: `anyComponentStyle` warning at 2 kB — split into sub-components where needed (as the projects page did).
- Title/meta: set and restore on destroy, same pattern as `project-detail-page.component.ts`.
- Copy lives in a typed content file (`src/assets/content/security/security-content.ts`), like `project-content.ts`.
- Respect `prefers-reduced-motion` (handled by the motion layer).

## 4. Approaches considered

1. **Lazy standalone page + typed content file + pure quiz logic (chosen).** Matches how `demo` and project
   detail are built; copy is testable and editable without touching templates; quiz logic unit-tested in isolation.
2. Extend the existing `offer` page with a security section. Rejected: offer page is legacy NgModule code with
   inline styles, and a security section would bury the new service line.
3. Static HTML copy directly in the template. Rejected: harder to test, duplicates card markup six times,
   and quiz scoring would end up in the template.

## 5. Page structure (route `/security`, nav label "bezpieczeństwo")

```
┌──────────────────────────────────────────────────────────┐
│ [particles]  CYBERBEZPIECZEŃSTWO                          │  1 Hero
│ Bezpieczne strony i aplikacje — od kodu po ludzi          │
│ lead…                [Bezpłatna rozmowa] [Zobacz usługi]  │
├──────────────────────────────────────────────────────────┤
│ Dla kogo?  [Firmy] [Szkoły] [Parafie/NGO] [KSC/NIS2]      │  2 Audience (4 tiles)
├──────────────────────────────────────────────────────────┤
│ #uslugi  Usługi                                           │  3 Services (6 tilt cards,
│ [card][card][card]   each: icon, title, text,             │    3/2/1 columns)
│ [card][card][card]   "Co dostajesz:" bullet list          │
├──────────────────────────────────────────────────────────┤
│ Jak pracujemy  1 ─ 2 ─ 3 ─ 4 ─ 5 ─ 6                      │  4 Process (6 steps)
├──────────────────────────────────────────────────────────┤
│ Na czym się opieramy  (chip)(chip)(chip)…                 │  5 Frameworks (chips)
├──────────────────────────────────────────────────────────┤
│ Sprawdź się w 5 pytań   Q1 (Tak)(Częściowo)(Nie/nie wiem) │  6 Self-check
│ … → wynik + wskazówki + [Porozmawiajmy o wyniku]          │
├──────────────────────────────────────────────────────────┤
│ FAQ   ▸ pytanie  (native <details>)                       │  7 FAQ
├──────────────────────────────────────────────────────────┤
│ Nie czekaj na incydent.          [Umów rozmowę]           │  8 CTA band
└──────────────────────────────────────────────────────────┘
```

Also: start page "Co oferujemy?" gets a 5th card "Cyberbezpieczeństwo" (icon `pi pi-lock`) linking to `/security`;
nav-bar gets "bezpieczeństwo" between "oferta" and "projekty".

## 6. Page copy (Polish, final)

### 6.1 Meta
- Title: `Cyberbezpieczeństwo | ND-Soft`
- Description: `Audyty bezpieczeństwa stron i aplikacji, zabezpieczenie serwerów i chmury, analiza ryzyka, przygotowanie do NIS2 i reagowanie na incydenty dla małych i średnich firm oraz instytucji.`

### 6.2 Hero
- Eyebrow: `Cyberbezpieczeństwo`
- H1: `Bezpieczne strony i aplikacje — od kodu po ludzi`
- Lead: `Budujemy systemy webowe, więc wiemy, gdzie najczęściej pękają. Sprawdzimy Twoją stronę, serwer i procedury, wskażemy realne ryzyka i pomożemy je usunąć — bez straszenia i bez żargonu.`
- Buttons: `Bezpłatna rozmowa` → `/contact`; `Zobacz usługi` → `#uslugi` (same page fragment)

### 6.3 Dla kogo? (H2)
| Icon | Title | Text |
|---|---|---|
| `pi pi-briefcase` | Małe i średnie firmy | Sklep, biuro rachunkowe, firma usługowa — każda ma dane klientów, które warto chronić. |
| `pi pi-book` | Szkoły i przedszkola | Dane dzieci i rodziców, dziennik, poczta — wymagają szczególnej ostrożności. |
| `pi pi-heart` | Parafie i organizacje | Strony, zbiórki i listy kontaktowe, często prowadzone przez wolontariuszy. |
| `pi pi-building` | Podmioty objęte NIS2 | Firmy i instytucje, które muszą spełnić wymogi krajowego systemu cyberbezpieczeństwa. |

### 6.4 Usługi (H2, anchor `id="uslugi"`)
Intro: `Zaczynamy od tego, co dla Ciebie najważniejsze. Każdą usługę można zamówić osobno.`

1. **Audyt bezpieczeństwa strony i aplikacji** (`pi pi-search`)
   Text: `Sprawdzamy stronę lub aplikację tak, jak zrobiłby to atakujący — ale za Twoją pisemną zgodą i w uzgodnionym zakresie.`
   Co dostajesz:
   - `skan podatności i ręczne testy najważniejszych funkcji,`
   - `raport z oceną ryzyka i priorytetami napraw,`
   - `bezpłatny ponowny test po wprowadzeniu poprawek.`
2. **Bezpieczne tworzenie aplikacji** (`pi pi-code`)
   Text: `Bezpieczeństwo planujemy od pierwszego szkicu, a nie dopisujemy na końcu. Dotyczy to naszych projektów i kodu, który już masz.`
   Co dostajesz:
   - `modelowanie zagrożeń przed rozpoczęciem prac,`
   - `przegląd kodu i zależności pod kątem bezpieczeństwa,`
   - `bezpieczną konfigurację logowania, uprawnień i danych.`
3. **Zabezpieczenie serwerów i chmury** (`pi pi-server`)
   Text: `Utwardzamy systemy, sieć i konta w chmurze, żeby atakujący miał jak najmniej punktów zaczepienia.`
   Co dostajesz:
   - `przegląd i hardening serwera oraz usług,`
   - `konfigurację dostępu i tożsamości (np. AWS, GCP),`
   - `monitoring i alerty o podejrzanych zdarzeniach.`
4. **Analiza ryzyka i ciągłość działania** (`pi pi-chart-bar`)
   Text: `Ustalamy, które systemy są krytyczne, ile może trwać przestój i jak szybko wrócić do pracy po awarii lub ataku.`
   Co dostajesz:
   - `mapę krytycznych zasobów i ocenę ryzyka,`
   - `plan kopii zapasowych z określonym czasem i zakresem odtworzenia,`
   - `plan ciągłości działania z testem odtworzenia.`
5. **Polityki bezpieczeństwa i zgodność** (`pi pi-file-check`)
   Text: `Pomagamy uporządkować zasady i dokumentację zgodnie z normą ISO/IEC 27001 oraz wymaganiami NIS2 i krajowego systemu cyberbezpieczeństwa.`
   Co dostajesz:
   - `ocenę stanu obecnego względem wymagań,`
   - `polityki i procedury dopasowane do skali organizacji,`
   - `plan wdrożenia krok po kroku.`
   Footnote (small): `Nie świadczymy pomocy prawnej — w kwestiach prawnych współpracujemy z kancelarią wskazaną przez klienta.`
6. **Incydenty i świadomość zespołu** (`pi pi-users`)
   Text: `Przygotowujemy ludzi i procedury na dzień, w którym coś pójdzie nie tak — i pomagamy, gdy już się wydarzy.`
   Co dostajesz:
   - `plan reagowania na incydenty i ćwiczenie „na sucho”,`
   - `szkolenie z rozpoznawania phishingu i oszustw z użyciem deepfake,`
   - `raport OSINT: co o Twojej firmie i pracownikach widać w sieci.`

### 6.5 Jak pracujemy (H2)
1. `Rozmowa` (`pi pi-comments`) — `Poznajemy Twoją organizację, systemy i obawy. Bezpłatnie.`
2. `Zakres i zgoda` (`pi pi-file-edit`) — `Spisujemy, co, kiedy i jak testujemy. Bez pisemnej zgody nie zaczynamy.`
3. `Analiza i testy` (`pi pi-search`) — `Pracujemy w uzgodnionych godzinach, tak by nie zakłócić Twojej działalności.`
4. `Raport` (`pi pi-list`) — `Zrozumiały opis problemów z priorytetami — dla zarządu i dla informatyka.`
5. `Naprawa` (`pi pi-wrench`) — `Usuwamy luki sami albo wspieramy Twój zespół lub dostawcę.`
6. `Ponowny test` (`pi pi-verified`) — `Potwierdzamy, że poprawki działają, i zamykamy temat.`

### 6.6 Na czym się opieramy (H2)
Intro: `Korzystamy z uznanych norm i metod, a nie z intuicji.`
Chips: `ISO/IEC 27001`, `ISO 31000`, `ISO 22301`, `MITRE ATT&CK`, `Cyber Kill Chain`, `Secure SDLC`, `OSINT`, `Krajowy system cyberbezpieczeństwa`.

### 6.7 Sprawdź się w 5 pytań (H2)
Intro: `Szybki test dla właściciela lub osoby odpowiedzialnej za IT. Odpowiedzi zostają w Twojej przeglądarce — nic nie wysyłamy.`

Answers for every question: `Tak` (2 pts), `Częściowo` (1 pt), `Nie / nie wiem` (0 pts).

| # | Question | Tip shown when answer < 2 | Related service |
|---|---|---|---|
| 1 | `Czy macie kopię zapasową danych poza głównym serwerem i sprawdziliście, że da się ją odtworzyć?` | `Kopia, której nikt nie odtworzył, to tylko nadzieja. Zacznij od planu kopii i testu odtworzenia.` | Analiza ryzyka i ciągłość działania |
| 2 | `Czy strona, system zarządzania treścią i wtyczki są aktualizowane co najmniej raz w miesiącu?` | `Nieaktualne oprogramowanie to najczęstsza droga ataku na małe strony.` | Audyt bezpieczeństwa strony i aplikacji |
| 3 | `Czy konta administracyjne (poczta, panel strony, hosting) mają włączone logowanie dwuskładnikowe?` | `Samo hasło łatwo wykraść. Logowanie dwuskładnikowe zatrzymuje większość przejęć kont.` | Zabezpieczenie serwerów i chmury |
| 4 | `Czy wiadomo, kto i co robi, gdy dojdzie do incydentu, np. wycieku lub zaszyfrowania danych?` | `W kryzysie liczą się minuty. Prosty plan reagowania oszczędza czas i nerwy.` | Incydenty i świadomość zespołu |
| 5 | `Czy w ostatnim roku pracownicy przeszli szkolenie z rozpoznawania phishingu?` | `Większość ataków zaczyna się od wiadomości e-mail. Krótkie szkolenie realnie zmniejsza ryzyko.` | Incydenty i świadomość zespołu |

Behaviour: all five questions visible at once as radio groups (fieldset + legend). Result appears when all five
are answered (live region `aria-live="polite"`), plus a `Zacznij od nowa` reset button.
Score 0–10, bands:

| Score | Label | Text |
|---|---|---|
| 0–4 | `Wysokie ryzyko` | `Podstawowe zabezpieczenia wymagają uwagi. Dobra wiadomość: największe ryzyka da się szybko ograniczyć.` |
| 5–7 | `Są luki do załatania` | `Fundamenty są, ale kilka obszarów zostawia otwarte drzwi. Warto je domknąć, zanim ktoś je znajdzie.` |
| 8–10 | `Dobra baza` | `Dbasz o podstawy. Audyt pomoże sprawdzić to, czego nie widać z perspektywy ankiety.` |

Result view: score `X / 10`, label, text, list of tips for answers < 2 (each naming the related service),
CTA `Porozmawiajmy o wyniku` → `/contact`.

### 6.8 FAQ (H2 `Najczęstsze pytania`) — native `<details>`/`<summary>`
1. `Czy test bezpieczeństwa może zepsuć moją stronę?` — `Ryzyko jest niewielkie, bo zakres i godziny testów uzgadniamy wcześniej. Testy, które mogłyby obciążyć system, wykonujemy tylko za zgodą, najlepiej na kopii środowiska.`
2. `Czy potrzebna jest pisemna zgoda?` — `Tak, zawsze. Test bez zgody właściciela systemu jest niezgodny z prawem. Przed rozpoczęciem podpisujemy zakres prac i upoważnienie.`
3. `Czy NIS2 dotyczy mojej firmy?` — `Zależy od branży i wielkości organizacji. Pomożemy wstępnie to ocenić, a w razie wątpliwości prawnych zalecamy konsultację z prawnikiem.`
4. `Ile trwa audyt?` — `Audyt prostej strony to zwykle kilka dni roboczych. Przy większych systemach czas ustalamy po rozmowie wstępnej.`
5. `Co jeśli już doszło do ataku?` — `Skontaktuj się z nami jak najszybciej. Pomożemy ograniczyć skutki, zabezpieczyć ślady i przywrócić działanie. Nie wyłączaj i nie czyść systemu na własną rękę, jeśli nie musisz.`
6. `Czy pracujecie z systemami, których nie zbudowaliście?` — `Tak. Audytujemy i zabezpieczamy także strony i aplikacje innych wykonawców.`

### 6.9 CTA band
- H2: `Nie czekaj na incydent`
- Text: `Umów bezpłatną rozmowę. Powiesz nam, co Cię niepokoi, a my zaproponujemy pierwszy krok.`
- Button: `Umów rozmowę` → `/contact`

### 6.10 Start page card
- Icon `pi pi-lock`, H4 `Cyberbezpieczeństwo`, text: `Audyty stron i aplikacji, zabezpieczenie serwerów, analiza ryzyka i przygotowanie do NIS2. Sprawdzimy, zanim zrobi to ktoś inny.` Whole card links to `/security`.

## 7. Architecture

| Unit | Responsibility |
|---|---|
| `src/assets/content/security/security-content.ts` | Typed, readonly copy from §6 (audience, services, steps, frameworks, faq, quiz questions, bands). Spec checks invariants (6 services, unique ids, every quiz tip points to an existing service id). |
| `src/app/pages/security-page/security-quiz.ts` | Pure functions: `scoreQuiz(answers)`, `bandFor(score)`, `tipsFor(answers)`. No Angular. Unit-tested at boundaries (0, 4, 5, 7, 8, 10; partial answers → no result). |
| `SecurityPageComponent` (standalone, lazy route `security`) | Renders sections 1–5, 7, 8 from content; sets/restores title + description. |
| `SecurityQuizComponent` (standalone) | Section 6; signals for answers, computed score/band/tips; reset. Own styles to stay under the 2 kB budget. |
| Further sub-components | Only if a component's styles exceed the 2 kB warning (builder's call). |
| Nav bar, start page | Link + card (§5, §6.10). |

Anchor link "Zobacz usługi": `routerLink` with `fragment="uslugi"` requires `anchorScrolling: 'enabled'` in
router config — or a plain button calling `scrollIntoView`. Builder's call; must work with keyboard and reduced motion.

## 8. Quality bar

- Unit tests: content invariants, quiz logic, quiz component (answer → result, reset, aria-live present), page
  (renders 6 services, sets/restores title), nav link, start-page card.
- `ng build` with no new budget warnings; lint/format per `.prettierrc`.
- Browser check (Playwright): desktop + 375 px mobile, keyboard through quiz and FAQ, reduced motion.
- Independent code review, fixes, second review.

## 9. Calls made after the builder check

- Quiz answers live in memory only (signals); no localStorage. Reload = fresh quiz.
- Start page: only the new card is a link (it leads to a separate page; the other four describe services on
  the start page). It shows a visible `Dowiedz się więcej →` affordance. Layout must not leave the fifth card alone
  at full width on desktop: five cards in one balanced row at wide widths, wrapping evenly below. Update
  `start-page.component.spec.ts` (it currently expects exactly 4 cards / 4 icons).

## 10. Left to the builder

Exact SCSS (reuse variables/mixins of the start page), grid breakpoints, whether audience tiles use tilt,
how to split components for the style budget.
