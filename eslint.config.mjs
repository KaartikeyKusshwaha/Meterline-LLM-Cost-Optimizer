import js from '@eslint/js';
import tseslint from 'typescript-eslint';
export default [{ignores:['node_modules/**','data/**']},js.configs.recommended,...tseslint.configs.recommended, {files:['public/**/*.js'],languageOptions:{globals:{document:'readonly',window:'readonly',localStorage:'readonly',location:'readonly',history:'readonly',navigator:'readonly',fetch:'readonly',FormData:'readonly'}}}, {rules:{'@typescript-eslint/no-non-null-assertion':'off','@typescript-eslint/no-unused-vars':['error',{argsIgnorePattern:'^_'}]}}];

