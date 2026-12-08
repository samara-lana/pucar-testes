const { ProfessorAutorizado } = require('../models');
const { registrarLog } = require('../services/auditoria');

// Gerencia a tabela de professores autorizados (usada na validacao do cadastro).
async function listar(req, res) {
  const lista = await ProfessorAutorizado.findAll({ order: [['nome', 'ASC']] });
  return res.json({ professores: lista });
}

async function criar(req, res) {
  try {
    let { nome, email, codigo_pessoa } = req.body;
    email = (email || '').trim().toLowerCase();
    if (!nome || !email || !codigo_pessoa) {
      return res.status(400).json({ erro: 'Nome, e-mail e codigo de pessoa sao obrigatorios.' });
    }
    const existe = await ProfessorAutorizado.findOne({ where: { email } });
    if (existe) return res.status(409).json({ erro: 'Este e-mail ja esta na lista de autorizados.' });
    const prof = await ProfessorAutorizado.create({ nome, email, codigo_pessoa });
    await registrarLog(req.usuario.id, 'AUTORIZAR_PROFESSOR', `Professor autorizado: ${email}`);
    return res.status(201).json({ professor: prof });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao autorizar professor.' });
  }
}

async function remover(req, res) {
  try {
    const prof = await ProfessorAutorizado.findByPk(req.params.id);
    if (!prof) return res.status(404).json({ erro: 'Registro nao encontrado.' });
    const email = prof.email;
    await prof.destroy();
    await registrarLog(req.usuario.id, 'REVOGAR_PROFESSOR', `Autorizacao removida: ${email}`);
    return res.json({ mensagem: 'Autorizacao removida.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao remover autorizacao.' });
  }
}

const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Importacao em massa via CSV (colunas nome, email, codigo_pessoa).
// Adiciona os validos, ignora os ja existentes e relata as linhas com erro.
async function importar(req, res) {
  try {
    const linhas = Array.isArray(req.body.professores) ? req.body.professores : [];
    if (!linhas.length) {
      return res.status(400).json({ erro: 'Nenhuma linha valida encontrada no arquivo.' });
    }
    let criados = 0;
    let ignorados = 0;
    const erros = [];
    for (let i = 0; i < linhas.length; i++) {
      const nome = (linhas[i].nome || '').trim();
      const email = (linhas[i].email || '').trim().toLowerCase();
      const codigo_pessoa = String(linhas[i].codigo_pessoa || '').trim();
      if (!nome || !email || !codigo_pessoa) {
        erros.push({ linha: i + 1, motivo: 'nome, email e codigo_pessoa sao obrigatorios' });
        continue;
      }
      if (!FORMATO_EMAIL.test(email)) {
        erros.push({ linha: i + 1, motivo: `e-mail invalido (${email})` });
        continue;
      }
      const existe = await ProfessorAutorizado.findOne({ where: { email } });
      if (existe) { ignorados++; continue; }
      await ProfessorAutorizado.create({ nome, email, codigo_pessoa });
      criados++;
    }
    await registrarLog(req.usuario.id, 'IMPORTAR_PROFESSORES', `Importacao: ${criados} criados, ${ignorados} ignorados, ${erros.length} com erro.`);
    return res.json({ criados, ignorados, erros });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao importar professores.' });
  }
}

// Exclusao em massa via CSV: remove os e-mails informados que existirem na lista.
async function removerEmMassa(req, res) {
  try {
    const emails = (Array.isArray(req.body.emails) ? req.body.emails : [])
      .map((e) => String(e || '').trim().toLowerCase())
      .filter(Boolean);
    if (!emails.length) {
      return res.status(400).json({ erro: 'Nenhum e-mail valido encontrado no arquivo.' });
    }
    const removidos = await ProfessorAutorizado.destroy({ where: { email: emails } });
    await registrarLog(req.usuario.id, 'REVOGAR_PROFESSORES', `Exclusao em massa: ${removidos} removidos.`);
    return res.json({ removidos, naoEncontrados: emails.length - removidos });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao remover professores.' });
  }
}

module.exports = { listar, criar, remover, importar, removerEmMassa };
