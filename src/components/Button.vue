<template>
	<button
		:class="classes"
		v-bind="$attrs"
	>
		<slot />
	</button>
</template>

<script setup lang="ts">
	import { computed } from 'vue';

	type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

	const props = withDefaults(
		defineProps<{
			variant?: Variant;
			class?: string;
		}>(),
		{ variant: 'secondary', class: '' }
	);

	const base =
		'inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed';

	const variants: Record<Variant, string> = {
		primary: 'bg-slate-900 text-white hover:bg-slate-800',
		secondary: 'bg-white border border-slate-200 hover:bg-slate-50',
		danger: 'bg-rose-600 text-white hover:bg-rose-500',
		ghost: 'bg-transparent hover:bg-slate-100',
	};

	const classes = computed(
		() => `${base} ${variants[props.variant]} ${props.class}`
	);
</script>
