const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'segredo-pucar';

// Gera um token JWT para o usuario logado.
function gerarToken(usuario) {
  return jwt.sign(
    { id: usuario.id, nome: usuario.nome, email: usuario.email, tipo: usuario.tipo },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || '8h' }
  );
}

// Middleware que exige um token valido e coloca os dados em req.usuario.
function autenticar(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ erro: 'Token nao informado. Faca login.' });
  }
  try {
    req.usuario = jwt.verify(token, JWT_SECRET);
    next();
  } catch (e) {
    return res.status(401).json({ erro: 'Token invalido ou expirado.' });
  }
}

// Middleware que restringe a rota a determinados papeis (RNF-003).
function exigirPapel(...papeis) {
  return (req, res, next) => {
    if (!req.usuario || !papeis.includes(req.usuario.tipo)) {
      return res.status(403).json({ erro: 'Voce nao tem permissao para esta acao.' });
    }
    next();
  };
}

module.exports = { gerarToken, autenticar, exigirPapel, JWT_SECRET };
