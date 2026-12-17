import { ComponentFixture, TestBed } from '@angular/core/testing';
import { services } from '../../../../assets/content/security/security-content';
import { provideMotionStub } from '../../../shared/motion/testing/motion-testing';
import { SecurityServicesComponent } from './security-services.component';

describe('SecurityServicesComponent', () => {
	let fixture: ComponentFixture<SecurityServicesComponent>;
	const el = () => fixture.nativeElement as HTMLElement;

	beforeEach(() => {
		TestBed.configureTestingModule({ imports: [SecurityServicesComponent], providers: [provideMotionStub(true)] });
		fixture = TestBed.createComponent(SecurityServicesComponent);
		document.body.appendChild(fixture.nativeElement);
		fixture.detectChanges();
	});

	afterEach(() => fixture.nativeElement.remove());

	it('renders every service with its three deliverables', () => {
		const items = el().querySelectorAll('.security-service');
		expect(items.length).toBe(services.length);
		items.forEach((item) => expect(item.querySelectorAll('.security-service__deliverables li').length).toBe(3));
	});

	it('draws the deliverable tick without giving it to screen readers', () => {
		const li = el().querySelector<HTMLElement>('.security-service__deliverables li')!;
		const content = getComputedStyle(li, '::before').content;
		expect(content).toContain('✓');
		expect(content).toMatch(/\/\s*""$/);
	});
});
