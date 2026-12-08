// Tela de cadastro. Aluno usa e-mail institucional; professor precisa do codigo
// de pessoa validado contra a lista de autorizados.
const tipoSel = document.getElementById('tipo');
const campoCodigo = document.getElementById('campoCodigo');
const dicaTipo = document.getElementById('dicaTipo');
let dominiosAceitos = ['@sga.pucminas.br'];

function atualizarTipo() {
  const prof = tipoSel.value === 'professor';
  campoCodigo.style.display = prof ? 'block' : 'none';
  dicaTipo.textContent = prof
    ? 'Seu e-mail e código de pessoa precisam estar na lista de professores autorizados.'
    : `Use seu e-mail institucional (${dominiosAceitos.join(', ')}).`;
}
tipoSel.addEventListener('change', atualizarTipo);

// Carrega os dominios aceitos configurados pelo admin.
api('/auth/dominios', { auth: false })
  .then((d) => { if (d.dominios && d.dominios.length) dominiosAceitos = d.dominios; })
  .catch(() => {})
  .finally(atualizarTipo);

document.getElementById('formCadastro').addEventListener('submit', async (e) => {
  e.preventDefault();
  PucarUI.limparAlerta('alerta');
  const body = {
    tipo: tipoSel.value,
    nome: document.getElementById('nome').value.trim(),
    email: document.getElementById('email').value.trim(),
    cpf: document.getElementById('cpf').value.trim(),
    telefone: document.getElementById('telefone').value.trim(),
    senha: document.getElementById('senha').value,
    codigo_pessoa: document.getElementById('codigo_pessoa').value.trim(),
  };

  if (!PucarUI.validarSenha(body.senha)) return PucarUI.alerta('alerta', PucarUI.MSG_VALIDACAO.senha);
  if (body.cpf && !PucarUI.validarCpf(body.cpf)) return PucarUI.alerta('alerta', PucarUI.MSG_VALIDACAO.cpf);
  if (body.telefone && !PucarUI.validarTelefone(body.telefone)) return PucarUI.alerta('alerta', PucarUI.MSG_VALIDACAO.telefone);

  try {
    const dados = await api('/auth/register', { method: 'POST', auth: false, body });
    Sessao.salvar(dados.token, dados.usuario);
    window.location.href = PucarUI.telaInicial(dados.usuario.tipo);
  } catch (err) {
    PucarUI.alerta('alerta', err.message);
  }
});
