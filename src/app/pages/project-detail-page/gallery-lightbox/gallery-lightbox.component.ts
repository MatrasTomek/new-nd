import { Component, ElementRef, computed, effect, input, model, untracked, viewChild } from '@angular/core';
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
	/** Element, który otworzył podgląd (Safari nie fokusuje klikniętego przycisku). */
	openedBy = input<HTMLElement | null>(null);

	private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

	private readonly closeBtn = viewChild.required<ElementRef<HTMLElement>>('closeBtn');
	private readonly prevBtn = viewChild.required<ElementRef<HTMLElement>>('prevBtn');
	private readonly nextBtn = viewChild.required<ElementRef<HTMLElement>>('nextBtn');
	private opener: HTMLElement | null = null;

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
			if (open && !d.open) {
				this.opener =
					untracked(this.openedBy) ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
				d.showModal();
			} else if (!open && d.open) {
				d.close();
				this.restoreFocus();
			}
		});
	}

	step(delta: number): void {
		const i = this.index();
		if (i === null) return;
		const next = i + delta;
		if (next < 0 || next >= this.shots().length) return;
		// Przycisk, który za chwilę zostanie wyłączony, nie może trzymać fokusu.
		const atEnd = next === 0 || next === this.shots().length - 1;
		const active = document.activeElement;
		if (atEnd && (active === this.prevBtn().nativeElement || active === this.nextBtn().nativeElement)) {
			const other = delta > 0 ? this.prevBtn() : this.nextBtn();
			(this.shots().length > 1 ? other : this.closeBtn()).nativeElement.focus();
		}
		this.index.set(next);
	}

	onKeydown(event: KeyboardEvent): void {
		if (event.key === 'ArrowRight') this.step(1);
		else if (event.key === 'ArrowLeft') this.step(-1);
	}

	close(): void {
		this.index.set(null);
	}

	/** Zdarzenie `close` dialogu (Escape lub close()) — jawnie wraca fokus na element, który otworzył podgląd. */
	onClosed(): void {
		this.index.set(null);
		this.restoreFocus();
	}

	private restoreFocus(): void {
		this.opener?.focus();
		this.opener = null;
	}
}
