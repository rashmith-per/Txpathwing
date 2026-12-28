import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    // Structure guardrails: small files, array methods and lookup maps instead of loops and switch.
    rules: {
      'max-lines': ['error', { max: 350, skipBlankLines: false, skipComments: false }],
      'no-restricted-syntax': [
        'error',
        { selector: 'ForStatement, ForInStatement, ForOfStatement', message: 'Use an array method instead of a for loop.' },
        { selector: 'WhileStatement, DoWhileStatement', message: 'Use an array method or recursion instead of a while loop.' },
        { selector: 'SwitchStatement', message: 'Use a lookup map instead of switch.' },
      ],
      // A warning until the existing nested ternaries are cleaned up.
      'no-nested-ternary': 'warn',
    },
  },
  {
    // Per-pixel loops kept for performance; tests may use loops.
    files: ['**/faceDetectionEngine.service.js', '**/*.test.js'],
    rules: { 'no-restricted-syntax': 'off' },
  },
])
