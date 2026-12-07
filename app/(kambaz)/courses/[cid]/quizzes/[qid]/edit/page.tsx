"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { FaPlus } from "react-icons/fa";
import { useAccountContext } from "../../../../../account/AccountContext";
import { useQuizzesStore, type Question, type Quiz } from "../../../../../store/quizzesStore";
import * as client from "../../client";
import RichTextEditor from "../../RichTextEditor";
import QuestionEditor from "../../QuestionEditor";
import QuestionPreview from "../../QuestionPreview";
import {
  ASSIGNMENT_GROUPS,
  QUIZ_TYPES,
  SHOW_CORRECT_ANSWERS,
  isFacultyRole,
  newQuestion,
  totalPoints,
} from "../../quizUtils";
const input = "w-full rounded border border-neutral-300 px-2 py-1.5";
const row = "grid grid-cols-1 items-start gap-2 sm:grid-cols-[180px_minmax(0,1fr)]";
const rowLabel = "pt-1.5 font-semibold sm:text-right";
function QuizEditor() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const router = useRouter();
  const tab = useSearchParams().get("tab") === "questions" ? "questions" : "details";
  const { currentUser } = useAccountContext();
  const updateQuizInStore = useQuizzesStore((state) => state.updateQuiz);
  const [draft, setDraft] = useState<Quiz | null>(null);
  const [editing, setEditing] = useState<string[]>([]);
  const [unsaved, setUnsaved] = useState<string[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    client
      .findQuizById(quizId)
      .then(setDraft)
      .catch(() => setError("Quiz not found"));
  }, [quizId]);
  if (!isFacultyRole(currentUser?.role)) {
    return <p className="rounded bg-neutral-100 px-3 py-2">Only faculty can edit quizzes.</p>;
  }
  if (error) return <p className="rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>;
  if (!draft) return <p>Loading…</p>;
  const set = (patch: Partial<Quiz>) => setDraft({ ...draft, ...patch });
  const list = `/courses/${courseId}/quizzes`;
  const save = async (publish: boolean) => {
    try {
      const saved = await client.updateQuiz(publish ? { ...draft, published: true } : draft);
      updateQuizInStore(saved);
      router.push(publish ? list : `${list}/${quizId}`);
    } catch (e) {
      setError(client.errorMessage(e, "Unable to save the quiz"));
    }
  };
  // Question edits stay in the draft until the quiz is saved
  const addQuestion = () => {
    const question = newQuestion();
    set({ questions: [...draft.questions, question] });
    setEditing([...editing, question._id]);
    setUnsaved([...unsaved, question._id]);
  };
  const saveQuestion = (question: Question) => {
    set({ questions: draft.questions.map((q) => (q._id === question._id ? question : q)) });
    setEditing(editing.filter((id) => id !== question._id));
    setUnsaved(unsaved.filter((id) => id !== question._id));
  };
  const cancelQuestion = (questionId: string) => {
    if (unsaved.includes(questionId)) {
      set({ questions: draft.questions.filter((q) => q._id !== questionId) });
      setUnsaved(unsaved.filter((id) => id !== questionId));
    }
    setEditing(editing.filter((id) => id !== questionId));
  };
  const deleteQuestion = (questionId: string) =>
    set({ questions: draft.questions.filter((q) => q._id !== questionId) });
  const tabClass = (name: string) =>
    `px-4 py-2 no-underline ${tab === name ? "border border-b-white border-neutral-300 bg-white font-semibold text-neutral-900" : "text-red-600"}`;
  return (
    <div id="wd-quiz-editor" className="max-w-4xl">
      <div className="mb-2 flex justify-end gap-4 text-sm">
        <span>Points {totalPoints(draft)}</span>
        <span>{draft.published ? "✅ Published" : "🚫 Not Published"}</span>
      </div>
      <div className="-mb-px flex">
        <Link href="?tab=details" id="wd-quiz-details-tab" className={tabClass("details")}>
          Details
        </Link>
        <Link href="?tab=questions" id="wd-quiz-questions-tab" className={tabClass("questions")}>
          Questions
        </Link>
      </div>
      <div className="border-t border-neutral-300 pt-4">
        {tab === "details" ? (
          <div className="flex flex-col gap-4">
            <input
              id="wd-quiz-title"
              className={input}
              value={draft.title}
              placeholder="Quiz title"
              aria-label="Quiz title"
              onChange={(e) => set({ title: e.target.value })}
            />
            <div>
              <label htmlFor="wd-quiz-description" className="mb-1 block">
                Quiz Instructions:
              </label>
              <RichTextEditor
                id="wd-quiz-description"
                value={draft.description}
                placeholder="Describe the quiz"
                onChange={(description) => set({ description })}
              />
            </div>
            <div className={row}>
              <label htmlFor="wd-quiz-type" className={rowLabel}>Quiz Type</label>
              <select id="wd-quiz-type" className={input} value={draft.quizType} onChange={(e) => set({ quizType: e.target.value })}>
                {QUIZ_TYPES.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
              </select>
            </div>
            <div className={row}>
              <span className={rowLabel}>Points</span>
              <span className="pt-1.5">{totalPoints(draft)} (sum of the question points)</span>
            </div>
            <div className={row}>
              <label htmlFor="wd-quiz-group" className={rowLabel}>Assignment Group</label>
              <select id="wd-quiz-group" className={input} value={draft.assignmentGroup} onChange={(e) => set({ assignmentGroup: e.target.value })}>
                {ASSIGNMENT_GROUPS.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
              </select>
            </div>
            <div className={row}>
              <span className={rowLabel}>Options</span>
              <div className="flex flex-col gap-2 rounded border border-neutral-300 p-3">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={draft.shuffleAnswers} onChange={(e) => set({ shuffleAnswers: e.target.checked })} />
                  Shuffle Answers
                </label>
                <label className="flex items-center gap-2">
                  Time Limit
                  <input
                    type="number"
                    min={1}
                    className="w-20 rounded border border-neutral-300 px-2 py-1"
                    value={draft.timeLimit}
                    onChange={(e) => set({ timeLimit: Number(e.target.value) })}
                  />
                  Minutes
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={draft.multipleAttempts} onChange={(e) => set({ multipleAttempts: e.target.checked })} />
                  Allow Multiple Attempts
                </label>
                {draft.multipleAttempts && (
                  <label className="ms-6 flex items-center gap-2">
                    How Many Attempts
                    <input
                      type="number"
                      min={1}
                      className="w-20 rounded border border-neutral-300 px-2 py-1"
                      value={draft.howManyAttempts}
                      onChange={(e) => set({ howManyAttempts: Number(e.target.value) })}
                    />
                  </label>
                )}
                <label className="flex items-center gap-2">
                  Show Correct Answers
                  <select
                    className="rounded border border-neutral-300 px-2 py-1"
                    value={draft.showCorrectAnswers}
                    onChange={(e) => set({ showCorrectAnswers: e.target.value })}
                  >
                    {SHOW_CORRECT_ANSWERS.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                  </select>
                </label>
                <label className="flex items-center gap-2">
                  Access Code
                  <input
                    className="rounded border border-neutral-300 px-2 py-1"
                    value={draft.accessCode}
                    placeholder="Leave blank for none"
                    onChange={(e) => set({ accessCode: e.target.value })}
                  />
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={draft.oneQuestionAtATime} onChange={(e) => set({ oneQuestionAtATime: e.target.checked })} />
                  One Question at a Time
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={draft.webcamRequired} onChange={(e) => set({ webcamRequired: e.target.checked })} />
                  Webcam Required
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={draft.lockQuestionsAfterAnswering}
                    onChange={(e) => set({ lockQuestionsAfterAnswering: e.target.checked })}
                  />
                  Lock Questions After Answering
                </label>
              </div>
            </div>
            <div className={row}>
              <span className={rowLabel}>Assign</span>
              <div className="flex flex-col gap-3 rounded border border-neutral-300 p-3">
                <label className="flex flex-col gap-1">
                  <span className="font-semibold">Due</span>
                  <input type="date" className={input} value={draft.dueDate ?? ""} onChange={(e) => set({ dueDate: e.target.value })} />
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1">
                    <span className="font-semibold">Available from</span>
                    <input type="date" className={input} value={draft.availableDate ?? ""} onChange={(e) => set({ availableDate: e.target.value })} />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-semibold">Until</span>
                    <input type="date" className={input} value={draft.untilDate ?? ""} onChange={(e) => set({ untilDate: e.target.value })} />
                  </label>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div id="wd-quiz-questions" className="flex flex-col gap-3">
            {draft.questions.length === 0 && (
              <p className="text-neutral-600">No questions yet. Click + New Question to add one.</p>
            )}
            {draft.questions.map((question) =>
              editing.includes(question._id) ? (
                <QuestionEditor
                  key={question._id}
                  question={question}
                  onSave={saveQuestion}
                  onCancel={() => cancelQuestion(question._id)}
                />
              ) : (
                <QuestionPreview
                  key={question._id}
                  question={question}
                  onEdit={() => setEditing([...editing, question._id])}
                  onDelete={() => deleteQuestion(question._id)}
                />
              ),
            )}
            <button
              type="button"
              id="wd-new-question"
              onClick={addQuestion}
              className="inline-flex items-center gap-1 self-center rounded bg-neutral-200 px-4 py-1.5"
            >
              <FaPlus /> New Question
            </button>
            <p className="text-center text-sm text-neutral-500">Question changes are stored when you click Save.</p>
          </div>
        )}
      </div>
      {error && <p className="mt-3 rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>}
      <div className="mt-6 flex justify-end gap-2 border-t border-neutral-300 pt-3">
        <button type="button" id="wd-quiz-cancel" onClick={() => router.push(list)} className="rounded bg-neutral-200 px-4 py-1.5">
          Cancel
        </button>
        <button type="button" id="wd-quiz-save-publish" onClick={() => save(true)} className="rounded bg-neutral-200 px-4 py-1.5">
          Save &amp; Publish
        </button>
        <button type="button" id="wd-quiz-save" onClick={() => save(false)} className="rounded bg-red-600 px-4 py-1.5 text-white">
          Save
        </button>
      </div>
    </div>
  );
}
export default function QuizEditorPage() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <QuizEditor />
    </Suspense>
  );
}
