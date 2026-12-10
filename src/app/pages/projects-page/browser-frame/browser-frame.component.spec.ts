import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserFrameComponent } from './browser-frame.component';

@Component({
	standalone: true,
	imports: [BrowserFrameComponent],
	template: `<app-browser-frame [variant]="variant"><p class="inner">treść</p></app-browser-frame>`,
})
class HostComponent {
	variant: 'desktop' | 'mobile' = 'desktop';
}

describe('BrowserFrameComponent', () => {
	let fixture: ComponentFixture<HostComponent>;
	let el: HTMLElement;

	beforeEach(() => {
		fixture = TestBed.createComponent(HostComponent);
		fixture.detectChanges();
		el = fixture.nativeElement;
	});

	it('renderuje projekcję treści', () => {
		expect(el.querySelector('.inner')?.textContent).toBe('treść');
	});

	it('ma 3 kropki ukryte dla czytników', () => {
		expect(el.querySelectorAll('.browser-frame__dot').length).toBe(3);
		expect(el.querySelector('.browser-frame__bar')?.getAttribute('aria-hidden')).toBe('true');
	});

	it('nie zawiera adresu', () => {
		expect(el.textContent).not.toContain('http');
	});

	it('wariant mobile dodaje klasę', () => {
		fixture.componentInstance.variant = 'mobile';
		fixture.detectChanges();
		expect(el.querySelector('.browser-frame')?.classList).toContain('browser-frame--mobile');
	});
});
