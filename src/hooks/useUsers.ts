import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { usersApi } from '../api/users';
import { CreateUserInput, UpdateUserInput, User } from '../types/user';

const KEY = ['users'];
const detailKey = (id: string) => [...KEY, id];

/**
 * El backend es eventualmente consistente: confirma las escrituras con
 * 202 y propaga el cambio vía Kafka en ~1 s. Para que el usuario NO
 * perciba ese retardo aplicamos *optimistic updates*: actualizamos la
 * caché localmente al instante y, pasado un margen, refetcheamos para
 * reconciliar con el servidor. El detalle de "consistencia eventual" es
 * una decisión de arquitectura y queda oculto al usuario final.
 */
const EVENTUAL_DELAY = 1200;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function useUsersList() {
  return useQuery({ queryKey: KEY, queryFn: usersApi.list });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: detailKey(id),
    queryFn: () => usersApi.getById(id),
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateUserInput) => usersApi.create(input),
    // Inserta un usuario provisional en la lista al instante.
    onMutate: async (input: CreateUserInput) => {
      await qc.cancelQueries({ queryKey: KEY });
      const prev = qc.getQueryData<User[]>(KEY);
      const now = new Date().toISOString();
      const optimistic: User = {
        id: `temp-${Date.now()}`,
        ...input,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      };
      qc.setQueryData<User[]>(KEY, [optimistic, ...(prev ?? [])]);
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(KEY, ctx.prev);
    },
    // El servidor genera el id real: refetch tras el margen para reconciliar.
    onSettled: async () => {
      await wait(EVENTUAL_DELAY);
      await qc.invalidateQueries({ queryKey: KEY });
    },
  });
}

export function useUpdateUser(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateUserInput) => usersApi.update(id, input),
    onMutate: async (input: UpdateUserInput) => {
      await qc.cancelQueries({ queryKey: KEY });
      await qc.cancelQueries({ queryKey: detailKey(id) });
      const prevList = qc.getQueryData<User[]>(KEY);
      const prevDetail = qc.getQueryData<User>(detailKey(id));
      const patch = (u: User): User => ({
        ...u,
        ...input,
        updatedAt: new Date().toISOString(),
      });
      if (prevList)
        qc.setQueryData<User[]>(
          KEY,
          prevList.map((u) => (u.id === id ? patch(u) : u)),
        );
      if (prevDetail)
        qc.setQueryData<User>(detailKey(id), patch(prevDetail));
      return { prevList, prevDetail };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prevList) qc.setQueryData(KEY, ctx.prevList);
      if (ctx?.prevDetail) qc.setQueryData(detailKey(id), ctx.prevDetail);
    },
    onSettled: async () => {
      await wait(EVENTUAL_DELAY);
      await qc.invalidateQueries({ queryKey: KEY });
      await qc.invalidateQueries({ queryKey: detailKey(id) });
    },
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => usersApi.remove(id),
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: KEY });
      const prev = qc.getQueryData<User[]>(KEY);
      if (prev)
        qc.setQueryData<User[]>(
          KEY,
          prev.filter((u) => u.id !== id),
        );
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(KEY, ctx.prev);
    },
    onSettled: async () => {
      await wait(EVENTUAL_DELAY);
      await qc.invalidateQueries({ queryKey: KEY });
    },
  });
}
