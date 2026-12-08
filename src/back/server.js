const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { sequelize } = require('./src/models');
const rotas = require('./src/routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');

// Cabecalhos de seguranca basicos (sem dependencia externa).
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-XSS-Protection', '0');
  next();
});

app.use(cors());
app.use(express.json({ limit: '256kb' }));

// Limitador de tentativas para as rotas de autenticacao (anti brute force).
const tentativas = new Map();
const JANELA_MS = 15 * 60 * 1000;
const MAX_TENTATIVAS = 20;
app.use('/api/auth', (req, res, next) => {
  const agora = Date.now();
  const chave = req.ip;
  const reg = tentativas.get(chave) || { contagem: 0, inicio: agora };
  if (agora - reg.inicio > JANELA_MS) { reg.contagem = 0; reg.inicio = agora; }
  reg.contagem += 1;
  tentativas.set(chave, reg);
  if (reg.contagem > MAX_TENTATIVAS) {
    return res.status(429).json({ erro: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.' });
  }
  next();
});

// Logging de requisicoes (sem expor campos sensiveis).
const CAMPOS_SENSIVEIS = ['senha', 'token', 'codigo'];
app.use((req, res, next) => {
  const inicio = Date.now();
  res.on('finish', () => {
    const duracao = Date.now() - inicio;
    let log = `${req.method} ${req.originalUrl} ${res.statusCode} ${duracao}ms`;
    if (['POST', 'PUT', 'PATCH'].includes(req.method) && req.body) {
      const corpo = { ...req.body };
      for (const campo of CAMPOS_SENSIVEIS) if (campo in corpo) corpo[campo] = '***';
      log += ` body=${JSON.stringify(corpo)}`;
    }
    console.log(log);
  });
  next();
});

// API
app.use('/api', rotas);

// Serve o front-end estatico (pasta src/front)
const frontDir = path.join(__dirname, '..', 'front');
app.use(express.static(frontDir));

// Qualquer rota nao-API que nao seja arquivo cai no index (login)
app.get(/^\/(?!api).*/, (req, res) => {
  res.sendFile(path.join(frontDir, 'index.html'));
});

// Inicializacao: conecta no banco, sincroniza os models e sobe o servidor.
async function iniciar() {
  try {
    await sequelize.authenticate();
    await sequelize.sync(); // cria as tabelas se nao existirem
    console.log('Banco de dados conectado e sincronizado.');
    app.listen(PORT, () => {
      console.log(`PuCar rodando em http://localhost:${PORT}`);
    });
  } catch (e) {
    console.error('Falha ao iniciar o servidor:', e.message);
    console.error('Verifique as credenciais do MySQL no arquivo .env e se o banco existe.');
    process.exit(1);
  }
}

iniciar();
