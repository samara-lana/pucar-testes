// Tela "Meus Dados": perfil + lista de veiculos com opcao de remover.
let perfil = null;

if (PucarUI.init({ titulo: 'Meus Dados', papeis: ['aluno', 'professor'], ativo: 'dados' })) {
  carregar();
  document.getElementById('btnEditar').addEventListener('click', abrirEdicao);
  document.getElementById('btnCancelar').addEventListener('click', fecharEdicao);
  document.getElementById('formPerfil').addEventListener('submit', salvarPerfil);
}

async function carregar() {
  try {
    const { usuario } = await api('/usuarios/me');
    perfil = usuario;
    renderPerfil();
    renderVeiculos(usuario.veiculos || []);
  } catch (err) {
    PucarUI.alerta('alerta', err.message);
  }
}

function linha(label, valor) {
  return `<div class="mb-1"><span class="text-muted small">${label}:</span> ${PucarUI.esc(valor || '-')}</div>`;
}

function renderPerfil() {
  const tipoLabel = { aluno: 'Aluno', professor: 'Professor' }[perfil.tipo] || perfil.tipo;
  document.getElementById('perfilView').innerHTML =
    linha('Nome', perfil.nome) +
    linha('E-mail', perfil.email) +
    linha('Função', tipoLabel) +
    linha('CPF', perfil.cpf) +
    linha('Telefone', perfil.telefone);
}

function renderVeiculos(veiculos) {
  const c = document.getElementById('veiculos');
  if (!veiculos.length) {
    c.innerHTML = '<p class="text-muted">Nenhum veículo cadastrado.</p>';
    return;
  }
  c.innerHTML = veiculos.map((v) => `
    <div class="card card-pucar p-3 d-flex flex-row justify-content-between align-items-center">
      <div>
        <strong>${PucarUI.esc(v.placa)}</strong>
        <span class="badge bg-secondary ms-1">${v.tipo === 'moto' ? '🏍️ Moto' : '🚗 Carro'}</span>
        <div class="small text-muted">${PucarUI.esc([v.apelido, v.modelo, v.cor].filter(Boolean).join(' · ') || '—')}</div>
      </div>
      <div class="d-flex gap-2">
        <a class="btn btn-sm btn-outline-pucar" href="veiculo.html?placa=${encodeURIComponent(v.placa)}">Editar</a>
        <button class="btn btn-sm btn-remover" onclick="removerVeiculo('${PucarUI.esc(v.placa)}')">Excluir</button>
      </div>
    </div>`).join('');
}

async function removerVeiculo(placa) {
  if (!confirm(`Remover o veículo ${placa}?`)) return;
  try {
    await api('/veiculos/' + encodeURIComponent(placa), { method: 'DELETE' });
    PucarUI.alerta('alerta', 'Veículo removido.', 'success');
    carregar();
  } catch (err) {
    PucarUI.alerta('alerta', err.message);
  }
}

function abrirEdicao() {
  document.getElementById('nome').value = perfil.nome || '';
  document.getElementById('cpf').value = perfil.cpf || '';
  document.getElementById('telefone').value = perfil.telefone || '';
  document.getElementById('senha').value = '';
  document.getElementById('perfilView').style.display = 'none';
  document.getElementById('formPerfil').style.display = 'block';
}
function fecharEdicao() {
  document.getElementById('formPerfil').style.display = 'none';
  document.getElementById('perfilView').style.display = 'block';
}

async function salvarPerfil(e) {
  e.preventDefault();
  const body = {
    nome: document.getElementById('nome').value.trim(),
    cpf: document.getElementById('cpf').value.trim(),
    telefone: document.getElementById('telefone').value.trim(),
  };
  const senha = document.getElementById('senha').value;
  if (senha) body.senha = senha;

  if (body.cpf && !PucarUI.validarCpf(body.cpf)) return PucarUI.alerta('alerta', PucarUI.MSG_VALIDACAO.cpf);
  if (body.telefone && !PucarUI.validarTelefone(body.telefone)) return PucarUI.alerta('alerta', PucarUI.MSG_VALIDACAO.telefone);
  if (senha && !PucarUI.validarSenha(senha)) return PucarUI.alerta('alerta', PucarUI.MSG_VALIDACAO.senha);

  try {
    const { usuario } = await api('/usuarios/me', { method: 'PUT', body });
    perfil = { ...perfil, ...usuario };
    Sessao.salvar(Sessao.token, { ...Sessao.usuario, nome: perfil.nome });
    fecharEdicao();
    renderPerfil();
    PucarUI.alerta('alerta', 'Dados atualizados.', 'success');
  } catch (err) {
    PucarUI.alerta('alerta', err.message);
  }
}
