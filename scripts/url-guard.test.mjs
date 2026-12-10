import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isForbiddenUrl } from './url-guard.mjs';

test('blokuje adresy paneli admina i logowania', () => {
	for (const url of [
		'https://www.parafia-ryglice.pl/admin/login',
		'https://mawex-biuro.pl/mawexadmin',
		'https://www.manage.parafiamokrzyska.pl/',
		'https://przedszkolemokrzyska.pl/admin/logowanie',
		'https://developerweb.developerweb.pl/login',
	]) {
		assert.equal(isForbiddenUrl(url), true, url);
	}
});

test('przepuszcza zwykłe adresy', () => {
	for (const url of ['https://www.nd-soft.pl/demo', 'https://mawex-biuro.pl/']) {
		assert.equal(isForbiddenUrl(url), false, url);
	}
});
