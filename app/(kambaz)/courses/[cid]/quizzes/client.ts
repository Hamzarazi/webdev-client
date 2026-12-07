import axios from "axios";
import type { Answers, Attempt, Quiz } from "../../../store/quizzesStore";
// Quiz visibility and attempts depend on the signed in user, so every call sends the session cookie
const api = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;
export type LatestAttempt = { attempt: Attempt | null; attemptsUsed: number; attemptsAllowed: number };

export const findQuizzesForCourse = async (courseId: string): Promise<Quiz[]> => {
  const { data } = await api.get(`${COURSES_API}/${courseId}/quizzes`);
  return data;
};
export const createQuizForCourse = async (courseId: string, quiz: Partial<Quiz>): Promise<Quiz> => {
  const { data } = await api.post(`${COURSES_API}/${courseId}/quizzes`, quiz);
  return data;
};
export const findQuizById = async (quizId: string): Promise<Quiz> => {
  const { data } = await api.get(`${QUIZZES_API}/${quizId}`);
  return data;
};
export const updateQuiz = async (quiz: Partial<Quiz> & { _id: string }): Promise<Quiz> => {
  const { data } = await api.put(`${QUIZZES_API}/${quiz._id}`, quiz);
  return data;
};
export const deleteQuiz = async (quizId: string) => {
  const { data } = await api.delete(`${QUIZZES_API}/${quizId}`);
  return data;
};
export const previewQuiz = async (quizId: string, answers: Answers): Promise<Attempt> => {
  const { data } = await api.post(`${QUIZZES_API}/${quizId}/preview`, { answers });
  return data;
};
export const submitAttempt = async (
  quizId: string,
  answers: Answers,
  accessCode: string,
): Promise<Attempt> => {
  const { data } = await api.post(`${QUIZZES_API}/${quizId}/attempts`, { answers, accessCode });
  return data;
};
export const findLatestAttempt = async (quizId: string): Promise<LatestAttempt> => {
  const { data } = await api.get(`${QUIZZES_API}/${quizId}/attempts/latest`);
  return data;
};
export const findLatestAttemptsForCourse = async (courseId: string): Promise<Attempt[]> => {
  const { data } = await api.get(`${COURSES_API}/${courseId}/quizzes/attempts`);
  return data;
};
export const errorMessage = (error: unknown, fallback: string) =>
  axios.isAxiosError(error) ? (error.response?.data?.message ?? fallback) : fallback;
