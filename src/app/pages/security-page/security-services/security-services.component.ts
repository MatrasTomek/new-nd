import { ChangeDetectionStrategy, Component } from '@angular/core';
import { services } from '../../../../assets/content/security/security-content';
import { RevealDirective } from '../../../shared/motion/reveal.directive';
import { TiltDirective } from '../../../shared/motion/tilt.directive';

@Component({
	selector: 'app-security-services',
	templateUrl: './security-services.component.html',
	styleUrls: ['./security-services.component.scss'],
	standalone: true,
	imports: [RevealDirective, TiltDirective],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SecurityServicesComponent {
	readonly services = services;
}
