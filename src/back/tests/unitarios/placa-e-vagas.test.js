// Testes unitários da normalização de placa e do cálculo de vagas livres.
// Os models são substituídos por mocks porque essas funções não usam o banco.
jest.mock('../../src/models', () => ({}));
jest.mock('../../src/services/auditoria', () => ({ registrarLog: jest.fn() }));

const { normalizarPlaca } = require('../../src/controllers/veiculoController');
const { comDisponibilidade } = require('../../src/controllers/estacionamentoController');

describe('Placa e disponibilidade de vagas', () => {
  test('CT-U05 - normalizarPlaca deixa a placa em maiúsculas e só com letras e números', () => {
    expect(normalizarPlaca('abc-1d23')).toBe('ABC1D23');
    expect(normalizarPlaca(' xyz 9876 ')).toBe('XYZ9876');
    expect(normalizarPlaca('AKI5M30')).toBe('AKI5M30');
    expect(normalizarPlaca(null)).toBe('');
  });

  test('CT-U06 - comDisponibilidade calcula as vagas livres e nunca devolve número negativo', () => {
    const livre = comDisponibilidade({
      capacidade_carros: 120, ocupacao_carros: 20, capacidade_motos: 40, ocupacao_motos: 40,
    });
    expect(livre.disponivel_carros).toBe(100);
    expect(livre.disponivel_motos).toBe(0);

    // Ocupação maior que a capacidade (ex.: capacidade reduzida depois) não pode virar vaga negativa.
    const estourado = comDisponibilidade({
      capacidade_carros: 10, ocupacao_carros: 12, capacidade_motos: 5, ocupacao_motos: 0,
    });
    expect(estourado.disponivel_carros).toBe(0);
    expect(estourado.disponivel_motos).toBe(5);
  });
});
