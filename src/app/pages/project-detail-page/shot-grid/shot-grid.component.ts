import { NgOptimizedImage } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { ProjectShot } from '../../../models/project-item.model';
import { srcsetFor } from '../../projects-page/project-image.loader';

export interface IndexedShot {
	shot: ProjectShot;
	index: number;
}

export interface ShotPick {
	index: number;
	opener: HTMLElement;
}

/** Siatka miniatur z nagłówkiem; kliknięcie zgłasza indeks ujęcia i przycisk-opener. */
@Component({
	selector: 'app-shot-grid',
	standalone: true,
	imports: [NgOptimizedImage],
	templateUrl: './shot-grid.component.html',
	styleUrl: './shot-grid.component.scss',
})
export class ShotGridComponent {
	heading = input.required<string>();
	headingId = input.required<string>();
	shots = input.required<IndexedShot[]>();
	captions = input(false);
	picked = output<ShotPick>();
	readonly srcsetFor = srcsetFor;
}
