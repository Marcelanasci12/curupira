// O Firebase exporta getReactNativePersistence só no build para React Native,
// mas os tipos públicos de "firebase/auth" não o incluem. Esta declaração resolve isso.
import 'firebase/auth';
import type { Persistence } from 'firebase/auth';

declare module 'firebase/auth' {
  export function getReactNativePersistence(storage: {
    getItem(key: string): Promise<string | null>;
    setItem(key: string, value: string): Promise<void>;
    removeItem(key: string): Promise<void>;
  }): Persistence;
}
