import axios from 'axios';

/**
 * URL del API Gateway. Configúrala en el archivo `.env`:
 *
 *   EXPO_PUBLIC_API_URL=http://<IP-LAN-de-tu-PC>:3000
 *
 * En emulador Android usa http://10.0.2.2:3000; en dispositivo físico
 * usa la IP LAN de la máquina que corre el backend.
 */
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:3000';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});
