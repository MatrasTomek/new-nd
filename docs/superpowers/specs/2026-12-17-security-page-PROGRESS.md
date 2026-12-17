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

## Follow-up: deferred minors (branch `fix/security-page-minors`)

All five deferred minors were addressed after PR #6 was merged:

- **Hero h1** now scales with `clamp($m-fz, 1rem + 2.5vw, $x-fz)` (28 px on phones, 36.8 px on desktop); a fluid
  value instead of a media query keeps the page stylesheet under the 2 kB budget.
- **Decorative glyphs.** The `✓` uses CSS alt text (`content: '✓' / ''`) after a plain `content: '✓'` fallback for
  browsers without alt-text support (Safari < 17.4, Firefox < 128 still announce it, as before). The start-card `→`
  is wrapped in `aria-hidden="true"`. Verified in the accessibility tree.
- **Nav at 1920 px** checked in the browser: links centred, logo left, EN right — no change needed.
- **Weak assertions.** The quiz test now proves the live region exists and is empty before the first answer and that
  the same element carries the result; the meta description is compared to the exact spec text.
- **Nav height.** Root cause of the 105 px nav: the logo's spans (mixed font sizes, `line-height: 100px`,
  baseline-aligned) made the logo 104 px tall. The logo container is now fixed at `$navComponentHeight` and the logo is
  centred, so the nav is exactly 101 px (100 + 1 px border); the open mobile menu also uses the token. Tests pin the
  nav height and the scroll margin (≥ 101 px).
- `.security-intro` spacing moved to PrimeFlex `mb-4` (same 1.5rem) to stay under the style budget; the class stays as
  a semantic hook. Note: `mb-4` is `!important`.

Independent review (Opus): 0 critical, 0 important, 4 minor. Fixed: the logo link had shrunk to a ~25 px tap target
(now the full 100 px band, with a test); the nav-height test uses `toBeCloseTo` so it survives non-1 device pixel
ratios; the mobile menu `top` uses the token. Left as is: `.security-intro` having no styles of its own.

The nav-bar stylesheet was already over the 2 kB budget on main (490 B over); it is now 499 B over.

## Open for the owner

- Copy review of all texts (spec §6), especially the NIS2 wording and the "no legal advice" footnote.
