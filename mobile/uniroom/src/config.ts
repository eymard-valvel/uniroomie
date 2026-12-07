/**
 * Configuración centralizada de URLs del backend.
 *
 * En producción (Render) define en el entorno/EAS:
 *   EXPO_PUBLIC_API_URL=https://tu-api.onrender.com
 *   EXPO_PUBLIC_WS_URL=https://tu-api.onrender.com
 *
 * Si no se definen, detecta automáticamente la IP local de Expo para desarrollo.
 */
import Constants from 'expo-constants';

const LOCAL_HOST_IP = '192.168.100.97';

function buildLocalUrl(port: number): string {
  const hostUri = Constants.expoConfig?.hostUri?.split(':').shift();
  const host = hostUri || LOCAL_HOST_IP;
  return `http://${host}:${port}`;
}

export const API_BASE_URL: string = (
  process.env.EXPO_PUBLIC_API_URL || buildLocalUrl(3000)
).replace(/\/$/, '');

export const WS_URL: string = (
  process.env.EXPO_PUBLIC_WS_URL ||
  process.env.EXPO_PUBLIC_API_URL ||
  buildLocalUrl(3001)
).replace(/\/$/, '');
