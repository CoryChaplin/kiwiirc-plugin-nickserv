import neostandard from 'neostandard';
import pluginVue from 'eslint-plugin-vue';
import globals from 'globals';

export default [
    {
        ignores: ['dist/', '.yarn/', 'webpack.config.js'],
    },
    ...neostandard({ semi: true, files: ['**/*.vue'] }),
    ...pluginVue.configs['flat/vue2-recommended'],
    {
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: {
                ...globals.browser,
                kiwi: 'readonly',
            },
        },
        rules: {
            '@stylistic/comma-dangle': ['error', {
                arrays: 'always-multiline',
                objects: 'always-multiline',
                imports: 'never',
                exports: 'never',
                functions: 'ignore',
            }],
            '@stylistic/indent': ['error', 4],
            '@stylistic/operator-linebreak': 'off',
            '@stylistic/semi': ['error', 'always'],
            '@stylistic/space-before-function-paren': ['error', 'never'],
            'no-control-regex': 'off',
            'no-prototype-builtins': 'off',
            'object-shorthand': 'off',
            'prefer-const': 'off',
            'prefer-promise-reject-errors': 'off',
            'vue/html-closing-bracket-spacing': 'off',
            'vue/html-indent': ['error', 4],
            'vue/max-attributes-per-line': 'off',
            'vue/multi-word-component-names': 'off',
            'vue/multiline-html-element-content-newline': 'off',
            'vue/no-v-html': 'off',
            'vue/require-prop-types': 'off',
            'vue/singleline-html-element-content-newline': 'off',
        },
    },
];
