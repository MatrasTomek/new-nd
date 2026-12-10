import { IMAGE_LOADER, ImageLoaderConfig } from '@angular/common';
import { ProjectShot } from '../../models/project-item.model';

export function projectImageLoader(config: ImageLoaderConfig): string {
	const width = config.width ?? config.loaderParams?.['fallbackWidth'];
	return `/assets/images/projects/${config.src}-${width}.webp`;
}

export const PROJECT_IMAGE_LOADER_PROVIDER = { provide: IMAGE_LOADER, useValue: projectImageLoader };

export function srcsetFor(shot: ProjectShot): string {
	return shot.widths.map((w) => `${w}w`).join(', ');
}
