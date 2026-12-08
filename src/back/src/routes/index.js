const express = require('express');
const router = express.Router();

const { autenticar, exigirPapel } = require('../middleware/auth');
const auth = require('../controllers/authController');
const usuario = require('../controllers/usuarioController');
const veiculo = require('../controllers/veiculoController');
const estacionamento = require('../controllers/estacionamentoController');
const registro = require('../controllers/registroController');
const professor = require('../controllers/professorController');
const dominio = require('../controllers/dominioController');

// ----- Autenticacao (publicas) -----
router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);
router.post('/auth/request-code', auth.requestCode);
router.post('/auth/login-code', auth.loginCode);
router.get('/auth/me', autenticar, auth.me);
router.get('/auth/dominios', dominio.publicos);

// ----- Perfil do proprio usuario -----
router.get('/usuarios/me', autenticar, usuario.meuPerfil);
router.put('/usuarios/me', autenticar, usuario.editarMeuPerfil);

// ----- Veiculos (do proprio usuario) -----
router.get('/veiculos', autenticar, veiculo.listarMeus);
router.post('/veiculos', autenticar, veiculo.criar);
router.put('/veiculos/:placa', autenticar, veiculo.atualizar);
router.delete('/veiculos/:placa', autenticar, veiculo.remover);

// ----- Estacionamentos -----
router.get('/estacionamentos', autenticar, estacionamento.listar);
router.get('/estacionamentos/:id', autenticar, estacionamento.obter);
router.post('/estacionamentos', autenticar, exigirPapel('admin'), estacionamento.criar);
router.put('/estacionamentos/:id', autenticar, exigirPapel('admin'), estacionamento.atualizar);
router.delete('/estacionamentos/:id', autenticar, exigirPapel('admin'), estacionamento.remover);

// ----- Registros de entrada/saida (porteiro e admin) -----
router.get('/registros/historico', autenticar, registro.historico);
router.get('/registros/placa/:placa', autenticar, exigirPapel('porteiro', 'admin'), registro.buscarPorPlaca);
router.post('/registros/entrada', autenticar, exigirPapel('porteiro', 'admin'), registro.registrarEntrada);
router.post('/registros/entrada-visitante', autenticar, exigirPapel('porteiro', 'admin'), registro.registrarEntradaVisitante);
router.post('/registros/saida', autenticar, exigirPapel('porteiro', 'admin'), registro.registrarSaida);

// ----- Administracao de usuarios (admin) -----
router.get('/usuarios', autenticar, exigirPapel('admin'), usuario.listar);
router.post('/usuarios', autenticar, exigirPapel('admin'), usuario.criar);
router.put('/usuarios/:id', autenticar, exigirPapel('admin'), usuario.atualizar);
router.delete('/usuarios/:id', autenticar, exigirPapel('admin'), usuario.remover);

// ----- Professores autorizados (admin) -----
router.get('/professores-autorizados', autenticar, exigirPapel('admin'), professor.listar);
router.post('/professores-autorizados', autenticar, exigirPapel('admin'), professor.criar);
router.post('/professores-autorizados/importar', autenticar, exigirPapel('admin'), professor.importar);
router.post('/professores-autorizados/remover-massa', autenticar, exigirPapel('admin'), professor.removerEmMassa);
router.delete('/professores-autorizados/:id', autenticar, exigirPapel('admin'), professor.remover);

// ----- Dominios institucionais (admin) -----
router.get('/dominios', autenticar, exigirPapel('admin'), dominio.listar);
router.post('/dominios', autenticar, exigirPapel('admin'), dominio.criar);
router.delete('/dominios/:id', autenticar, exigirPapel('admin'), dominio.remover);

module.exports = router;
