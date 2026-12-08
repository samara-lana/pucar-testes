const { Dominio } = require('../models');
const { registrarLog } = require('../services/auditoria');

const DOMINIO_PADRAO = process.env.DOMINIO_INSTITUCIONAL || '@sga.pucminas.br';
const FORMATO = /^@[^\s@]+\.[^\s@]+$/;

// Normaliza para minusculo e garante que comeca com "@".
function normalizar(valor) {
  let d = String(valor || '').trim().toLowerCase();
  if (d && !d.startsWith('@')) d = '@' + d;
  return d;
}

// Lista de dominios aceitos. Se nada estiver cadastrado, usa o dominio padrao do .env.
async function listarDominios() {
  const lista = await Dominio.findAll({ order: [['dominio', 'ASC']] });
  if (!lista.length) return [DOMINIO_PADRAO];
  return lista.map((d) => d.dominio);
}

// ----- Admin -----
async function listar(req, res) {
  const dominios = await Dominio.findAll({ order: [['dominio', 'ASC']] });
  return res.json({ dominios, padrao: DOMINIO_PADRAO });
}

async function criar(req, res) {
  try {
    const dominio = normalizar(req.body.dominio);
    if (!FORMATO.test(dominio)) {
      return res.status(400).json({ erro: 'Dominio invalido. Use o formato @instituicao.br.' });
    }
    const existe = await Dominio.findOne({ where: { dominio } });
    if (existe) return res.status(409).json({ erro: 'Este dominio ja esta cadastrado.' });
    const novo = await Dominio.create({ dominio });
    await registrarLog(req.usuario.id, 'CRIAR_DOMINIO', `Dominio institucional adicionado: ${dominio}`);
    return res.status(201).json({ dominio: novo });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao adicionar dominio.' });
  }
}

async function remover(req, res) {
  try {
    const d = await Dominio.findByPk(req.params.id);
    if (!d) return res.status(404).json({ erro: 'Dominio nao encontrado.' });
    const nome = d.dominio;
    await d.destroy();
    await registrarLog(req.usuario.id, 'REMOVER_DOMINIO', `Dominio institucional removido: ${nome}`);
    return res.json({ mensagem: 'Dominio removido.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao remover dominio.' });
  }
}

// ----- Publico (usado na tela de cadastro) -----
async function publicos(req, res) {
  const dominios = await listarDominios();
  return res.json({ dominios });
}

module.exports = { listar, criar, remover, publicos, listarDominios };
