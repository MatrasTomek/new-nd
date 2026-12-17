export type ServiceId = 'audit' | 'secure-dev' | 'hardening' | 'risk' | 'compliance' | 'incidents';

export interface SecurityTile {
	readonly icon: string;
	readonly title: string;
	readonly text: string;
}

export interface SecurityService extends SecurityTile {
	readonly id: ServiceId;
	readonly deliverables: readonly string[];
	readonly footnote?: string;
}

export interface SecurityStep {
	readonly label: string;
	readonly description: string;
	readonly icon: string;
}

export interface FaqItem {
	readonly question: string;
	readonly answer: string;
}

export interface QuizQuestion {
	readonly id: string;
	readonly text: string;
	readonly tip: string;
	readonly serviceId: ServiceId;
}

export interface QuizBand {
	readonly min: number;
	readonly max: number;
	readonly label: string;
	readonly text: string;
}

export const securityMeta = {
	title: 'Cyberbezpieczeństwo | ND-Soft',
	description:
		'Audyty bezpieczeństwa stron i aplikacji, zabezpieczenie serwerów i chmury, analiza ryzyka, przygotowanie do NIS2 i reagowanie na incydenty dla małych i średnich firm oraz instytucji.',
} as const;

export const audience: readonly SecurityTile[] = [
	{
		icon: 'pi pi-briefcase',
		title: 'Małe i średnie firmy',
		text: 'Sklep, biuro rachunkowe, firma usługowa — każda ma dane klientów, które warto chronić.',
	},
	{
		icon: 'pi pi-book',
		title: 'Szkoły i przedszkola',
		text: 'Dane dzieci i rodziców, dziennik, poczta — wymagają szczególnej ostrożności.',
	},
	{
		icon: 'pi pi-heart',
		title: 'Parafie i organizacje',
		text: 'Strony, zbiórki i listy kontaktowe, często prowadzone przez wolontariuszy.',
	},
	{
		icon: 'pi pi-building',
		title: 'Podmioty objęte NIS2',
		text: 'Firmy i instytucje, które muszą spełnić wymogi krajowego systemu cyberbezpieczeństwa.',
	},
];

export const services: readonly SecurityService[] = [
	{
		id: 'audit',
		icon: 'pi pi-search',
		title: 'Audyt bezpieczeństwa strony i aplikacji',
		text: 'Sprawdzamy stronę lub aplikację tak, jak zrobiłby to atakujący — ale za Twoją pisemną zgodą i w uzgodnionym zakresie.',
		deliverables: [
			'skan podatności i ręczne testy najważniejszych funkcji,',
			'raport z oceną ryzyka i priorytetami napraw,',
			'bezpłatny ponowny test po wprowadzeniu poprawek.',
		],
	},
	{
		id: 'secure-dev',
		icon: 'pi pi-code',
		title: 'Bezpieczne tworzenie aplikacji',
		text: 'Bezpieczeństwo planujemy od pierwszego szkicu, a nie dopisujemy na końcu. Dotyczy to naszych projektów i kodu, który już masz.',
		deliverables: [
			'modelowanie zagrożeń przed rozpoczęciem prac,',
			'przegląd kodu i zależności pod kątem bezpieczeństwa,',
			'bezpieczną konfigurację logowania, uprawnień i danych.',
		],
	},
	{
		id: 'hardening',
		icon: 'pi pi-server',
		title: 'Zabezpieczenie serwerów i chmury',
		text: 'Utwardzamy systemy, sieć i konta w chmurze, żeby atakujący miał jak najmniej punktów zaczepienia.',
		deliverables: [
			'przegląd i hardening serwera oraz usług,',
			'konfigurację dostępu i tożsamości (np. AWS, GCP),',
			'monitoring i alerty o podejrzanych zdarzeniach.',
		],
	},
	{
		id: 'risk',
		icon: 'pi pi-chart-bar',
		title: 'Analiza ryzyka i ciągłość działania',
		text: 'Ustalamy, które systemy są krytyczne, ile może trwać przestój i jak szybko wrócić do pracy po awarii lub ataku.',
		deliverables: [
			'mapę krytycznych zasobów i ocenę ryzyka,',
			'plan kopii zapasowych z określonym czasem i zakresem odtworzenia,',
			'plan ciągłości działania z testem odtworzenia.',
		],
	},
	{
		id: 'compliance',
		icon: 'pi pi-file-check',
		title: 'Polityki bezpieczeństwa i zgodność',
		text: 'Pomagamy uporządkować zasady i dokumentację zgodnie z normą ISO/IEC 27001 oraz wymaganiami NIS2 i krajowego systemu cyberbezpieczeństwa.',
		deliverables: [
			'ocenę stanu obecnego względem wymagań,',
			'polityki i procedury dopasowane do skali organizacji,',
			'plan wdrożenia krok po kroku.',
		],
		footnote: 'Nie świadczymy pomocy prawnej — w kwestiach prawnych współpracujemy z kancelarią wskazaną przez klienta.',
	},
	{
		id: 'incidents',
		icon: 'pi pi-users',
		title: 'Incydenty i świadomość zespołu',
		text: 'Przygotowujemy ludzi i procedury na dzień, w którym coś pójdzie nie tak — i pomagamy, gdy już się wydarzy.',
		deliverables: [
			'plan reagowania na incydenty i ćwiczenie „na sucho”,',
			'szkolenie z rozpoznawania phishingu i oszustw z użyciem deepfake,',
			'raport OSINT: co o Twojej firmie i pracownikach widać w sieci.',
		],
	},
];

