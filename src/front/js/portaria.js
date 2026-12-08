// Tela operacional da portaria: consulta de ocupacao, busca por placa,
// registro de entrada/saida e entrada de visitante.
let estacionamentos = [];

if (PucarUI.init({ titulo: 'Portaria', papeis: ['porteiro', 'admin'], ativo: 'portaria' })) {
  carregarEstacionamentos();
  document.getElementById('estacionamento').addEventListener('change', renderOcupacao);
  document.getElementById('btnBuscar').addEventListener('click', buscar);
  document.getElementById('placa').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); buscar(); } });
  document.getElementById('formVisitante').addEventListener('submit', registrarVisitante);
}

async function carregarEstacionamentos() {
  try {
    const dados = await api('/estacionamentos');
    estacionamentos = dados.estacionamentos;
    const sel = document.getElementById('estacionamento');
    sel.innerHTML = estacionamentos.map((e) =>
      `<option value="${e.id}">${PucarUI.esc(e.nome)} (Portaria ${e.numero_portaria})${e.somente_professores ? ' · só professores' : ''}</option>`).join('');
    renderOcupacao();
  } catch (err) {
    PucarUI.alerta('alerta', err.message);
  }
}

function estAtual() {
  const id = Number(document.getElementById('estacionamento').value);
  return estacionamentos.find((e) => e.id === id);
}

function renderOcupacao() {
  const e = estAtual();
  if (!e) return;
  document.getElementById('ocupacao').innerHTML = `
    <div class="col-6">
      <div class="vaga-numero ${e.disponivel_carros <= 0 ? 'lotado' : 'text-pucar'}">${e.disponivel_carros}</div>
      <div class="vaga-label">🚗 carros livres de ${e.capacidade_carros}</div>
    </div>
    <div class="col-6">
      <div class="vaga-numero ${e.disponivel_motos <= 0 ? 'lotado' : 'text-pucar'}">${e.disponivel_motos}</div>
      <div class="vaga-label">🏍️ motos livres de ${e.capacidade_motos}</div>
    </div>`;
}

async function buscar() {
  PucarUI.limparAlerta('alerta');
  const placa = document.getElementById('placa').value.trim().toUpperCase();
  const res = document.getElementById('resultado');
  if (!placa) return;
  try {
    const d = await api('/registros/placa/' + encodeURIComponent(placa));
    if (!d.encontrado) {
      const ativo = d.registroAtivo;
      if (ativo) {
        // Visitante atualmente no patio: nao tem cadastro, mas pode registrar a saida.
        res.innerHTML = `
          <div class="card card-aviso p-3">
            <div class="row">
              <div class="col-6 mb-1"><span class="text-muted small">Visitante:</span><br>${PucarUI.esc(ativo.visitante_nome || '-')}</div>
              <div class="col-6 mb-1"><span class="text-muted small">Telefone:</span><br>${PucarUI.esc(ativo.visitante_telefone || '-')}</div>
              <div class="col-6 mb-1"><span class="text-muted small">Veículo:</span><br>${ativo.tipo_veiculo === 'moto' ? '🏍️ Moto' : '🚗 Carro'}</div>
              <div class="col-6 mb-1"><span class="text-muted small">Situação:</span><br>No pátio desde ${PucarUI.hora(ativo.horario_entrada)}</div>
            </div>
            <button class="btn btn-pucar w-100 mt-2" id="btnSaida">Salvar saída</button>
          </div>`;
        document.getElementById('btnSaida').onclick = () => registrarSaida(placa);
      } else {
        res.innerHTML = `<div class="alert alert-warning py-2">Placa não cadastrada. Use a entrada de visitante abaixo.</div>`;
      }
      return;
    }
    const ativo = d.registroAtivo;
    const dono = d.dono || {};
    const funcao = { aluno: 'Aluno', professor: 'Professor', porteiro: 'Porteiro', admin: 'Admin' }[dono.tipo] || dono.tipo;
    res.innerHTML = `
      <div class="card card-aviso p-3">
        <div class="row">
          <div class="col-6 mb-1"><span class="text-muted small">Pessoa:</span><br>${PucarUI.esc(dono.nome)}</div>
          <div class="col-6 mb-1"><span class="text-muted small">CPF:</span><br>${PucarUI.esc(dono.cpf || '-')}</div>
          <div class="col-6 mb-1"><span class="text-muted small">Função:</span><br>${PucarUI.esc(funcao)}</div>
          <div class="col-6 mb-1"><span class="text-muted small">Telefone:</span><br>${PucarUI.esc(dono.telefone || '-')}</div>
          <div class="col-6 mb-1"><span class="text-muted small">Veículo:</span><br>${d.veiculo.tipo === 'moto' ? '🏍️ Moto' : '🚗 Carro'} ${PucarUI.esc(d.veiculo.modelo || '')}</div>
          <div class="col-6 mb-1"><span class="text-muted small">Situação:</span><br>${ativo ? 'No pátio desde ' + PucarUI.hora(ativo.horario_entrada) : 'Fora'}</div>
        </div>
        <div class="d-flex gap-2 mt-2">
          <button class="btn btn-outline-pucar flex-fill" id="btnEntrada" ${ativo ? 'disabled' : ''}>Salvar entrada</button>
          <button class="btn btn-pucar flex-fill" id="btnSaida" ${ativo ? '' : 'disabled'}>Salvar saída</button>
        </div>
      </div>`;
    document.getElementById('btnEntrada').onclick = () => registrarEntrada(placa);
    document.getElementById('btnSaida').onclick = () => registrarSaida(placa);
  } catch (err) {
    PucarUI.alerta('alerta', err.message);
  }
}

