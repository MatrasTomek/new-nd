import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { quizQuestions } from '../../../../assets/content/security/security-content';
import { QUIZ_OPTIONS, QuizAnswer, QuizAnswers, bandFor, scoreQuiz, tipsFor } from '../security-quiz';

@Component({
	selector: 'app-security-quiz',
	templateUrl: './security-quiz.component.html',
	styleUrls: ['./security-quiz.component.scss'],
	standalone: true,
	imports: [RouterLink],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SecurityQuizComponent {
	private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

	readonly questions = quizQuestions;
	readonly options = QUIZ_OPTIONS;

	readonly answers = signal<QuizAnswers>({});
	readonly hasAnswers = computed(() => Object.keys(this.answers()).length > 0);
	readonly score = computed(() => scoreQuiz(this.answers()));
	readonly band = computed(() => {
		const score = this.score();
		return score === null ? null : bandFor(score);
	});
	readonly tips = computed(() => tipsFor(this.answers()));

	answer(questionId: string, value: QuizAnswer): void {
		this.answers.update((current) => ({ ...current, [questionId]: value }));
	}

	reset(): void {
		this.answers.set({});
		this.host.nativeElement.querySelector<HTMLInputElement>('input[type="radio"]')?.focus();
	}
}
