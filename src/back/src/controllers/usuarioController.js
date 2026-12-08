const bcrypt = require('bcryptjs');
const { Usuario, Veiculo } = require('../models');
const { semSenha } = require('./authController');
const { registrarLog } = require('../services/auditoria');
const { validarCpf, validarTelefone, validarSenha, MSG } = require('../utils/validacao');

// Valida os campos opcionais que, quando informados, precisam estar no formato correto.
function checarDados({ cpf, telefone, senha }, { senhaObrigatoria = false } = {}) {
  if (cpf !== undefined && cpf !== null && cpf !== '' && !validarCpf(cpf)) return MSG.cpf;
  if (telefone !== undefined && telefone !== null && telefone !== '' && !validarTelefone(telefone)) return MSG.telefone;
  if ((senhaObrigatoria || (senha !== undefined && senha !== null && senha !== '')) && !validarSenha(senha)) return MSG.senha;
  return null;
}

// Perfil do proprio usuario logado, com os veiculos (tela "Meus Dados").
async function meuPerfil(req, res) {
  const usuario = await Usuario.findByPk(req.usuario.id, {
    include: [{ model: Veiculo, as: 'veiculos' }],
  });
  if (!usuario) return res.status(404).json({ erro: 'Usuario nao encontrado.' });
  return res.json({ usuario: semSenha(usuario) });
}

// Edicao dos proprios dados (nome, telefone, cpf e, opcionalmente, senha).
async function editarMeuPerfil(req, res) {
  try {
    const usuario = await Usuario.findByPk(req.usuario.id);
    if (!usuario) return res.status(404).json({ erro: 'Usuario nao encontrado.' });

    const { nome, telefone, cpf, senha } = req.body;
    const erro = checarDados({ cpf, telefone, senha });
    if (erro) return res.status(400).json({ erro });
    if (nome) usuario.nome = nome;
    if (telefone !== undefined) usuario.telefone = telefone;
    if (cpf !== undefined) usuario.cpf = cpf;
    if (senha) usuario.senha = await bcrypt.hash(senha, 10);
    await usuario.save();
    await registrarLog(usuario.id, 'EDICAO_PERFIL', `Usuario ${usuario.email} editou o proprio perfil.`);
    return res.json({ usuario: semSenha(usuario) });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao editar perfil.' });
  }
}

// ----- Admin (RF-001): cadastrar, editar e remover usuarios -----

async function listar(req, res) {
  const { tipo } = req.query;
  const where = tipo ? { tipo } : {};
  const usuarios = await Usuario.findAll({ where, order: [['nome', 'ASC']] });
  return res.json({ usuarios: usuarios.map(semSenha) });
}

async function criar(req, res) {
  try {
    let { nome, email, senha, cpf, telefone, tipo, codigo_pessoa } = req.body;
    email = (email || '').trim().toLowerCase();
    if (!nome || !email || !senha || !tipo) {
      return res.status(400).json({ erro: 'Nome, e-mail, senha e tipo sao obrigatorios.' });
    }
    if (!['aluno', 'professor', 'porteiro', 'admin'].includes(tipo)) {
      return res.status(400).json({ erro: 'Tipo de usuario invalido.' });
    }
    const erroDados = checarDados({ cpf, telefone, senha }, { senhaObrigatoria: true });
    if (erroDados) return res.status(400).json({ erro: erroDados });
    const existe = await Usuario.findOne({ where: { email } });
    if (existe) return res.status(409).json({ erro: 'Ja existe uma conta com este e-mail.' });

    const hash = await bcrypt.hash(senha, 10);
    const usuario = await Usuario.create({ nome, email, senha: hash, cpf, telefone, tipo, codigo_pessoa });
    await registrarLog(req.usuario.id, 'ADMIN_CRIAR_USUARIO', `Admin criou ${tipo}: ${email}`);
    return res.status(201).json({ usuario: semSenha(usuario) });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao criar usuario.' });
  }
}

async function atualizar(req, res) {
  try {
    const usuario = await Usuario.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ erro: 'Usuario nao encontrado.' });
    const { nome, telefone, cpf, tipo, senha, codigo_pessoa } = req.body;
    const erro = checarDados({ cpf, telefone, senha });
    if (erro) return res.status(400).json({ erro });
    if (nome) usuario.nome = nome;
    if (telefone !== undefined) usuario.telefone = telefone;
    if (cpf !== undefined) usuario.cpf = cpf;
    if (tipo) usuario.tipo = tipo;
    if (codigo_pessoa !== undefined) usuario.codigo_pessoa = codigo_pessoa;
    if (senha) usuario.senha = await bcrypt.hash(senha, 10);
    await usuario.save();
    await registrarLog(req.usuario.id, 'ADMIN_EDITAR_USUARIO', `Admin editou usuario ${usuario.email}`);
    return res.json({ usuario: semSenha(usuario) });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao atualizar usuario.' });
  }
}

async function remover(req, res) {
  try {
    const usuario = await Usuario.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ erro: 'Usuario nao encontrado.' });
    if (usuario.id === req.usuario.id) {
      return res.status(400).json({ erro: 'Voce nao pode remover a propria conta.' });
    }
    const email = usuario.email;
    await usuario.destroy();
    await registrarLog(req.usuario.id, 'ADMIN_REMOVER_USUARIO', `Admin removeu usuario ${email}`);
    return res.json({ mensagem: 'Usuario removido.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao remover usuario.' });
  }
}

module.exports = { meuPerfil, editarMeuPerfil, listar, criar, atualizar, remover };
