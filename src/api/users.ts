import { api } from './client';
import {
  CreateUserInput,
  UpdateUserInput,
  User,
} from '../types/user';

export const usersApi = {
  list: async (): Promise<User[]> => {
    const { data } = await api.get<User[]>('/users');
    return data ?? [];
  },

  getById: async (id: string): Promise<User | null> => {
    const { data } = await api.get<User | null>(`/users/${id}`);
    return data;
  },

  // Escrituras: el backend responde 202 (consistencia eventual).
  create: async (input: CreateUserInput): Promise<void> => {
    await api.post('/users', input);
  },

  update: async (id: string, input: UpdateUserInput): Promise<void> => {
    await api.put(`/users/${id}`, input);
  },

  remove: async (id: string): Promise<void> => {
    await api.delete(`/users/${id}`);
  },
};
