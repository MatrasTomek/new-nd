import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ROUTER_CONFIGURATION, Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ProjectItem } from 'src/app/models/project-item.model';
import { visibleProjects } from 'src/assets/content/projects/project-content';
import { AppRoutingModule } from '../../app-routing.module';
import { PROJECTS_SOURCE, ProjectDetailPageComponent } from './project-detail-page.component';

@Component({ standalone: true, template: 'lista' })
class ListStubComponent {}

function setup(projects?: ProjectItem[]) {
	TestBed.configureTestingModule({
		providers: [
			provideRouter(
				[
					{ path: 'projects', component: ListStubComponent },
					{ path: 'projects/:slug', component: ProjectDetailPageComponent },
				],
				withComponentInputBinding(),
			),
			...(projects ? [{ provide: PROJECTS_SOURCE, useValue: projects }] : []),
		],
	});
	return RouterTestingHarness.create();
}

describe('ProjectDetailPageComponent', () => {
	it('renderuje h1, title i meta description', async () => {
		const harness = await setup();
		await harness.navigateByUrl('/projects/mawex');
		const el: HTMLElement = harness.routeNativeElement!;
		const p = visibleProjects.find((x) => x.slug === 'mawex')!;
		expect(el.querySelector('h1')?.textContent).toContain(p.name);
		expect(document.title).toContain(p.name);
		expect(document.title).toContain('ND-Soft');
		expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(p.summary);
	});

	it('zmienia h1 przy nawigacji na tej samej instancji', async () => {
		const harness = await setup();
		const first = await harness.navigateByUrl('/projects/mawex', ProjectDetailPageComponent);
		const second = await harness.navigateByUrl('/projects/twoja-logistyka', ProjectDetailPageComponent);
		expect(second).toBe(first);
		const p = visibleProjects.find((x) => x.slug === 'twoja-logistyka')!;
		expect(harness.routeNativeElement!.querySelector('h1')?.textContent).toContain(p.name);
	});

	it('przekierowuje ukryty i nieistniejący slug na /projects', async () => {
		const harness = await setup();
		const router = TestBed.inject(Router);
		await harness.navigateByUrl('/projects/web-orders');
		await harness.fixture.whenStable();
		expect(router.url).toBe('/projects');
		await harness.navigateByUrl('/projects/xyz');
		await harness.fixture.whenStable();
		expect(router.url).toBe('/projects');
	});

	it('link live otwiera nową kartę; brak linku bez liveUrl', async () => {
		const harness = await setup();
		await harness.navigateByUrl('/projects/mawex');
		const link = harness.routeNativeElement!.querySelector('a.project-detail__live') as HTMLAnchorElement;
		expect(link.target).toBe('_blank');
		expect(link.rel).toBe('noopener');
		expect(link.textContent).toContain('(otwiera się w nowej karcie)');
		await harness.navigateByUrl('/projects/postai');
		expect(harness.routeNativeElement!.querySelector('a.project-detail__live')).toBeNull();
	});

	it('nie renderuje sekcji mobile/galeria/cms bez danych', async () => {
		const base = visibleProjects.find((x) => x.slug === 'nd-soft')!;
		const bare: ProjectItem = { ...base, mobile: undefined, gallery: [] };
		const harness = await setup([bare]);
		await harness.navigateByUrl('/projects/nd-soft');
		const el = harness.routeNativeElement!;
		expect(el.querySelector('.project-detail__mobile')).toBeNull();
		expect(el.querySelector('.project-detail__gallery')).toBeNull();
		expect(el.querySelector('.project-detail__cms')).toBeNull();
	});

	it('renderuje sekcję CMS z podpisem i wspólnym indeksem', async () => {
		const base = visibleProjects.find((x) => x.slug === 'mawex')!;
		const cms = { ...base.cover, kind: 'cms' as const, caption: 'Edycja treści' };
		const proj: ProjectItem = { ...base, gallery: [base.cover, cms] };
		const harness = await setup([proj]);
		await harness.navigateByUrl('/projects/mawex');
		const el = harness.routeNativeElement!;
		expect(el.querySelectorAll('.project-detail__gallery button').length).toBe(1);
		const cmsSection = el.querySelector('.project-detail__cms')!;
		expect(cmsSection.querySelector('h2')?.textContent).toContain('Panel zarządzania');
		expect(cmsSection.textContent).toContain('Edycja treści');
		(cmsSection.querySelector('button') as HTMLButtonElement).click();
		const comp = harness.routeDebugElement!.componentInstance as ProjectDetailPageComponent;
		expect(comp.activeIndex()).toBe(1);
	});

	it('tabela faktów pomija puste wiersze', async () => {
		const base = visibleProjects.find((x) => x.slug === 'mawex')!;
		const proj: ProjectItem = { ...base, year: undefined, facts: { client: 'K', tech: ['Angular'] } };
		const harness = await setup([proj]);
		await harness.navigateByUrl('/projects/mawex');
		const heads = Array.from(harness.routeNativeElement!.querySelectorAll('.project-detail__facts th')).map((t) =>
			t.textContent!.trim(),
		);
		expect(heads).toEqual(['Klient', 'Branża', 'Technologie']);
	});

	it('pierwszy projekt bez poprzedniego, ostatni bez następnego', async () => {
		const harness = await setup();
		await harness.navigateByUrl(`/projects/${visibleProjects[0].slug}`);
		let el = harness.routeNativeElement!;
		expect(el.querySelector('.project-detail__prev')).toBeNull();
		expect(el.querySelector('.project-detail__next')).not.toBeNull();
		await harness.navigateByUrl(`/projects/${visibleProjects[visibleProjects.length - 1].slug}`);
		el = harness.routeNativeElement!;
		expect(el.querySelector('.project-detail__next')).toBeNull();
		expect(el.querySelector('.project-detail__prev')).not.toBeNull();
	});

	it('przywraca title i meta description po opuszczeniu strony projektu', async () => {
		document.title = 'NDSOFT';
		document.querySelector('meta[name="description"]')?.remove();
		const harness = await setup();
		await harness.navigateByUrl('/projects/mawex');
		expect(document.title).toContain('MAWEX');
		await harness.navigateByUrl('/projects');
		expect(document.title).toBe('NDSOFT');
		expect(document.querySelector('meta[name="description"]')).toBeNull();
	});

	it('przywraca poprzedni meta description, jeśli istniał', async () => {
		document.title = 'NDSOFT';
		const tag = document.createElement('meta');
		tag.name = 'description';
		tag.content = 'poprzedni opis';
		document.head.appendChild(tag);
		const harness = await setup();
		await harness.navigateByUrl('/projects/mawex');
		await harness.navigateByUrl('/projects');
		expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe('poprzedni opis');
		document.querySelector('meta[name="description"]')?.remove();
	});

	it('nagłówek wiersza faktów to "Typ" dla produktu', async () => {
		const product = visibleProjects.find((x) => x.group === 'product')!;
		const harness = await setup();
		await harness.navigateByUrl(`/projects/${product.slug}`);
		const heads = Array.from(harness.routeNativeElement!.querySelectorAll('.project-detail__facts th')).map((t) =>
			t.textContent!.trim(),
		);
		expect(heads[1]).toBe('Typ');
	});

	it('router ma bindToComponentInputs true', () => {
		TestBed.configureTestingModule({ imports: [AppRoutingModule] });
		expect(TestBed.inject(ROUTER_CONFIGURATION).bindToComponentInputs).toBe(true);
	});

	it('router ma scrollPositionRestoration enabled', () => {
		TestBed.configureTestingModule({ imports: [AppRoutingModule] });
		expect(TestBed.inject(ROUTER_CONFIGURATION).scrollPositionRestoration).toBe('enabled');
	});
});
