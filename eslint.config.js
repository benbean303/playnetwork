// ESLint 9+ flat config (was .eslintrc.json): the `standard` rules through neostandard, plus this project's own style.
import neostandard, { plugins } from 'neostandard';
import globals from 'globals';

export default [
    { ignores: ['**/scripts.js', '**/ammo.js', 'src/client/**/*.js', 'dist/**/*.js', 'examples/**/components/**/*.js', 'docs/**'] },
    ...neostandard({ semi: true }),
    {
        files: ['**/*.js', '**/*.mjs'],
        plugins: { '@stylistic': plugins['@stylistic'] },
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: { ...globals.node, pc: 'readonly', DEBUG: 'readonly' }
        },
        rules: {
            'no-unused-vars': ['error', { varsIgnorePattern: '_' }],
            '@stylistic/quotes': ['error', 'single'],
            '@stylistic/indent': ['error', 4, { SwitchCase: 1 }],
            '@stylistic/space-before-function-paren': ['error', { anonymous: 'never', named: 'never', asyncArrow: 'always' }],
            curly: 'off'
        }
    },
    { files: ['tests/**/*.js'], languageOptions: { globals: globals.jest } },
    { files: ['src/components/**/*'], rules: { 'no-var': 'off' } }
];
