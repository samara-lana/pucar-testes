// Suíte de testes funcionais automatizados com Selenium (CT-FA01 a CT-FA10).
// Antes de começar, zera o banco de teste, roda o seed e sobe o servidor (porta 3100).
module.exports = {
  displayName: 'funcionais',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests/funcionais'],
  testMatch: ['**/*.test.js'],
  globalSetup: '<rootDir>/tests/funcionais/suporte/setup.js',
  globalTeardown: '<rootDir>/tests/funcionais/suporte/teardown.js',
  testTimeout: 90000,
  maxWorkers: 1, // um navegador por vez, na ordem dos arquivos
  testSequencer: '<rootDir>/tests/funcionais/suporte/ordem.js',
  verbose: true,
};
