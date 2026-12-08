// Teste unitário do registro de entrada de veículo (registrarEntrada, em
// src/controllers/registroController.js). O banco é substituído por mocks.
jest.mock('../../src/models', () => ({
  Registro: { findOne: jest.fn(), create: jest.fn() },
  Veiculo: { findByPk: jest.fn() },
  Usuario: {},
  Estacionamento: { findByPk: jest.fn() },
}));
jest.mock('../../src/services/auditoria', () => ({ registrarLog: jest.fn() }));

const { Registro, Veiculo, Estacionamento } = require('../../src/models');
const { registrarEntrada } = require('../../src/controllers/registroController');

function respostaFalsa() {
  const res = {};
  res.status = jest.fn((codigo) => { res.codigo = codigo; return res; });
  res.json = jest.fn((corpo) => { res.corpo = corpo; return res; });
  return res;
}

function estacionamento(dados) {
  return { id: 1, nome: 'Estacionamento 1', ocupacao_carros: 0, ocupacao_motos: 0, save: jest.fn(), ...dados };
}

const carroDoAluno = { placa: 'AKI5M30', tipo: 'carro', dono: { id: 3, tipo: 'aluno' } };
const porteiro = { usuario: { id: 2, tipo: 'porteiro' } };

beforeEach(() => {
  jest.clearAllMocks();
  Veiculo.findByPk.mockResolvedValue(carroDoAluno);
  Registro.findOne.mockResolvedValue(null); // sem entrada ativa
  Registro.create.mockImplementation(async (dados) => ({ id: 1, ...dados }));
});

test('CT-U10 - registrarEntrada respeita estacionamento de professores e lotação e ocupa a vaga', async () => {
  // Aluno no estacionamento exclusivo de professores
  Estacionamento.findByPk.mockResolvedValue(estacionamento({ somente_professores: true, capacidade_carros: 50, capacidade_motos: 15 }));
  let res = respostaFalsa();
  await registrarEntrada({ ...porteiro, body: { placa: 'aki-5m30', estacionamentoId: 2 } }, res);
  expect(res.codigo).toBe(403);
  expect(Registro.create).not.toHaveBeenCalled();

  // Estacionamento lotado
  Estacionamento.findByPk.mockResolvedValue(estacionamento({ somente_professores: false, capacidade_carros: 10, ocupacao_carros: 10, capacidade_motos: 5 }));
  res = respostaFalsa();
  await registrarEntrada({ ...porteiro, body: { placa: 'AKI5M30', estacionamentoId: 1 } }, res);
  expect(res.codigo).toBe(409);
  expect(res.corpo.erro).toBe('Nao ha vagas de carro neste estacionamento.');

  // Entrada válida: cria o registro ativo e ocupa uma vaga de carro
  const est = estacionamento({ somente_professores: false, capacidade_carros: 120, ocupacao_carros: 5, capacidade_motos: 40 });
  Estacionamento.findByPk.mockResolvedValue(est);
  res = respostaFalsa();
  await registrarEntrada({ ...porteiro, body: { placa: 'AKI5M30', estacionamentoId: 1 } }, res);
  expect(res.codigo).toBe(201);
  expect(Registro.create).toHaveBeenCalledWith(expect.objectContaining({
    placa: 'AKI5M30', status: 'ativo', usuarioId: 3, porteiroId: 2, is_visitante: false,
  }));
  expect(est.ocupacao_carros).toBe(6);
  expect(est.save).toHaveBeenCalled();
});
