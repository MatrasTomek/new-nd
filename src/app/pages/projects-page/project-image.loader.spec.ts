import { ImageLoaderConfig } from '@angular/common';
import { ProjectShot } from '../../models/project-item.model';
import { projectImageLoader, srcsetFor } from './project-image.loader';

describe('projectImageLoader', () => {
	it('buduje ścieżkę z szerokością', () => {
		const config: ImageLoaderConfig = { src: 'mawex/home-desktop', width: 768 };
		expect(projectImageLoader(config)).toBe('/assets/images/projects/mawex/home-desktop-768.webp');
	});

	it('bez width używa fallbackWidth', () => {
		const config: ImageLoaderConfig = { src: 'mawex/home-desktop', loaderParams: { fallbackWidth: 1440 } };
		expect(projectImageLoader(config)).toBe('/assets/images/projects/mawex/home-desktop-1440.webp');
	});

	it('wynik zawsze zaczyna się od /assets/', () => {
		expect(projectImageLoader({ src: 'a/b', width: 480 }).startsWith('/assets/')).toBeTrue();
	});
});

describe('srcsetFor', () => {
	it('zwraca listę szerokości', () => {
		expect(srcsetFor({ widths: [480, 768] } as ProjectShot)).toBe('480w, 768w');
	});
});
