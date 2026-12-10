// Strażnik: zrzuty i treści nie mogą wskazywać panelu admina ani logowania.
const FORBIDDEN = /admin|login|logowanie|manage\.|mawexadmin/i;

export const isForbiddenUrl = (url) => FORBIDDEN.test(url);
