import { audience, faq, frameworks, quizBands, quizQuestions, securityMeta, securitySteps, services } from './security-content';

describe('security content', () => {
	it('has 4 audience tiles, 6 services, 6 steps, 8 frameworks, 5 questions and 6 faq items', () => {
		expect(audience.length).toBe(4);
		expect(services.length).toBe(6);
		expect(securitySteps.length).toBe(6);
		expect(frameworks.length).toBe(8);
		expect(quizQuestions.length).toBe(5);
		expect(faq.length).toBe(6);
	});

	it('uses unique service ids and every quiz question points to an existing service', () => {
		const ids = services.map((s) => s.id);
		expect(new Set(ids).size).toBe(ids.length);
		quizQuestions.forEach((q) => expect(ids).toContain(q.serviceId));
	});

	it('uses unique quiz question ids', () => {
		const ids = quizQuestions.map((q) => q.id);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it('gives every service exactly 3 deliverables', () => {
		services.forEach((s) => expect(s.deliverables.length).withContext(s.id).toBe(3));
	});

	it('covers scores 0..10 with contiguous, non-overlapping bands', () => {
		const sorted = [...quizBands].sort((a, b) => a.min - b.min);
		expect(sorted[0].min).toBe(0);
		expect(sorted[sorted.length - 1].max).toBe(10);
		for (let i = 1; i < sorted.length; i++) {
			expect(sorted[i].min).toBe(sorted[i - 1].max + 1);
		}
	});

	it('never mentions studies or a university', () => {
		const all = JSON.stringify({ securityMeta, audience, services, securitySteps, frameworks, quizQuestions, quizBands, faq });
		expect(all).not.toMatch(/studi|uczelni|WSZiB|podyplom/i);
	});

	it('marks the compliance service as not legal advice', () => {
		expect(services.find((s) => s.id === 'compliance')?.footnote).toContain('Nie świadczymy pomocy prawnej');
	});

	it('requires written consent in the process', () => {
		expect(securitySteps[1].description).toContain('Bez pisemnej zgody nie zaczynamy');
	});

	it('has the page title and description from the spec', () => {
		expect(securityMeta.title).toBe('Cyberbezpieczeństwo | ND-Soft');
		expect(securityMeta.description).toBe(
			'Audyty bezpieczeństwa stron i aplikacji, zabezpieczenie serwerów i chmury, analiza ryzyka, przygotowanie do NIS2 i reagowanie na incydenty dla małych i średnich firm oraz instytucji.',
		);
	});
});