async function registrarEntrada(placa) {
  try {
    await api('/registros/entrada', { method: 'POST', body: { placa, estacionamentoId: estAtual().id } });
    PucarUI.alerta('alerta', `Entrada registrada para ${placa}.`, 'success');
    await carregarEstacionamentos();
    buscar();
  } catch (err) {
    PucarUI.alerta('alerta', err.message);
  }
}

async function registrarSaida(placa) {
  try {
    await api('/registros/saida', { method: 'POST', body: { placa } });
    PucarUI.alerta('alerta', `Saída registrada para ${placa}.`, 'success');
    await carregarEstacionamentos();
    // Limpa a busca: apos a saida a placa nao tem mais registro ativo, entao
    // re-buscar mostraria um aviso de "nao cadastrada" que parece erro.
    document.getElementById('placa').value = '';
    document.getElementById('resultado').innerHTML = '';
  } catch (err) {
    PucarUI.alerta('alerta', err.message);
  }
}

function avisoVisitante(msg, tipo = 'danger') {
  PucarUI.alerta('alertaVisitante', msg, tipo);
  document.getElementById('alertaVisitante').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

async function registrarVisitante(e) {
  e.preventDefault();
  PucarUI.limparAlerta('alertaVisitante');
  const body = {
    placa: document.getElementById('vPlaca').value.trim().toUpperCase(),
    estacionamentoId: estAtual().id,
    tipo_veiculo: document.getElementById('vTipo').value,
    nome: document.getElementById('vNome').value.trim(),
    cpf: document.getElementById('vCpf').value.trim(),
    telefone: document.getElementById('vTelefone').value.trim(),
    email: document.getElementById('vEmail').value.trim(),
  };

  const faltando = [];
  if (!body.placa) faltando.push('placa');
  if (!body.nome) faltando.push('nome');
  if (!body.telefone) faltando.push('telefone');
  if (faltando.length) {
    return avisoVisitante(`Preencha os campos obrigatórios: ${faltando.join(', ')}.`);
  }
  if (!PucarUI.validarTelefone(body.telefone)) {
    return avisoVisitante(PucarUI.MSG_VALIDACAO.telefone);
  }
  if (body.cpf && !PucarUI.validarCpf(body.cpf)) {
    return avisoVisitante(PucarUI.MSG_VALIDACAO.cpf);
  }

  try {
    await api('/registros/entrada-visitante', { method: 'POST', body });
    avisoVisitante(`Entrada de visitante registrada para ${body.placa}.`, 'success');
    document.getElementById('formVisitante').reset();
    await carregarEstacionamentos();
  } catch (err) {
    avisoVisitante(err.message);
  }
}
