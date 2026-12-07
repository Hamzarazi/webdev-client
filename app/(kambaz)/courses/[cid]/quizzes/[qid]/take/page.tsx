"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAccountContext } from "../../../../../account/AccountContext";
import type { Answers, Attempt, Quiz } from "../../../../../store/quizzesStore";
import * as client from "../../client";
import QuizTaker from "../../QuizTaker";
import QuizResults from "../../QuizResults";
import { isPastDue } from "../../quizUtils";
export default function TakeQuiz() {
  const { cid, qid } = useParams();
  const quizId = String(qid);
  const details = `/courses/${String(cid)}/quizzes/${quizId}`;
  const { currentUser } = useAccountContext();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [latest, setLatest] = useState<client.LatestAttempt | null>(null);
  const [accessCode, setAccessCode] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [result, setResult] = useState<Attempt | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    client.findQuizById(quizId).then(setQuiz).catch(() => setError("Quiz not found"));
    client.findLatestAttempt(quizId).then(setLatest).catch(() => setLatest(null));
  }, [quizId]);
  if (!currentUser) return <p className="rounded bg-neutral-100 px-3 py-2">Sign in to take this quiz.</p>;
  if (error && !quiz) return <p className="rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>;
  if (!quiz || !latest) return <p>Loading…</p>;
  const submit = async (answers: Answers) => {
    setSubmitting(true);
    try {
      setResult(await client.submitAttempt(quizId, answers, accessCode));
      setError("");
    } catch (e) {
      setError(client.errorMessage(e, "Unable to submit the quiz"));
    } finally {
      setSubmitting(false);
    }
  };
  if (result) {
    const showCorrect =
      quiz.showCorrectAnswers === "IMMEDIATELY" ||
      (quiz.showCorrectAnswers === "AFTER_DUE_DATE" && isPastDue(quiz));
    return (
      <div className="max-w-3xl">
        <h1 className="mb-3 text-2xl font-semibold">{quiz.title}: Results</h1>
        <QuizResults quiz={quiz} attempt={result} showCorrect={showCorrect} />
        <Link href={details} className="mt-4 inline-block text-blue-700">
          Back to the quiz
        </Link>
      </div>
    );
  }
  if (latest.attemptsUsed >= latest.attemptsAllowed) {
    return (
      <p className="rounded bg-neutral-100 px-3 py-2">
        You have used all {latest.attemptsAllowed} attempts. <Link href={details} className="text-blue-700">View your last attempt</Link>
      </p>
    );
  }
  if (quiz.accessCode && !unlocked) {
    return (
      <div className="max-w-sm">
        <h1 className="mb-3 text-2xl font-semibold">{quiz.title}</h1>
        <label htmlFor="wd-access-code" className="mb-1 block">This quiz requires an access code</label>
        <input
          id="wd-access-code"
          className="mb-2 w-full rounded border border-neutral-300 px-2 py-1.5"
          placeholder="Access code"
          value={accessCode}
          onChange={(e) => setAccessCode(e.target.value)}
        />
        <button
          type="button"
          onClick={() => (accessCode === quiz.accessCode ? setUnlocked(true) : setError("Incorrect access code"))}
          className="rounded bg-red-600 px-4 py-1.5 text-white"
        >
          Begin
        </button>
        {error && <p className="mt-2 text-red-700">{error}</p>}
      </div>
    );
  }
  return (
    <div className="max-w-4xl">
      <h1 className="mb-1 text-2xl font-semibold">{quiz.title}</h1>
      <p className="mb-4 text-sm text-neutral-600">
        Attempt {latest.attemptsUsed + 1} of {latest.attemptsAllowed} | Time Limit {quiz.timeLimit} Minutes
      </p>
      {error && <p className="mb-3 rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>}
      <QuizTaker quiz={quiz} submitting={submitting} onSubmit={submit} />
    </div>
  );
}
