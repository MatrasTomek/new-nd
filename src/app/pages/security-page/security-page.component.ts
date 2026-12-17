import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { audience, frameworks, securityMeta } from '../../../assets/content/security/security-content';
import { MotionPreferenceService } from '../../shared/motion/motion-preference.service';
import { ParticleFieldComponent } from '../../shared/motion/particle-field.component';
import { RevealDirective } from '../../shared/motion/reveal.directive';
import { SecurityFaqComponent } from './security-faq/security-faq.component';
import { SecurityQuizComponent } from './security-quiz/security-quiz.component';
import { SecurityServicesComponent } from './security-services/security-services.component';
import { SecurityStepsComponent } from './security-steps/security-steps.component';

@Component({
	selector: 'app-security-page',
	templateUrl: './security-page.component.html',
	styleUrls: ['./security-page.component.scss'],
	standalone: true,
	imports: [
		RouterLink,
		RevealDirective,
		ParticleFieldComponent,
		SecurityServicesComponent,
		SecurityStepsComponent,
		SecurityQuizComponent,
		SecurityFaqComponent,
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SecurityPageComponent {
	private readonly motion = inject(MotionPreferenceService);
	private readonly servicesSection = viewChild.required<ElementRef<HTMLElement>>('servicesSection');

	readonly audience = audience;
	readonly frameworks = frameworks;

	constructor() {
		const title = inject(Title);
		const meta = inject(Meta);
		const previousTitle = title.getTitle();
		const previousDescription = meta.getTag('name="description"')?.content ?? null;

		title.setTitle(securityMeta.title);
		meta.updateTag({ name: 'description', content: securityMeta.description });

		inject(DestroyRef).onDestroy(() => {
			title.setTitle(previousTitle);
			if (previousDescription === null) {
				meta.removeTag('name="description"');
			} else {
				meta.updateTag({ name: 'description', content: previousDescription });
			}
		});
	}

	scrollToServices(): void {
		const section = this.servicesSection().nativeElement;
		section.scrollIntoView({ behavior: this.motion.reducedMotion() ? 'auto' : 'smooth', block: 'start' });
		section.focus({ preventScroll: true });
	}
}
