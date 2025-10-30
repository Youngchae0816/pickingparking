import { api } from '../lib/api';  // 또는 './lib/api' (상대경로만 맞추기)


export type SignupBody = {
  email: string;
  password: string;
  name: string;
  phoneNumber: string;
};

export type SignupResponse = { message: string };

export async function signup(body: SignupBody): Promise<SignupResponse> {
  const { data } = await api.post('/api/users/signup', body);
  return data; // { message: string }
}

export type LoginResponse = { token: string };

export async function login(body: { email: string; password: string }): Promise<LoginResponse> {
  const { data } = await api.post('/api/users/login', body);
  return data; // { token: string }
}
