module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2020,
    sourceType: 'module',
    project: [
      './packages/*/tsconfig.eslint.json',
      './examples/node-esm/tsconfig.json',
      './examples/react-app/tsconfig.json',
    ],
    tsconfigRootDir: __dirname,
  },
  plugins: ['@typescript-eslint', 'import', 'prettier'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:prettier/recommended',
  ],
  rules: {
    'prettier/prettier': 'error',
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    'import/no-duplicates': ['error', { 'prefer-inline': true }],
  },
  ignorePatterns: [
    'dist/',
    'node_modules/',
    'vitest.config.ts',
    'vitest.config.base.ts',
    '.eslintrc.cjs',
    'commitlint.config.js',
  ],
}
