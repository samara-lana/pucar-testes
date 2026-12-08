// Helpers de comunicacao com a API e de sessao (token JWT + usuario).
const API_BASE = '/api';

const Sessao = {
  get token() { return localStorage.getItem('pucar_token'); },
  get usuario() {
    const raw = localStorage.getItem('pucar_usuario');
    return raw ? JSON.parse(raw) : null;
  },
  salvar(token, usuario) {
    localStorage.setItem('pucar_token', token);
    localStorage.setItem('pucar_usuario', JSON.stringify(usuario));
  },
  limpar() {
    localStorage.removeItem('pucar_token');
    localStorage.removeItem('pucar_usuario');
  },
  logado() { return !!this.token; },
};

// Faz uma requisicao a API. Lanca um Error com a mensagem do backend quando falha.
async function api(caminho, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && Sessao.token) headers['Authorization'] = `Bearer ${Sessao.token}`;

  const resp = await fetch(API_BASE + caminho, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let dados = {};
  try { dados = await resp.json(); } catch (e) { /* sem corpo */ }

  if (resp.status === 401 && Sessao.logado()) {
    // token expirado: derruba a sessao
    Sessao.limpar();
    window.location.href = '/index.html';
    return;
  }
  if (!resp.ok) {
    throw new Error(dados.erro || 'Erro inesperado. Tente novamente.');
  }
  return dados;
}
