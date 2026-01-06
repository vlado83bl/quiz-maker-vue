<template>
	<div class="rounded-2xl border border-slate-200 bg-white shadow-sm p-4">
		<div class="flex items-center justify-between gap-3">
			<div>
				<div class="font-semibold">Banka pitanja</div>
				<div class="text-xs text-slate-500">
					Recikliraj pitanja iz svih kvizova (pitanja se ne brišu).
				</div>
			</div>

			<div class="w-64">
				<Input
					v-model="search"
					placeholder="Search…"
				/>
			</div>
		</div>

		<div
			class="mt-3 max-h-[380px] overflow-auto rounded-xl border border-slate-100"
		>
			<div
				v-if="filtered.length === 0"
				class="p-3 text-sm text-slate-500"
			>
				Nema rezultata.
			</div>

			<ul
				v-else
				class="divide-y divide-slate-100"
			>
				<li
					v-for="(q, index) in filtered"
					:key="`${q.id}-${index}`"
					class="p-3 flex items-start justify-between gap-3"
				>
					<div class="min-w-0">
						<div class="text-sm font-medium break-words">{{ q.question }}</div>
						<div class="text-xs text-slate-500 mt-1 break-words">
							Odgovor: {{ q.answer }}
						</div>
					</div>

					<Button
						class="shrink-0"
						:variant="pickedIds.includes(q.id) ? 'secondary' : 'primary'"
						type="button"
						:disabled="pickedIds.includes(q.id)"
						@click="$emit('pick', q)"
					>
						{{ pickedIds.includes(q.id) ? 'Dodano' : 'Dodaj' }}
					</Button>
				</li>
			</ul>
		</div>
	</div>
</template>

<script setup lang="ts">
	import { computed, ref } from 'vue';
	import type { Question } from '../types/domain';
	import Button from './Button.vue';
	import Input from './Input.vue';

	const props = defineProps<{
		questions: Question[];
		pickedIds: number[];
	}>();

	defineEmits<{
		(e: 'pick', q: Question): void;
	}>();

	const search = ref('');

	const filtered = computed(() => {
		const s = search.value.trim().toLowerCase();
		if (!s) return props.questions;
		return props.questions.filter((q) =>
			`${q.question} ${q.answer}`.toLowerCase().includes(s)
		);
	});
</script>
