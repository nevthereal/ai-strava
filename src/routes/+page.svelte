<script lang="ts">
	import { authClient } from '$lib/client/auth';
	import Button from '$lib/components/ui/button/button.svelte';
	import { toast } from 'svelte-sonner';
	import { getUser } from './auth.remote';
	import { getWorkouts } from './strava.remote';
	import type { SummaryActivity } from 'strava';

	const user = await getUser();

	const connectStrava = async () => {
		const result = await authClient.signIn.oauth2({
			providerId: 'strava',
			callbackURL: '/',
			errorCallbackURL: '/'
		});

		if (result?.error) {
			toast.error('Error while signing in');
		}
	};
	const signOut = async () => {
		await authClient.signOut({ fetchOptions: { credentials: 'include' } });
	};

	let activities: SummaryActivity[] = $state([]);
</script>

<main>
	<h1>AI Strava</h1>

	{#if user}
		<p>Signed in as {user.name}</p>
		<div class="actions">
			<Button onclick={async () => (activities = await getWorkouts())}
				>Load recent activities</Button
			>
			<Button onclick={signOut}>Sign out</Button>
		</div>
	{:else}
		<Button onclick={connectStrava}>Continue with Strava</Button>
	{/if}
	{#if activities}
		{#each activities as a (a.id)}
			<div>
				{a.start_date}, {a.type}
			</div>
		{/each}
	{/if}
</main>
