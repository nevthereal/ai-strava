import { getRequestEvent, query } from '$app/server';
import { STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET } from '$env/static/private';
import { auth } from '$lib/server/auth';
import { error } from '@sveltejs/kit';
import { Strava } from 'strava';
import { getUser } from './auth.remote';

export const getWorkouts = query(async () => {
	const { request } = getRequestEvent();

	const user = await getUser();

	if (!user) return error(401, 'Not signed in');

	const { refreshToken } = await auth.api.refreshToken({
		body: {
			providerId: 'strava',
			userId: user.id
		},
		headers: request.headers
	});

	if (!refreshToken) return error(400, 'No refresh token');

	const strava = new Strava({
		client_id: STRAVA_CLIENT_ID,
		client_secret: STRAVA_CLIENT_SECRET,
		refresh_token: refreshToken
	});

	try {
		const activities = await strava.activities.getLoggedInAthleteActivities({ per_page: 10 });
		return activities;
	} catch (e) {
		error(500, String(e));
	}
});
