import axios from "axios";
import type { User } from "./AccountContext";
const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const USERS_API = `${HTTP_SERVER}/api/users`;

export const errorMessage = (error: unknown, fallback = "Request failed") =>
  axios.isAxiosError(error) ? (error.response?.data?.message ?? fallback) : fallback;

export const signin = async (credentials: { username: string; password: string }): Promise<User> => {
  const response = await axiosWithCredentials.post(`${USERS_API}/signin`, credentials);
  return response.data;
};
export const signup = async (user: Partial<User>): Promise<User> => {
  const response = await axiosWithCredentials.post(`${USERS_API}/signup`, user);
  return response.data;
};
export const updateUser = async (user: Partial<User> & { _id: string }): Promise<User> => {
  const response = await axiosWithCredentials.put(`${USERS_API}/${user._id}`, user);
  return response.data;
};
export const profile = async (): Promise<User> => {
  const response = await axiosWithCredentials.get(`${USERS_API}/profile`);
  return response.data;
};
export const signout = async () => {
  const response = await axiosWithCredentials.post(`${USERS_API}/signout`);
  return response.data;
};
export const createUser = async (user: Partial<User>): Promise<User> => {
  const response = await axiosWithCredentials.post(USERS_API, user);
  return response.data;
};
export const findAllUsers = async (): Promise<User[]> => {
  const response = await axiosWithCredentials.get(USERS_API);
  return response.data;
};
export const findUsersByRole = async (role: string): Promise<User[]> => {
  const response = await axios.get(`${USERS_API}?role=${role}`);
  return response.data;
};
export const findUsersByPartialName = async (name: string): Promise<User[]> => {
  const response = await axios.get(`${USERS_API}?name=${encodeURIComponent(name)}`);
  return response.data;
};
export const findUserById = async (id: string): Promise<User> => {
  const response = await axios.get(`${USERS_API}/${id}`);
  return response.data;
};
export const deleteUser = async (userId: string) => {
  const response = await axios.delete(`${USERS_API}/${userId}`);
  return response.data;
};
