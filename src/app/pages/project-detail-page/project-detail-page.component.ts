import { NgOptimizedImage } from '@angular/common';
import { Component, DestroyRef, InjectionToken, computed, effect, inject, input, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { ProjectItem, ProjectShot } from '../../models/project-item.model';
import { visibleProjects } from '../../../assets/content/projects/project-content';
import { BrowserFrameComponent } from '../projects-page/browser-frame/browser-frame.component';
import { IndexedShot, ShotGridComponent } from './shot-grid/shot-grid.component';
import { GalleryLightboxComponent } from './gallery-lightbox/gallery-lightbox.component';
import { PROJECT_IMAGE_LOADER_PROVIDER, srcsetFor } from '../projects-page/project-image.loader';

export const PROJECTS_SOURCE = new InjectionToken<ProjectItem[]>('PROJECTS_SOURCE', {
	providedIn: 'root',
	factory: () => visibleProjects,
});

@Component({
	selector: 'app-project-detail-page',
	standalone: true,
	imports: [NgOptimizedImage, RouterLink, BrowserFrameComponent, GalleryLightboxComponent, ShotGridComponent],
	providers: [PROJECT_IMAGE_LOADER_PROVIDER],
	templateUrl: './project-detail-page.component.html',
	styleUrl: './project-detail-page.component.scss',
})
export class ProjectDetailPageComponent {
	private readonly projects = inject(PROJECTS_SOURCE);
	private readonly router = inject(Router);
	private readonly title = inject(Title);
	private readonly meta = inject(Meta);

	slug = input.required<string>();
	project = computed(() => this.projects.find((p) => p.slug === this.slug()));
	prev = computed<ProjectItem | null>(() => {
		const i = this.projects.findIndex((p) => p.slug === this.slug());
		return i > 0 ? this.projects[i - 1] : null;
	});
	next = computed<ProjectItem | null>(() => {
		const i = this.projects.findIndex((p) => p.slug === this.slug());
		return i >= 0 && i < this.projects.length - 1 ? this.projects[i + 1] : null;
	});

	/** Jedna przestrzeń indeksów: najpierw zwykłe ujęcia, potem CMS. */
	galleryShots = computed<ProjectShot[]>(() => {
		const gallery = this.project()?.gallery ?? [];
		return [...gallery.filter((s) => s.kind !== 'cms'), ...gallery.filter((s) => s.kind === 'cms')];
	});
	plainShots = computed<IndexedShot[]>(() =>
		this.galleryShots()
			.map((shot, index) => ({ shot, index }))
			.filter((e) => e.shot.kind !== 'cms'),
	);
	cmsShots = computed<IndexedShot[]>(() =>
		this.galleryShots()
			.map((shot, index) => ({ shot, index }))
			.filter((e) => e.shot.kind === 'cms'),
	);

	activeIndex = signal<number | null>(null);
	openedBy = signal<HTMLElement | null>(null);
	readonly srcsetFor = srcsetFor;

	constructor() {
		const originalTitle = this.title.getTitle();
		const originalDescription = this.meta.getTag('name="description"')?.content ?? null;
		inject(DestroyRef).onDestroy(() => {
			this.title.setTitle(originalTitle);
			if (originalDescription === null) {
				this.meta.removeTag('name="description"');
			} else {
				this.meta.updateTag({ name: 'description', content: originalDescription });
			}
		});
		effect(() => {
			const p = this.project();
			if (!p) {
				this.router.navigate(['/projects'], { replaceUrl: true });
				return;
			}
			this.title.setTitle(`${p.name} | ND-Soft`);
			this.meta.updateTag({ name: 'description', content: p.summary });
			this.activeIndex.set(null);
		});
	}

	open(index: number, opener: HTMLElement): void {
		this.openedBy.set(opener);
		this.activeIndex.set(index);
	}
}
