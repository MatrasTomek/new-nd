import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { visibleProjects } from '../../../../assets/content/projects/project-content';
import { ProjectItem } from '../../../models/project-item.model';
import { ProjectCardComponent } from './project-card.component';

describe('ProjectCardComponent', () => {
	let fixture: ComponentFixture<ProjectCardComponent>;
	let el: HTMLElement;
	const project: ProjectItem = visibleProjects[0];

	function render(extra: ProjectItem = project, inputs: Record<string, unknown> = {}) {
		fixture = TestBed.createComponent(ProjectCardComponent);
		fixture.componentRef.setInput('project', extra);
		Object.entries(inputs).forEach(([k, v]) => fixture.componentRef.setInput(k, v));
		fixture.detectChanges();
		el = fixture.nativeElement;
	}

	beforeEach(() => {
		TestBed.configureTestingModule({ imports: [ProjectCardComponent], providers: [provideRouter([])] });
	});

	it('h3 zawiera dokładnie jeden link do /projects/<slug>', () => {
		render();
		const links = el.querySelectorAll('h3 a');
		expect(links.length).toBe(1);
		expect(links[0].getAttribute('href')).toBe(`/projects/${project.slug}`);
	});

	it('karta nie ma innych linków', () => {
		render();
		expect(el.querySelectorAll('a').length).toBe(1);
		expect(el.querySelector('article')).toBeTruthy();
	});

	it('obraz okładki ma alt, width/height i srcset', () => {
		render();
		const img = el.querySelector('img')!;
		expect(img.getAttribute('alt')).toBe(project.cover.alt);
		expect(img.getAttribute('width')).toBe(String(project.cover.width));
		expect(img.getAttribute('height')).toBe(String(project.cover.height));
		expect(img.getAttribute('srcset')).toContain(`${project.cover.widths[0]}w`);
	});

	it('priority=true daje fetchpriority high, inaczej loading lazy', () => {
		render(project, { priority: true });
		expect(el.querySelector('img')!.getAttribute('fetchpriority')).toBe('high');
		render();
		expect(el.querySelector('img')!.getAttribute('loading')).toBe('lazy');
	});

	it('rok renderowany tylko gdy jest', () => {
		render({ ...project, year: 2024 });
		expect(el.querySelector('.project-card__year')?.textContent).toContain('2024');
		render({ ...project, year: undefined });
		expect(el.querySelector('.project-card__year')).toBeNull();
	});

	it('featured dodaje klasę', () => {
		render(project, { featured: true });
		expect(el.querySelector('article')!.classList).toContain('project-card--featured');
		render();
		expect(el.querySelector('article')!.classList).not.toContain('project-card--featured');
	});
});
