// Suíte de testes unitários (CT-U01 a CT-U10).
// Roda sem banco de dados: o que depende do banco é substituído por mocks.
module.exports = {
  displayName: 'unitarios',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests/unitarios'],
  testMatch: ['**/*.test.js'],
  verbose: true,
};
