import axios from "axios";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
export const LAB6_API = `${HTTP_SERVER}/lab6`;
const TODOS_API = `${LAB6_API}/todos`;
export type ConnectionStatus = {
  mongo: boolean;
  configured: boolean;
  readyState: number;
  database: string | null;
  note: string;
};
export type LabTodo = { _id: string; title: string; description?: string; completed: boolean };
export const fetchStatus = async (): Promise<ConnectionStatus> => {
  const response = await axios.get(`${LAB6_API}/status`);
  return response.data;
};
export const findAllTodos = async (): Promise<LabTodo[]> => {
  const response = await axios.get(TODOS_API);
  return response.data;
};
export const findCompletedTodos = async (): Promise<LabTodo[]> => {
  const response = await axios.get(`${TODOS_API}?completed=true`);
  return response.data;
};
export const findTodoById = async (todoId: string): Promise<LabTodo> => {
  const response = await axios.get(`${TODOS_API}/${todoId}`);
  return response.data;
};
export const createTodo = async (todo: { title: string; completed: boolean }): Promise<LabTodo> => {
  const response = await axios.post(TODOS_API, todo);
  return response.data;
};
export const updateTodo = async (todo: LabTodo): Promise<LabTodo> => {
  const response = await axios.put(`${TODOS_API}/${todo._id}`, todo);
  return response.data;
};
export const deleteTodo = async (todoId: string) => {
  const response = await axios.delete(`${TODOS_API}/${todoId}`);
  return response.data;
};
