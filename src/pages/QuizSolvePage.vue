<template>
	<div class="space-y-4">
		<div class="flex items-start justify-between gap-3">
			<div>
				<h1 class="text-xl font-semibold tracking-tight">{{ quiz?.name }}</h1>
				<p class="text-sm text-slate-500">
					Slideshow • {{ index + 1 }}/{{ total }}
				</p>
			</div>

			<div class="flex items-center gap-2">
				<Button
					variant="secondary"
					type="button"
					@click="router.push(`/quizzes/${id}/edit`)"
					>Uredi</Button
				>
				<RouterLink
					class="text-sm text-slate-500 hover:text-slate-900"
					to="/"
					>Nazad</RouterLink
				>
			</div>
		</div>

		<div v-if="loading"><Spinner /></div>
		<div
			v-else-if="isError"
			class="text-sm text-rose-600"
		>
			Greška pri dohvaćanju kviza.
		</div>
		<div
			v-else-if="!quiz"
			class="text-sm text-slate-600"
		>
			Kviz nije pronađen.
		</div>
		<div
			v-else-if="slides.length === 0"
			class="text-sm text-slate-600"
		>
			Kviz nema pitanja.
		</div>

		<Card v-else>
			<div class="p-6">
				<div class="text-xs text-slate-500 mb-2">Pitanje</div>
				<div class="text-lg font-semibold leading-snug">
					{{ current?.question }}
				</div>

				<div class="mt-6">
					<Button
						v-if="!showAnswer"
						variant="primary"
						type="button"
						@click="showAnswer = true"
					>
						Otkrij odgovor
					</Button>

					<div
						v-else
						class="rounded-xl border border-slate-200 bg-slate-50 p-4"
					>
						<div class="text-xs text-slate-500">Odgovor</div>
						<div class="mt-1 text-base font-medium">{{ current?.answer }}</div>
					</div>
				</div>

				<div class="mt-8 flex items-center justify-between">
					<Button
						variant="secondary"
						type="button"
						:disabled="index === 0"
						@click="prev"
						>← Prethodno</Button
					>

					<div class="text-xs text-slate-500">
						Copy link iz address bara i pošalji kolegama 😉
					</div>

					<Button
						variant="secondary"
						type="button"
						:disabled="index === total - 1"
						@click="next"
						>Sljedeće →</Button
					>
				</div>
			</div>
		</Card>
	</div>
</template>

<script setup lang="ts">
	import { computed, ref } from 'vue';
	import { useRouter } from 'vue-router';
	import { useQuery } from '@tanstack/vue-query';
	import Card from '../components/Card.vue';
	import Button from '../components/Button.vue';
	import Spinner from '../components/Spinner.vue';
	import { fetchQuiz } from '../api/quizApi';

	const props = defineProps<{ id: string }>();
	const router = useRouter();

	const index = ref(0);
	const showAnswer = ref(false);

	const quizQuery = useQuery({
		queryKey: ['quiz', props.id],
		queryFn: () => {
			if (!props.id) throw new Error('Quiz ID is required');
			const id = Number(props.id);
			if (isNaN(id) || !isFinite(id)) {
				throw new Error(`Invalid quiz ID: ${props.id}`);
			}
			return fetchQuiz(id);
		},
	});

	const loading = computed(() => quizQuery.isLoading.value);
	const isError = computed(() => quizQuery.isError.value);

	const quiz = computed(() => quizQuery.data.value);
	const slides = computed(() => quiz.value?.questions ?? []);
	const total = computed(() => slides.value.length);
	const current = computed(() => slides.value[index.value]);

	function prev() {
		showAnswer.value = false;
		index.value = Math.max(0, index.value - 1);
	}

	function next() {
		showAnswer.value = false;
		index.value = Math.min(total.value - 1, index.value + 1);
	}
</script>
