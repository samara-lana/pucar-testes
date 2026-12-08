// Popula o banco com dados iniciais: admin, estacionamentos de exemplo,
// professores autorizados e alguns usuarios/veiculos de teste.
// Uso: npm run seed
const bcrypt = require('bcryptjs');
require('dotenv').config();

const { sequelize, Usuario, Estacionamento, ProfessorAutorizado, Veiculo, Dominio } = require('./models');

async function seed() {
  await sequelize.authenticate();
  await sequelize.sync();

  // ----- Admin -----
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@sga.pucminas.br').toLowerCase();
  const adminSenha = process.env.ADMIN_SENHA || 'admin123';
  const [admin] = await Usuario.findOrCreate({
    where: { email: adminEmail },
    defaults: {
      nome: process.env.ADMIN_NOME || 'Administrador PuCar',
      senha: await bcrypt.hash(adminSenha, 10),
      tipo: 'admin',
    },
  });
  console.log(`Admin: ${adminEmail} / senha: ${adminSenha}`);

  // ----- Porteiro de exemplo -----
  await Usuario.findOrCreate({
    where: { email: 'porteiro@sga.pucminas.br' },
    defaults: { nome: 'Porteiro Exemplo', senha: await bcrypt.hash('porteiro123', 10), tipo: 'porteiro' },
  });
  console.log('Porteiro: porteiro@sga.pucminas.br / senha: porteiro123');

  // ----- Estacionamentos -----
  await Estacionamento.findOrCreate({
    where: { numero_portaria: 1 },
    defaults: { nome: 'Estacionamento 1 - Portaria Principal', numero_portaria: 1, capacidade_carros: 120, capacidade_motos: 40, somente_professores: false },
  });
  await Estacionamento.findOrCreate({
    where: { numero_portaria: 2 },
    defaults: { nome: 'Estacionamento 2 - Exclusivo Professores', numero_portaria: 2, capacidade_carros: 50, capacidade_motos: 15, somente_professores: true },
  });
  console.log('Estacionamentos 1 e 2 criados.');

  // ----- Dominio institucional padrao -----
  await Dominio.findOrCreate({
    where: { dominio: (process.env.DOMINIO_INSTITUCIONAL || '@sga.pucminas.br').toLowerCase() },
    defaults: { dominio: (process.env.DOMINIO_INSTITUCIONAL || '@sga.pucminas.br').toLowerCase() },
  });
  console.log('Dominio institucional padrao criado.');

  // ----- Professores autorizados -----
  await ProfessorAutorizado.findOrCreate({
    where: { email: 'fernanda.oliveira@sga.pucminas.br' },
    defaults: { nome: 'Fernanda Oliveira', email: 'fernanda.oliveira@sga.pucminas.br', codigo_pessoa: 'PROF001' },
  });
  await ProfessorAutorizado.findOrCreate({
    where: { email: 'marcos.silva@sga.pucminas.br' },
    defaults: { nome: 'Marcos Silva', email: 'marcos.silva@sga.pucminas.br', codigo_pessoa: 'PROF002' },
  });
  console.log('Professores autorizados criados (codigos: PROF001, PROF002).');

  // ----- Aluno de teste + veiculo -----
  const [aluno] = await Usuario.findOrCreate({
    where: { email: 'aluno@sga.pucminas.br' },
    defaults: { nome: 'Joao Pedro', senha: await bcrypt.hash('aluno123', 10), tipo: 'aluno', cpf: '529.982.247-25', telefone: '(31) 99000-0000' },
  });
  await Veiculo.findOrCreate({
    where: { placa: 'AKI5M30' },
    defaults: { placa: 'AKI5M30', tipo: 'carro', modelo: 'Onix', cor: 'Prata', apelido: 'Carro do Joao', usuarioId: aluno.id },
  });
  console.log('Aluno: aluno@sga.pucminas.br / senha: aluno123 (veiculo AKI5M30)');

  console.log('\nSeed concluido com sucesso.');
  await sequelize.close();
}

seed().catch((e) => {
  console.error('Erro no seed:', e);
  process.exit(1);
});
