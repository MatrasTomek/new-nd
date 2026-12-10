import { NgOptimizedImage } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectItem } from '../../../models/project-item.model';
import { RevealDirective } from '../../../shared/motion/reveal.directive';
import { TiltDirective } from '../../../shared/motion/tilt.directive';
import { BrowserFrameComponent } from '../browser-frame/browser-frame.component';
import { PROJECT_IMAGE_LOADER_PROVIDER, srcsetFor } from '../project-image.loader';

@Component({
	selector: 'app-project-card',
	standalone: true,
	imports: [NgOptimizedImage, RouterLink, BrowserFrameComponent, RevealDirective, TiltDirective],
	providers: [PROJECT_IMAGE_LOADER_PROVIDER],
	templateUrl: './project-card.component.html',
	styleUrl: './project-card.component.scss',
})
export class ProjectCardComponent {
	project = input.required<ProjectItem>();
	featured = input(false);
	priority = input(false);

	readonly srcsetFor = srcsetFor;
}
