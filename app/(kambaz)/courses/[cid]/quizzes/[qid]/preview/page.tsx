"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import { useAccountContext } from "../../../../../account/AccountContext";
import type { Answers, Attempt, Quiz } from "../../../../../store/quizzesStore";
import * as client from "../../client";
import QuizTaker from "../../QuizTaker";
import QuizResults from "../../QuizResults";
import { isFacultyRole } from "../../quizUtils";
// Faculty take the quiz as a student would; the answers are scored but never saved
export default function PreviewQuiz() {
  const { cid, qid } = useParams();
  const quizId = String(qid);
  const editQuestions = `/courses/${String(cid)}/quizzes/${quizId}/edit?tab=questions`;
  const { currentUser } = useAccountContext();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [result, setResult] = useState<Attempt | null>(null);
  const [round, setRound] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    client.findQuizById(quizId).then(setQuiz).catch(() => setError("Quiz not found"));
  }, [quizId]);
  if (!isFacultyRole(currentUser?.role)) {
    return <p className="rounded bg-neutral-100 px-3 py-2">Only faculty can preview quizzes.</p>;
  }
  if (error && !quiz) return <p className="rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>;
  if (!quiz) return <p>Loading…</p>;
  const submit = async (answers: Answers) => {
    setSubmitting(true);
    try {
      setResult(await client.previewQuiz(quizId, answers));
    } catch (e) {
      setError(client.errorMessage(e, "Unable to score the preview"));
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="max-w-4xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">{quiz.title}</h1>
        <Link href={editQuestions} id="wd-preview-edit-quiz" className="inline-flex items-center gap-1 rounded bg-neutral-200 px-3 py-1.5 text-sm no-underline">
          <FaPencilAlt /> Edit Quiz
        </Link>
      </div>
      <p className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-800">
        This is a preview of the quiz as students see it. Your answers are scored but not saved.
      </p>
      {result ? (
        <>
          <QuizResults quiz={quiz} attempt={result} showCorrect />
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setRound(round + 1);
            }}
            className="mt-4 rounded bg-neutral-200 px-4 py-1.5"
          >
            Preview Again
          </button>
        </>
      ) : (
        <QuizTaker key={round} quiz={quiz} submitting={submitting} onSubmit={submit} />
      )}
    </div>
  );
}
