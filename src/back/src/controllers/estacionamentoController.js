const { Estacionamento } = require('../models');
const { registrarLog } = require('../services/auditoria');

// Acrescenta os campos calculados de vagas disponiveis.
function comDisponibilidade(est) {
  const e = est.toJSON ? est.toJSON() : est;
  e.disponivel_carros = Math.max(0, e.capacidade_carros - e.ocupacao_carros);
  e.disponivel_motos = Math.max(0, e.capacidade_motos - e.ocupacao_motos);
  return e;
}

// Lista os estacionamentos com vagas em tempo real (RF-006 e RF-007).
async function listar(req, res) {
  const lista = await Estacionamento.findAll({ order: [['numero_portaria', 'ASC']] });
  return res.json({ estacionamentos: lista.map(comDisponibilidade) });
}

async function obter(req, res) {
  const est = await Estacionamento.findByPk(req.params.id);
  if (!est) return res.status(404).json({ erro: 'Estacionamento nao encontrado.' });
  return res.json({ estacionamento: comDisponibilidade(est) });
}

// ----- Admin: configurar estacionamentos -----

async function criar(req, res) {
  try {
    const { nome, numero_portaria, capacidade_carros, capacidade_motos, somente_professores } = req.body;
    if (!nome || numero_portaria === undefined) {
      return res.status(400).json({ erro: 'Nome e numero da portaria sao obrigatorios.' });
    }
    const est = await Estacionamento.create({
      nome,
      numero_portaria,
      capacidade_carros: capacidade_carros || 0,
      capacidade_motos: capacidade_motos || 0,
      somente_professores: !!somente_professores,
    });
    await registrarLog(req.usuario.id, 'CRIAR_ESTACIONAMENTO', `Estacionamento ${nome} criado.`);
    return res.status(201).json({ estacionamento: comDisponibilidade(est) });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao criar estacionamento.' });
  }
}

function estaEmUso(est) {
  return est.ocupacao_carros > 0 || est.ocupacao_motos > 0;
}

async function atualizar(req, res) {
  try {
    const est = await Estacionamento.findByPk(req.params.id);
    if (!est) return res.status(404).json({ erro: 'Estacionamento nao encontrado.' });
    if (estaEmUso(est)) {
      return res.status(409).json({ erro: 'Nao e possivel editar: ha veiculos ocupando vagas neste estacionamento.' });
    }
    const { nome, numero_portaria, capacidade_carros, capacidade_motos, somente_professores } = req.body;
    if (nome) est.nome = nome;
    if (numero_portaria !== undefined) est.numero_portaria = numero_portaria;
    if (capacidade_carros !== undefined) est.capacidade_carros = capacidade_carros;
    if (capacidade_motos !== undefined) est.capacidade_motos = capacidade_motos;
    if (somente_professores !== undefined) est.somente_professores = !!somente_professores;
    await est.save();
    await registrarLog(req.usuario.id, 'EDITAR_ESTACIONAMENTO', `Estacionamento ${est.nome} editado.`);
    return res.json({ estacionamento: comDisponibilidade(est) });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao atualizar estacionamento.' });
  }
}

async function remover(req, res) {
  try {
    const est = await Estacionamento.findByPk(req.params.id);
    if (!est) return res.status(404).json({ erro: 'Estacionamento nao encontrado.' });
    if (estaEmUso(est)) {
      return res.status(409).json({ erro: 'Nao e possivel excluir: ha veiculos ocupando vagas neste estacionamento.' });
    }
    const nome = est.nome;
    await est.destroy();
    await registrarLog(req.usuario.id, 'REMOVER_ESTACIONAMENTO', `Estacionamento ${nome} removido.`);
    return res.json({ mensagem: 'Estacionamento removido.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao remover estacionamento.' });
  }
}

module.exports = { listar, obter, criar, atualizar, remover, comDisponibilidade };
