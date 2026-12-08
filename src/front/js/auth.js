// Tela de login (e-mail + senha). Redireciona conforme o papel.

// Se ja estiver logado, vai direto para a tela inicial do papel.
if (Sessao.logado()) {
  window.location.href = 'pages/' + PucarUI.telaInicial(Sessao.usuario.tipo);
}

document.getElementById('formLogin').addEventListener('submit', async (e) => {
  e.preventDefault();
  PucarUI.limparAlerta('alerta');
  const email = document.getElementById('email').value.trim();
  const senha = document.getElementById('senha').value;
  try {
    const dados = await api('/auth/login', { method: 'POST', auth: false, body: { email, senha } });
    Sessao.salvar(dados.token, dados.usuario);
    window.location.href = 'pages/' + PucarUI.telaInicial(dados.usuario.tipo);
  } catch (err) {
    PucarUI.alerta('alerta', err.message);
  }
});
