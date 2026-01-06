<template>
	<div class="space-y-3">
		<div class="flex items-center justify-between">
			<h3 class="font-semibold">Pitanja</h3>
			<Button
				variant="secondary"
				type="button"
				@click="addEmpty"
				>+ Dodaj pitanje</Button
			>
		</div>

		<div
			v-if="items.length === 0"
			class="text-sm text-slate-500"
		>
			Nema pitanja. Dodaj novo ili recikliraj iz banke.
		</div>

		<div
			v-else
			class="space-y-3"
		>
			<div
				v-for="(q, i) in items"
				:key="`${q.id ?? 'new'}-${i}`"
				:ref="(el) => (questionRefs[i] = extractElement(el))"
				:data-question-index="i"
				class="rounded-xl border border-slate-200 p-3"
			>
				<div class="flex items-start justify-between gap-3">
					<div class="text-xs text-slate-500">
						#{{ i + 1 }} • {{ q.id ? 'Povezano iz banke' : 'Novo pitanje' }}
						<span
							v-if="isEditedExisting(q)"
							class="ml-2 rounded-md bg-amber-50 px-2 py-0.5 text-amber-700 border border-amber-200"
						>
							izmijenjeno (snimit će se kao NOVO pitanje)
						</span>
					</div>

					<Button
						variant="ghost"
						type="button"
						@click="removeAt(i)"
						>Ukloni</Button
					>
				</div>

				<div class="mt-2 grid gap-3">
					<div>
						<div class="text-xs font-medium text-slate-600 mb-1">Pitanje</div>
						<Textarea
							:ref="(el) => (textareaRefs[i] = extractElement(el))"
							rows="2"
							:value="q.question"
							@input="(e:any) => updateAt(i, { question: e.target.value })"
							placeholder="Upiši pitanje…"
						/>
					</div>

					<div>
						<div class="text-xs font-medium text-slate-600 mb-1">Odgovor</div>
						<Input
							:value="q.answer"
							@input="(e:any) => updateAt(i, { answer: e.target.value })"
							placeholder="Upiši odgovor…"
						/>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
	import { nextTick, ref } from 'vue';
	import Button from './Button.vue';
	import Input from './Input.vue';
	import Textarea from './Textarea.vue';

	export type EditableQuestionItem = {
		id?: number;
		question: string;
		answer: string;
		originalQuestion?: string;
		originalAnswer?: string;
		source: 'new' | 'bank';
	};

	const props = defineProps<{
		items: EditableQuestionItem[];
	}>();

	const emit = defineEmits<{
		(e: 'update:items', v: EditableQuestionItem[]): void;
	}>();

	const questionRefs = ref<(HTMLElement | null)[]>([]);
	const textareaRefs = ref<(HTMLElement | null)[]>([]);

	// Helper Funkcija za extraction stvarnih DOM elemenata (zbog scrollIntoView)
	function extractElement(el: unknown): HTMLElement | null {
		if (!el) return null;
		if (typeof el === 'object') {
			if ('$el' in el) return (el as { $el: HTMLElement }).$el;
			if ('el' in el) return (el as { el: HTMLElement }).el as HTMLElement;
		}
		return el as HTMLElement | null;
	}

	function set(next: EditableQuestionItem[]) {
		emit('update:items', next);
	}

	function updateAt(i: number, patch: Partial<EditableQuestionItem>) {
		const next = props.items.slice();
		next[i] = { ...next[i], ...patch } as EditableQuestionItem;
		set(next);
	}

	function removeAt(i: number) {
		const next = props.items.slice();
		next.splice(i, 1);
		set(next);
	}

	async function addEmpty() {
		const newIndex = props.items.length;
		set([...props.items, { source: 'new', question: '', answer: '' }]);

		await nextTick();
		await nextTick();

		const questionEl = questionRefs.value[newIndex];
		const textareaEl = textareaRefs.value[newIndex];

		const targetEl =
			questionEl ||
			(document.querySelector(
				`[data-question-index="${newIndex}"]`
			) as HTMLElement);

		if (targetEl) {
			targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

			setTimeout(() => {
				const textarea = (textareaEl ||
					targetEl.querySelector('textarea')) as HTMLTextAreaElement;
				textarea?.focus();
			}, 300);
		}
	}

	function isEditedExisting(q: EditableQuestionItem) {
		if (!q.id) return false;
		return (
			q.question !== (q.originalQuestion ?? q.question) ||
			q.answer !== (q.originalAnswer ?? q.answer)
		);
	}
</script>
