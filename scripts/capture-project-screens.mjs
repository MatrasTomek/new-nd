// Robi zrzuty viewportu stron projektów wg scripts/project-screens.config.mjs.
// Użycie: node scripts/capture-project-screens.mjs [slug]
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { shots } from './project-screens.config.mjs';
import { isForbiddenUrl } from './url-guard.mjs';

const OUT = 'docs/project-screens-input';
const VIEWPORTS = {
	desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
	mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
};
const SCROLL_OFFSET = 90;

const slugFilter = process.argv[2];
const selected = shots.filter((s) => !slugFilter || s.slug === slugFilter);
if (!selected.length) {
	console.error(`Brak ujęć dla: ${slugFilter}`);
	process.exit(1);
}
for (const shot of selected) {
	if (isForbiddenUrl(shot.url)) throw new Error(`Zabroniony URL w configu: ${shot.url}`);
}

// Chromium nie czyta zmiennych *_PROXY – przekazujemy proxy z środowiska (jeśli jest).
const proxyUrl = process.env.HTTPS_PROXY || process.env.https_proxy;
const proxy = proxyUrl
	? (({ protocol, host, username, password }) => ({
			server: `${protocol}//${host}`,
			username: decodeURIComponent(username),
			password: decodeURIComponent(password),
		}))(new URL(proxyUrl))
	: undefined;

const browser = await chromium.launch({ proxy });
let failures = 0;
try {
	for (const shot of selected) {
		const context = await browser.newContext({ ...VIEWPORTS[shot.kind], reducedMotion: 'reduce', locale: 'pl-PL' });
		const page = await context.newPage();
		try {
			await page.goto(shot.url, { waitUntil: 'load', timeout: 60000 });
			if (isForbiddenUrl(page.url())) throw new Error(`Przekierowanie na zabroniony URL: ${page.url()}`);
			await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});

			if (shot.clickText) {
				const button = page.getByText(new RegExp(`^\\s*${shot.clickText}\\s*$`, 'i')).first();
				await button.click({ timeout: 4000 }).catch(() => console.warn(`  (brak "${shot.clickText}" – pomijam)`));
			}

			const css = [
				...(shot.hide ?? []).map((sel) => `${sel}{visibility:hidden!important}`),
				...(shot.blur ?? []).map((sel) => `${sel}{filter:blur(6px)!important}`),
			].join('\n');
			if (css) await page.addStyleTag({ content: css });

			const scroll = async () => {
				if (!shot.scrollTo) return;
				await page.evaluate(
					([target, offset]) => {
						const y = target.startsWith('y:')
							? Number(target.slice(2))
							: (target.startsWith('text:')
									? [...document.querySelectorAll('h1,h2,h3')].find((e) => e.textContent.trim() === target.slice(5))
									: document.querySelector(target)
								).getBoundingClientRect().top + window.scrollY - offset;
						window.scrollTo(0, y);
					},
					[shot.scrollTo, SCROLL_OFFSET],
				);
			};
			await scroll();
			await page.evaluate(() => Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 10000))]));
			await page.waitForTimeout(shot.delayMs ?? 0);
			await scroll(); // układ strony potrafi się przesunąć po doładowaniu treści
			await page.waitForTimeout(shot.scrollTo ? 1500 : 0);
			await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
			if (isForbiddenUrl(page.url())) throw new Error(`Zabroniony URL: ${page.url()}`);

			const dir = join(OUT, shot.slug);
			mkdirSync(dir, { recursive: true });
			await page.screenshot({ path: join(dir, `${shot.name}.png`) });
			console.log(`ok   ${shot.slug}/${shot.name}`);
		} catch (error) {
			failures++;
			console.error(`FAIL ${shot.slug}/${shot.name}: ${error.message.split('\n')[0]}`);
		} finally {
			await context.close();
		}
	}
} finally {
	await browser.close();
}
process.exit(failures ? 1 : 0);
