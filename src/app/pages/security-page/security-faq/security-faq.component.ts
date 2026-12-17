import { ChangeDetectionStrategy, Component } from '@angular/core';
import { faq } from '../../../../assets/content/security/security-content';

@Component({
	selector: 'app-security-faq',
	templateUrl: './security-faq.component.html',
	styleUrls: ['./security-faq.component.scss'],
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SecurityFaqComponent {
	readonly faq = faq;
}
