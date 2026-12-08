const { Op } = require('sequelize');
const { Registro, Veiculo, Usuario, Estacionamento } = require('../models');
const { registrarLog } = require('../services/auditoria');
const { normalizarPlaca } = require('./veiculoController');

// RF-008: busca os dados do proprietario e do veiculo pela placa,
// incluindo eventual entrada ativa.
async function buscarPorPlaca(req, res) {
  const placa = normalizarPlaca(req.params.placa);
  const veiculo = await Veiculo.findByPk(placa, {
    include: [{ model: Usuario, as: 'dono' }],
  });
  const ativo = await Registro.findOne({ where: { placa, status: 'ativo' }, include: [{ model: Estacionamento, as: 'estacionamento' }] });
  if (!veiculo) {
    return res.json({ encontrado: false, veiculo: null, dono: null, registroAtivo: ativo });
  }
  const dono = veiculo.dono ? {
    id: veiculo.dono.id, nome: veiculo.dono.nome, email: veiculo.dono.email,
    cpf: veiculo.dono.cpf, telefone: veiculo.dono.telefone, tipo: veiculo.dono.tipo,
  } : null;
  return res.json({ encontrado: true, veiculo: { placa: veiculo.placa, tipo: veiculo.tipo, modelo: veiculo.modelo, cor: veiculo.cor, apelido: veiculo.apelido }, dono, registroAtivo: ativo });
}

// Confere capacidade do estacionamento para o tipo de veiculo.
function temVaga(est, tipo) {
  if (tipo === 'moto') return est.ocupacao_motos < est.capacidade_motos;
  return est.ocupacao_carros < est.capacidade_carros;
}

// Regras de toda entrada: o estacionamento existe, respeita a exclusividade de
// professores, a placa nao esta no patio e ha vaga para o tipo do veiculo.
// Devolve { est } quando a entrada pode ser feita, ou { status, erro } quando nao.
async function conferirEntrada({ placa, estacionamentoId, tipoVeiculo, ehProfessor }) {
  const est = await Estacionamento.findByPk(estacionamentoId);
  if (!est) return { status: 404, erro: 'Estacionamento nao encontrado.' };
  if (est.somente_professores && !ehProfessor) {
    return { status: 403, erro: 'Este estacionamento e exclusivo para professores.' };
  }
  const ativo = await Registro.findOne({ where: { placa, status: 'ativo' } });
  if (ativo) return { status: 409, erro: 'Este veiculo ja possui uma entrada ativa.' };
  if (!temVaga(est, tipoVeiculo)) {
    return { status: 409, erro: `Nao ha vagas de ${tipoVeiculo} neste estacionamento.` };
  }
  return { est };
}

// Cria o registro de entrada ativo e ocupa uma vaga do tipo do veiculo (RF-005/RF-006).
async function ocuparVaga(est, dadosDoRegistro) {
  const agora = new Date();
  const registro = await Registro.create({
    estacionamentoId: est.id,
    data: agora.toISOString().slice(0, 10),
    horario_entrada: agora,
    status: 'ativo',
    ...dadosDoRegistro,
  });
  if (dadosDoRegistro.tipo_veiculo === 'moto') est.ocupacao_motos += 1; else est.ocupacao_carros += 1;
  await est.save();
  return registro;
}

// RF-004: registra a entrada de um veiculo de usuario cadastrado.
async function registrarEntrada(req, res) {
  try {
    const placa = normalizarPlaca(req.body.placa);
    const { estacionamentoId } = req.body;
    if (!placa || !estacionamentoId) {
      return res.status(400).json({ erro: 'Placa e estacionamento sao obrigatorios.' });
    }

    // RF-003: so entra veiculo cadastrado e com dono
    const veiculo = await Veiculo.findByPk(placa, { include: [{ model: Usuario, as: 'dono' }] });
    if (!veiculo || !veiculo.dono) {
      return res.status(404).json({ erro: 'Veiculo nao cadastrado. Acesso nao autorizado.' });
    }

    const { est, status, erro } = await conferirEntrada({
      placa, estacionamentoId, tipoVeiculo: veiculo.tipo, ehProfessor: veiculo.dono.tipo === 'professor',
    });
    if (erro) return res.status(status).json({ erro });

    const registro = await ocuparVaga(est, {
      placa,
      tipo_veiculo: veiculo.tipo,
      usuarioId: veiculo.dono.id,
      is_visitante: false,
      porteiroId: req.usuario.id,
    });

    await registrarLog(req.usuario.id, 'ENTRADA', `Entrada placa ${placa} no estacionamento ${est.nome}.`);
    return res.status(201).json({ registro });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao registrar entrada.' });
  }
}

