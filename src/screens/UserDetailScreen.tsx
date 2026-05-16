import React from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useDeleteUser, useUser } from '../hooks/useUsers';
import { ErrorView, Loading } from '../components/StateViews';

type Props = NativeStackScreenProps<RootStackParamList, 'UserDetail'>;

export default function UserDetailScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const { data, isLoading, isError, error, refetch } = useUser(id);
  const del = useDeleteUser();

  if (isLoading) return <Loading />;
  if (isError)
    return (
      <ErrorView
        message={(error as Error)?.message ?? 'Error'}
        onRetry={refetch}
      />
    );
  if (!data) return <ErrorView message="Usuario no encontrado" />;

  const confirmDelete = () =>
    Alert.alert('Eliminar', `¿Eliminar a ${data.firstName}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () =>
          del.mutate(id, {
            onSuccess: () => navigation.navigate('UsersList'),
            onError: (e) => Alert.alert('Error', (e as Error).message),
          }),
      },
    ]);

  const Row = ({ label, value }: { label: string; value: string }) => (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {data.firstName[0]}
            {data.lastName[0]}
          </Text>
        </View>
        <Text style={styles.title}>
          {data.firstName} {data.lastName}
        </Text>
      </View>

      <View style={styles.card}>
        <Row label="Email" value={data.email} />
        <Row label="Estado" value={data.isActive ? 'Activo' : 'Inactivo'} />
        <Row label="ID" value={data.id} />
        <Row label="Creado" value={new Date(data.createdAt).toLocaleString()} />
        <Row
          label="Actualizado"
          value={new Date(data.updatedAt).toLocaleString()}
        />
      </View>

      <TouchableOpacity
        style={[styles.btn, styles.edit]}
        onPress={() => navigation.navigate('UserForm', { id })}
      >
        <Text style={styles.btnText}>Editar</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.btn, styles.delete]}
        onPress={confirmDelete}
        disabled={del.isPending}
      >
        <Text style={styles.btnText}>
          {del.isPending ? 'Eliminando…' : 'Eliminar'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', padding: 16, gap: 14 },
  header: { alignItems: 'center', gap: 10, marginTop: 8 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 24, fontWeight: '700' },
  title: { fontSize: 20, fontWeight: '700', color: '#111827' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, gap: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  label: { color: '#6b7280', fontSize: 14 },
  value: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '500',
    flexShrink: 1,
    textAlign: 'right',
  },
  btn: { padding: 14, borderRadius: 10, alignItems: 'center' },
  edit: { backgroundColor: '#2563eb' },
  delete: { backgroundColor: '#dc2626' },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});
