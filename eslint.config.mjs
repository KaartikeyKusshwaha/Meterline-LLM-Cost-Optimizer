import js from '@eslint/js';
import tseslint from 'typescript-eslint';
export default [{ignores:['node_modules/**','data/**','public/**']},js.configs.recommended,...tseslint.configs.recommended, {rules:{'@typescript-eslint/no-non-null-assertion':'off','@typescript-eslint/no-unused-vars':['error',{argsIgnorePattern:'^_'}]}}];
