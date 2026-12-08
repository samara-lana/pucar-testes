// Testes unitários dos middlewares de autenticação e de permissão (src/middleware/auth.js).
const { gerarToken, autenticar, exigirPapel } = require('../../src/middleware/auth');

// Resposta falsa do Express: guarda o status e o JSON enviados.
function respostaFalsa() {
  const res = {};
  res.status = jest.fn((codigo) => { res.codigo = codigo; return res; });
  res.json = jest.fn((corpo) => { res.corpo = corpo; return res; });
  return res;
}

describe('Middleware de autenticação e permissão', () => {
  test('CT-U07 - autenticar bloqueia requisição sem token ou com token inválido e libera token válido', () => {
    // Sem token
    let req = { headers: {} };
    let res = respostaFalsa();
    let next = jest.fn();
    autenticar(req, res, next);
    expect(res.codigo).toBe(401);
    expect(next).not.toHaveBeenCalled();

    // Token inválido
    req = { headers: { authorization: 'Bearer token-falso' } };
    res = respostaFalsa();
    autenticar(req, res, next);
    expect(res.codigo).toBe(401);
    expect(res.corpo.erro).toBe('Token invalido ou expirado.');
    expect(next).not.toHaveBeenCalled();

    // Token válido
    const token = gerarToken({ id: 7, nome: 'Joao', email: 'aluno@sga.pucminas.br', tipo: 'aluno' });
    req = { headers: { authorization: `Bearer ${token}` } };
    res = respostaFalsa();
    autenticar(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(req.usuario).toMatchObject({ id: 7, tipo: 'aluno' });
  });

  test('CT-U08 - exigirPapel libera o papel permitido e devolve 403 para os outros', () => {
    const somenteAdmin = exigirPapel('admin');

    const next = jest.fn();
    somenteAdmin({ usuario: { tipo: 'admin' } }, respostaFalsa(), next);
    expect(next).toHaveBeenCalledTimes(1);

    const res = respostaFalsa();
    const nextAluno = jest.fn();
    somenteAdmin({ usuario: { tipo: 'aluno' } }, res, nextAluno);
    expect(res.codigo).toBe(403);
    expect(nextAluno).not.toHaveBeenCalled();
  });
});
