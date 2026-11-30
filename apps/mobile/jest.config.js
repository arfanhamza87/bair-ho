/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  testMatch: ['**/__tests__/**/*.test.ts?(x)'],
  setupFiles: ['./jest.setup.js'],
  moduleNameMapper: {
    // Jest would pick lucide's ESM (.mjs) build via the react-native export
    // condition, which it can't load; use the package's CommonJS build instead.
    '^lucide-react-native$': require.resolve('lucide-react-native'),
  },
};
