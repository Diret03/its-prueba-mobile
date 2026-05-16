import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useUsersList } from '../hooks/useUsers';
import { EmptyView, ErrorView, Loading } from '../components/StateViews';

type Props = NativeStackScreenProps<RootStackParamList, 'UsersList'>;

export default function UsersListScreen({ navigation }: Props) {
  const { data, isLoading, isError, error, refetch, isRefetching } =
    useUsersList();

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
        ListEmptyComponent={
          <EmptyView message="Sin usuarios. Crea el primero con el botón +." />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              navigation.navigate('UserDetail', { id: item.id })
            }
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {item.firstName[0]}
                {item.lastName[0]}
              </Text>
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.name}>
                {item.firstName} {item.lastName}
              </Text>
              <Text style={styles.email}>{item.email}</Text>
            </View>
            <View
              style={[
                styles.badge,
                { backgroundColor: item.isActive ? '#dcfce7' : '#fee2e2' },
              ]}
            >
              <Text
                style={{
                  color: item.isActive ? '#16a34a' : '#dc2626',
                  fontSize: 12,
                  fontWeight: '600',
                }}
              >
                {item.isActive ? 'Activo' : 'Inactivo'}
              </Text>
            </View>
          </TouchableOpacity>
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
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginTop: 12,
    padding: 14,
    borderRadius: 12,
    gap: 12,
    elevation: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontWeight: '700' },
  cardBody: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: '#111827' },
  email: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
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
