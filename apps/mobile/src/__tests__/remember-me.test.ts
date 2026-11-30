import AsyncStorage from '@react-native-async-storage/async-storage';

import { loadRememberMe, saveRememberMe } from '@/features/auth/remember-me';

describe('remember me', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('defaults to keeping the user signed in', async () => {
    expect(await loadRememberMe()).toBe(true);
  });

  it('remembers "do not keep me signed in"', async () => {
    await saveRememberMe(false);
    expect(await loadRememberMe()).toBe(false);
  });

  it('can be switched back on', async () => {
    await saveRememberMe(false);
    await saveRememberMe(true);
    expect(await loadRememberMe()).toBe(true);
  });

  it('keeps the user signed in if storage fails', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('disk error'));
    expect(await loadRememberMe()).toBe(true);
  });
});
