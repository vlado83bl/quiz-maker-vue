import { createRouter, createWebHistory } from 'vue-router';
import QuizListPage from '../pages/QuizListPage.vue';
import QuizFormPage from '../pages/QuizFormPage.vue';
import QuizSolvePage from '../pages/QuizSolvePage.vue';

export const router = createRouter({
	history: createWebHistory(),
	routes: [
		{ path: '/', component: QuizListPage },
		{
			path: '/quizzes/new',
			component: QuizFormPage,
			props: { mode: 'create' },
		},
		{
			path: '/quizzes/:id/edit',
			component: QuizFormPage,
			props: (r) => ({ mode: 'edit', id: String(r.params.id) }),
		},
		{
			path: '/quizzes/:id/solve',
			component: QuizSolvePage,
			props: (r) => ({ id: String(r.params.id) }),
		},
		{ path: '/:pathMatch(.*)*', redirect: '/' },
	],
});
