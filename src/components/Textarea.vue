<template>
	<textarea
		class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-300"
		:value="modelValue ?? value"
		@input="handleInput"
		v-bind="$attrs"
	/>
</template>

<script setup lang="ts">
	const props = withDefaults(
		defineProps<{
			modelValue?: string;
			value?: string;
		}>(),
		{}
	);

	const emit = defineEmits<{
		(e: 'update:modelValue', value: string): void;
		(e: 'input', event: Event): void;
	}>();

	function handleInput(event: Event) {
		const value = (event.target as HTMLTextAreaElement).value;
		emit('update:modelValue', value);
		emit('input', event);
	}
</script>
