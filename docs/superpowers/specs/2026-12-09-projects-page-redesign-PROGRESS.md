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
- `ng test`: 193/193 PASS (po poprawkach z przeglądu końcowego). `ng build`: bez błędów; jedyne ostrzeżenie budżetu: initial bundle 806 kB > 500 kB (wcześniej istniejące). Style `project-detail-page` mieszczą się w 2 kB.
- Ręcznie (1440×900 i 390×844; `/projects`, `/projects/mawex`, `/projects/przedszkole-mokrzyska`, `/projects/postai`): brak poziomego przewijania, focus widoczny na kartach, lightbox z klawiatury (focus wraca na miniaturę), klik w kartę z dołu listy otwiera podstronę od góry, bezpośrednie wejście na `/projects/mawex` ładuje obrazy (bez 404), reduced motion bez animacji.
- Lighthouse mobile `/projects` (build produkcyjny, lokalny serwer bez kompresji, mediana 3 przebiegów): Perf ~71 (cel ≥ 90 NIEOSIĄGNIĘTY; LCP ≈ 10,5 s — start CSR, bundle 807 kB), A11y 91 (cel 100 NIEOSIĄGNIĘTY — pozostałe błędy w stopce: `link-name` ikon social, `listitem`), CLS 0 (OK), SEO 82, Best Practices 100. Naprawiono `heading-order` na liście (ukryty h2 dla wyróżnionych).

### Lighthouse: main vs gałąź (końcowy przegląd)
Mobile, `/projects`, build produkcyjny serwowany lokalnie bez kompresji, 3 przebiegi każdy (`main` = 73f5eda w osobnym worktree, usuniętym po pomiarze).

| | main (73f5eda) | gałąź (po poprawkach) |
|---|---|---|
| Performance (3 przebiegi) | 71 / 73 / 73 | 72 / 71 / 71 |
| Accessibility | 88 | 91 |
| LCP | 9,2 s | 10,5 s |
| CLS | 0 | 0 |
| TBT | 150-230 ms | 200-240 ms |
| Obrazy /projects (transfer) | 0 B (5 żądań, wszystkie 404) | 322 kB (8 obrazów, 200) |
| Całkowity transfer strony | 1,43 MB | 1,77 MB |

OGRANICZENIE: stare obrazy `src/assets/images/project-page/` były git-ignorowane i zostały usunięte z dysku w Task 8 (nie ma ich w historii), więc build `main` renderuje listę z 404 na obrazach. Dlatego LCP, bajty i całkowity transfer `main` NIE są wiarygodną bazą (bez obrazów jest „lżej"). Porównywalne są tylko CLS (0 = 0), Accessibility (88 -> 91) i Performance (praktycznie bez zmian, ~71-73, ograniczone startem CSR i bundlem). Wniosek o regresji LCP względem prawdziwego `main` nie jest możliwy bez odtworzenia starych obrazów.

## Czeka na użytkownika
- Web-orders i Payment-App: zrzuty + opisy → zdjąć `hidden`.
- Rok / zakres / status każdego projektu (spec §12).
- PostAI: `liveUrl` po przeniesieniu kluczy API za backend.
- Ponowny zrzut okładki Przedszkola po zdjęciu świątecznych dekoracji.
- Zrzuty CMS pozostałych projektów (`docs/project-screens-input/<slug>/cms-*.png` → `npm run screens:build`).
