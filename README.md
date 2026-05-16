# ITS — App Móvil (React Native + Expo)

App móvil que consume el backend de gestión de usuarios (microservicios
NestJS + Kafka). Implementa las acciones de: listar, ver detalle,
crear, editar y eliminar usuarios.

## Stack

- **Expo SDK 54** / React Native 0.81 / React 19 (TypeScript)
- **React Navigation** (native stack)
- **TanStack Query** para caché, refetch y manejo de estados
- **Axios** como cliente HTTP

## Pantallas

| Pantalla        | Acción backend                     |
|-----------------|------------------------------------|
| Lista usuarios  | `GET /users` (+ pull-to-refresh)   |
| Detalle         | `GET /users/:id`, `DELETE /users/:id` |
| Formulario      | `POST /users` / `PUT /users/:id`   |

## Consistencia eventual

El backend confirma las escrituras con **`202 Accepted`** (el gateway solo
emite eventos Kafka; el microservicio procesa de forma asíncrona). Por eso,
tras crear/editar/eliminar, la app espera ~1 s y luego **invalida la caché
y refetchea** la lista (`src/hooks/useUsers.ts`). También hay
pull-to-refresh manual en la lista.

## Configuración

1. El **backend** debe estar corriendo (ver
   `../its-prueba-backend/README.md`).
2. Copiar el ejemplo de entorno y ajustar la URL del API Gateway:

   ```bash
   cp .env.example .env   
   ```

   `EXPO_PUBLIC_API_URL`:
   - Emulador Android: `http://10.0.2.2:3000`
   - Dispositivo físico: `http://<IP-LAN-de-tu-PC>:3000`
   - Web / simulador iOS: `http://localhost:3000`

## Ejecución

```bash
npm install
npx expo start
```

Luego pulsar `a` (Android), `i` (iOS) o `w` (web), o escanear el QR con
**Expo Go**. En dispositivo físico, el teléfono y la PC deben estar en la
misma red y `EXPO_PUBLIC_API_URL` debe apuntar a la IP LAN de la PC.

## Estructura

```
src/
  api/         client axios + llamadas al backend
  hooks/       useUsers (queries/mutations + refetch eventual)
  navigation/  stack navigator + tipos de rutas
  screens/     UsersList · UserDetail · UserForm
  components/  vistas de estado (loading / error / vacío)
  types/       modelos de dominio (User)
```