export const securitySteps: readonly SecurityStep[] = [
	{ label: 'Rozmowa', icon: 'pi pi-comments', description: 'Poznajemy Twoją organizację, systemy i obawy. Bezpłatnie.' },
	{
		label: 'Zakres i zgoda',
		icon: 'pi pi-file-edit',
		description: 'Spisujemy, co, kiedy i jak testujemy. Bez pisemnej zgody nie zaczynamy.',
	},
	{
		label: 'Analiza i testy',
		icon: 'pi pi-search',
		description: 'Pracujemy w uzgodnionych godzinach, tak by nie zakłócić Twojej działalności.',
	},
	{ label: 'Raport', icon: 'pi pi-list', description: 'Zrozumiały opis problemów z priorytetami — dla zarządu i dla informatyka.' },
	{ label: 'Naprawa', icon: 'pi pi-wrench', description: 'Usuwamy luki sami albo wspieramy Twój zespół lub dostawcę.' },
	{ label: 'Ponowny test', icon: 'pi pi-verified', description: 'Potwierdzamy, że poprawki działają, i zamykamy temat.' },
];

export const frameworks: readonly string[] = [
	'ISO/IEC 27001',
	'ISO 31000',
	'ISO 22301',
	'MITRE ATT&CK',
	'Cyber Kill Chain',
	'Secure SDLC',
	'OSINT',
	'Krajowy system cyberbezpieczeństwa',
];

export const quizQuestions: readonly QuizQuestion[] = [
	{
		id: 'backup',
		text: 'Czy macie kopię zapasową danych poza głównym serwerem i sprawdziliście, że da się ją odtworzyć?',
		tip: 'Kopia, której nikt nie odtworzył, to tylko nadzieja. Zacznij od planu kopii i testu odtworzenia.',
		serviceId: 'risk',
	},
	{
		id: 'updates',
		text: 'Czy strona, system zarządzania treścią i wtyczki są aktualizowane co najmniej raz w miesiącu?',
		tip: 'Nieaktualne oprogramowanie to najczęstsza droga ataku na małe strony.',
		serviceId: 'audit',
	},
	{
		id: 'mfa',
		text: 'Czy konta administracyjne (poczta, panel strony, hosting) mają włączone logowanie dwuskładnikowe?',
		tip: 'Samo hasło łatwo wykraść. Logowanie dwuskładnikowe zatrzymuje większość przejęć kont.',
		serviceId: 'hardening',
	},
	{
		id: 'incident-plan',
		text: 'Czy wiadomo, kto i co robi, gdy dojdzie do incydentu, np. wycieku lub zaszyfrowania danych?',
		tip: 'W kryzysie liczą się minuty. Prosty plan reagowania oszczędza czas i nerwy.',
		serviceId: 'incidents',
	},
	{
		id: 'phishing',
		text: 'Czy w ostatnim roku pracownicy przeszli szkolenie z rozpoznawania phishingu?',
		tip: 'Większość ataków zaczyna się od wiadomości e-mail. Krótkie szkolenie realnie zmniejsza ryzyko.',
		serviceId: 'incidents',
	},
];

export const quizBands: readonly QuizBand[] = [
	{
		min: 0,
		max: 4,
		label: 'Wysokie ryzyko',
		text: 'Podstawowe zabezpieczenia wymagają uwagi. Dobra wiadomość: największe ryzyka da się szybko ograniczyć.',
	},
	{
		min: 5,
		max: 7,
		label: 'Są luki do załatania',
		text: 'Fundamenty są, ale kilka obszarów zostawia otwarte drzwi. Warto je domknąć, zanim ktoś je znajdzie.',
	},
	{
		min: 8,
		max: 10,
		label: 'Dobra baza',
		text: 'Dbasz o podstawy. Audyt pomoże sprawdzić to, czego nie widać z perspektywy ankiety.',
	},
];

export const faq: readonly FaqItem[] = [
	{
		question: 'Czy test bezpieczeństwa może zepsuć moją stronę?',
		answer: 'Ryzyko jest niewielkie, bo zakres i godziny testów uzgadniamy wcześniej. Testy, które mogłyby obciążyć system, wykonujemy tylko za zgodą, najlepiej na kopii środowiska.',
	},
	{
		question: 'Czy potrzebna jest pisemna zgoda?',
		answer: 'Tak, zawsze. Test bez zgody właściciela systemu jest niezgodny z prawem. Przed rozpoczęciem podpisujemy zakres prac i upoważnienie.',
	},
	{
		question: 'Czy NIS2 dotyczy mojej firmy?',
		answer: 'Zależy od branży i wielkości organizacji. Pomożemy wstępnie to ocenić, a w razie wątpliwości prawnych zalecamy konsultację z prawnikiem.',
	},
	{
		question: 'Ile trwa audyt?',
		answer: 'Audyt prostej strony to zwykle kilka dni roboczych. Przy większych systemach czas ustalamy po rozmowie wstępnej.',
	},
	{
		question: 'Co jeśli już doszło do ataku?',
		answer: 'Skontaktuj się z nami jak najszybciej. Pomożemy ograniczyć skutki, zabezpieczyć ślady i przywrócić działanie. Nie wyłączaj i nie czyść systemu na własną rękę, jeśli nie musisz.',
	},
	{
		question: 'Czy pracujecie z systemami, których nie zbudowaliście?',
		answer: 'Tak. Audytujemy i zabezpieczamy także strony i aplikacje innych wykonawców.',
	},
];
