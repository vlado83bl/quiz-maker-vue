<template>
	<div class="space-y-4">
		<div class="flex items-start justify-between gap-3">
			<div>
				<h1 class="text-xl font-semibold tracking-tight">
					{{ mode === 'create' ? 'Novi kviz' : 'Uredi kviz' }}
				</h1>
				<p class="text-sm text-slate-500">
					Pitanja se ne brišu iz sustava — samo se veza kviz→pitanje mijenja.
				</p>
			</div>

			<div class="flex items-center gap-2">
				<Button
					variant="secondary"
					type="button"
					@click="router.push('/')"
					>Odustani</Button
				>
				<Button
					variant="primary"
					type="button"
					:disabled="saving"
					@click="onSubmit"
				>
					<span v-if="saving">Spremam…</span>
					<span v-else>{{ mode === 'create' ? 'Kreiraj' : 'Spremi' }}</span>
				</Button>
			</div>
		</div>

		<div
			v-if="error"
			class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
		>
			{{ error }}
		</div>

		<div v-if="loading"><Spinner /></div>
		<div
			v-else-if="loadError"
			class="text-sm text-rose-600"
		>
			Greška pri dohvaćanju podataka.
		</div>

		<div
			v-else
			class="grid gap-4 lg:grid-cols-3"
		>
			<div class="lg:col-span-2 space-y-4">
				<Card>
					<div class="p-4 space-y-3">
						<div>
							<div class="text-xs font-medium text-slate-600 mb-1">
								Naziv kviza
							</div>
							<Input
								v-model="name"
								placeholder="Npr. Rejdov pub kviz #7"
							/>
						</div>
					</div>
				</Card>

				<Card>
					<div class="p-4">
						<QuizQuestionEditor v-model:items="items" />
					</div>
				</Card>
			</div>

			<div class="lg:col-span-1">
				<QuestionBankPicker
					:questions="allQuestions"
					:picked-ids="pickedIds"
					@pick="pickFromBank"
				/>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
	import { computed, ref, watch } from 'vue';
	import { useRouter } from 'vue-router';
	import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query';
	import type { Question } from '../types/domain';
	import Card from '../components/Card.vue';
	import Button from '../components/Button.vue';
	import Input from '../components/Input.vue';
	import Spinner from '../components/Spinner.vue';
	import QuizQuestionEditor, {
		type EditableQuestionItem,
	} from '../components/QuizQuestionEditor.vue';
	import QuestionBankPicker from '../components/QuestionBankPicker.vue';
	import {
		createQuiz,
		createQuestion,
		fetchQuestions,
		fetchQuiz,
		updateQuiz,
		type CreateQuizRequest,
	} from '../api/quizApi';

	const props = defineProps<{
		mode: 'create' | 'edit';
		id?: string;
	}>();

	const router = useRouter();
	const qc = useQueryClient();

	const name = ref('');
	const items = ref<EditableQuestionItem[]>([]);
	const error = ref<string | null>(null);

	const questionsQuery = useQuery({
		queryKey: ['questions'],
		queryFn: fetchQuestions,
	});

	const quizQuery = useQuery({
		queryKey: computed(() => ['quiz', props.id]),
		queryFn: () => {
			if (!props.id) throw new Error('Quiz ID is required');
			const id = Number(props.id);
			if (isNaN(id) || !isFinite(id)) {
				throw new Error(`Invalid quiz ID: ${props.id}`);
			}
			return fetchQuiz(id);
		},
		enabled: computed(() => props.mode === 'edit' && !!props.id),
	});

	const loading = computed(
		() =>
			questionsQuery.isLoading.value ||
			(props.mode === 'edit' && quizQuery.isLoading.value)
	);
	const loadError = computed(
		() =>
			questionsQuery.isError.value ||
			(props.mode === 'edit' && quizQuery.isError.value)
	);

	const allQuestions = computed(() => questionsQuery.data.value ?? []);

	const pickedIds = computed(() =>
		items.value.map((i) => i.id).filter((id): id is number => id !== undefined)
	);

	// Prati da li je forma inicijalizirana da se spriječi resetiranje promjena korisnika
	const initialized = ref(false);

	// Reset form kada se mode mijenja
	watch(
		() => props.mode,
		(newMode) => {
			if (newMode === 'create') {
				name.value = '';
				items.value = [];
				initialized.value = false;
			} else {
				initialized.value = false;
			}
		},
		{ immediate: true }
	);

	// Load quiz data kada je u edit mode
	watch(
		() => quizQuery.data.value,
		(quiz) => {
			if (props.mode === 'edit' && quiz && !initialized.value) {
				name.value = quiz.name;
				items.value = quiz.questions.map((q) => ({
					id: q.id,
					question: q.question,
					answer: q.answer,
					originalQuestion: q.question,
					originalAnswer: q.answer,
					source: 'bank' as const,
				}));
				initialized.value = true;
			}
		},
		{ immediate: true }
	);

	function pickFromBank(q: Question) {
		if (pickedIds.value.includes(q.id)) return;
		items.value = [
			...items.value,
			{
				id: q.id,
				question: q.question,
				answer: q.answer,
				originalQuestion: q.question,
				originalAnswer: q.answer,
				source: 'bank',
			},
		];
	}

	function validate(): string | null {
		if (!name.value.trim()) return 'Naziv kviza je obavezan.';
		if (items.value.length === 0) return 'Kviz mora imati barem jedno pitanje.';
		for (let i = 0; i < items.value.length; i++) {
			const it = items.value[i];
			if (!it) continue;
			if (!it.question.trim()) return `Pitanje #${i + 1} nema tekst.`;
			if (!it.answer.trim()) return `Pitanje #${i + 1} nema odgovor.`;
		}
		return null;
	}

	const createQuestionMutation = useMutation({
		mutationFn: (p: { question: string; answer: string }) => createQuestion(p),
		onSuccess: () => qc.invalidateQueries({ queryKey: ['questions'] }),
	});

	const createQuizMutation = useMutation({
		mutationFn: (p: CreateQuizRequest) => createQuiz(p),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ['quizzes'] });
			qc.invalidateQueries({ queryKey: ['questions'] });
		},
	});

	const updateQuizMutation = useMutation({
		mutationFn: (p: { id: number; payload: CreateQuizRequest }) =>
			updateQuiz(p.id, p.payload),
		onSuccess: (data) => {
			// Backend bi trebao vratiti kviz s pitanjima koja imaju ID-eve
			// Ako su pitanja stvorena, trebala bi imati ID-eve
			qc.invalidateQueries({ queryKey: ['quizzes'] });
			qc.invalidateQueries({ queryKey: ['quiz', data.id] });
			qc.invalidateQueries({ queryKey: ['questions'] });
		},
	});

	const saving = computed(
		() =>
			createQuestionMutation.isPending.value ||
			createQuizMutation.isPending.value ||
			updateQuizMutation.isPending.value
	);

	function isEdited(it: EditableQuestionItem): boolean {
		if (!it.id) return false;
		return (
			it.question !== (it.originalQuestion ?? it.question) ||
			it.answer !== (it.originalAnswer ?? it.answer)
		);
	}

	async function onSubmit() {
		error.value = null;

		const v = validate();
		if (v) {
			error.value = v;
			return;
		}

		try {
			// Prvo, stvori sva nova pitanja (bez ID-eva) u /questions kolekciji
			// Ovo osigurava da sva pitanja imaju ID-eve prije nego se koriste u kvizu
			const questionsToCreate = items.value.filter(
				(it) => !it.id || isEdited(it)
			);

			const createdQuestions = await Promise.all(
				questionsToCreate.map((it) =>
					createQuestionMutation.mutateAsync({
						question: it.question.trim(),
						answer: it.answer.trim(),
					})
				)
			);

			// Mapiraj stvorena pitanja nazad na items
			let createdIndex = 0;
			const questionsWithIds: CreateQuizRequest['questions'] = items.value.map(
				(it) => {
					// Ako item ima ID i nije editiran, koristi ga ponovno
					if (it.id && !isEdited(it)) {
						return {
							id: it.id,
							question: it.question.trim(),
							answer: it.answer.trim(),
						};
					}
					// Inače, koristi novo stvoreno pitanje s njegovim ID-em
					const created = createdQuestions[createdIndex++];
					if (!created) {
						throw new Error('Failed to create question');
					}
					return {
						id: created.id,
						question: created.question,
						answer: created.answer,
					};
				}
			);

			if (props.mode === 'create') {
				const created = await createQuizMutation.mutateAsync({
					name: name.value.trim(),
					questions: questionsWithIds,
				});
				if (!created.id || isNaN(Number(created.id))) {
					throw new Error(
						`Created quiz does not have a valid ID. Got: ${
							created.id
						} (type: ${typeof created.id})`
					);
				}
				const quizId = Number(created.id);
				if (isNaN(quizId) || !isFinite(quizId)) {
					throw new Error(
						`Cannot convert quiz ID to number. Got: ${
							created.id
						} (type: ${typeof created.id})`
					);
				}
				router.push(`/quizzes/${quizId}/edit`);
			} else {
				await updateQuizMutation.mutateAsync({
					id: Number(props.id),
					payload: { name: name.value.trim(), questions: questionsWithIds },
				});
				router.push('/');
			}
		} catch (err) {
			console.error('Error creating/updating quiz:', err);
			error.value =
				err instanceof Error
					? err.message
					: 'Nešto je pošlo po zlu pri spremanju. Provjeri da json-server radi na portu 4000.';
		}
	}
</script>
