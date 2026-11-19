// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
    rules: {
      // O app busca dados remotos (API Olho Vivo) dentro de efeitos porque não
      // usa um framework de dados; o padrão é intencional.
      'react-hooks/set-state-in-effect': 'off',
    },
  },
]);
