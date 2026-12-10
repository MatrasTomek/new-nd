import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectShot } from 'src/app/models/project-item.model';
import { GalleryLightboxComponent } from './gallery-lightbox.component';

const shots: ProjectShot[] = [
	{ src: 'x/a', alt: 'Alt A', kind: 'desktop', width: 100, height: 60, widths: [480, 1080, 2160] },
	{ src: 'x/b', alt: 'Alt B', caption: 'Podpis B', kind: 'cms', width: 100, height: 60, widths: [480, 1440] },
	{ src: 'x/c', alt: 'Alt C', kind: 'desktop', width: 100, height: 60, widths: [480] },
];

@Component({
	standalone: true,
	imports: [GalleryLightboxComponent],
	template: `<button id="thumb" type="button">m</button><app-gallery-lightbox [shots]="shots" [(index)]="index" />`,
})
class HostComponent {
	shots = shots;
	index = signal<number | null>(null);
}

describe('GalleryLightboxComponent', () => {
	let fixture: ComponentFixture<HostComponent>;
	let host: HostComponent;
	const dialog = () => fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
	const img = () => dialog().querySelector('img') as HTMLImageElement;
	const click = (label: string) => {
		(dialog().querySelector(`button[aria-label="${label}"]`) as HTMLButtonElement).click();
		fixture.detectChanges();
	};

	beforeEach(async () => {
		await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
		fixture = TestBed.createComponent(HostComponent);
		host = fixture.componentInstance;
		fixture.detectChanges();
	});

	async function openAt(i: number) {
		(fixture.nativeElement.querySelector('#thumb') as HTMLElement).focus();
		host.index.set(i);
		fixture.detectChanges();
		await fixture.whenStable();
		fixture.detectChanges();
	}

	it('jest zamknięty, gdy index = null', () => {
		expect(dialog().open).toBeFalse();
	});

	it('otwiera modalny dialog z aria-label = caption ?? alt', async () => {
		await openAt(1);
		expect(dialog().open).toBeTrue();
		expect(dialog().matches(':modal')).toBeTrue();
		expect(dialog().getAttribute('aria-label')).toBe('Podpis B');
		host.index.set(0);
		fixture.detectChanges();
		expect(dialog().getAttribute('aria-label')).toBe('Alt A');
	});

	it('używa największego wariantu obrazu', async () => {
		await openAt(0);
		expect(img().getAttribute('src')).toBe('/assets/images/projects/x/a-2160.webp');
		expect(img().alt).toBe('Alt A');
	});

	it('strzałki i przyciski zmieniają obraz bez zawijania', async () => {
		await openAt(0);
		dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
		fixture.detectChanges();
		expect(host.index()).toBe(1);
		click('Następne zdjęcie');
		fixture.detectChanges();
		expect(host.index()).toBe(2);
		expect(dialog().querySelector('button[aria-label="Następne zdjęcie"]')).toBeNull();
		dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
		expect(host.index()).toBe(2);
		dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
		expect(host.index()).toBe(1);
		click('Poprzednie zdjęcie');
		expect(host.index()).toBe(0);
		expect(dialog().querySelector('button[aria-label="Poprzednie zdjęcie"]')).toBeNull();
	});

	it('Escape zamyka i ustawia index na null', async () => {
		await openAt(1);
		dialog().dispatchEvent(new Event('cancel', { cancelable: true }));
		dialog().dispatchEvent(new Event('close'));
		fixture.detectChanges();
		expect(host.index()).toBeNull();
	});

	it('przycisk Zamknij zamyka dialog i zwraca fokus na miniaturę', async () => {
		await openAt(1);
		click('Zamknij');
		fixture.detectChanges();
		await fixture.whenStable();
		expect(host.index()).toBeNull();
		expect(dialog().open).toBeFalse();
		expect(document.activeElement).toBe(fixture.nativeElement.querySelector('#thumb'));
	});
});
