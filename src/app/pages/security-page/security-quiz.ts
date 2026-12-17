import { QuizBand, QuizQuestion, quizBands, quizQuestions, services } from '../../../assets/content/security/security-content';

export type QuizAnswer = 0 | 1 | 2;
export type QuizAnswers = Readonly<Record<string, QuizAnswer | undefined>>;

export interface QuizTip {
	readonly tip: string;
	readonly serviceTitle: string;
}

export const QUIZ_OPTIONS: readonly { readonly value: QuizAnswer; readonly label: string }[] = [
	{ value: 2, label: 'Tak' },
	{ value: 1, label: 'Częściowo' },
	{ value: 0, label: 'Nie / nie wiem' },
];

export function isComplete(answers: QuizAnswers, questions: readonly QuizQuestion[] = quizQuestions): boolean {
	return questions.every((q) => answers[q.id] !== undefined);
}

/** Sum of points, or `null` while any question is unanswered. */
export function scoreQuiz(answers: QuizAnswers, questions: readonly QuizQuestion[] = quizQuestions): number | null {
	if (!isComplete(answers, questions)) {
		return null;
	}
	return questions.reduce((sum, q) => sum + (answers[q.id] ?? 0), 0);
}

export function bandFor(score: number, bands: readonly QuizBand[] = quizBands): QuizBand {
	const band = bands.find((b) => score >= b.min && score <= b.max);
	if (!band) {
		throw new RangeError(`No quiz band for score ${score}`);
	}
	return band;
}

export function tipsFor(answers: QuizAnswers, questions: readonly QuizQuestion[] = quizQuestions): QuizTip[] {
	return questions
		.filter((q) => {
			const answer = answers[q.id];
			return answer !== undefined && answer < 2;
		})
		.map((q) => ({
			tip: q.tip,
			serviceTitle: services.find((s) => s.id === q.serviceId)?.title ?? '',
		}));
}
