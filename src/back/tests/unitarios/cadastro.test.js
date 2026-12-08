// Teste unitário do cadastro de usuário (register, em src/controllers/authController.js).
// O banco é substituído por mocks: o teste verifica só as regras do método.
jest.mock('../../src/models', () => ({
  Usuario: { findOne: jest.fn(), create: jest.fn() },
  ProfessorAutorizado: { findOne: jest.fn() },
  CodigoLogin: {},
  Dominio: { findAll: jest.fn() },
}));
jest.mock('../../src/services/auditoria', () => ({ registrarLog: jest.fn() }));
jest.mock('../../src/services/emailService', () => ({ enviarCodigoLogin: jest.fn() }));

const { Usuario, ProfessorAutorizado, Dominio } = require('../../src/models');
const { register } = require('../../src/controllers/authController');

function respostaFalsa() {
  const res = {};
  res.status = jest.fn((codigo) => { res.codigo = codigo; return res; });
  res.json = jest.fn((corpo) => { res.corpo = corpo; return res; });
  return res;
}

beforeEach(() => {
  jest.clearAllMocks();
  Usuario.findOne.mockResolvedValue(null); // e-mail ainda não usado
  Dominio.findAll.mockResolvedValue([{ dominio: '@sga.pucminas.br' }]);
});

test('CT-U09 - register só aceita aluno com e-mail institucional e professor autorizado', async () => {
  const base = { nome: 'Maria', senha: 'senha123', cpf: '529.982.247-25', telefone: '(31) 98888-7777' };

  // Porteiro não pode se cadastrar sozinho
  let res = respostaFalsa();
  await register({ body: { ...base, email: 'porteiro2@sga.pucminas.br', tipo: 'porteiro' } }, res);
  expect(res.codigo).toBe(400);
  expect(res.corpo.erro).toBe('Apenas alunos e professores podem se cadastrar.');

  // Aluno com e-mail fora do domínio institucional
  res = respostaFalsa();
  await register({ body: { ...base, email: 'maria@gmail.com', tipo: 'aluno' } }, res);
  expect(res.codigo).toBe(400);
  expect(res.corpo.erro).toMatch(/institucional/);

  // Professor com código de pessoa diferente do autorizado
  ProfessorAutorizado.findOne.mockResolvedValue({ email: 'fernanda.oliveira@sga.pucminas.br', codigo_pessoa: 'PROF001' });
  res = respostaFalsa();
  await register({ body: { ...base, email: 'fernanda.oliveira@sga.pucminas.br', tipo: 'professor', codigo_pessoa: 'PROF999' } }, res);
  expect(res.codigo).toBe(403);

  // Aluno válido: cadastra, guarda a senha criptografada e não devolve a senha
  Usuario.create.mockImplementation(async (dados) => ({ id: 10, ...dados, toJSON() { return { id: 10, ...dados }; } }));
  res = respostaFalsa();
  await register({ body: { ...base, email: 'Maria@SGA.pucminas.br', tipo: 'aluno' } }, res);
  expect(res.codigo).toBe(201);
  expect(res.corpo.token).toBeDefined();
  expect(res.corpo.usuario.senha).toBeUndefined();
  const gravado = Usuario.create.mock.calls[0][0];
  expect(gravado.email).toBe('maria@sga.pucminas.br'); // e-mail normalizado
  expect(gravado.senha).not.toBe('senha123'); // senha salva como hash
});
