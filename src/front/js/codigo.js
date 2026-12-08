// Login sem senha em dois passos: solicitar codigo e validar codigo.
const formSolicitar = document.getElementById('formSolicitar');
const formCodigo = document.getElementById('formCodigo');
let emailAtual = '';

formSolicitar.addEventListener('submit', async (e) => {
  e.preventDefault();
  PucarUI.limparAlerta('alerta');
  emailAtual = document.getElementById('email').value.trim();
  try {
    const dados = await api('/auth/request-code', { method: 'POST', auth: false, body: { email: emailAtual } });
    document.getElementById('emailLabel').textContent = emailAtual;
    formSolicitar.style.display = 'none';
    formCodigo.style.display = 'block';
    const aviso = dados.modo === 'console'
      ? 'Código gerado. Como o envio de e-mail não está configurado, veja o código no console do servidor.'
      : 'Código enviado para o seu e-mail.';
    PucarUI.alerta('alerta', aviso, 'info');
  } catch (err) {
    PucarUI.alerta('alerta', err.message);
  }
});

formCodigo.addEventListener('submit', async (e) => {
  e.preventDefault();
  PucarUI.limparAlerta('alerta');
  const codigo = document.getElementById('codigo').value.trim();
  try {
    const dados = await api('/auth/login-code', { method: 'POST', auth: false, body: { email: emailAtual, codigo } });
    Sessao.salvar(dados.token, dados.usuario);
    window.location.href = PucarUI.telaInicial(dados.usuario.tipo);
  } catch (err) {
    PucarUI.alerta('alerta', err.message);
  }
});

document.getElementById('trocarEmail').addEventListener('click', () => {
  formCodigo.style.display = 'none';
  formSolicitar.style.display = 'block';
  PucarUI.limparAlerta('alerta');
});
