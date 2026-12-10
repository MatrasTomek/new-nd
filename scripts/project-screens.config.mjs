// Lista ujęć do zrzutów ekranu projektów (sites_visit.md + spec §4).
// Web-orders i Payment-App: brak ujęć (publicznie tylko logowanie).
// Pola: slug, name (<widok>-<desktop|mobile>), url, kind, delayMs, hide[], blur[], clickText, scrollTo
//   scrollTo: selektor CSS, 'text:<tekst nagłówka h1-h3>' (przewija z odstępem 90 px) albo 'y:<piksele>'.
export const shots = [
	// --- Przedszkole w Mokrzyskach ---
	{ slug: 'przedszkole-mokrzyska', name: 'home-desktop', url: 'https://przedszkolemokrzyska.pl/', kind: 'desktop', delayMs: 1500 },
	{ slug: 'przedszkole-mokrzyska', name: 'home-mobile', url: 'https://przedszkolemokrzyska.pl/', kind: 'mobile', delayMs: 1500 },
	{ slug: 'przedszkole-mokrzyska', name: 'aktualnosci-desktop', url: 'https://przedszkolemokrzyska.pl/aktualnosci', kind: 'desktop', blur: ['article.card img'], delayMs: 1500 },

	// --- Klub pływacki Olimpijczyk (wyniki z danymi dzieci pominięte) ---
	{ slug: 'olimpijczyk-proszowki', name: 'home-desktop', url: 'https://www.olimpijczyk-proszowki.pl/', kind: 'desktop', hide: ['app-rodo-banner'], delayMs: 2000 },
	{ slug: 'olimpijczyk-proszowki', name: 'home-mobile', url: 'https://www.olimpijczyk-proszowki.pl/', kind: 'mobile', hide: ['app-rodo-banner'], delayMs: 2000 },

	// --- Parafia w Ryglicach ---
	{ slug: 'parafia-ryglice', name: 'home-desktop', url: 'https://www.parafia-ryglice.pl/', kind: 'desktop', clickText: 'Akceptuj', delayMs: 2000 },
	{ slug: 'parafia-ryglice', name: 'home-mobile', url: 'https://www.parafia-ryglice.pl/', kind: 'mobile', clickText: 'Akceptuj', delayMs: 2000 },
	{ slug: 'parafia-ryglice', name: 'kancelaria-desktop', url: 'https://www.parafia-ryglice.pl/kancelaria', kind: 'desktop', clickText: 'Akceptuj', scrollTo: 'y:450', delayMs: 1500 },

	// --- Parafia w Mokrzyskach (tylko desktop: mobile ma błąd) ---
	{ slug: 'parafia-mokrzyska', name: 'home-desktop', url: 'https://www.parafiamokrzyska.pl/', kind: 'desktop', clickText: 'ZGODA', delayMs: 2000 },
	{ slug: 'parafia-mokrzyska', name: 'ogloszenia-desktop', url: 'https://www.parafiamokrzyska.pl/ogloszenia', kind: 'desktop', clickText: 'ZGODA', delayMs: 2000 },

	// --- MAWEX ---
	{ slug: 'mawex', name: 'home-desktop', url: 'https://mawex-biuro.pl/', kind: 'desktop', clickText: 'Akceptuj', delayMs: 2500 },
	{ slug: 'mawex', name: 'home-mobile', url: 'https://mawex-biuro.pl/', kind: 'mobile', clickText: 'Akceptuj', delayMs: 2500 },
	{ slug: 'mawex', name: 'wypozyczalnia-desktop', url: 'https://mawex-biuro.pl/wypozyczalnia', kind: 'desktop', clickText: 'Akceptuj', scrollTo: 'y:350', delayMs: 6000 },

	// --- Twoja Logistyka (animacja blur w hero: zrzut po ~6 s) ---
	{ slug: 'twoja-logistyka', name: 'home-desktop', url: 'https://www.twojalogistyka.com.pl/', kind: 'desktop', delayMs: 6000 },
	{ slug: 'twoja-logistyka', name: 'home-mobile', url: 'https://www.twojalogistyka.com.pl/', kind: 'mobile', delayMs: 6000 },
	{ slug: 'twoja-logistyka', name: 'uslugi-desktop', url: 'https://www.twojalogistyka.com.pl/', kind: 'desktop', scrollTo: 'text:Poznaj Nasze Usługi', delayMs: 6000 },

	// --- OMEGA-DULOWSKI ---
	{ slug: 'omega-dulowski', name: 'home-desktop', url: 'https://omega-dulowski.ovh/', kind: 'desktop', clickText: 'Akceptuję', delayMs: 2000 },
	{ slug: 'omega-dulowski', name: 'home-mobile', url: 'https://omega-dulowski.ovh/', kind: 'mobile', clickText: 'Akceptuję', delayMs: 2000 },

	// --- ND-Soft (okładka = /demo) ---
	{ slug: 'nd-soft', name: 'home-desktop', url: 'https://www.nd-soft.pl/demo', kind: 'desktop', delayMs: 3000 },
	{ slug: 'nd-soft', name: 'home-mobile', url: 'https://www.nd-soft.pl/demo', kind: 'mobile', delayMs: 3000 },

	// --- Szablon ND-Soft ---
	{ slug: 'nd-soft-template', name: 'home-desktop', url: 'https://www.soft-template.developerweb.pl/', kind: 'desktop', delayMs: 2000 },
	{ slug: 'nd-soft-template', name: 'home-mobile', url: 'https://www.soft-template.developerweb.pl/', kind: 'mobile', delayMs: 2000 },
	{ slug: 'nd-soft-template', name: 'opcje-desktop', url: 'https://www.soft-template.developerweb.pl/', kind: 'desktop', scrollTo: '#options', delayMs: 2000 },

	// --- PostAI ---
	{ slug: 'postai', name: 'home-desktop', url: 'https://www.developerweb.pl/', kind: 'desktop', clickText: 'Rozumiem i akceptuję', delayMs: 2000 },
	{ slug: 'postai', name: 'home-mobile', url: 'https://www.developerweb.pl/', kind: 'mobile', clickText: 'Rozumiem i akceptuję', delayMs: 2000 },
	{ slug: 'postai', name: 'formularz-desktop', url: 'https://www.developerweb.pl/', kind: 'desktop', clickText: 'Rozumiem i akceptuję', scrollTo: '#form-section', delayMs: 2000 },
];
