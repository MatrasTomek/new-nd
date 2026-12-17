import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { quizQuestions } from '../../../../assets/content/security/security-content';
import { SecurityQuizComponent } from './security-quiz.component';

describe('SecurityQuizComponent', () => {
	let fixture: ComponentFixture<SecurityQuizComponent>;
	const el = () => fixture.nativeElement as HTMLElement;

	beforeEach(() => {
		TestBed.configureTestingModule({ imports: [SecurityQuizComponent], providers: [provideRouter([])] });
		fixture = TestBed.createComponent(SecurityQuizComponent);
		document.body.appendChild(fixture.nativeElement);
		fixture.detectChanges();
	});

	afterEach(() => fixture.nativeElement.remove());

	function choose(questionIndex: number, value: 0 | 1 | 2): void {
		const radio = el().querySelector<HTMLInputElement>(`input[name="q-${quizQuestions[questionIndex].id}"][value="${value}"]`)!;
		radio.click();
		fixture.detectChanges();
	}

	function answerAll(values: (0 | 1 | 2)[]): void {
		values.forEach((v, i) => choose(i, v));
	}

	it('renders 5 fieldsets with legends and 3 radios each', () => {
		const sets = el().querySelectorAll('fieldset');
		expect(sets.length).toBe(5);
		sets.forEach((set, i) => {
			expect(set.querySelector('legend')?.textContent).toContain(quizQuestions[i].text);
			expect(set.querySelectorAll('input[type="radio"]').length).toBe(3);
		});
	});

	it('labels every radio so it is clickable and announced', () => {
		el()
			.querySelectorAll<HTMLInputElement>('input[type="radio"]')
			.forEach((radio) => expect(radio.closest('label')?.textContent?.trim().length).toBeGreaterThan(0));
	});

	it('shows no result until all questions are answered', () => {
		answerAll([2, 2, 2, 2]);
		expect(el().querySelector('.quiz-result__score')).toBeNull();
		expect(el().textContent).not.toContain('Wysokie ryzyko');
	});

	it('shows 6 / 10 and the band label for a mixed set of answers', () => {
		answerAll([2, 1, 0, 2, 1]);
		expect(el().querySelector('.quiz-result__score')?.textContent).toContain('6 / 10');
		expect(el().querySelector('.quiz-result')?.textContent).toContain('Są luki do załatania');
	});

	it('updates the score when an answer changes after the result is shown', () => {
		answerAll([2, 2, 2, 2, 2]);
		expect(el().querySelector('.quiz-result__score')?.textContent).toContain('10 / 10');
		choose(0, 0);
		expect(el().querySelector('.quiz-result__score')?.textContent).toContain('8 / 10');
	});

	it('lists tips for answers below 2 with the related service', () => {
		answerAll([2, 1, 0, 2, 2]);
		const tips = el().querySelectorAll('.quiz-result__tips li');
		expect(tips.length).toBe(2);
		expect(tips[0].textContent).toContain(quizQuestions[1].tip);
		expect(tips[0].textContent).toContain('Audyt bezpieczeństwa strony i aplikacji');
	});

	it('reset unchecks every radio, hides the result and focuses the first radio', () => {
		answerAll([2, 1, 0, 2, 1]);
		el().querySelector<HTMLButtonElement>('.quiz-reset')!.click();
		fixture.detectChanges();
		expect(el().querySelectorAll('input[type="radio"]:checked').length).toBe(0);
		expect(el().querySelector('.quiz-result__score')).toBeNull();
		expect(document.activeElement).toBe(el().querySelector('input[type="radio"]'));
	});

	it('hides the reset button until an answer is given', () => {
		expect(el().querySelector('.quiz-reset')).toBeNull();
		choose(0, 2);
		expect(el().querySelector('.quiz-reset')).toBeTruthy();
	});

	it('announces the result in a polite live region that exists before the first answer', () => {
		const region = el().querySelector<HTMLElement>('[aria-live="polite"]');
		expect(region).toBeTruthy();
		expect(region!.textContent?.trim()).toBe('');

		answerAll([2, 1, 0, 2, 1]);

		expect(el().querySelector('[aria-live="polite"]')).toBe(region);
		expect(region!.textContent).toContain('6 / 10');
	});

	it('links the result CTA to the contact page', () => {
		answerAll([0, 0, 0, 0, 0]);
		const cta = el().querySelector<HTMLAnchorElement>('.quiz-result a');
		expect(cta?.getAttribute('href')).toBe('/contact');
		expect(cta?.textContent).toContain('Porozmawiajmy o wyniku');
	});
});
