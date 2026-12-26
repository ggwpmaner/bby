import { handleErrorWithSentry } from '@sentry/sveltekit';
import * as Sentry from '@sentry/sveltekit';
import type { ClientInit } from '@sveltejs/kit';
import { initIdb } from '#lib/indexeddb/idb';
import '#lib/logic/firebase/firebase';

const sentryDsn = import.meta.env.VITE_SENTRY_DSN;

// Do not send this clone's telemetry to the original project's Sentry account.
// Set VITE_SENTRY_DSN in your own environment to opt in.
if (import.meta.env.PROD && sentryDsn) {
	Sentry.init({
		dsn: sentryDsn,
		tracesSampleRate: 0.1,
		enableLogs: true,
		beforeSendTransaction(event) {
			if (event.contexts?.trace?.op === 'n_plus_one_api_calls') {
				return null; // Discards the transaction event entirely
			}
			return event;
		},
		ignoreErrors: ['play()', 'Load failed (', 'Failed to fetch (']
	});
}

export const handleError = handleErrorWithSentry();

export const init: ClientInit = async () => {
	console.log(
		'%ckurosearch\n%cHi, if you are reading this because you are debugging or reverse-engineering, feel free to send me a DM on Discord :)',
		'color:crimson;font-size:32px;',
		'color:unset;font-size:auto;'
	);

	await initIdb();
};
