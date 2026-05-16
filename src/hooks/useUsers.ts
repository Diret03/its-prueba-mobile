import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { usersApi } from '../api/users';
import { CreateUserInput, UpdateUserInput } from '../types/user';

const KEY = ['users'];

/**
 * El backend confirma escrituras con 202 (consistencia eventual): el
 * cambio tarda ~1s en propagarse vía Kafka. Por eso, tras una mutación,
 * esperamos un breve margen antes de invalidar la caché y refetchear.
 */
const EVENTUAL_DELAY = 1200;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function useUsersList() {
  return useQuery({ queryKey: KEY, queryFn: usersApi.list });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: [...KEY, id],
    queryFn: () => usersApi.getById(id),
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateUserInput) => usersApi.create(input),
    onSuccess: async () => {
      await wait(EVENTUAL_DELAY);
      await qc.invalidateQueries({ queryKey: KEY });
    },
  });
}

export function useUpdateUser(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateUserInput) => usersApi.update(id, input),
    onSuccess: async () => {
      await wait(EVENTUAL_DELAY);
      await qc.invalidateQueries({ queryKey: KEY });
    },
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => usersApi.remove(id),
    onSuccess: async () => {
      await wait(EVENTUAL_DELAY);
      await qc.invalidateQueries({ queryKey: KEY });
    },
  });
}
