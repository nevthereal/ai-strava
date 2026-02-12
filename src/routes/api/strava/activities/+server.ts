import { auth } from '$lib/server/auth';
import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ request }) => {
	const session = await auth.api.getSession({ headers: request.headers });
	if (!session) {
		throw error(401, 'Not authenticated');
	}

	const tokens = await auth.api.getAccessToken({
		body: { providerId: 'strava' },
		headers: request.headers
	});

	if (!tokens?.accessToken) {
		throw error(401, 'No Strava access token');
	}

	const url = new URL('https://www.strava.com/api/v3/athlete/activities');
	url.searchParams.set('per_page', '20');

	const res = await fetch(url, {
		headers: {
			Authorization: `Bearer ${tokens.accessToken}`
		}
	});

	if (!res.ok) {
		throw error(res.status, 'Failed to fetch Strava activities');
	}

	const activities = (await res.json()) as unknown[];
	return json({ activities });
};
