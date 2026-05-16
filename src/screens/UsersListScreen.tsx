import React from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useDeleteUser, useUsersList } from '../hooks/useUsers';
import { EmptyView, ErrorView, Loading } from '../components/StateViews';
import UserRow from '../components/UserRow';
import { User } from '../types/user';

type Props = NativeStackScreenProps<RootStackParamList, 'UsersList'>;

export default function UsersListScreen({ navigation }: Props) {
  const { data, isLoading, isError, error, refetch, isRefetching } =
    useUsersList();
  const del = useDeleteUser();

  const confirmDelete = (user: User) =>
    Alert.alert(
      'Eliminar usuario',
      `¿Eliminar a ${user.firstName} ${user.lastName}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () =>
            del.mutate(user.id, {
              onError: (e) => Alert.alert('Error', (e as Error).message),
            }),
        },
      ],
    );

  if (isLoading) return <Loading />;
  if (isError)
    return (
      <ErrorView
        message={(error as Error)?.message ?? 'No se pudo cargar'}
        onRetry={refetch}
      />
    );

  return (
    <View style={styles.container}>
      <FlatList
        data={data}
        keyExtractor={(u) => u.id}
        onRefresh={refetch}
        refreshing={isRefetching}
        contentContainerStyle={data?.length ? undefined : styles.flex}
        ListHeaderComponent={
          data?.length ? (
            <Text style={styles.hint}>
              Desliza una fila a la izquierda para editar o eliminar.
            </Text>
          ) : null
        }
        ListEmptyComponent={
          <EmptyView message="Sin usuarios. Crea el primero con el botón +." />
        }
        renderItem={({ item }) => (
          <UserRow
            user={item}
            onPress={() => navigation.navigate('UserDetail', { id: item.id })}
            onEdit={() => navigation.navigate('UserForm', { id: item.id })}
            onDelete={() => confirmDelete(item)}
          />
        )}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('UserForm')}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  flex: { flex: 1 },
  hint: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 2,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  fabText: { color: '#fff', fontSize: 30, lineHeight: 34 },
});
