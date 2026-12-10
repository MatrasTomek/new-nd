import { TestBed } from '@angular/core/testing';
import { visibleProjects } from 'src/assets/content/projects/project-content';
import { PROJECT_IMAGE_LOADER_PROVIDER } from '../../projects-page/project-image.loader';
import { ShotGridComponent, ShotPick } from './shot-grid.component';

describe('ShotGridComponent', () => {
	function setup(captions: boolean) {
		TestBed.configureTestingModule({ providers: [PROJECT_IMAGE_LOADER_PROVIDER] });
		const fixture = TestBed.createComponent(ShotGridComponent);
		const cover = { ...visibleProjects[0].cover, caption: 'Podpis' };
		fixture.componentRef.setInput('heading', 'Galeria');
		fixture.componentRef.setInput('headingId', 'g');
		fixture.componentRef.setInput('shots', [{ shot: cover, index: 3 }]);
		fixture.componentRef.setInput('captions', captions);
		fixture.detectChanges();
		return fixture;
	}

	it('emituje indeks i opener po kliknięciu miniatury', () => {
		const fixture = setup(false);
		const picks: ShotPick[] = [];
		fixture.componentInstance.picked.subscribe((p) => picks.push(p));
		const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
		button.click();
		expect(picks).toEqual([{ index: 3, opener: button }]);
		expect(fixture.nativeElement.querySelector('h2').id).toBe('g');
	});

	it('pokazuje podpisy tylko gdy captions=true', () => {
		expect(setup(false).nativeElement.querySelector('p')).toBeNull();
		TestBed.resetTestingModule();
		expect(setup(true).nativeElement.querySelector('p')?.textContent).toContain('Podpis');
	});
});
