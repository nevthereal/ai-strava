import { getRequestEvent, query } from '$app/server';

export const getUser = query(async () => {
	const { locals } = getRequestEvent();

	if (!locals.user) return false;

	return locals.user;
});
