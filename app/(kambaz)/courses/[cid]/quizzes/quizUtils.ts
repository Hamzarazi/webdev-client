import type { Question, Quiz } from "../../../store/quizzesStore";
export const QUIZ_TYPES: [string, string][] = [
  ["GRADED_QUIZ", "Graded Quiz"],
  ["PRACTICE_QUIZ", "Practice Quiz"],
  ["GRADED_SURVEY", "Graded Survey"],
  ["UNGRADED_SURVEY", "Ungraded Survey"],
];
export const ASSIGNMENT_GROUPS: [string, string][] = [
  ["QUIZZES", "Quizzes"],
  ["EXAMS", "Exams"],
  ["ASSIGNMENTS", "Assignments"],
  ["PROJECT", "Project"],
];
export const SHOW_CORRECT_ANSWERS: [string, string][] = [
  ["IMMEDIATELY", "Immediately after submitting"],
  ["AFTER_DUE_DATE", "After the due date"],
  ["NEVER", "Never"],
];
export const QUESTION_TYPES: [string, string][] = [
  ["MULTIPLE_CHOICE", "Multiple Choice"],
  ["TRUE_FALSE", "True/False"],
  ["FILL_IN_BLANK", "Fill in the Blank"],
];
export const label = (pairs: [string, string][], value: string) =>
  pairs.find(([key]) => key === value)?.[1] ?? value;
export const yesNo = (value: boolean) => (value ? "Yes" : "No");
export const isFacultyRole = (role?: string) => role === "FACULTY" || role === "ADMIN";
export const totalPoints = (quiz: Pick<Quiz, "questions">) =>
  (quiz.questions ?? []).reduce((sum, q) => sum + (Number(q.points) || 0), 0);
// Dates are stored as YYYY-MM-DD; the "until" date counts through the end of that day
const toDay = (value?: string, endOfDay = false) =>
  value ? new Date(`${value.slice(0, 10)}T${endOfDay ? "23:59:59" : "00:00:00"}`) : null;
export const formatDate = (value?: string) => {
  const day = toDay(value);
  return day
    ? day.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "No date";
};
export const availability = (quiz: Quiz, now = new Date()) => {
  const available = toDay(quiz.availableDate);
  const until = toDay(quiz.untilDate, true);
  if (until && now > until) return "Closed";
  if (available && now < available) return `Not available until ${formatDate(quiz.availableDate)}`;
  return "Available";
};
export const isPastDue = (quiz: Quiz, now = new Date()) => {
  const due = toDay(quiz.dueDate, true);
  return Boolean(due && now > due);
};
export const isoDay = (offsetDays = 0) => {
  const day = new Date();
  day.setDate(day.getDate() + offsetDays);
  const month = String(day.getMonth() + 1).padStart(2, "0");
  const date = String(day.getDate()).padStart(2, "0");
  return `${day.getFullYear()}-${month}-${date}`;
};
export const newChoice = (correct = false) => ({ _id: crypto.randomUUID(), text: "", correct });
export const newQuestion = (): Question => ({
  _id: crypto.randomUUID(),
  type: "MULTIPLE_CHOICE",
  title: "New Question",
  points: 1,
  question: "",
  choices: [newChoice(true), newChoice(false)],
  correctAnswer: true,
  possibleAnswers: [""],
  caseSensitive: false,
});
