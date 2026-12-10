import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectShot } from 'src/app/models/project-item.model';
import { PROJECT_IMAGES } from 'src/assets/content/projects/project-images.generated';
import { GalleryLightboxComponent } from './gallery-lightbox.component';

const shot = (src: string, alt: string, kind: ProjectShot['kind'], caption?: string): ProjectShot => ({
	src,
	alt,
	kind,
	caption,
	...PROJECT_IMAGES[src],
});
const shots: ProjectShot[] = [
	shot('mawex/home-desktop', 'Alt A', 'desktop'),
	shot('mawex/cms-blog', 'Alt B', 'cms', 'Podpis B'),
	shot('nd-soft/home-mobile', 'Alt C', 'mobile'),
];

@Component({
	standalone: true,
	imports: [GalleryLightboxComponent],
	template: `<button id="thumb" type="button">m</button><app-gallery-lightbox [shots]="shots" [(index)]="index" [openedBy]="openedBy()" />`,
})
class HostComponent {
	shots = shots;
	index = signal<number | null>(null);
	openedBy = signal<HTMLElement | null>(null);
}

describe('GalleryLightboxComponent', () => {
	let fixture: ComponentFixture<HostComponent>;
	let host: HostComponent;
	const dialog = () => fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
	const img = () => dialog().querySelector('img') as HTMLImageElement;
	const btn = (label: string) => dialog().querySelector(`button[aria-label="${label}"]`) as HTMLButtonElement;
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
		expect(img().getAttribute('src')).toBe('/assets/images/projects/mawex/home-desktop-2160.webp');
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
		expect(btn('Następne zdjęcie').disabled).toBeTrue();
		dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
		expect(host.index()).toBe(2);
		dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
		expect(host.index()).toBe(1);
		click('Poprzednie zdjęcie');
		expect(host.index()).toBe(0);
		expect(btn('Poprzednie zdjęcie').disabled).toBeTrue();
	});

	it('fokus zostaje w dialogu po dojściu przyciskiem do końca i strzałki nadal działają', async () => {
		await openAt(0);
		btn('Następne zdjęcie').focus();
		click('Następne zdjęcie');
		click('Następne zdjęcie');
		expect(host.index()).toBe(2);
		expect(btn('Następne zdjęcie').disabled).toBeTrue();
		expect(dialog().contains(document.activeElement)).toBeTrue();
		expect(document.activeElement).not.toBe(document.body);
		document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
		fixture.detectChanges();
		expect(host.index()).toBe(1);
		expect(dialog().contains(document.activeElement)).toBeTrue();
	});

	it('zwraca fokus na klikniętą miniaturę, która nigdy nie dostała fokusu', async () => {
		const thumb = fixture.nativeElement.querySelector('#thumb') as HTMLElement;
		(document.activeElement as HTMLElement | null)?.blur();
		host.openedBy.set(thumb);
		host.index.set(1);
		fixture.detectChanges();
		await fixture.whenStable();
		fixture.detectChanges();
		expect(document.activeElement).not.toBe(thumb);
		click('Zamknij');
		await fixture.whenStable();
		expect(document.activeElement).toBe(thumb);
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
