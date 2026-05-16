import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import {
  useCreateUser,
  useUpdateUser,
  useUser,
} from '../hooks/useUsers';
import { Loading } from '../components/StateViews';

type Props = NativeStackScreenProps<RootStackParamList, 'UserForm'>;

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function UserFormScreen({ route, navigation }: Props) {
  const id = route.params?.id;
  const isEdit = !!id;

  const { data: existing, isLoading } = useUser(id ?? '');
  const create = useCreateUser();
  const update = useUpdateUser(id ?? '');

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    navigation.setOptions({
      title: isEdit ? 'Editar usuario' : 'Nuevo usuario',
    });
  }, [isEdit, navigation]);

  useEffect(() => {
    if (isEdit && existing) {
      setFirstName(existing.firstName);
      setLastName(existing.lastName);
      setEmail(existing.email);
      setIsActive(existing.isActive);
    }
  }, [isEdit, existing]);

  if (isEdit && isLoading) return <Loading />;

  const submit = () => {
    if (!firstName.trim() || !lastName.trim()) {
      return Alert.alert('Validación', 'Nombre y apellido son obligatorios.');
    }
    if (!emailRe.test(email.trim())) {
      return Alert.alert('Validación', 'Email inválido.');
    }

    const onSuccess = () => {
      Alert.alert(
        'Listo',
        'Cambio aceptado. Puede tardar ~1 s en reflejarse (consistencia eventual).',
      );
      navigation.navigate('UsersList');
    };
    const onError = (e: unknown) =>
      Alert.alert('Error', (e as Error).message);

    if (isEdit) {
      update.mutate(
        { firstName, lastName, email, isActive },
        { onSuccess, onError },
      );
    } else {
      create.mutate({ firstName, lastName, email }, { onSuccess, onError });
    }
  };

  const pending = create.isPending || update.isPending;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.label}>Nombre</Text>
      <TextInput
        style={styles.input}
        value={firstName}
        onChangeText={setFirstName}
        placeholder="Diego"
      />

      <Text style={styles.label}>Apellido</Text>
      <TextInput
        style={styles.input}
        value={lastName}
        onChangeText={setLastName}
        placeholder="Recalde"
      />

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="diego@example.com"
      />

      {isEdit && (
        <View style={styles.switchRow}>
          <Text style={styles.label}>Activo</Text>
          <Switch value={isActive} onValueChange={setIsActive} />
        </View>
      )}

      <TouchableOpacity
        style={[styles.btn, pending && styles.btnDisabled]}
        onPress={submit}
        disabled={pending}
      >
        <Text style={styles.btnText}>
          {pending ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear usuario'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  content: { padding: 16, gap: 8 },
  label: { fontSize: 14, color: '#374151', marginTop: 10, fontWeight: '600' },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  btn: {
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 24,
  },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
