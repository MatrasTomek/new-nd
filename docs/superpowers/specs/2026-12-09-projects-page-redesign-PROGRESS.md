# Przebudowa zakładki „Projekty” — stan prac (plan gotowy 2026-12-09)

Etap: **wdrożone na gałęzi `feature/projects-page-redesign`** (Zadania 1–8; wcześniej: plan zaakceptowany 2026-12-09).

## Cel (od użytkownika)
- Odświeżyć zakładkę Projekty na bardziej profesjonalną (portfolio software house'u).
- Lista projektów = `my-projects.md` (zastępuje obecne 14 pozycji z `src/assets/content/projects/project-content.ts` — założenie, do potwierdzenia).
- Każdy projekt: najlepszy zrzut + link live + opis napisany na podstawie realnej wizyty na stronie (zamiast obecnych ogólnych tekstów marketingowych).
- Na razie tylko plan.

## Decyzje
- **Lista projektów:** pozycje z `my-projects.md` + **PostAI** (https://www.developerweb.pl/). Invoices, Wareh, Charts, Zawody, Marbud, OldNd znikają z portfolio (decyzja użytkownika).
- **Panele admina (wariant A):** zrzuty wnętrza CMS dostarczy użytkownik sam. Pokazujemy je w projekcie jako „Panel zarządzania”. **Żadnych publicznych linków do /admin, /mawexadmin, manage.* ani stron logowania.**

## Zrobione
- Deep research (3 obszary) → notatki w `docs/research_notes/Zakładka portfolio dobre praktyki/`:
  `layout_visuals.md`, `content_conversion.md`, `tech_perf_a11y_seo.md`.
- Raport zbiorczy (PL): `docs/reports/Zakładka portfolio dobre praktyki.md`.
  Najważniejsze rekomendacje: 1–2 wyróżnione projekty + siatka; osobna podstrona `/portfolio/:slug` zamiast modala;
  karta = zrzut 16:10 w ramce przeglądarki, etykieta, tytuł-korzyść, 1 zdanie, rok; opis „Wyzwanie / Co zrobiliśmy / Efekt”;
  CTA na końcu; WebP + srcset, `NgOptimizedImage` z własnym loaderem; jeden link na kartę; prerender tras (do sprawdzenia z NgModule/PrimeNG).
- Wizyta na stronach — **częściowo** (przerwana): notatki w `sites_visit.md` dla 1–4
  (Parafia Ryglice, Parafia Mokrzyska, Przedszkole Mokrzyska, Mawex); zrzuty w `screens/` także dla Olimpijczyka (bez notatek).

- Wizyty na wszystkich 12 stronach zakończone: `sites_visit.md` (sekcje 1–12 + tabela „Podsumowanie”), zrzuty w `screens/`.
  - **PILNE (bezpieczeństwo):** PostAI (developerweb.pl) wystawia publicznie klucze API (Groq, Pixabay, Serper) w `/config.js` — do unieważnienia i przeniesienia za backend; nie linkować publicznie, dopóki nie naprawione.
  - Web-orders i Payment-App: publicznie tylko ekran logowania → potrzebne zrzuty od użytkownika (konto demo).
  - ND-Soft-template: pokazywać jako produkt (puste Kontakt, placeholdery w hero).
- Warianty układu przedstawione (A: wyróżnione + siatka + podstrony `/projekty/:slug` — rekomendacja; B: siatka + modal; C: zygzak) — **czeka na wybór użytkownika**.

## Do zrobienia
1. ~~Dokończyć wizyty: Olimpijczyk (notatki + mobile), Twoja Logistyka, ND-Soft, ND-Soft-template, Web-orders (tylko to, co publiczne),
   Omega-Dulowski, Payment-App. Nie logować się, nie wchodzić na adresy admina.
2. ~~Potwierdzić, czy pozycje spoza `my-projects.md` znikają~~ — rozstrzygnięte (zostaje tylko PostAI). Dokończyć wizytę PostAI.
3. Przedstawić 2–3 warianty wyglądu (np. siatka + modal vs. siatka + podstrony `/portfolio/:slug` vs. wyróżnione + siatka) z rekomendacją → wybór użytkownika.
4. Napisać design doc `docs/superpowers/specs/2026-12-09-projects-page-redesign-design.md` → builder check → akceptacja.
5. ~~Plan implementacji~~ — gotowy (punkty 1–5 zrobione).

## Aktualizacja 2026-12-09
- Wybrany układ A. Projekt zaakceptowany: `docs/superpowers/specs/2026-12-09-projects-page-redesign-design.md`.
- Plan wdrożenia: `docs/superpowers/plans/2026-12-09-projects-page-redesign.md` (8 zadań).
- Od użytkownika: zrzuty CMS, opisy/zrzuty Web-orders i Payment-App, rok/zakres/status (spec §12), naprawa kluczy PostAI.

## Stan wdrożenia (2026-12-10)
- Wdrożone na gałęzi `feature/projects-page-redesign`: lista + karty, podstrony `/projects/:slug`, lightbox galerii, obrazy WebP.
- `ng test`: 188/188 PASS. `ng build`: bez błędów; tylko ostrzeżenia budżetów (initial bundle 806 kB > 500 kB — wcześniej istniejące; scss `project-detail-page` 3,02 kB > 2 kB).
- Ręcznie (1440×900 i 390×844; `/projects`, `/projects/mawex`, `/projects/przedszkole-mokrzyska`, `/projects/postai`): brak poziomego przewijania, focus widoczny na kartach, lightbox z klawiatury (focus wraca na miniaturę), klik w kartę z dołu listy otwiera podstronę od góry, bezpośrednie wejście na `/projects/mawex` ładuje obrazy (bez 404), reduced motion bez animacji.
- Lighthouse mobile `/projects` (build produkcyjny, lokalny serwer bez kompresji, mediana 3 przebiegów): Perf ~71 (cel ≥ 90 NIEOSIĄGNIĘTY; LCP ≈ 10,5 s — start CSR, bundle 807 kB), A11y 91 (cel 100 NIEOSIĄGNIĘTY — pozostałe błędy w stopce: `link-name` ikon social, `listitem`), CLS 0 (OK), SEO 82, Best Practices 100. Naprawiono `heading-order` na liście (ukryty h2 dla wyróżnionych).

## Czeka na użytkownika
- Web-orders i Payment-App: zrzuty + opisy → zdjąć `hidden`.
- Rok / zakres / status każdego projektu (spec §12).
- PostAI: `liveUrl` po przeniesieniu kluczy API za backend.
- Ponowny zrzut okładki Przedszkola po zdjęciu świątecznych dekoracji.
- Zrzuty CMS pozostałych projektów (`docs/project-screens-input/<slug>/cms-*.png` → `npm run screens:build`).
