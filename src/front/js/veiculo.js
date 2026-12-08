// Cadastro/edicao de veiculo. Se houver ?placa= na URL, entra em modo edicao.
const params = new URLSearchParams(location.search);
const placaEdicao = params.get('placa');
const emEdicao = !!placaEdicao;

if (PucarUI.init({ titulo: emEdicao ? 'Editar veículo' : 'Novo veículo', papeis: ['aluno', 'professor'], ativo: 'dados' })) {
  if (emEdicao) prepararEdicao();
  document.getElementById('formVeiculo').addEventListener('submit', salvar);
}

async function prepararEdicao() {
  document.getElementById('tituloForm').textContent = 'Editar veículo';
  const placaInput = document.getElementById('placa');
  placaInput.value = placaEdicao;
  placaInput.readOnly = true; // a placa e a chave; nao muda na edicao
  try {
    const { veiculos } = await api('/veiculos');
    const v = veiculos.find((x) => x.placa === placaEdicao);
    if (v) {
      document.getElementById('tipo').value = v.tipo;
      document.getElementById('modelo').value = v.modelo || '';
      document.getElementById('cor').value = v.cor || '';
      document.getElementById('apelido').value = v.apelido || '';
    }
  } catch (err) {
    PucarUI.alerta('alerta', err.message);
  }
}

async function salvar(e) {
  e.preventDefault();
  PucarUI.limparAlerta('alerta');
  const body = {
    placa: document.getElementById('placa').value.trim().toUpperCase(),
    tipo: document.getElementById('tipo').value,
    modelo: document.getElementById('modelo').value.trim(),
    cor: document.getElementById('cor').value.trim(),
    apelido: document.getElementById('apelido').value.trim(),
  };
  try {
    if (emEdicao) {
      await api('/veiculos/' + encodeURIComponent(placaEdicao), { method: 'PUT', body });
    } else {
      await api('/veiculos', { method: 'POST', body });
    }
    window.location.href = 'meus-dados.html';
  } catch (err) {
    PucarUI.alerta('alerta', err.message);
  }
}
