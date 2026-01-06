<template>
	<div class="space-y-4">
		<div class="flex items-center justify-between">
			<div>
				<h1 class="text-xl font-semibold tracking-tight">Kvizovi</h1>
				<p class="text-sm text-slate-500">
					Klik na redak: uređivanje. Gumbi: rješavanje ili brisanje.
				</p>
			</div>
			<Button
				variant="primary"
				type="button"
				@click="router.push('/quizzes/new')"
				>+ Novi kviz</Button
			>
		</div>

		<div v-if="isLoading && quizzes.length === 0"><Spinner /></div>
		<div
			v-else-if="isError"
			class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
		>
			<div class="font-medium mb-1">Greška pri dohvaćanju kvizova.</div>
			<div class="text-xs">
				{{
					(quizzesQuery.error.value as Error)?.message ||
					'Provjeri da json-server radi na portu 4000.'
				}}
			</div>
		</div>

		<Card v-else>
			<div class="overflow-auto">
				<table class="w-full text-sm">
					<thead class="bg-slate-50 text-slate-600">
						<tr>
							<th class="text-left font-medium px-4 py-3">Naziv</th>
							<th class="text-left font-medium px-4 py-3 w-[220px]">Akcije</th>
						</tr>
					</thead>

					<tbody class="divide-y divide-slate-100">
						<tr v-if="(quizzes?.length ?? 0) === 0">
							<td
								colspan="2"
								class="px-4 py-6 text-slate-500"
							>
								Nema kvizova. Kreiraj novi.
							</td>
						</tr>

						<tr
							v-for="q in quizzes"
							:key="q.id"
							class="hover:bg-slate-50 cursor-pointer"
							@click="router.push(`/quizzes/${q.id}/edit`)"
						>
							<td class="px-4 py-3">
								<div class="font-medium">{{ q.name }}</div>
								<div class="text-xs text-slate-500">
									Pitanja: {{ q.questions.length }}
								</div>
							</td>

							<td class="px-4 py-3">
								<div class="flex items-center gap-2">
									<Button
										variant="secondary"
										type="button"
										@click.stop="router.push(`/quizzes/${q.id}/solve`)"
									>
										Riješi
									</Button>

									<Button
										variant="danger"
										type="button"
										:disabled="isDeleting"
										@click.stop="onDelete(q.id, q.name)"
									>
										Obriši
									</Button>
								</div>
							</td>
						</tr>
					</tbody>
				</table>
			</div>
		</Card>
	</div>
</template>

<script setup lang="ts">
	import { computed } from 'vue';
	import { useRouter } from 'vue-router';
	import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query';
	import Card from '../components/Card.vue';
	import Button from '../components/Button.vue';
	import Spinner from '../components/Spinner.vue';
	import { fetchQuizzes, deleteQuiz } from '../api/quizApi';

	const router = useRouter();
	const qc = useQueryClient();

	const quizzesQuery = useQuery({
		queryKey: ['quizzes'],
		queryFn: fetchQuizzes,
	});

	const isLoading = computed(() => quizzesQuery.isLoading.value);
	const isError = computed(() => quizzesQuery.isError.value);
	const quizzes = computed(() => quizzesQuery.data.value ?? []);

	const deleteMutation = useMutation({
		mutationFn: (id: number) => deleteQuiz(id),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ['quizzes'] });
			qc.invalidateQueries({ queryKey: ['questions'] });
		},
	});

	const isDeleting = computed(() => deleteMutation.isPending.value);

	async function onDelete(id: number, name: string) {
		const ok = window.confirm(
			`Obrisati kviz "${name}"?\n\nKviz će nestati s popisa, ali pitanja ostaju u sustavu.`
		);
		if (!ok) return;
		await deleteMutation.mutateAsync(id);
	}
</script>
