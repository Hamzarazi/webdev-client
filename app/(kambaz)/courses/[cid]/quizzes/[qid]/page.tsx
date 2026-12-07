"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import { useAccountContext } from "../../../../account/AccountContext";
import type { Quiz } from "../../../../store/quizzesStore";
import * as client from "../client";
import { HtmlView } from "../RichTextEditor";
import QuizResults from "../QuizResults";
import {
  ASSIGNMENT_GROUPS,
  QUIZ_TYPES,
  SHOW_CORRECT_ANSWERS,
  availability,
  formatDate,
  isFacultyRole,
  isPastDue,
  label,
  totalPoints,
  yesNo,
} from "../quizUtils";
export default function QuizDetails() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const { currentUser } = useAccountContext();
  const isFaculty = isFacultyRole(currentUser?.role);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [latest, setLatest] = useState<client.LatestAttempt | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    client
      .findQuizById(quizId)
      .then(setQuiz)
      .catch(() => setError("Quiz not found"));
    if (currentUser && !isFacultyRole(currentUser.role)) {
      client
        .findLatestAttempt(quizId)
        .then(setLatest)
        .catch(() => setLatest(null));
    }
  }, [quizId, currentUser]);
  if (error) return <p className="rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>;
  if (!quiz) return <p>Loading…</p>;
  const base = `/courses/${courseId}/quizzes/${quizId}`;
  if (isFaculty) {
    const rows: [string, string][] = [
      ["Quiz Type", label(QUIZ_TYPES, quiz.quizType)],
      ["Points", String(totalPoints(quiz))],
      ["Assignment Group", label(ASSIGNMENT_GROUPS, quiz.assignmentGroup)],
      ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
      ["Time Limit", `${quiz.timeLimit} Minutes`],
      ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
      ["How Many Attempts", String(quiz.multipleAttempts ? quiz.howManyAttempts : 1)],
      ["Show Correct Answers", label(SHOW_CORRECT_ANSWERS, quiz.showCorrectAnswers)],
      ["Access Code", quiz.accessCode || "None"],
      ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
      ["Webcam Required", yesNo(quiz.webcamRequired)],
      ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
    ];
    return (
      <div id="wd-quiz-details" className="max-w-3xl">
        <div className="mb-4 flex flex-wrap justify-center gap-2 border-b border-neutral-300 pb-3">
          <span className={`rounded px-3 py-1.5 text-sm ${quiz.published ? "bg-green-100 text-green-800" : "bg-neutral-100 text-neutral-700"}`}>
            {quiz.published ? "✅ Published" : "🚫 Unpublished"}
          </span>
          <Link href={`${base}/preview`} id="wd-quiz-preview" className="rounded bg-neutral-200 px-3 py-1.5 text-sm no-underline">
            Preview
          </Link>
          <Link href={`${base}/edit`} id="wd-quiz-edit" className="inline-flex items-center gap-1 rounded bg-neutral-200 px-3 py-1.5 text-sm no-underline">
            <FaPencilAlt /> Edit
          </Link>
        </div>
        <h1 className="mb-4 text-2xl font-semibold">{quiz.title}</h1>
        <dl className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-6 gap-y-2">
          {rows.map(([name, value]) => (
            <div key={name} className="contents">
              <dt className="text-right font-semibold">{name}</dt>
              <dd className="m-0">{value}</dd>
            </div>
          ))}
        </dl>
        <table className="mt-6 w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-300">
              <th className="p-2">Due</th>
              <th className="p-2">For</th>
              <th className="p-2">Available from</th>
              <th className="p-2">Until</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="p-2">{formatDate(quiz.dueDate)}</td>
              <td className="p-2">Everyone</td>
              <td className="p-2">{formatDate(quiz.availableDate)}</td>
              <td className="p-2">{formatDate(quiz.untilDate)}</td>
            </tr>
          </tbody>
        </table>
        {quiz.description && (
          <>
            <h3 className="mt-6 mb-2 font-semibold">Description</h3>
            <HtmlView html={quiz.description} />
          </>
        )}
      </div>
    );
  }
  // Student view: summary, start button, and the last attempt
  const status = availability(quiz);
  const used = latest?.attemptsUsed ?? 0;
  const allowed = latest?.attemptsAllowed ?? (quiz.multipleAttempts ? quiz.howManyAttempts : 1);
  const canStart = Boolean(currentUser) && status === "Available" && used < allowed;
  const showCorrect =
    quiz.showCorrectAnswers === "IMMEDIATELY" ||
    (quiz.showCorrectAnswers === "AFTER_DUE_DATE" && isPastDue(quiz));
  return (
    <div id="wd-quiz-details" className="max-w-3xl">
      <h1 className="mb-2 text-2xl font-semibold">{quiz.title}</h1>
      <div className="mb-3 flex flex-wrap gap-x-6 gap-y-1 border-b border-neutral-300 pb-3 text-sm">
        <span><strong>Due</strong> {formatDate(quiz.dueDate)}</span>
        <span><strong>Points</strong> {totalPoints(quiz)}</span>
        <span><strong>Questions</strong> {quiz.questions.length}</span>
        <span><strong>Time Limit</strong> {quiz.timeLimit} Minutes</span>
        <span><strong>Attempts</strong> {used} of {allowed} used</span>
        <span><strong>Status</strong> {status}</span>
      </div>
      <HtmlView html={quiz.description} className="mb-4" />
      {canStart ? (
        <Link href={`${base}/take`} id="wd-start-quiz" className="inline-block rounded bg-red-600 px-4 py-2 text-white no-underline">
          {used > 0 ? "Retake the Quiz" : "Take the Quiz"}
        </Link>
      ) : (
        <p className="rounded bg-neutral-100 px-3 py-2 text-sm text-neutral-700">
          {!currentUser
            ? "Sign in to take this quiz."
            : used >= allowed
              ? "You have used all your attempts for this quiz."
              : `This quiz is ${status.toLowerCase()}.`}
        </p>
      )}
      {latest?.attempt && (
        <div className="mt-6">
          <h3 className="mb-2 text-lg font-semibold">Your last attempt</h3>
          <QuizResults quiz={quiz} attempt={latest.attempt} showCorrect={showCorrect} />
        </div>
      )}
    </div>
  );
}
