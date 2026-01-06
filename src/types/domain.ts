export type ID = number;

export interface Question {
	id: ID;
	question: string;
	answer: string;
}

export interface Quiz {
	id: ID;
	name: string;
	questions: Question[];
}
