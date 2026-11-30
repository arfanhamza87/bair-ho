import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  loadOnboardingCompleted,
  ONBOARDING_STORAGE_KEY,
  saveOnboardingCompleted,
} from '@/features/onboarding/storage';

describe('onboarding storage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('is not completed on a fresh install', async () => {
    expect(await loadOnboardingCompleted()).toBe(false);
  });

  it('remembers completion', async () => {
    await saveOnboardingCompleted(true);
    expect(await AsyncStorage.getItem(ONBOARDING_STORAGE_KEY)).toBe('true');
    expect(await loadOnboardingCompleted()).toBe(true);
  });

  it('can be reset', async () => {
    await saveOnboardingCompleted(true);
    await saveOnboardingCompleted(false);
    expect(await loadOnboardingCompleted()).toBe(false);
  });

  it('falls back to "not completed" if storage fails', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('disk error'));
    expect(await loadOnboardingCompleted()).toBe(false);
  });
});
