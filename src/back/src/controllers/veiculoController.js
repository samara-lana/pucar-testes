const { Veiculo, Registro } = require('../models');
const { registrarLog } = require('../services/auditoria');

function normalizarPlaca(placa) {
  return (placa || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

// Lista os veiculos do usuario logado.
async function listarMeus(req, res) {
  const veiculos = await Veiculo.findAll({ where: { usuarioId: req.usuario.id }, order: [['createdAt', 'DESC']] });
  return res.json({ veiculos });
}

// Cadastra um veiculo. Rejeita placa ja cadastrada (RF-010).
async function criar(req, res) {
  try {
    let { placa, tipo, modelo, cor, apelido } = req.body;
    placa = normalizarPlaca(placa);
    if (!placa || !tipo) {
      return res.status(400).json({ erro: 'Placa e tipo do veiculo sao obrigatorios.' });
    }
    if (!['carro', 'moto'].includes(tipo)) {
      return res.status(400).json({ erro: 'Tipo de veiculo invalido.' });
    }
    const existe = await Veiculo.findByPk(placa);
    if (existe) {
      return res.status(409).json({ erro: 'Esta placa ja esta cadastrada.' });
    }
    const veiculo = await Veiculo.create({ placa, tipo, modelo, cor, apelido, usuarioId: req.usuario.id });
    await registrarLog(req.usuario.id, 'CADASTRO_VEICULO', `Veiculo ${placa} cadastrado.`);
    return res.status(201).json({ veiculo });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao cadastrar veiculo.' });
  }
}

// Edita um veiculo do proprio usuario.
async function atualizar(req, res) {
  try {
    const placa = normalizarPlaca(req.params.placa);
    const veiculo = await Veiculo.findByPk(placa);
    if (!veiculo || veiculo.usuarioId !== req.usuario.id) {
      return res.status(404).json({ erro: 'Veiculo nao encontrado.' });
    }
    const { tipo, modelo, cor, apelido } = req.body;
    if (tipo) veiculo.tipo = tipo;
    if (modelo !== undefined) veiculo.modelo = modelo;
    if (cor !== undefined) veiculo.cor = cor;
    if (apelido !== undefined) veiculo.apelido = apelido;
    await veiculo.save();
    return res.json({ veiculo });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao atualizar veiculo.' });
  }
}

// Remove um veiculo do proprio usuario.
async function remover(req, res) {
  try {
    const placa = normalizarPlaca(req.params.placa);
    const veiculo = await Veiculo.findByPk(placa);
    if (!veiculo || veiculo.usuarioId !== req.usuario.id) {
      return res.status(404).json({ erro: 'Veiculo nao encontrado.' });
    }
    const ativo = await Registro.findOne({ where: { placa, status: 'ativo' } });
    if (ativo) {
      return res.status(400).json({ erro: 'Nao e possivel remover: o veiculo esta com entrada ativa no estacionamento.' });
    }
    await veiculo.destroy();
    await registrarLog(req.usuario.id, 'REMOVER_VEICULO', `Veiculo ${placa} removido.`);
    return res.json({ mensagem: 'Veiculo removido.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao remover veiculo.' });
  }
}

module.exports = { listarMeus, criar, atualizar, remover, normalizarPlaca };
