// Buduje obrazy zakładki "Projekty" ze zrzutów PNG w docs/project-screens-input/<slug>/<nazwa>.png:
//   src/assets/images/projects/<slug>/<nazwa>-<szerokość>.webp  (bez powiększania, quality 80)
//   src/assets/content/projects/project-images.generated.ts      (wymiary największego wariantu)
// Rodzaj z nazwy: *-mobile -> mobile, cms-* -> cms, reszta desktop.
// Użycie: node scripts/make-project-images.mjs
import { mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import sharp from 'sharp';

const INPUT = 'docs/project-screens-input';
const OUTPUT = 'src/assets/images/projects';
const MANIFEST = 'src/assets/content/projects/project-images.generated.ts';
const WIDTHS = { desktop: [480, 768, 1080, 1440, 2160], mobile: [390, 780, 1170], cms: [480, 768, 1080, 1440, 2160] };

const kindOf = (name) => (name.startsWith('cms-') ? 'cms' : name.endsWith('-mobile') ? 'mobile' : 'desktop');
const subdirs = (dir) => readdirSync(dir).filter((f) => statSync(join(dir, f)).isDirectory()).sort();

const manifest = {};
for (const slug of subdirs(INPUT)) {
	const outDir = join(OUTPUT, slug);
	rmSync(outDir, { recursive: true, force: true });
	mkdirSync(outDir, { recursive: true });

	for (const file of readdirSync(join(INPUT, slug)).filter((f) => f.endsWith('.png')).sort()) {
		const name = basename(file, '.png');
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
