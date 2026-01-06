<template>
	<div class="min-h-screen bg-slate-50 text-slate-900">
		<header class="border-b border-slate-800 bg-slate-900">
			<div
				class="mx-auto max-w-5xl px-4 py-4 flex items-center justify-between"
			>
				<RouterLink
					to="/"
					class="font-semibold tracking-tight flex items-center gap-3 text-white hover:text-red-600 transition-colors"
					><svg
						width="35"
						height="40"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<path
							d="M20.187 29.501 10.609 20l9.494-9.446V0L0 19.972 20.16 40 35 25.29V14.766L20.187 29.5Z"
							fill="#D73B21"
						></path>
						<path
							d="M20.103 13.878 13.949 20l6.154 6.122V13.878Z"
							fill="#fff"
						></path>
					</svg>
					Quiz Maker
				</RouterLink>
				<div class="text-sm text-slate-300">
					{{ route.path === '/' ? 'Kvizovi' : route.path }}
				</div>
			</div>
		</header>

		<main class="mx-auto max-w-5xl px-4 py-6">
			<slot />
		</main>

		<footer class="mx-auto max-w-5xl px-4 py-10 text-xs text-slate-400">
			Testni zadatak - Vladimir Vasilić
		</footer>
	</div>
</template>

<script setup lang="ts">
	import { useRoute } from 'vue-router';
	const route = useRoute();
</script>
