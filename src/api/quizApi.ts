import type { Quiz, Question, ID } from '../types/domain';
import { http } from '../lib/http';

// Tip  za stvaranje/ažuriranje kvizova
// Pitanja s ID-evima se ponovno koriste, ako nemaju ID-eve stvaraju se nova
export type CreateQuizRequest = {
	name: string;
	questions: Array<{
		id?: ID;
		question: string;
		answer: string;
	}>;
};

export async function fetchQuizzes(): Promise<Quiz[]> {
	const { data } = await http.get<Quiz[]>('/quizzes');
	const quizzes = Array.isArray(data) ? data : [];
	quizzes.forEach((quiz) => {
		if (quiz.id !== undefined && quiz.id !== null) {
			const normalizedId = normalizeId(quiz.id);
			if (
				normalizedId !== null &&
				typeof quiz.id === 'string' &&
				normalizedId !== Number(quiz.id)
			) {
				quizIdMap.set(normalizedId, quiz.id);
			}
		}
	});
	return quizzes.map((quiz) => {
		if (quiz.id !== undefined && quiz.id !== null) {
			const normalizedId = normalizeId(quiz.id);
			if (normalizedId !== null) {
				return { ...quiz, id: normalizedId };
			}
		}
		return quiz;
	});
}

const quizIdMap = new Map<number, string>();

export async function fetchQuiz(id: ID): Promise<Quiz> {
	let urlId: string | number = id;
	const originalId = Array.from(quizIdMap.entries()).find(
		([numId]) => numId === id
	)?.[1];
	if (originalId) {
		urlId = originalId;
	}

	const { data } = await http.get<Quiz>(`/quizzes/${urlId}`);
	if (data.id !== undefined && data.id !== null) {
		const normalizedId = normalizeId(data.id);
		if (normalizedId !== null) {
			if (typeof data.id === 'string' && normalizedId !== Number(data.id)) {
				quizIdMap.set(normalizedId, data.id);
			}
			return { ...data, id: normalizedId };
		}
	}
	return data;
}

//  Pretvara string ID u numerički ID koristeći hash funkciju.
//  Ovo osigurava da svi ID-evi budu brojevi, čak i ako backend vraća string ID-eve, kao što to trenutno radi json-server.

function stringIdToNumber(id: string): number {
	let hash = 0;
	for (let i = 0; i < id.length; i++) {
		const char = id.charCodeAt(i);
		hash = (hash << 5) - hash + char;
		hash = hash & hash; // Pretvoranje u 32-bitni cijeli broj
	}
	return Math.abs(hash);
}

//  * Stvara novo pitanje u /questions kolekciji.
//  * Ako backend vraća string ID koji se ne može pretvoriti u broj, on će biti hash-ovan u numerički ID.

export async function createQuestion(
	payload: Pick<Question, 'question' | 'answer'>
): Promise<Question> {
	const { data } = await http.post<Question>('/questions', payload);
	let id: number;
	if (typeof data.id === 'string') {
		const num = Number(data.id);
		if (!isNaN(num) && isFinite(num)) {
			id = num;
		} else {
			id = stringIdToNumber(data.id);
		}
	} else {
		id = data.id;
	}
	if (isNaN(id) || !isFinite(id)) {
		throw new Error(
			`Backend returned invalid ID: ${data.id}. Expected numeric ID.`
		);
	}
	return {
		...data,
		id: id as ID,
	};
}

export async function createQuiz(payload: CreateQuizRequest): Promise<Quiz> {
	const { data } = await http.post<Quiz>('/quizzes', payload);
	// Normalizira ID u broj - Isto kao za pitanja
	if (data.id !== undefined && data.id !== null) {
		const normalizedId = normalizeId(data.id);
		if (normalizedId !== null) {
			// Sprema mapiranje ako je originalni ID bio string
			if (typeof data.id === 'string' && normalizedId !== Number(data.id)) {
				quizIdMap.set(normalizedId, data.id);
			}
			return { ...data, id: normalizedId };
		}
	}
	// Ako nema ID ili je nevažeći ID, baca grešku
	throw new Error(
		`Backend did not return a valid quiz ID. Response: ${JSON.stringify(data)}`
	);
}

export async function updateQuiz(
	id: ID,
	payload: CreateQuizRequest
): Promise<Quiz> {
	let urlId: string | number = id;
	const originalId = quizIdMap.get(id);
	if (originalId) {
		urlId = originalId;
	}

	const { data } = await http.put<Quiz>(`/quizzes/${urlId}`, payload);
	// Normalizira ID u broj - Isto kao za pitanja
	if (data.id !== undefined && data.id !== null) {
		const normalizedId = normalizeId(data.id);
		if (normalizedId !== null) {
			// Sprema mapiranje ako je originalni ID bio string
			if (typeof data.id === 'string' && normalizedId !== Number(data.id)) {
				quizIdMap.set(normalizedId, data.id);
			}
			return { ...data, id: normalizedId };
		}
	}
	// Ako nema ID ili je nevažeći ID, baca grešku
	throw new Error(
		`Backend did not return a valid quiz ID. Response: ${JSON.stringify(data)}`
	);
}

export async function deleteQuiz(id: ID): Promise<void> {
	// Pokušava pronaći originalni string ID ako ga imamo spremljen
	let urlId: string | number = id;
	const originalId = quizIdMap.get(id);
	if (originalId) {
		urlId = originalId;
	}
	await http.delete(`/quizzes/${urlId}`);
	// Uklqnja iz mape nakon brisanja
	quizIdMap.delete(id);
}

//  Normalizira ID u broj. Ako je ID string koji se ne može pretvoriti u broj, koristi hash funkciju.

function normalizeId(id: string | number | undefined | null): ID | null {
	if (id === undefined || id === null) {
		return null;
	}
	if (typeof id === 'number') {
		if (isNaN(id) || !isFinite(id)) {
			return null;
		}
		return id;
	}
	if (typeof id === 'string') {
		const num = Number(id);
		if (!isNaN(num) && isFinite(num)) {
			return num;
		}
		return stringIdToNumber(id);
	}
	return null;
}

//  Dohvati sve pitanja koja se mogu "reciklirati"
//  Agregira pitanja iz:
//  1. Svih kvizova (izvlači pitanja iz svakog kvizova)
//  2. /questions kolekcije
//  Samo pitanja s ID-evima mogu biti "reciklirana".
//  Svi ID-evi su normalizirani na brojeve - ako pitanje ima ne-numerički ID, biti će preskočeno.

export async function fetchQuestions(): Promise<Question[]> {
	const quizzesResult = await http.get<Quiz[]>('/quizzes');
	const quizzes = Array.isArray(quizzesResult.data) ? quizzesResult.data : [];

	let questionsFromCollection: Question[] = [];
	try {
		const questionsResult = await http.get<Question[]>('/questions');
		questionsFromCollection = Array.isArray(questionsResult.data)
			? questionsResult.data
			: [];
	} catch {
		questionsFromCollection = [];
	}

	const questionMap = new Map<ID, Question>();

	questionsFromCollection.forEach((question) => {
		const normalizedId = normalizeId(question.id);
		if (normalizedId !== null) {
			questionMap.set(normalizedId, {
				...question,
				id: normalizedId,
			});
		}
	});

	quizzes.forEach((quiz) => {
		quiz.questions.forEach((question) => {
			const normalizedId = normalizeId(question.id);
			if (normalizedId !== null) {
				if (!questionMap.has(normalizedId)) {
					questionMap.set(normalizedId, {
						...question,
						id: normalizedId,
					});
				}
			}
		});
	});

	return Array.from(questionMap.values());
}
