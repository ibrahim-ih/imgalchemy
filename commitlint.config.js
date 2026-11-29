/** Conventional Commits, scopes from PROJECT_PROMPT.md section 17.3. */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'header-max-length': [2, 'always', 72],
    'scope-enum': [
      2,
      'always',
      [
        'web',
        'api',
        'formats',
        'engine',
        'seo',
        'i18n',
        'ui',
        'docker',
        'ci',
        'deps',
        'docs',
        'release',
      ],
    ],
  },
};
