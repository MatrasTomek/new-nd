// Buduje obrazy zakładki "Projekty" ze zrzutów PNG w docs/project-screens-input/<slug>/<nazwa>.png:
//   src/assets/images/projects/<slug>/<nazwa>-<szerokość>.webp  (bez powiększania, quality 80)
//   src/assets/content/projects/project-images.generated.ts      (wymiary największego wariantu)
// Przetwarza tylko ujęcia, dla których istnieje PNG; pozostałe WebP i wpisy manifestu zostają bez zmian.
// Kończy się błędem (exit 1), jeśli shot('…') w project-content.ts wskazuje klucz spoza manifestu.
// Rodzaj z nazwy: *-mobile -> mobile, cms-* -> cms, reszta desktop.
// Użycie: node scripts/make-project-images.mjs
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import sharp from 'sharp';

const INPUT = 'docs/project-screens-input';
const OUTPUT = 'src/assets/images/projects';
const MANIFEST = 'src/assets/content/projects/project-images.generated.ts';
const CONTENT = 'src/assets/content/projects/project-content.ts';
const WIDTHS = { desktop: [480, 768, 1080, 1440, 2160], mobile: [390, 780, 1170], cms: [480, 768, 1080, 1440, 2160] };

const kindOf = (name) => (name.startsWith('cms-') ? 'cms' : name.endsWith('-mobile') ? 'mobile' : 'desktop');
const subdirs = (dir) => readdirSync(dir).filter((f) => statSync(join(dir, f)).isDirectory()).sort();

// Start od istniejącego manifestu, żeby przebieg bez kompletu PNG niczego nie gubił.
const manifest = {};
if (existsSync(MANIFEST)) {
	const entry = /'([^']+)': \{ width: (\d+), height: (\d+), widths: \[([^\]]*)\] \}/g;
	for (const m of readFileSync(MANIFEST, 'utf8').matchAll(entry)) {
		manifest[m[1]] = { width: +m[2], height: +m[3], widths: m[4].split(',').map((w) => +w.trim()) };
	}
}

for (const slug of existsSync(INPUT) ? subdirs(INPUT) : []) {
	const pngs = readdirSync(join(INPUT, slug)).filter((f) => f.endsWith('.png')).sort();
	if (!pngs.length) continue;
	const outDir = join(OUTPUT, slug);
	mkdirSync(outDir, { recursive: true });

	for (const file of pngs) {
		const name = basename(file, '.png');
		// Usuń tylko stare warianty tego ujęcia (nie ruszaj ujęć bez PNG).
		for (const old of readdirSync(outDir).filter((f) => new RegExp(`^${name}-\\d+\\.webp$`).test(f))) {
			rmSync(join(outDir, old));
		}
		const source = join(INPUT, slug, file);
		const { width: srcWidth } = await sharp(source).metadata();
		const widths = WIDTHS[kindOf(name)].filter((w) => w <= srcWidth);
		if (!widths.length) widths.push(srcWidth);

		let largest;
		for (const w of widths) {
			const info = await sharp(source)
				.resize({ width: w, withoutEnlargement: true })
				.webp({ quality: 80 })
				.toFile(join(outDir, `${name}-${w}.webp`));
			if (!largest || info.width > largest.width) largest = info;
		}
		manifest[`${slug}/${name}`] = { width: largest.width, height: largest.height, widths };
		console.log(`${slug}/${name}\t${largest.width}x${largest.height}\t[${widths.join(', ')}]`);
	}
}

const body = Object.keys(manifest)
	.sort()
	.map((key) => {
		const { width, height, widths } = manifest[key];
		return `\t'${key}': { width: ${width}, height: ${height}, widths: [${widths.join(', ')}] },`;
	})
	.join('\n');
mkdirSync(join(MANIFEST, '..'), { recursive: true });
writeFileSync(
	MANIFEST,
	`// Plik generowany przez scripts/make-project-images.mjs — nie edytować.\n` +
		`export const PROJECT_IMAGES: Record<string, { width: number; height: number; widths: number[] }> = {\n${body}\n};\n`,
);
console.log(`Zapisano ${MANIFEST} (${Object.keys(manifest).length} obrazów)`);

const referenced = [...readFileSync(CONTENT, 'utf8').matchAll(/shot\(\s*'([^']+)'/g)].map((m) => m[1]);
const missing = [...new Set(referenced)].filter((key) => !manifest[key]);
if (missing.length) {
	console.error(`BŁĄD: brak w manifeście obrazów użytych w ${CONTENT}:\n  ${missing.join('\n  ')}`);
	process.exit(1);
}
