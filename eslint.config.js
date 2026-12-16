import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  // content/social/presentacion/albus: fuente del video de presentación con Albus, se corre a mano (ESTADO.md), como remotion.
  { ignores: ['dist', 'dist-ssr', 'coverage', 'node_modules', 'remotion', '.claude/worktrees', 'content/social/presentacion/albus']  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'jsx-a11y': jsxA11y,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.configs.recommended.rules,
      // Las tablas que se deslizan de costado en el celular necesitan foco para recorrerlas con el teclado (WCAG 2.1.1).
      'jsx-a11y/no-noninteractive-tabindex': ['error', { tags: [], roles: ['tabpanel', 'region'] }],
    },
  },
  {
    // Workers de Cloudflare (infra/fichas, infra/reloj-redes): mismo entorno que un service worker.
    files: ['infra/**/*.mjs'],
    languageOptions: { globals: globals.serviceworker },
  },
  {
    files: ['public/sw.js'],
    languageOptions: { globals: globals.serviceworker },
  },
  {
    files: ['*.config.{js,ts}', 'scripts/**/*.mjs'],
    languageOptions: { globals: globals.node },
  },
);
