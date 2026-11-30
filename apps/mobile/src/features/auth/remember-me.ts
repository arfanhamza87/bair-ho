import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * "Keep me signed in" preference, stored on this device only.
 * Default (no value stored) = keep signed in.
 */
export const REMEMBER_ME_STORAGE_KEY = 'bairho.auth.remember.v1';

export async function loadRememberMe(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(REMEMBER_ME_STORAGE_KEY)) !== 'false';
  } catch {
    return true;
  }
}

export async function saveRememberMe(remember: boolean): Promise<void> {
  try {
    if (remember) {
      await AsyncStorage.removeItem(REMEMBER_ME_STORAGE_KEY);
    } else {
      await AsyncStorage.setItem(REMEMBER_ME_STORAGE_KEY, 'false');
    }
  } catch {
    // Non-critical: worst case the user stays signed in.
  }
}
