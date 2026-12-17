# Cybersecurity subpage — progress notes

Branch: `feature/security-page`. Spec: `2026-12-17-security-page-design.md`. Plan: `../plans/2026-12-17-security-page.md`.

## Status

Implemented, verified and reviewed. Not merged.

- Unit tests: 232/232 (Karma, full suite).
- `ng build`: OK. Initial bundle +1.3 kB (nav link + start card); page is a lazy chunk (~25 kB raw / 7.5 kB transfer).
  No new style-budget warnings; every new component stylesheet is under 2 kB.
- Browser (Playwright, dev server): `/security` at 1280 and 375 px, reduced motion, keyboard-only quiz
  (score 6/10 with 3 tips), "Zobacz usługi" focus + scroll, FAQ, start-page cards at 1024/1280/1600 px,
  nav at 1024/1100/1280/375 px. Console: 0 errors, 0 warnings.

## Decisions made during implementation

- **Component split for the style budget.** The page stylesheet was 3.4 kB; services, steps and FAQ became
  standalone sub-components (`security-services`, `security-steps`, `security-faq`) reading the content file
  directly. The quiz was planned as its own component from the start.
- **Quiz radios** are driven by `[checked]` bound to the answers signal; reset only clears the signal and focuses the
  first radio. Answers stay in memory only.
- **"Zobacz usługi"** is a button (no `anchorScrolling` change in the router): `scrollIntoView` (instant under reduced
  motion, smooth otherwise) and focus on `#uslugi` (`tabindex="-1"`). The browser focus ring on the section is kept.
- **FAQ heading** is `Najczęstsze pytania`; spec §6.8 "FAQ (H2)" names the section, not its copy.
- **Start-page cards**: 3+2 from 1020 px, five in one row from 1536 px (five-up at 1280 px makes the text columns too narrow).
  Only the new card is a link, with a visible "Dowiedz się więcej →".
- **No underline** on the new buttons, quiz CTA and start card (the site otherwise keeps the browser's default link
  underline, including the existing home hero CTAs, which were left untouched).
- **Nav fix (found in browser check).** On desktop the link list kept `width: 100vw`, which already pushed the EN badge
  off screen on `main`; the sixth link also pushed "kontakt" off screen at 1024 px. Desktop list is now `width: auto`
  with a 1rem gap between 1020 and 1280 px (60 px above). Not unit-tested: Karma's viewport cannot reach the desktop
  media query; covered by the browser check.
- **Formatting.** Prettier is not a dev dependency and existing files are not Prettier-clean, so it was run only on new
  files. An accidental reformat of the routing file was reverted in its own commit.

## What verification and review caught

- **Test leak.** The page spec cleaned up the description meta tag before TestBed destroyed the page; the page's
  destroy hook then restored the tag, which leaked into the project-detail spec (random order). Fixed by destroying
  the fixture first.
- **Final review (independent, Opus)** — 0 critical, 1 important, 6 minor:
  - Important, fixed: "Zobacz usługi" left the "Usługi" heading under the fixed nav because `$navComponentHeight`
    was a stale 60 px (the nav is ~100 px). Token set to 100 px (this page is its only user); regression test on
    `scroll-margin-top`; verified in the browser (heading top 116 px, nav bottom 105 px).
  - Minor, deferred:
    - hero `h1` stays 1.75rem on desktop (other pages enlarge it);
    - the `✓` bullets and the `→` in the start card are announced by screen readers;
    - the nav link group is now centred between logo and EN on wide screens (worth a look at 1920 px);
    - two weak assertions (aria-live presence only; meta description prefix only).

## Open for the owner

- Copy review of all texts (spec §6), especially the NIS2 wording and the "no legal advice" footnote.
- The deferred minors above.
