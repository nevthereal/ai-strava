import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { env } from '$env/dynamic/private';
import { getRequestEvent } from '$app/server';
import { db } from '$lib/server/db';
import { genericOAuth } from 'better-auth/plugins';

export const auth = betterAuth({
	user: {
		additionalFields: {
			approved: {
				type: 'boolean',
				defaultValue: false,
				required: true,
				input: false
			}
		}
	},

	baseURL: env.ORIGIN,
	secret: env.BETTER_AUTH_SECRET,
	database: drizzleAdapter(db, {
		provider: 'pg'
	}),
	account: {
		updateAccountOnSignIn: true
	},
	emailAndPassword: { enabled: true },
	plugins: [
		genericOAuth({
			config: [
				{
					providerId: 'strava',
					clientId: env.STRAVA_CLIENT_ID!,
					clientSecret: env.STRAVA_CLIENT_SECRET!,
					authorizationUrl: 'https://www.strava.com/oauth/authorize',
					tokenUrl: 'https://www.strava.com/api/v3/oauth/token',
					userInfoUrl: 'https://www.strava.com/api/v3/athlete',
					scopes: ['read', 'activity:read_all'],
					authorizationUrlParams: {
						// Strava expects scopes as a comma-delimited string.
						scope: 'read,activity:read_all'
					},
					getUserInfo: async (tokens) => {
						const res = await fetch('https://www.strava.com/api/v3/athlete', {
							headers: { Authorization: `Bearer ${tokens.accessToken}` }
						});
						if (!res.ok) return null;
						const athlete = (await res.json()) as {
							id: number;
							firstname?: string;
							lastname?: string;
							profile?: string;
							profile_medium?: string;
							email?: string;
						};
						const id = String(athlete.id);
						const name = [athlete.firstname, athlete.lastname].filter(Boolean).join(' ');
						return {
							id,
							name,
							image: athlete.profile || athlete.profile_medium,
							// Strava does not return email, so use a stable synthetic value.
							email: athlete.email ?? `${id}@strava.local`,
							emailVerified: false
						};
					}
				}
			]
		}),
		sveltekitCookies(getRequestEvent)
	] // make sure this is the last plugin in the array
});

export type Session = typeof auth.$Infer.Session.session;
export type User = typeof auth.$Infer.Session.user;
