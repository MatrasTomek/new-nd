import { quizQuestions } from '../../../assets/content/security/security-content';
import { QUIZ_OPTIONS, QuizAnswer, QuizAnswers, bandFor, isComplete, scoreQuiz, tipsFor } from './security-quiz';

function answersOf(values: QuizAnswer[]): QuizAnswers {
	return Object.fromEntries(values.map((v, i) => [quizQuestions[i].id, v]));
}

describe('security quiz', () => {
	it('returns no score until all 5 questions are answered', () => {
		const four = answersOf([2, 2, 2, 2]);
		expect(isComplete(four)).toBeFalse();
		expect(scoreQuiz(four)).toBeNull();
		expect(scoreQuiz({})).toBeNull();
	});

	it('sums points of all answers', () => {
		expect(scoreQuiz(answersOf([2, 2, 2, 2, 2]))).toBe(10);
		expect(scoreQuiz(answersOf([0, 0, 0, 0, 0]))).toBe(0);
		expect(scoreQuiz(answersOf([2, 1, 0, 2, 1]))).toBe(6);
	});

	it('ignores answers to unknown questions', () => {
		const answers = { ...answersOf([0, 0, 0, 0]), stray: 2 as QuizAnswer };
		expect(scoreQuiz(answers)).toBeNull();
	});

	it('maps band boundaries', () => {
		expect(bandFor(0).label).toBe('Wysokie ryzyko');
		expect(bandFor(4).label).toBe('Wysokie ryzyko');
		expect(bandFor(5).label).toBe('Są luki do załatania');
		expect(bandFor(7).label).toBe('Są luki do załatania');
		expect(bandFor(8).label).toBe('Dobra baza');
		expect(bandFor(10).label).toBe('Dobra baza');
	});

	it('lists tips only for answers below 2, in question order, with the service title', () => {
		const tips = tipsFor(answersOf([2, 1, 0, 2, 2]));
		expect(tips.length).toBe(2);
		expect(tips[0].tip).toBe(quizQuestions[1].tip);
		expect(tips[0].serviceTitle).toBe('Audyt bezpieczeństwa strony i aplikacji');
		expect(tips[1].tip).toBe(quizQuestions[2].tip);
		expect(tips[1].serviceTitle).toBe('Zabezpieczenie serwerów i chmury');
	});

	it('offers exactly three answer options', () => {
		expect(QUIZ_OPTIONS).toEqual([
			{ value: 2, label: 'Tak' },
			{ value: 1, label: 'Częściowo' },
			{ value: 0, label: 'Nie / nie wiem' },
		]);
	});
});
