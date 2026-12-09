export interface ProjectImage {
	src: string;
	width: number;
	height: number;
}

export interface ProjectItem {
	id: number;
	name: string;
	/** Pełny rozmiar – tylko do podglądu po kliknięciu */
	mobilePic: string;
	desktopPic: string;
	/** Lekkie miniatury do kart (generowane przez scripts/make-project-images.mjs) */
	mobileThumb: ProjectImage;
	desktopThumb: ProjectImage;
	description: string;
	liveUrl?: string;
}
