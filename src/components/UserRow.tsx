import React, { useRef } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { User } from '../types/user';

interface Props {
  user: User;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

/**
 * Fila de usuario deslizable: arrastra a la izquierda para revelar las
 * acciones Editar / Eliminar. Toca la fila para ver el detalle.
 */
export default function UserRow({ user, onPress, onEdit, onDelete }: Props) {
  const ref = useRef<Swipeable>(null);
  const close = () => ref.current?.close();

  const renderRightActions = () => (
    <View style={styles.actions}>
      <TouchableOpacity
        style={[styles.action, styles.edit]}
        onPress={() => {
          close();
          onEdit();
        }}
      >
        <Text style={styles.actionText}>Editar</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.action, styles.delete]}
        onPress={() => {
          close();
          onDelete();
        }}
      >
        <Text style={styles.actionText}>Eliminar</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <Swipeable
      ref={ref}
      renderRightActions={renderRightActions}
      overshootRight={false}
      friction={2}
      rightThreshold={40}
    >
      <TouchableOpacity
        style={styles.card}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user.firstName[0]}
            {user.lastName[0]}
          </Text>
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.name}>
            {user.firstName} {user.lastName}
          </Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>
        <View
          style={[
            styles.badge,
            { backgroundColor: user.isActive ? '#dcfce7' : '#fee2e2' },
          ]}
        >
          <Text
            style={{
              color: user.isActive ? '#16a34a' : '#dc2626',
              fontSize: 12,
              fontWeight: '600',
            }}
          >
            {user.isActive ? 'Activo' : 'Inactivo'}
          </Text>
        </View>
      </TouchableOpacity>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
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
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    marginRight: 12,
  },
  action: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 76,
    borderRadius: 12,
    marginLeft: 8,
  },
  edit: { backgroundColor: '#2563eb' },
  delete: { backgroundColor: '#dc2626' },
  actionText: { color: '#fff', fontWeight: '700', fontSize: 13 },
});
