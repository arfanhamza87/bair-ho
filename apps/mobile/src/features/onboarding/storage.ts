import AsyncStorage from '@react-native-async-storage/async-storage';

/** Device-local flag: has this device completed onboarding? No backend involved. */
export const ONBOARDING_STORAGE_KEY = 'bairho.onboarding.completed.v1';

export async function loadOnboardingCompleted(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(ONBOARDING_STORAGE_KEY)) === 'true';
  } catch {
    // Storage unavailable: show onboarding again rather than blocking the app.
    return false;
  }
}

export async function saveOnboardingCompleted(completed: boolean): Promise<void> {
  try {
    if (completed) {
      await AsyncStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    } else {
      await AsyncStorage.removeItem(ONBOARDING_STORAGE_KEY);
    }
  } catch {
    // Non-critical: worst case the user sees onboarding once more.
  }
}
