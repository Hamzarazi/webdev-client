import { FaCheck, FaPencilAlt, FaTrash } from "react-icons/fa";
import { HtmlView } from "./RichTextEditor";
import { QUESTION_TYPES, label } from "./quizUtils";
import type { Question } from "../../../store/quizzesStore";
// Read only view of a question inside the Questions editor, with Edit and Delete
export default function QuestionPreview({
  question,
  onEdit,
  onDelete,
}: {
  question: Question;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="wd-question-preview rounded border border-neutral-300 bg-white">
      <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-100 px-3 py-2">
        <span className="font-semibold">
          {question.title}{" "}
          <span className="text-sm font-normal text-neutral-500">
            ({label(QUESTION_TYPES, question.type)})
          </span>
        </span>
        <span className="flex items-center gap-3 text-sm">
          {question.points} pts
          <FaPencilAlt className="cursor-pointer text-blue-600" title="Edit question" onClick={onEdit} />
          <FaTrash className="cursor-pointer text-red-600" title="Delete question" onClick={onDelete} />
        </span>
      </div>
      <div className="p-3">
        <HtmlView html={question.question} className="mb-2" />
        <ul className="m-0 list-none p-0 text-sm">
          {question.type === "MULTIPLE_CHOICE" &&
            question.choices.map((choice) => (
              <li key={choice._id} className={`flex items-center gap-2 py-0.5 ${choice.correct ? "font-semibold text-green-700" : ""}`}>
                {choice.correct ? <FaCheck /> : <span className="inline-block w-3.5" />}
                {choice.text || <em className="text-neutral-400">empty answer</em>}
              </li>
            ))}
          {question.type === "TRUE_FALSE" && (
            <li className="flex items-center gap-2 font-semibold text-green-700">
              <FaCheck /> {question.correctAnswer ? "True" : "False"}
            </li>
          )}
          {question.type === "FILL_IN_BLANK" &&
            question.possibleAnswers.map((answer, i) => (
              <li key={i} className="flex items-center gap-2 font-semibold text-green-700">
                <FaCheck /> {answer}
              </li>
            ))}
        </ul>
      </div>
    </div>
  );
}
