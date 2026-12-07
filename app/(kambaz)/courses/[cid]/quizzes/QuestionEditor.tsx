"use client";
import { useState } from "react";
import { FaTrash } from "react-icons/fa";
import RichTextEditor from "./RichTextEditor";
import { QUESTION_TYPES, newChoice } from "./quizUtils";
import type { Question, QuestionType } from "../../../store/quizzesStore";
const input = "rounded border border-neutral-300 px-2 py-1";
// Edits one question on a local copy; Cancel throws the copy away, Update Question hands it back
export default function QuestionEditor({
  question,
  onSave,
  onCancel,
}: {
  question: Question;
  onSave: (question: Question) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Question>(question);
  const set = (patch: Partial<Question>) => setDraft({ ...draft, ...patch });
  const changeType = (type: QuestionType) => {
    const patch: Partial<Question> = { type };
    if (type === "MULTIPLE_CHOICE" && draft.choices.length === 0) {
      patch.choices = [newChoice(true), newChoice(false)];
    }
    if (type === "FILL_IN_BLANK" && draft.possibleAnswers.length === 0) {
      patch.possibleAnswers = [""];
    }
    set(patch);
  };
  const save = () => {
    const choices =
      draft.type === "MULTIPLE_CHOICE" && !draft.choices.some((c) => c.correct) && draft.choices.length
        ? draft.choices.map((c, i) => ({ ...c, correct: i === 0 }))
        : draft.choices;
    onSave({ ...draft, choices, points: Number(draft.points) || 0 });
  };
  const radioName = `wd-correct-${draft._id}`;
  return (
    <div className="wd-question-editor rounded border border-neutral-300 bg-white p-3">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <input
          className={`${input} min-w-0 flex-1`}
          value={draft.title}
          placeholder="Question title"
          aria-label="Question title"
          onChange={(e) => set({ title: e.target.value })}
        />
        <select
          className={input}
          value={draft.type}
          aria-label="Question type"
          onChange={(e) => changeType(e.target.value as QuestionType)}
        >
          {QUESTION_TYPES.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1 text-sm">
          pts:
          <input
            type="number"
            min={0}
            className={`${input} w-20`}
            value={draft.points}
            onChange={(e) => set({ points: Number(e.target.value) })}
          />
        </label>
      </div>
      <p className="mb-1 text-sm text-neutral-600">
        {draft.type === "MULTIPLE_CHOICE" &&
          "Enter your question and multiple answers, then select the one correct answer."}
        {draft.type === "TRUE_FALSE" &&
          "Enter your question text, then select if True or False is the correct answer."}
        {draft.type === "FILL_IN_BLANK" &&
          "Enter your question text, then define all possible correct answers for the blank."}
      </p>
      <label className="mb-1 block text-sm font-semibold">Question:</label>
      <RichTextEditor
        id={`wd-question-${draft._id}`}
        value={draft.question}
        placeholder="Type the question"
        onChange={(question) => set({ question })}
      />
      <h4 className="mt-3 mb-2 font-semibold">Answers:</h4>
      {draft.type === "MULTIPLE_CHOICE" && (
        <div className="flex flex-col gap-2">
          {draft.choices.map((choice, index) => (
            <div key={choice._id} className="flex items-start gap-2">
              <label className="flex shrink-0 items-center gap-1 pt-1 text-sm">
                <input
                  type="radio"
                  name={radioName}
                  checked={choice.correct}
                  onChange={() =>
                    set({ choices: draft.choices.map((c) => ({ ...c, correct: c._id === choice._id })) })
                  }
                />
                <span className={choice.correct ? "font-semibold text-green-700" : ""}>
                  {choice.correct ? "Correct Answer" : "Possible Answer"}
                </span>
              </label>
              <textarea
                rows={2}
                className={`${input} flex-1`}
                value={choice.text}
                placeholder={`Answer ${index + 1}`}
                onChange={(e) =>
                  set({
                    choices: draft.choices.map((c) =>
                      c._id === choice._id ? { ...c, text: e.target.value } : c,
                    ),
                  })
                }
              />
              <button
                type="button"
                title="Remove answer"
                disabled={draft.choices.length <= 1}
                onClick={() => set({ choices: draft.choices.filter((c) => c._id !== choice._id) })}
                className="pt-2 text-red-600 disabled:opacity-30"
              >
                <FaTrash />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => set({ choices: [...draft.choices, newChoice(false)] })}
            className="self-end text-sm text-red-600"
          >
            + Add Another Answer
          </button>
        </div>
      )}
      {draft.type === "TRUE_FALSE" && (
        <div className="flex flex-col gap-2">
          {[true, false].map((value) => (
            <label key={String(value)} className="flex items-center gap-2">
              <input
                type="radio"
                name={radioName}
                checked={draft.correctAnswer === value}
                onChange={() => set({ correctAnswer: value })}
              />
              <span className={draft.correctAnswer === value ? "font-semibold text-green-700" : ""}>
                {value ? "True" : "False"}
              </span>
            </label>
          ))}
        </div>
      )}
      {draft.type === "FILL_IN_BLANK" && (
        <div className="flex flex-col gap-2">
          {draft.possibleAnswers.map((answer, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className="w-32 shrink-0 text-sm">Possible Answer</span>
              <input
                className={`${input} flex-1`}
                value={answer}
                placeholder="Correct answer"
                onChange={(e) =>
                  set({
                    possibleAnswers: draft.possibleAnswers.map((a, i) => (i === index ? e.target.value : a)),
                  })
                }
              />
              <button
                type="button"
                title="Remove answer"
                disabled={draft.possibleAnswers.length <= 1}
                onClick={() => set({ possibleAnswers: draft.possibleAnswers.filter((_, i) => i !== index) })}
                className="text-red-600 disabled:opacity-30"
              >
                <FaTrash />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => set({ possibleAnswers: [...draft.possibleAnswers, ""] })}
            className="self-end text-sm text-red-600"
          >
            + Add Another Answer
          </button>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={draft.caseSensitive}
              onChange={(e) => set({ caseSensitive: e.target.checked })}
            />
            Case sensitive (unchecked accepts any capitalization)
          </label>
        </div>
      )}
      <div className="mt-4 flex justify-end gap-2 border-t border-neutral-200 pt-3">
        <button type="button" onClick={onCancel} className="rounded bg-neutral-200 px-3 py-1.5 text-sm">
          Cancel
        </button>
        <button type="button" onClick={save} className="rounded bg-red-600 px-3 py-1.5 text-sm text-white">
          Update Question
        </button>
      </div>
    </div>
  );
}
