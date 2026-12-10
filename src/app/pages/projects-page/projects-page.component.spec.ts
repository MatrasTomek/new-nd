import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, RouterLink } from '@angular/router';
import { visibleProjects } from 'src/assets/content/projects/project-content';
import { ProjectCardComponent } from './project-card/project-card.component';
import { ProjectsPageComponent } from './projects-page.component';

describe('ProjectsPageComponent', () => {
	let component: ProjectsPageComponent;
	let fixture: ComponentFixture<ProjectsPageComponent>;
	let el: HTMLElement;

	beforeEach(() => {
		TestBed.configureTestingModule({
			declarations: [ProjectsPageComponent],
			imports: [ProjectCardComponent, RouterLink],
			providers: [provideRouter([])],
		});
		fixture = TestBed.createComponent(ProjectsPageComponent);
		component = fixture.componentInstance;
		el = fixture.nativeElement;
		document.body.appendChild(el);
		fixture.detectChanges();
	});

	afterEach(() => el.remove());

	it('should render exactly one h1', () => {
		expect(el.querySelectorAll('h1').length).toBe(1);
	});

	it('should render two featured cards', () => {
		expect(el.querySelectorAll('.projects__featured app-project-card').length).toBe(2);
	});

	it('should render client and product sections as lists under h2 headings', () => {
		const headings = Array.from(el.querySelectorAll('h2')).map((h) => h.textContent?.trim());
		expect(headings).toContain('Realizacje dla klientów');
		expect(headings).toContain('Produkty i aplikacje ND-Soft');
		el.querySelectorAll('section.projects__group').forEach((s) => {
			expect(s.querySelectorAll('ul > li app-project-card').length).toBeGreaterThan(0);
		});
	});

	it('should render every visible project exactly once', () => {
		expect(el.querySelectorAll('app-project-card').length).toBe(visibleProjects.length);
	});

	it('should give priority only to the first featured card', () => {
		const imgs = Array.from(el.querySelectorAll('app-project-card img'));
		const prioritized = imgs.filter((i) => i.getAttribute('fetchpriority') === 'high');
		expect(prioritized.length).toBe(1);
		expect(el.querySelector('.projects__featured app-project-card img')).toBe(prioritized[0]);
	});

	it('should not render the old item overview modal', () => {
		expect(el.querySelector('.item-overview')).toBeNull();
	});

	it('should link the CTA to the contact page', () => {
		const cta = el.querySelector('a[href="/contact"]');
		expect(cta?.textContent).toContain('Porozmawiajmy');
	});
});
