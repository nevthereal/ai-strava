<script lang="ts">
	import { authClient } from '$lib/client/auth';

	const session = authClient.useSession();
	let activities: unknown[] = [];
	let loadingActivities = false;
	let errorMessage = '';

	const connectStrava = async () => {
		errorMessage = '';
		const result = await authClient.signIn.oauth2({
			providerId: 'strava',
			callbackURL: '/',
			errorCallbackURL: '/'
		});

		if (result?.error) {
			errorMessage = result.error.message ?? 'Failed to start Strava sign in.';
		}
	};

	const signOut = async () => {
		errorMessage = '';
		await authClient.signOut({ fetchOptions: { credentials: 'include' } });
	};

	const loadActivities = async () => {
		loadingActivities = true;
		errorMessage = '';
		activities = [];
		try {
			const res = await fetch('/api/strava/activities');
			if (!res.ok) throw new Error('Failed to fetch activities');
			const data = (await res.json()) as { activities: unknown[] };
			activities = data.activities;
		} catch (err) {
			errorMessage = err instanceof Error ? err.message : 'Failed to fetch activities';
		} finally {
			loadingActivities = false;
		}
	};
</script>

<main>
	<h1>AI Strava</h1>

	{#if $session.data}
		<p>Signed in as {$session.data.user.name || $session.data.user.email}</p>
		<div class="actions">
			<button on:click={loadActivities} disabled={loadingActivities}>
				{loadingActivities ? 'Loading...' : 'Load recent workouts'}
			</button>
			<button on:click={signOut}>Sign out</button>
		</div>
	{:else}
		<button on:click={connectStrava}>Continue with Strava</button>
	{/if}

	{#if errorMessage}
		<p class="error">{errorMessage}</p>
	{/if}

	{#if activities.length}
		<h2>Recent workouts</h2>
		<ul>
			{#each activities as activity}
				<li>{JSON.stringify(activity)}</li>
			{/each}
		</ul>
	{/if}
</main>
