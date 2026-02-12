import { getRequestEvent, query } from '$app/server';

export const getUser = query(async () => {
	const { locals } = getRequestEvent();

	if (!locals.user || !locals.user.approved) return false;

	return locals.user;
});
