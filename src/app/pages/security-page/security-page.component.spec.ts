import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { securityMeta } from '../../../assets/content/security/security-content';
import { installMockIntersectionObserver, provideMotionStub } from '../../shared/motion/testing/motion-testing';
import { AppRoutingModule } from '../../app-routing.module';
import { SecurityPageComponent } from './security-page.component';

@Component({ standalone: true, template: 'start' })
class HomeStubComponent {}

describe('SecurityPageComponent', () => {
	let restoreIo: () => void;
	let harness: RouterTestingHarness | undefined;
	let originalTitle: string;

	async function open(reducedMotion = true): Promise<HTMLElement> {
		TestBed.configureTestingModule({
			providers: [
				provideRouter([
					{ path: '', component: HomeStubComponent },
					{ path: 'security', component: SecurityPageComponent },
				]),
				provideMotionStub(reducedMotion),
			],
		});
		harness = await RouterTestingHarness.create();
		await harness.navigateByUrl('/security');
		document.body.appendChild(harness.fixture.nativeElement);
		return harness.routeNativeElement!;
	}

	beforeEach(() => {
		restoreIo = installMockIntersectionObserver();
		originalTitle = document.title;
		document.title = 'Poprzedni tytuł';
		document.querySelector('meta[name="description"]')?.remove();
		const meta = document.createElement('meta');
		meta.name = 'description';
		meta.content = 'Poprzedni opis';
		document.head.appendChild(meta);
	});

	afterEach(() => {
		// Destroy first: the page restores the previous title/description on destroy,
		// which must happen before the cleanup below or the tag leaks into other specs.
		harness?.fixture.destroy();
		harness?.fixture.nativeElement.remove();
		harness = undefined;
		document.querySelector('meta[name="description"]')?.remove();
		document.title = originalTitle;
		restoreIo();
	});

	it('renders the hero heading', async () => {
		const el = await open();
		expect(el.querySelector('h1')?.textContent).toContain('Bezpieczne strony i aplikacje — od kodu po ludzi');
		expect(el.querySelector('.security-hero app-particle-field')).toBeTruthy();
	});

	it('renders audience tiles, services with deliverables, steps, framework chips and faq', async () => {
		const el = await open();
		expect(el.querySelectorAll('.security-audience__item').length).toBe(4);
		const cards = el.querySelectorAll('#uslugi .security-service');
		expect(cards.length).toBe(6);
		cards.forEach((card) => expect(card.querySelectorAll('.security-service__deliverables li').length).toBe(3));
		expect(el.querySelectorAll('.security-steps__item').length).toBe(6);
		expect(el.querySelectorAll('.security-chips li').length).toBe(8);
		expect(el.querySelectorAll('.security-faq details').length).toBe(6);
	});

	it('shows the no-legal-advice footnote on the compliance service', async () => {
		const el = await open();
		expect(el.querySelector('#uslugi')?.textContent).toContain('Nie świadczymy pomocy prawnej');
	});

	it('links the hero CTA and the final CTA to the contact page', async () => {
		const el = await open();
		expect(el.querySelector('.security-hero a')?.getAttribute('href')).toBe('/contact');
		expect(el.querySelector('.security-cta a')?.getAttribute('href')).toBe('/contact');
	});

	it('scrolls to and focuses the services section without smooth scrolling under reduced motion', async () => {
		const el = await open(true);
		const target = el.querySelector<HTMLElement>('#uslugi')!;
		const scroll = spyOn(target, 'scrollIntoView');
		el.querySelector<HTMLButtonElement>('.security-hero button')!.click();
		expect(scroll).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' });
		expect(document.activeElement).toBe(target);
	});

	it('keeps the services heading clear of the 101 px fixed nav (100 px + border) when scrolled to', async () => {
		const el = await open();
		const margin = parseFloat(getComputedStyle(el.querySelector('#uslugi')!).scrollMarginTop);
		expect(margin).toBeGreaterThanOrEqual(101);
	});

	it('scrolls smoothly when motion is allowed', async () => {
		const el = await open(false);
		const target = el.querySelector<HTMLElement>('#uslugi')!;
		const scroll = spyOn(target, 'scrollIntoView');
		el.querySelector<HTMLButtonElement>('.security-hero button')!.click();
		expect(scroll).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
	});

	it('contains the self-check quiz', async () => {
		const el = await open();
		expect(el.querySelector('app-security-quiz')).toBeTruthy();
	});

	it('sets the page title and description', async () => {
		await open();
		expect(document.title).toBe(securityMeta.title);
		expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(securityMeta.description);
	});

	it('restores the previous title and description after navigating away', async () => {
		await open();
		await harness!.navigateByUrl('/');
		expect(document.title).toBe('Poprzedni tytuł');
		expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe('Poprzedni opis');
	});

	it('uses one h1 and an h2 per section', async () => {
		const el = await open();
		expect(el.querySelectorAll('h1').length).toBe(1);
		expect(el.querySelectorAll('section > h2, section > header > h2').length).toBe(7);
	});
});

describe('security route', () => {
	it('lazy-loads SecurityPageComponent at /security', async () => {
		TestBed.configureTestingModule({ imports: [AppRoutingModule] });
		const route = TestBed.inject(Router).config.find((r) => r.path === 'security');
		expect(route?.loadComponent).toBeDefined();
		expect(await route!.loadComponent!()).toBe(SecurityPageComponent);
	});
});
