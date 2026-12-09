// Generuje obrazki zakładki "Projekty" z oryginalnych zrzutów PNG:
//   <nazwa>.webp        – pełny rozmiar, do podglądu po kliknięciu
//   <nazwa>_thumb.webp  – miniatura do karty (desktop 1100 px = 2× karty 550 px, mobile do 600 px)
// i wypisuje wymiary miniatur (do width/height w project-content.ts).
// Użycie: node scripts/make-project-images.mjs <katalog-z-png> [katalog-wyjściowy]
import { mkdirSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import sharp from 'sharp';

const [inputDir, outputDir = 'src/assets/images/project-page'] = process.argv.slice(2);
if (!inputDir) {
	console.error('Użycie: node scripts/make-project-images.mjs <katalog-z-png> [katalog-wyjściowy]');
	process.exit(1);
}
mkdirSync(outputDir, { recursive: true });

const THUMB_WIDTH = { desktop: 1100, mobile: 600 };

for (const file of readdirSync(inputDir).filter((f) => f.endsWith('.png')).sort()) {
	const name = basename(file, '.png');
	const kind = name.endsWith('_desktop') ? 'desktop' : 'mobile';
	const source = join(inputDir, file);

	await sharp(source).webp({ quality: 80 }).toFile(join(outputDir, `${name}.webp`));
	const thumb = await sharp(source)
		.resize({ width: THUMB_WIDTH[kind], withoutEnlargement: true })
		.webp({ quality: 75 })
		.toFile(join(outputDir, `${name}_thumb.webp`));

	console.log(`${name}_thumb.webp\t${thumb.width}x${thumb.height}\t${Math.round(thumb.size / 1024)} kB`);
}
