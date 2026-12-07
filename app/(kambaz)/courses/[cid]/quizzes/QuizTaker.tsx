"use client";
import { useMemo, useState } from "react";
import { HtmlView } from "./RichTextEditor";
import type { AnswerValue, Answers, Question, Quiz } from "../../../store/quizzesStore";
const shuffle = <T,>(items: T[]) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
function QuestionInput({
  question,
  value,
  onChange,
}: {
  question: Question;
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
}) {
  const name = `wd-answer-${question._id}`;
  if (question.type === "MULTIPLE_CHOICE") {
    return (
      <div className="flex flex-col gap-2">
        {question.choices.map((choice) => (
          <label key={choice._id} className="flex cursor-pointer items-center gap-2 rounded border border-neutral-200 p-2 hover:bg-neutral-50">
            <input type="radio" name={name} checked={value === choice._id} onChange={() => onChange(choice._id)} />
            {choice.text}
          </label>
        ))}
      </div>
    );
  }
  if (question.type === "TRUE_FALSE") {
    return (
      <div className="flex flex-col gap-2">
        {[true, false].map((option) => (
          <label key={String(option)} className="flex cursor-pointer items-center gap-2 rounded border border-neutral-200 p-2 hover:bg-neutral-50">
            <input type="radio" name={name} checked={value === option} onChange={() => onChange(option)} />
            {option ? "True" : "False"}
          </label>
        ))}
      </div>
    );
  }
  return (
    <input
      className="w-full max-w-md rounded border border-neutral-300 px-2 py-1"
      placeholder="Type your answer"
      aria-label="Your answer"
      value={typeof value === "string" ? value : ""}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
// Shows the quiz the way a student sees it and collects the answers
export default function QuizTaker({
  quiz,
  submitting,
  onSubmit,
}: {
  quiz: Quiz;
  submitting: boolean;
  onSubmit: (answers: Answers) => void;
}) {
  // Shuffle the choices once when the quiz opens, if the quiz asks for it
  const questions = useMemo(
    () =>
      quiz.questions.map((q) =>
        quiz.shuffleAnswers && q.type === "MULTIPLE_CHOICE" ? { ...q, choices: shuffle(q.choices) } : q,
      ),
    [quiz],
  );
  const [answers, setAnswers] = useState<Answers>({});
  const [current, setCurrent] = useState(0);
  const answered = questions.filter((q) => answers[q._id] !== undefined && answers[q._id] !== "").length;
  const visible = quiz.oneQuestionAtATime ? questions.slice(current, current + 1) : questions;
  const indexOf = (q: Question) => questions.findIndex((x) => x._id === q._id);
  if (questions.length === 0) {
    return <p className="text-neutral-600">This quiz has no questions yet.</p>;
  }
  return (
    <div id="wd-quiz-taker" className="flex gap-6">
      <div className="min-w-0 flex-1">
        {visible.map((question) => (
          <div key={question._id} className="mb-4 rounded border border-neutral-300 bg-white">
            <div className="flex justify-between border-b border-neutral-200 bg-neutral-100 px-3 py-2 font-semibold">
              <span>Question {indexOf(question) + 1}</span>
              <span className="text-sm font-normal">{question.points} pts</span>
            </div>
            <div className="p-3">
              <HtmlView html={question.question} className="mb-3" />
              <QuestionInput
                question={question}
                value={answers[question._id] ?? null}
                onChange={(value) => setAnswers({ ...answers, [question._id]: value })}
              />
            </div>
          </div>
        ))}
        {quiz.oneQuestionAtATime && (
          <div className="mb-4 flex justify-between">
            <button
              type="button"
              disabled={current === 0}
              onClick={() => setCurrent(current - 1)}
              className="rounded bg-neutral-200 px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={current === questions.length - 1}
              onClick={() => setCurrent(current + 1)}
              className="rounded bg-neutral-200 px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
        <div className="flex items-center justify-end gap-3 border-t border-neutral-200 pt-3">
          <span className="text-sm text-neutral-600">
            {answered} of {questions.length} answered
          </span>
          <button
            type="button"
            id="wd-submit-quiz"
            disabled={submitting}
            onClick={() => onSubmit(answers)}
            className="rounded bg-red-600 px-4 py-1.5 text-white disabled:opacity-50"
          >
            Submit Quiz
          </button>
        </div>
      </div>
      {quiz.oneQuestionAtATime && (
        <div className="hidden w-40 shrink-0 md:block">
          <h4 className="mb-2 font-semibold">Questions</h4>
          <ul className="m-0 list-none p-0">
            {questions.map((q, i) => (
              <li key={q._id}>
                <button
                  type="button"
                  onClick={() => setCurrent(i)}
                  className={`py-0.5 text-sm ${i === current ? "font-bold text-red-600" : "text-blue-700"}`}
                >
                  Question {i + 1} {answers[q._id] !== undefined && answers[q._id] !== "" ? "✓" : ""}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
