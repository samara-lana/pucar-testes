// Roda os arquivos de teste em ordem alfabética (01-login, 02-cadastro, ...),
// para a execução seguir a numeração dos casos de teste.
const Sequencer = require('@jest/test-sequencer').default;

class OrdemAlfabetica extends Sequencer {
  sort(testes) {
    return [...testes].sort((a, b) => a.path.localeCompare(b.path));
  }
}

module.exports = OrdemAlfabetica;
