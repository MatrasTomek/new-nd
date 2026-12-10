import { Component, Input } from '@angular/core';

@Component({
	selector: 'app-browser-frame',
	standalone: true,
	templateUrl: './browser-frame.component.html',
	styleUrl: './browser-frame.component.scss',
})
export class BrowserFrameComponent {
	@Input() variant: 'desktop' | 'mobile' = 'desktop';
}
