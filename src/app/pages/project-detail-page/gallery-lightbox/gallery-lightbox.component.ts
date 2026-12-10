import { Component, ElementRef, computed, effect, input, model, viewChild } from '@angular/core';
import { ProjectShot } from '../../../models/project-item.model';
import { projectImageLoader } from '../../projects-page/project-image.loader';

@Component({
	selector: 'app-gallery-lightbox',
	standalone: true,
	templateUrl: './gallery-lightbox.component.html',
	styleUrl: './gallery-lightbox.component.scss',
})
export class GalleryLightboxComponent {
	shots = input.required<ProjectShot[]>();
	index = model<number | null>(null);

	private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

	shot = computed(() => {
		const i = this.index();
		return i === null ? null : (this.shots()[i] ?? null);
	});
	src = computed(() => {
		const s = this.shot();
		return s ? projectImageLoader({ src: s.src, width: Math.max(...s.widths) }) : '';
	});
	label = computed(() => {
		const s = this.shot();
		return s ? (s.caption ?? s.alt) : null;
	});
	hasPrev = computed(() => (this.index() ?? 0) > 0);
	hasNext = computed(() => this.index() !== null && this.index()! < this.shots().length - 1);

	constructor() {
		effect(() => {
			const open = this.shot() !== null;
			const d = this.dialog().nativeElement;
			if (open && !d.open) d.showModal();
			else if (!open && d.open) d.close();
		});
	}

	step(delta: number): void {
		const i = this.index();
		if (i === null) return;
		const next = i + delta;
		if (next >= 0 && next < this.shots().length) this.index.set(next);
	}

	onKeydown(event: KeyboardEvent): void {
		if (event.key === 'ArrowRight') this.step(1);
		else if (event.key === 'ArrowLeft') this.step(-1);
	}

	close(): void {
		this.index.set(null);
	}
}
