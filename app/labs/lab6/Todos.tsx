"use client";
import { useEffect, useState } from "react";
import { FaTrash } from "react-icons/fa";
import * as client from "./client";
export default function Todos() {
  const [todos, setTodos] = useState<client.LabTodo[]>([]);
  const [title, setTitle] = useState("Learn Mongoose");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const run = async (action: () => Promise<void>) => {
    try {
      await action();
      setError("");
    } catch {
      setError("Unable to reach the server");
    }
  };
  const findAll = () => run(async () => setTodos(await client.findAllTodos()));
  const findCompleted = () => run(async () => setTodos(await client.findCompletedTodos()));
  const createTodo = () =>
    run(async () => {
      const todo = await client.createTodo({ title, completed: false });
      setTodos([...todos, todo]);
    });
  const updateTodo = (todo: client.LabTodo) =>
    run(async () => {
      const saved = await client.updateTodo(todo);
      setTodos(todos.map((t) => (t._id === saved._id ? saved : t)));
    });
  const deleteTodo = (todoId: string) =>
    run(async () => {
      await client.deleteTodo(todoId);
      setTodos(todos.filter((t) => t._id !== todoId));
    });
  useEffect(() => {
    client
      .findAllTodos()
      .then(setTodos)
      .catch(() => setError("Unable to reach the server"));
  }, []);
  return (
    <div id="wd-lab6-todos" className="mb-6">
      <h3 className="text-xl font-semibold">Todos (Mongoose CRUD)</h3>
      <p className="my-2">
        Documents in the{" "}
        <a
          id="wd-lab6-todos-link"
          href={`${client.LAB6_API}/todos`}
          className="text-blue-700 underline"
          target="_blank"
          rel="noreferrer"
        >
          todos
        </a>{" "}
        collection.
      </p>
      <div className="mb-2 flex flex-wrap gap-2">
        <button
          type="button"
          id="wd-lab6-find-all"
          onClick={() => void findAll()}
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
        >
          Find all
        </button>
        <button
          type="button"
          id="wd-lab6-find-completed"
          onClick={() => void findCompleted()}
          className="rounded bg-yellow-400 px-3 py-1.5 text-sm"
        >
          Find completed
        </button>
        <input
          id="wd-lab6-todo-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded border border-neutral-300 px-2 py-1"
        />
        <button
          type="button"
          id="wd-lab6-create-todo"
          onClick={() => void createTodo()}
          className="rounded bg-green-600 px-3 py-1.5 text-sm text-white"
        >
          Create
        </button>
      </div>
      {error && <p className="mb-2 rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>}
      <ul className="m-0 max-w-lg list-none p-0">
        {todos.map((todo) => (
          <li
            key={todo._id}
            className="mb-1 flex items-center justify-between rounded border border-neutral-200 px-3 py-1"
          >
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={(e) => void updateTodo({ ...todo, completed: e.target.checked })}
              />
              {editingId === todo._id ? (
                <input
                  defaultValue={todo.title}
                  className="rounded border border-neutral-300 px-2 py-0.5"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      void updateTodo({ ...todo, title: e.currentTarget.value });
                      setEditingId(null);
                    }
                  }}
                />
              ) : (
                <span
                  onClick={() => setEditingId(todo._id)}
                  className={`cursor-pointer ${todo.completed ? "line-through" : ""}`}
                  title="Click to rename, Enter to save"
                >
                  {todo.title}
                </span>
              )}
            </label>
            <FaTrash
              onClick={() => void deleteTodo(todo._id)}
              className="cursor-pointer text-red-600"
              title="Delete todo"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
