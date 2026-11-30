/* global jest */
// In-memory AsyncStorage for tests (official mock from the package).
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Animation libraries need a native runtime. See test/reanimated-mock.js for why
// Reanimated uses a local stand-in.
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
jest.mock('react-native-reanimated', () => require('./test/reanimated-mock'));
