"use client";
import { create } from "zustand";
export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";
export type Choice = { _id: string; text: string; correct: boolean };
export type Question = {
  _id: string;
  type: QuestionType;
  title: string;
  points: number;
  question: string;
  choices: Choice[];
  correctAnswer: boolean;
  possibleAnswers: string[];
  caseSensitive: boolean;
};
export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description: string;
  quizType: string;
  assignmentGroup: string;
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: string;
  accessCode: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate?: string;
  availableDate?: string;
  untilDate?: string;
  published: boolean;
  questions: Question[];
};
export type AnswerValue = string | boolean | null;
export type Answers = Record<string, AnswerValue>;
export type GradedAnswer = {
  questionId: string;
  answer: AnswerValue;
  correct: boolean;
  pointsEarned: number;
};
export type Attempt = {
  _id?: string;
  quiz?: string;
  attemptNumber?: number;
  answers: GradedAnswer[];
  score: number;
  totalPoints: number;
  submittedAt: string;
};
// Client cache of the current course's quizzes; the server is the source of truth
type QuizzesStore = {
  quizzes: Quiz[];
  setQuizzes: (quizzes: Quiz[]) => void;
  addQuiz: (quiz: Quiz) => void;
  updateQuiz: (quiz: Quiz) => void;
  deleteQuiz: (quizId: string) => void;
};
export const useQuizzesStore = create<QuizzesStore>((set) => ({
  quizzes: [],
  setQuizzes: (quizzes) => set({ quizzes }),
  addQuiz: (quiz) => set((state) => ({ quizzes: [...state.quizzes, quiz] })),
  updateQuiz: (quiz) =>
    set((state) => ({ quizzes: state.quizzes.map((q) => (q._id === quiz._id ? quiz : q)) })),
  deleteQuiz: (quizId) =>
    set((state) => ({ quizzes: state.quizzes.filter((q) => q._id !== quizId) })),
}));