// Registra a entrada de um visitante (sem conta), com dados informados na hora.
async function registrarEntradaVisitante(req, res) {
  try {
    const placa = normalizarPlaca(req.body.placa);
    const { estacionamentoId, tipo_veiculo, nome, cpf, email, telefone } = req.body;

    const faltando = [];
    if (!placa) faltando.push('placa');
    if (!estacionamentoId) faltando.push('estacionamento');
    if (!tipo_veiculo) faltando.push('tipo do veiculo');
    if (!nome || !nome.trim()) faltando.push('nome');
    if (!telefone || !telefone.trim()) faltando.push('telefone');
    if (faltando.length) {
      return res.status(400).json({ erro: `Preencha os campos obrigatorios: ${faltando.join(', ')}.` });
    }
    if (!['carro', 'moto'].includes(tipo_veiculo)) {
      return res.status(400).json({ erro: 'Tipo de veiculo invalido.' });
    }

    // Placa de usuario cadastrado nao entra como visitante.
    const veiculoCadastrado = await Veiculo.findByPk(placa);
    if (veiculoCadastrado) {
      return res.status(409).json({ erro: 'Placa ja cadastrada para um usuario, use o registro de entrada e saida acima.' });
    }

    const est = await Estacionamento.findByPk(estacionamentoId);
    if (!est) return res.status(404).json({ erro: 'Estacionamento nao encontrado.' });
    if (est.somente_professores) {
      return res.status(403).json({ erro: 'Este estacionamento e exclusivo para professores.' });
    }
    const ativo = await Registro.findOne({ where: { placa, status: 'ativo' } });
    if (ativo) return res.status(409).json({ erro: 'Este veiculo ja possui uma entrada ativa.' });
    if (!temVaga(est, tipo_veiculo)) {
      return res.status(409).json({ erro: `Nao ha vagas de ${tipo_veiculo} neste estacionamento.` });
    }

    const agora = new Date();
    const registro = await Registro.create({
      estacionamentoId: est.id,
      data: agora.toISOString().slice(0, 10),
      horario_entrada: agora,
      tipo_veiculo,
      placa,
      usuarioId: null,
      is_visitante: true,
      visitante_nome: nome,
      visitante_cpf: cpf,
      visitante_email: email,
      visitante_telefone: telefone,
      porteiroId: req.usuario.id,
      status: 'ativo',
    });
    if (tipo_veiculo === 'moto') est.ocupacao_motos += 1; else est.ocupacao_carros += 1;
    await est.save();
    await registrarLog(req.usuario.id, 'ENTRADA_VISITANTE', `Entrada visitante placa ${placa}.`);
    return res.status(201).json({ registro });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao registrar visitante.' });
  }
}

// RF-005: registra a saida, liberando a vaga.
async function registrarSaida(req, res) {
  try {
    const placa = normalizarPlaca(req.body.placa);
    const registro = await Registro.findOne({ where: { placa, status: 'ativo' }, include: [{ model: Estacionamento, as: 'estacionamento' }] });
    if (!registro) {
      return res.status(404).json({ erro: 'Nao ha entrada ativa para esta placa.' });
    }
    registro.horario_saida = new Date();
    registro.status = 'finalizado';
    await registro.save();

    const est = registro.estacionamento;
    if (registro.tipo_veiculo === 'moto') est.ocupacao_motos = Math.max(0, est.ocupacao_motos - 1);
    else est.ocupacao_carros = Math.max(0, est.ocupacao_carros - 1);
    await est.save();

    await registrarLog(req.usuario.id, 'SAIDA', `Saida placa ${placa} do estacionamento ${est.nome}.`);
    return res.json({ registro });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao registrar saida.' });
  }
}

// Historico: aluno/professor veem o proprio (RF-009); porteiro/admin veem tudo,
// com filtros opcionais por placa e data.
async function historico(req, res) {
  try {
    const where = {};
    if (['aluno', 'professor'].includes(req.usuario.tipo)) {
      where.usuarioId = req.usuario.id;
    } else {
      if (req.query.placa) where.placa = normalizarPlaca(req.query.placa);
      if (req.query.data) where.data = req.query.data;
      if (req.query.status) where.status = req.query.status;
    }
    const registros = await Registro.findAll({
      where,
      include: [
        { model: Estacionamento, as: 'estacionamento' },
        { model: Usuario, as: 'usuario', attributes: ['id', 'nome', 'email'] },
      ],
      order: [['horario_entrada', 'DESC']],
      limit: 500,
    });
    return res.json({ registros });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao buscar historico.' });
  }
}

module.exports = { buscarPorPlaca, registrarEntrada, registrarEntradaVisitante, registrarSaida, historico };
