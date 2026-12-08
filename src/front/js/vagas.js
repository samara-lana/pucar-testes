// Consulta de vagas em tempo real (RF-006 e RF-007). Disponivel para todos os papeis.
if (PucarUI.init({ titulo: 'Vagas Disponíveis', ativo: 'vagas' })) {
  carregar();
  document.getElementById('atualizar').addEventListener('click', carregar);
}

async function carregar() {
  const lista = document.getElementById('lista');
  try {
    const { estacionamentos } = await api('/estacionamentos');
    if (!estacionamentos.length) {
      lista.innerHTML = '<p class="text-muted text-center">Nenhum estacionamento cadastrado.</p>';
      return;
    }
    lista.innerHTML = estacionamentos.map(cardEstacionamento).join('');
  } catch (err) {
    PucarUI.alerta('alerta', err.message);
  }
}

function bloco(label, disponivel, total) {
  const esgotado = disponivel <= 0;
  return `
    <div class="col-6 text-center">
      <div class="vaga-numero ${esgotado ? 'lotado' : 'text-pucar'}">${disponivel}</div>
      <div class="vaga-label">${label} livres de ${total}</div>
    </div>`;
}

function cardEstacionamento(e) {
  return `
  <div class="card card-pucar p-3">
    <div class="d-flex justify-content-between align-items-start mb-2">
      <div>
        <h5 class="mb-0">${PucarUI.esc(e.nome)}</h5>
        <small class="text-muted">Portaria ${e.numero_portaria}</small>
      </div>
      ${e.somente_professores ? '<span class="badge badge-prof">Só professores</span>' : ''}
    </div>
    <div class="row g-2">
      ${bloco('🚗 Carros', e.disponivel_carros, e.capacidade_carros)}
      ${bloco('🏍️ Motos', e.disponivel_motos, e.capacidade_motos)}
    </div>
  </div>`;
}
