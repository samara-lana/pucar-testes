// Historico de movimentacoes. Aluno/professor veem o proprio (RF-009);
// porteiro/admin veem tudo, com filtros por placa e data.
const u = Sessao.usuario || {};
const ehGestor = u.tipo === 'porteiro' || u.tipo === 'admin';
let registrosAtuais = [];

if (PucarUI.init({ titulo: 'Histórico', ativo: 'historico' })) {
  if (ehGestor) {
    document.getElementById('filtros').style.display = 'block';
    document.getElementById('btnFiltrar').addEventListener('click', carregar);
    document.getElementById('btnLimpar').addEventListener('click', () => {
      document.getElementById('fPlaca').value = '';
      document.getElementById('fData').value = '';
      carregar();
    });
  }
  document.getElementById('btnExportCsv').addEventListener('click', exportarCsv);
  document.getElementById('btnExportPdf').addEventListener('click', exportarPdf);
  carregar();
}

async function carregar() {
  const lista = document.getElementById('lista');
  let qs = '';
  if (ehGestor) {
    const placa = document.getElementById('fPlaca').value.trim();
    const data = document.getElementById('fData').value;
    const p = new URLSearchParams();
    if (placa) p.set('placa', placa);
    if (data) p.set('data', data);
    qs = p.toString() ? '?' + p.toString() : '';
  }
  try {
    const { registros } = await api('/registros/historico' + qs);
    registrosAtuais = registros;
    if (!registros.length) {
      lista.innerHTML = '<p class="text-center text-muted">Nenhum registro encontrado.</p>';
      return;
    }
    lista.innerHTML = registros.map(card).join('');
  } catch (err) {
    PucarUI.alerta('alerta', err.message);
  }
}

// ----- Exportacao (respeita os filtros aplicados; aluno/professor so exportam o proprio historico) -----

function linhasExport() {
  const cab = ['Placa', 'Tipo', 'Pessoa', 'Estacionamento', 'Entrada', 'Saida', 'Situacao'];
  const linhas = registrosAtuais.map((r) => [
    r.placa,
    r.tipo_veiculo === 'moto' ? 'Moto' : 'Carro',
    r.is_visitante ? `Visitante: ${r.visitante_nome || '-'}` : (r.usuario ? r.usuario.nome : '-'),
    r.estacionamento ? r.estacionamento.nome : '-',
    PucarUI.hora(r.horario_entrada),
    PucarUI.hora(r.horario_saida),
    r.status === 'ativo' ? 'No patio' : 'Finalizado',
  ]);
  return { cab, linhas };
}

function exportarCsv() {
  if (!registrosAtuais.length) return PucarUI.alerta('alerta', 'Não há registros para exportar.');
  const { cab, linhas } = linhasExport();
  const escapar = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
  const csv = [cab, ...linhas].map((linha) => linha.map(escapar).join(',')).join('\r\n');
  PucarUI.baixarArquivo('historico-pucar.csv', csv, 'text/csv');
}

function exportarPdf() {
  if (!registrosAtuais.length) return PucarUI.alerta('alerta', 'Não há registros para exportar.');
  const { cab, linhas } = linhasExport();
  const ths = cab.map((c) => `<th>${PucarUI.esc(c)}</th>`).join('');
  const trs = linhas.map((l) => `<tr>${l.map((c) => `<td>${PucarUI.esc(c)}</td>`).join('')}</tr>`).join('');
  const win = window.open('', '_blank');
  win.document.write(`
    <html><head><title>Histórico PuCar</title>
    <style>
      body { font-family: Arial, sans-serif; padding: 24px; color: #212121; }
      h1 { color: #00A19D; font-size: 1.3rem; }
      table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: .8rem; }
      th, td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; }
      th { background: #00A19D; color: #fff; }
    </style></head>
    <body>
      <h1>Histórico de movimentações - PuCar</h1>
      <p>${linhas.length} registro(s) · gerado em ${new Date().toLocaleString('pt-BR')}</p>
      <table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>
      <script>window.onload = function(){ window.print(); }<\/script>
    </body></html>`);
  win.document.close();
}

function card(r) {
  const ativo = r.status === 'ativo';
  const quem = r.is_visitante
    ? `Visitante: ${PucarUI.esc(r.visitante_nome || '-')}`
    : (r.usuario ? PucarUI.esc(r.usuario.nome) : '-');
  return `
  <div class="card card-pucar p-3">
    <div class="d-flex justify-content-between">
      <strong>${PucarUI.esc(r.placa)}</strong>
      <span class="badge ${ativo ? 'bg-warning text-dark' : 'bg-success'}">${ativo ? 'No pátio' : 'Finalizado'}</span>
    </div>
    <div class="small text-muted">${r.tipo_veiculo === 'moto' ? '🏍️ Moto' : '🚗 Carro'} · ${quem}</div>
    <div class="small">${PucarUI.esc(r.estacionamento ? r.estacionamento.nome : '')}</div>
    <div class="small mt-1">
      <span class="text-muted">Entrada:</span> ${PucarUI.hora(r.horario_entrada)}
      &nbsp;|&nbsp;
      <span class="text-muted">Saída:</span> ${PucarUI.hora(r.horario_saida)}
    </div>
  </div>`;
}
