import { findProject, projectsItems, visibleProjects } from './project-content';

describe('project content', () => {
	it('has 12 projects with unique url-safe slugs', () => {
		expect(projectsItems.length).toBe(12);
		const slugs = projectsItems.map((p) => p.slug);
		expect(new Set(slugs).size).toBe(slugs.length);
		slugs.forEach((s) => expect(s).toMatch(/^[a-z0-9-]+$/));
	});

	it('features exactly przedszkole-mokrzyska and olimpijczyk-proszowki', () => {
		const featured = projectsItems.filter((p) => p.featured).map((p) => p.slug);
		expect(featured.sort()).toEqual(['olimpijczyk-proszowki', 'przedszkole-mokrzyska']);
	});

	it('hides web-orders and payment-app', () => {
		const slugs = visibleProjects.map((p) => p.slug);
		expect(slugs).not.toContain('web-orders');
		expect(slugs).not.toContain('payment-app');
		expect(visibleProjects.length).toBe(10);
	});

	it('never points to admin or login panels', () => {
		const forbidden = /admin|login|logowanie|manage\.|mawexadmin/i;
		projectsItems.forEach((p) => p.liveUrl && expect(p.liveUrl).not.toMatch(forbidden));
		expect(JSON.stringify(projectsItems)).not.toMatch(forbidden);
	});

	it('does not link postai', () => {
		expect(projectsItems.find((p) => p.slug === 'postai')?.liveUrl).toBeUndefined();
	});

	it('gives every cover dimensions, widths and alt text', () => {
		projectsItems.forEach((p) => {
			expect(p.cover.width).toBeGreaterThan(0);
			expect(p.cover.height).toBeGreaterThan(0);
			expect(p.cover.widths.length).toBeGreaterThan(0);
			expect(p.cover.alt.length).toBeGreaterThan(0);
		});
	});

	it('keeps visible summaries between 120 and 200 characters', () => {
		visibleProjects.forEach((p) => {
			expect(p.summary.length).withContext(p.slug).toBeGreaterThanOrEqual(120);
			expect(p.summary.length).withContext(p.slug).toBeLessThanOrEqual(200);
		});
	});

	it('finds only visible projects', () => {
		expect(findProject('web-orders')).toBeUndefined();
		expect(findProject('xyz')).toBeUndefined();
		expect(findProject('mawex')?.name).toContain('MAWEX');
	});
});
