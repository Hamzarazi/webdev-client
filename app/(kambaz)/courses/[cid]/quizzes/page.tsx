"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaPlus } from "react-icons/fa";
import { IoEllipsisVertical, IoRocketOutline } from "react-icons/io5";
import { useAccountContext } from "../../../account/AccountContext";
import { useQuizzesStore, type Attempt, type Quiz } from "../../../store/quizzesStore";
import * as client from "./client";
import { availability, formatDate, isFacultyRole, isoDay, totalPoints } from "./quizUtils";
type SortKey = "name" | "due" | "available";
const SORTERS: Record<SortKey, (a: Quiz, b: Quiz) => number> = {
  name: (a, b) => a.title.localeCompare(b.title),
  due: (a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""),
  available: (a, b) => (a.availableDate ?? "").localeCompare(b.availableDate ?? ""),
};
export default function Quizzes() {
  const { cid } = useParams();
  const courseId = String(cid);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = isFacultyRole(currentUser?.role);
  const allQuizzes = useQuizzesStore((state) => state.quizzes);
  const setQuizzes = useQuizzesStore((state) => state.setQuizzes);
  const addQuiz = useQuizzesStore((state) => state.addQuiz);
  const updateQuiz = useQuizzesStore((state) => state.updateQuiz);
  const deleteQuiz = useQuizzesStore((state) => state.deleteQuiz);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => {
    client
      .findQuizzesForCourse(courseId)
      .then(setQuizzes)
      .catch(() => setQuizzes([]));
    if (currentUser && !isFacultyRole(currentUser.role)) {
      client
        .findLatestAttemptsForCourse(courseId)
        .then(setAttempts)
        .catch(() => setAttempts([]));
    }
  }, [courseId, currentUser, setQuizzes]);
  const quizzes = allQuizzes.filter(
    (q) =>
      q.course === courseId &&
      (isFaculty || q.published) &&
      q.title.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const sorted = sortKey ? [...quizzes].sort(SORTERS[sortKey]) : quizzes;
  const createQuiz = async () => {
    try {
      const quiz = await client.createQuizForCourse(courseId, {
        title: "New Quiz",
        availableDate: isoDay(0),
        dueDate: isoDay(7),
        untilDate: isoDay(7),
      });
      addQuiz(quiz);
      router.push(`/courses/${courseId}/quizzes/${quiz._id}/edit`);
    } catch (e) {
      setError(client.errorMessage(e, "Unable to create the quiz"));
    }
  };
  const togglePublish = async (quiz: Quiz) => {
    setMenuFor(null);
    updateQuiz(await client.updateQuiz({ _id: quiz._id, published: !quiz.published }));
  };
  const removeQuiz = async (quiz: Quiz) => {
    setMenuFor(null);
    if (!window.confirm(`Delete "${quiz.title}"?`)) return;
    await client.deleteQuiz(quiz._id);
    deleteQuiz(quiz._id);
  };
  const sortBy = (key: SortKey) => {
    setSortKey(key);
    setMenuFor(null);
  };
  const menuItem = "block w-full px-3 py-1.5 text-left text-sm hover:bg-neutral-100";
  return (
    <div id="wd-quizzes">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <input
          placeholder="Search for Quiz"
          aria-label="Search for Quiz"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded border border-neutral-300 px-3 py-1.5 text-sm"
        />
        {isFaculty && (
          <button
            id="wd-add-quiz"
            type="button"
            onClick={createQuiz}
            className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            <FaPlus /> Quiz
          </button>
        )}
      </div>
      {error && <p className="mb-3 rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>}
      <h3 className="mb-0 flex items-center justify-between rounded-t bg-neutral-200 p-3 text-lg font-semibold">
        <span>Assignment Quizzes</span>
        {sortKey && <span className="text-sm font-normal">Sorted by {sortKey === "name" ? "name" : `${sortKey} date`}</span>}
      </h3>
      {sorted.length === 0 ? (
        <p id="wd-quizzes-empty" className="rounded-b border border-neutral-300 p-4 text-neutral-600">
          {search.trim()
            ? `No quizzes match "${search.trim()}".`
            : isFaculty
              ? "No quizzes yet. Click the + Quiz button to add your first quiz."
              : "No quizzes are available in this course yet."}
        </p>
      ) : (
        <ul id="wd-quiz-list" className="m-0 list-none rounded-b border border-neutral-300 p-0">
          {sorted.map((quiz) => {
            const attempt = attempts.find((a) => a.quiz === quiz._id);
            return (
              <li
                key={quiz._id}
                className="wd-quiz flex items-start gap-3 border-b border-neutral-200 border-l-[3px] border-l-green-600 bg-white p-3 last:border-b-0"
              >
                <IoRocketOutline className="mt-1 shrink-0 text-xl text-green-700" />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/courses/${courseId}/quizzes/${quiz._id}`}
                    className="wd-quiz-title font-semibold text-neutral-900 no-underline hover:underline"
                  >
                    {quiz.title}
                  </Link>
                  <div className="mt-1 text-sm text-neutral-600">
                    <strong>{availability(quiz)}</strong> | Due {formatDate(quiz.dueDate)} |{" "}
                    {totalPoints(quiz)} pts | {quiz.questions.length} Questions
                    {attempt && (
                      <>
                        {" "}| Score {attempt.score}/{attempt.totalPoints}
                      </>
                    )}
                  </div>
                </div>
                {isFaculty && (
                  <span className="relative flex items-center gap-3">
                    <button
                      type="button"
                      className="wd-publish-toggle text-lg"
                      title={quiz.published ? "Published. Click to unpublish" : "Unpublished. Click to publish"}
                      onClick={() => togglePublish(quiz)}
                    >
                      {quiz.published ? "✅" : "🚫"}
                    </button>
                    <button
                      type="button"
                      className="wd-quiz-menu text-xl"
                      title="Quiz options"
                      onClick={() => setMenuFor(menuFor === quiz._id ? null : quiz._id)}
                    >
                      <IoEllipsisVertical />
                    </button>
                    {menuFor === quiz._id && (
                      <div className="absolute top-8 right-0 z-10 w-48 rounded border border-neutral-300 bg-white py-1 shadow">
                        <button type="button" className={menuItem} onClick={() => router.push(`/courses/${courseId}/quizzes/${quiz._id}`)}>
                          Edit
                        </button>
                        <button type="button" className={menuItem} onClick={() => removeQuiz(quiz)}>
                          Delete
                        </button>
                        <button type="button" className={menuItem} onClick={() => togglePublish(quiz)}>
                          {quiz.published ? "Unpublish" : "Publish"}
                        </button>
                        <div className="border-t border-neutral-200" />
                        <button type="button" className={menuItem} onClick={() => sortBy("name")}>
                          Sort by name
                        </button>
                        <button type="button" className={menuItem} onClick={() => sortBy("due")}>
                          Sort by due date
                        </button>
                        <button type="button" className={menuItem} onClick={() => sortBy("available")}>
                          Sort by available date
                        </button>
                      </div>
                    )}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
