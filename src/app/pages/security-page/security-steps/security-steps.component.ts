import { ChangeDetectionStrategy, Component } from '@angular/core';
import { securitySteps } from '../../../../assets/content/security/security-content';
import { RevealDirective } from '../../../shared/motion/reveal.directive';

@Component({
	selector: 'app-security-steps',
	templateUrl: './security-steps.component.html',
	styleUrls: ['./security-steps.component.scss'],
	standalone: true,
	imports: [RevealDirective],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SecurityStepsComponent {
	readonly steps = securitySteps;
}
