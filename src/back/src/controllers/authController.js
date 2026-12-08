const bcrypt = require('bcryptjs');
const { Usuario, ProfessorAutorizado, CodigoLogin } = require('../models');
const { gerarToken } = require('../middleware/auth');
const { enviarCodigoLogin } = require('../services/emailService');
const { registrarLog } = require('../services/auditoria');
const { validarCpf, validarTelefone, validarSenha, MSG } = require('../utils/validacao');
const { listarDominios } = require('./dominioController');

function semSenha(usuario) {
  const obj = usuario.toJSON ? usuario.toJSON() : usuario;
  delete obj.senha;
  return obj;
}

// Confere o formato dos dados do cadastro. Devolve a mensagem de erro ou null.
function validarDadosCadastro({ nome, email, senha, cpf, telefone, tipo }) {
  if (!nome || !email || !senha) return 'Nome, e-mail e senha sao obrigatorios.';
  if (!['aluno', 'professor'].includes(tipo)) return 'Apenas alunos e professores podem se cadastrar.';
  if (!validarSenha(senha)) return MSG.senha;
  if (cpf && !validarCpf(cpf)) return MSG.cpf;
  if (telefone && !validarTelefone(telefone)) return MSG.telefone;
  return null;
}

// Confere se a pessoa pode ter conta: aluno precisa de e-mail institucional e
// professor precisa estar na lista de professores autorizados.
// Devolve { status, erro } quando nao pode, ou null quando pode.
async function verificarElegibilidade({ tipo, email, codigo_pessoa }) {
  if (tipo === 'aluno') {
    const dominios = await listarDominios();
    if (dominios.some((d) => email.endsWith(d))) return null;
    return { status: 400, erro: `O e-mail de aluno deve ser institucional (${dominios.join(', ')}).` };
  }
  if (!codigo_pessoa) return { status: 400, erro: 'Informe o codigo de pessoa do professor.' };
  const autorizado = await ProfessorAutorizado.findOne({ where: { email } });
  if (autorizado && String(autorizado.codigo_pessoa) === String(codigo_pessoa)) return null;
  return { status: 403, erro: 'Professor nao autorizado. E-mail ou codigo de pessoa invalidos.' };
}

// Cadastro: apenas alunos (e-mail institucional) e professores (validados na
// tabela de professores autorizados). Porteiro/admin nao se auto-cadastram.
async function register(req, res) {
  try {
    const dados = { ...req.body, email: (req.body.email || '').trim().toLowerCase() };

    const erro = validarDadosCadastro(dados);
    if (erro) return res.status(400).json({ erro });

    if (await Usuario.findOne({ where: { email: dados.email } })) {
      return res.status(409).json({ erro: 'Ja existe uma conta com este e-mail.' });
    }

    const recusa = await verificarElegibilidade(dados);
    if (recusa) return res.status(recusa.status).json({ erro: recusa.erro });

    const { nome, email, senha, cpf, telefone, tipo, codigo_pessoa } = dados;
    const hash = await bcrypt.hash(senha, 10);
    const usuario = await Usuario.create({ nome, email, senha: hash, cpf, telefone, tipo, codigo_pessoa });
    await registrarLog(usuario.id, 'CADASTRO_USUARIO', `Novo ${tipo}: ${email}`);

    return res.status(201).json({ token: gerarToken(usuario), usuario: semSenha(usuario) });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao cadastrar usuario.' });
  }
}

// Login por e-mail + senha.
async function login(req, res) {
  try {
    let { email, senha } = req.body;
    email = (email || '').trim().toLowerCase();
    const usuario = await Usuario.findOne({ where: { email } });
    if (!usuario || !(await bcrypt.compare(senha || '', usuario.senha))) {
      return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
    }
    const token = gerarToken(usuario);
    return res.json({ token, usuario: semSenha(usuario) });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao fazer login.' });
  }
}

// Solicita um codigo de login enviado por e-mail (login sem senha).
async function requestCode(req, res) {
  try {
    let { email } = req.body;
    email = (email || '').trim().toLowerCase();
    const usuario = await Usuario.findOne({ where: { email } });
    // Resposta neutra para nao revelar quais e-mails existem.
    if (!usuario) {
      return res.json({ mensagem: 'Se o e-mail existir, um codigo sera enviado.' });
    }
    const codigo = String(Math.floor(100000 + Math.random() * 900000));
    const expira = new Date(Date.now() + 10 * 60 * 1000);
    await CodigoLogin.create({ email, codigo, expira_em: expira, usado: false });
    const resultado = await enviarCodigoLogin(email, codigo);
    return res.json({ mensagem: 'Se o e-mail existir, um codigo sera enviado.', modo: resultado.modo });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao solicitar codigo.' });
  }
}

// Login validando o codigo recebido por e-mail.
async function loginCode(req, res) {
  try {
    let { email, codigo } = req.body;
    email = (email || '').trim().toLowerCase();
    const registro = await CodigoLogin.findOne({
      where: { email, codigo: String(codigo || ''), usado: false },
      order: [['id', 'DESC']],
    });
    if (!registro || new Date(registro.expira_em) < new Date()) {
      return res.status(401).json({ erro: 'Codigo invalido ou expirado.' });
    }
    registro.usado = true;
    await registro.save();

    const usuario = await Usuario.findOne({ where: { email } });
    if (!usuario) return res.status(404).json({ erro: 'Usuario nao encontrado.' });

    const token = gerarToken(usuario);
    return res.json({ token, usuario: semSenha(usuario) });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro ao validar codigo.' });
  }
}

// Retorna os dados do usuario logado.
async function me(req, res) {
  const usuario = await Usuario.findByPk(req.usuario.id);
  if (!usuario) return res.status(404).json({ erro: 'Usuario nao encontrado.' });
  return res.json({ usuario: semSenha(usuario) });
}

module.exports = { register, login, requestCode, loginCode, me, semSenha };
