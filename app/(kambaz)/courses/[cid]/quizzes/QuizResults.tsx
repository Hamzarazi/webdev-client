import { FaCheck, FaTimes } from "react-icons/fa";
import { HtmlView } from "./RichTextEditor";
import type { AnswerValue, Attempt, Question, Quiz } from "../../../store/quizzesStore";
const answerText = (question: Question, answer: AnswerValue) => {
  if (answer === null || answer === undefined || answer === "") return "No answer";
  if (question.type === "MULTIPLE_CHOICE") {
    return question.choices.find((c) => c._id === answer)?.text ?? "No answer";
  }
  if (question.type === "TRUE_FALSE") return answer === true || answer === "true" ? "True" : "False";
  return String(answer);
};
const correctText = (question: Question) => {
  if (question.type === "MULTIPLE_CHOICE") return question.choices.find((c) => c.correct)?.text ?? "";
  if (question.type === "TRUE_FALSE") return question.correctAnswer ? "True" : "False";
  return question.possibleAnswers.join(", ");
};
// Read only results: each answer marked green with a check or red with an X
export default function QuizResults({
  quiz,
  attempt,
  showCorrect,
}: {
  quiz: Quiz;
  attempt: Attempt;
  showCorrect: boolean;
}) {
  return (
    <div id="wd-quiz-results">
      <div className="mb-3 rounded border border-neutral-300 bg-neutral-50 p-3">
        <div className="text-lg font-semibold">
          Score: {attempt.score} out of {attempt.totalPoints}
        </div>
        <div className="text-sm text-neutral-600">
          {attempt.attemptNumber ? `Attempt ${attempt.attemptNumber}, ` : ""}
          submitted {new Date(attempt.submittedAt).toLocaleString("en-US")}
        </div>
      </div>
      <ol className="m-0 flex list-none flex-col gap-3 p-0">
        {quiz.questions.map((question, index) => {
          const graded = attempt.answers.find((a) => a.questionId === question._id);
          const correct = Boolean(graded?.correct);
          return (
            <li
              key={question._id}
              className={`rounded border p-3 ${correct ? "border-green-600 bg-green-50" : "border-red-600 bg-red-50"}`}
            >
              <div className="mb-1 flex items-center justify-between font-semibold">
                <span className="flex items-center gap-2">
                  {correct ? <FaCheck className="text-green-700" /> : <FaTimes className="text-red-700" />}
                  Question {index + 1}: {question.title}
                </span>
                <span className="text-sm">
                  {graded?.pointsEarned ?? 0} / {question.points} pts
                </span>
              </div>
              <HtmlView html={question.question} className="mb-2" />
              <div className={`text-sm ${correct ? "text-green-800" : "text-red-800"}`}>
                Your answer: <strong>{answerText(question, graded?.answer ?? null)}</strong>
              </div>
              {showCorrect && !correct && (
                <div className="text-sm text-green-800">
                  Correct answer: <strong>{correctText(question)}</strong>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
