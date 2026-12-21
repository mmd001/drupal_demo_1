/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-standard-scss'],
  rules: {
    // empty line between rules
    'rule-empty-line-before': [
      'always',
      { except: ['first-nested'], ignore: ['after-comment'] },
    ],
    // allow BEM-ish names, Drupal and TEDI have plenty of them
    'selector-class-pattern': [
      '^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$',
      { message: 'Use kebab-case with optional BEM __element / --modifier' },
    ],
    // clashes with how Prettier wraps calc()
    'scss/operator-no-newline-after': null,
  },
};
