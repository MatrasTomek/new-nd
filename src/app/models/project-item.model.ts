export interface ProjectShot {
	/** Klucz `<slug>/<nazwa>` (bez szerokości i rozszerzenia) */
	src: string;
	alt: string;
	kind: 'desktop' | 'mobile' | 'cms';
	caption?: string;
	width: number;
	height: number;
	widths: number[];
}

export interface ProjectItem {
	slug: string;
	name: string;
	group: 'client' | 'product';
	featured: boolean;
	hidden?: boolean;
	label: string;
	year?: number;
	/** 1 zdanie na kartę (120–200 znaków) */
	summary: string;
	challenge: string;
	solution: string[];
	result: string;
	facts: { client: string; scope?: string; tech: string[]; status?: string };
	liveUrl?: string;
	cover: ProjectShot;
	mobile?: ProjectShot;
	gallery: ProjectShot[];
}
