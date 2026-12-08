// Prepara o ambiente dos testes funcionais automatizados:
// 1) cria o banco de teste (separado do banco de uso normal) e apaga os dados antigos;
// 2) roda o seed do projeto (admin, porteiro, aluno, estacionamentos...);
// 3) sobe o servidor do PuCar numa porta só para os testes.
// No final (globalTeardown), o servidor é desligado.
const path = require('path');
const { spawn, spawnSync } = require('child_process');

const RAIZ_BACK = path.join(__dirname, '..', '..', '..');
const PORTA = process.env.PORTA_TESTE || '3100';
const BANCO = process.env.BANCO_TESTE || 'pucar_testes';

// Variáveis que o servidor e o seed vão usar durante os testes.
function variaveisDeTeste() {
  return {
    ...process.env,
    PORT: PORTA,
    DB_NAME: BANCO,
    DOMINIO_INSTITUCIONAL: '@sga.pucminas.br',
    ADMIN_EMAIL: 'admin@sga.pucminas.br',
    ADMIN_SENHA: 'admin123',
    SMTP_USER: '', // código de login vai para o console, não para e-mail
  };
}

async function criarBancoLimpo() {
  require('dotenv').config({ path: path.join(RAIZ_BACK, '.env') });
  const mysql = require('mysql2/promise');
  const conexao = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
  });
  await conexao.query(`DROP DATABASE IF EXISTS \`${BANCO}\``);
  await conexao.query(`CREATE DATABASE \`${BANCO}\` CHARACTER SET utf8mb4`);
  await conexao.end();
}

function rodarSeed() {
  const r = spawnSync(process.execPath, ['src/seed.js'], { cwd: RAIZ_BACK, env: variaveisDeTeste(), encoding: 'utf8' });
  if (r.status !== 0) throw new Error('Falha no seed do banco de teste:\n' + r.stdout + r.stderr);
}

async function esperarServidor(url, tentativas = 60) {
  for (let i = 0; i < tentativas; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch (e) { /* ainda subindo */ }
    await new Promise((ok) => setTimeout(ok, 500));
  }
  throw new Error('O servidor do PuCar não respondeu em ' + url);
}

async function subirAmbiente() {
  await criarBancoLimpo();
  rodarSeed();
  const servidor = spawn(process.execPath, ['server.js'], { cwd: RAIZ_BACK, env: variaveisDeTeste(), stdio: ['ignore', 'pipe', 'pipe'] });
  let saida = '';
  servidor.stdout.on('data', (d) => { saida += d; });
  servidor.stderr.on('data', (d) => { saida += d; });
  servidor.on('exit', (codigo) => { if (codigo) console.error('Servidor encerrou com erro:\n' + saida); });
  globalThis.__SERVIDOR_PUCAR__ = servidor;
  await esperarServidor(`http://localhost:${PORTA}/`);
}

async function derrubarAmbiente() {
  const servidor = globalThis.__SERVIDOR_PUCAR__;
  if (servidor && !servidor.killed) servidor.kill();
}

module.exports = { subirAmbiente, derrubarAmbiente, PORTA };
