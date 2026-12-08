// Painel administrativo: estacionamentos, usuarios e professores autorizados.
let listaEstCache = [];
let modalEst = null;

if (PucarUI.init({ titulo: 'Painel Administrativo', papeis: ['admin'], ativo: 'admin' })) {
  document.getElementById('formEst').addEventListener('submit', criarEst);
  document.getElementById('formEditEst').addEventListener('submit', salvarEdicaoEst);
  document.getElementById('formUsuario').addEventListener('submit', criarUsuario);
  document.getElementById('formProf').addEventListener('submit', criarProf);
  document.getElementById('btnImportar').addEventListener('click', importarProf);
  document.getElementById('btnExcluirMassa').addEventListener('click', excluirProfMassa);
  document.getElementById('baixarModelo').addEventListener('click', baixarModelo);
  document.getElementById('formDominio').addEventListener('submit', criarDominio);
  modalEst = new bootstrap.Modal(document.getElementById('modalEst'));
  carregarEst();
  carregarUsuarios();
  carregarProf();
  carregarDominios();
}

/* ---------- Estacionamentos ---------- */
async function carregarEst() {
  try {
    const { estacionamentos } = await api('/estacionamentos');
    listaEstCache = estacionamentos;
    document.getElementById('listaEst').innerHTML = estacionamentos.map((e) => `
      <div class="card card-pucar p-3 d-flex flex-row justify-content-between align-items-center">
        <div>
          <strong>${PucarUI.esc(e.nome)}</strong>
          ${e.somente_professores ? '<span class="badge badge-prof ms-1">Professores</span>' : ''}
          <div class="small text-muted">Portaria ${e.numero_portaria} · 🚗 ${e.ocupacao_carros}/${e.capacidade_carros} · 🏍️ ${e.ocupacao_motos}/${e.capacidade_motos}</div>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-sm btn-outline-pucar" onclick="editarEst(${e.id})">Editar</button>
          <button class="btn btn-sm btn-remover" onclick="removerEst(${e.id})">Excluir</button>
        </div>
      </div>`).join('');
  } catch (err) { PucarUI.alerta('alerta', err.message); }
}

function editarEst(id) {
  const e = listaEstCache.find((x) => x.id === id);
  if (!e) return;
  document.getElementById('edId').value = e.id;
  document.getElementById('edNome').value = e.nome;
  document.getElementById('edPortaria').value = e.numero_portaria;
  document.getElementById('edCarros').value = e.capacidade_carros;
  document.getElementById('edMotos').value = e.capacidade_motos;
  document.getElementById('edProf').checked = e.somente_professores;
  modalEst.show();
}

async function salvarEdicaoEst(e) {
  e.preventDefault();
  const id = document.getElementById('edId').value;
  const body = {
    nome: document.getElementById('edNome').value.trim(),
    numero_portaria: Number(document.getElementById('edPortaria').value),
    capacidade_carros: Number(document.getElementById('edCarros').value),
    capacidade_motos: Number(document.getElementById('edMotos').value),
    somente_professores: document.getElementById('edProf').checked,
  };
  try {
    await api('/estacionamentos/' + id, { method: 'PUT', body });
    modalEst.hide();
    PucarUI.alerta('alerta', 'Estacionamento atualizado.', 'success');
    carregarEst();
  } catch (err) {
    modalEst.hide();
    PucarUI.alerta('alerta', err.message);
  }
}

async function criarEst(e) {
  e.preventDefault();
  const body = {
    nome: document.getElementById('eNome').value.trim(),
    numero_portaria: Number(document.getElementById('ePortaria').value),
    capacidade_carros: Number(document.getElementById('eCarros').value),
    capacidade_motos: Number(document.getElementById('eMotos').value),
    somente_professores: document.getElementById('eProf').checked,
  };
  try {
    await api('/estacionamentos', { method: 'POST', body });
    e.target.reset();
    PucarUI.alerta('alerta', 'Estacionamento criado.', 'success');
    carregarEst();
  } catch (err) { PucarUI.alerta('alerta', err.message); }
}

async function removerEst(id) {
  if (!confirm('Remover este estacionamento?')) return;
  try { await api('/estacionamentos/' + id, { method: 'DELETE' }); carregarEst(); }
  catch (err) { PucarUI.alerta('alerta', err.message); }
}

/* ---------- Usuarios ---------- */
async function carregarUsuarios() {
  try {
    const { usuarios } = await api('/usuarios');
    document.getElementById('listaUsuarios').innerHTML = usuarios.map((u) => `
      <div class="card card-pucar p-3 d-flex flex-row justify-content-between align-items-center">
        <div>
          <strong>${PucarUI.esc(u.nome)}</strong> <span class="badge bg-secondary">${u.tipo}</span>
          <div class="small text-muted">${PucarUI.esc(u.email)}</div>
        </div>
        <button class="btn btn-sm btn-remover" onclick="removerUsuario(${u.id})">Excluir</button>
      </div>`).join('');
  } catch (err) { PucarUI.alerta('alerta', err.message); }
}

async function criarUsuario(e) {
  e.preventDefault();
  const body = {
    nome: document.getElementById('uNome').value.trim(),
    email: document.getElementById('uEmail').value.trim(),
    tipo: document.getElementById('uTipo').value,
    senha: document.getElementById('uSenha').value,
  };
  try {
    await api('/usuarios', { method: 'POST', body });
    e.target.reset();
    PucarUI.alerta('alerta', 'Usuário criado.', 'success');
    carregarUsuarios();
  } catch (err) { PucarUI.alerta('alerta', err.message); }
}

async function removerUsuario(id) {
  if (!confirm('Remover este usuário?')) return;
  try { await api('/usuarios/' + id, { method: 'DELETE' }); carregarUsuarios(); }
  catch (err) { PucarUI.alerta('alerta', err.message); }
}

/* ---------- Professores autorizados ---------- */
async function carregarProf() {
  try {
    const { professores } = await api('/professores-autorizados');
    document.getElementById('listaProf').innerHTML = professores.map((p) => `
      <div class="card card-pucar p-3 d-flex flex-row justify-content-between align-items-center">
        <div>
          <strong>${PucarUI.esc(p.nome)}</strong>
          <div class="small text-muted">${PucarUI.esc(p.email)} · cód. ${PucarUI.esc(p.codigo_pessoa)}</div>
        </div>
        <button class="btn btn-sm btn-remover" onclick="removerProf(${p.id})">Excluir</button>
      </div>`).join('');
  } catch (err) { PucarUI.alerta('alerta', err.message); }
}

async function criarProf(e) {
  e.preventDefault();
  const body = {
    nome: document.getElementById('pNome').value.trim(),
    email: document.getElementById('pEmail').value.trim(),
    codigo_pessoa: document.getElementById('pCodigo').value.trim(),
  };
  try {
    await api('/professores-autorizados', { method: 'POST', body });
    e.target.reset();
    PucarUI.alerta('alerta', 'Professor autorizado.', 'success');
    carregarProf();
  } catch (err) { PucarUI.alerta('alerta', err.message); }
}

async function removerProf(id) {
  if (!confirm('Remover esta autorização?')) return;
  try { await api('/professores-autorizados/' + id, { method: 'DELETE' }); carregarProf(); }
  catch (err) { PucarUI.alerta('alerta', err.message); }
}

/* ---------- Importacao / exclusao em massa (CSV) ---------- */

// Le um arquivo CSV e devolve as linhas como objetos usando a primeira linha como cabecalho.
function lerCsv(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const linhas = String(reader.result).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (!linhas.length) return resolve([]);
      const cabecalho = linhas[0].split(',').map((c) => c.trim().toLowerCase());
      const registros = linhas.slice(1).map((linha) => {
        const valores = linha.split(',');
        const obj = {};
        cabecalho.forEach((col, i) => { obj[col] = (valores[i] || '').trim(); });
        return obj;
      });
      resolve(registros);
    };
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo.'));
    reader.readAsText(file);
  });
}

async function importarProf() {
  PucarUI.limparAlerta('alertaProf');
  const file = document.getElementById('csvImport').files[0];
  if (!file) return PucarUI.alerta('alertaProf', 'Selecione um arquivo CSV para importar.');
  try {
    const linhas = await lerCsv(file);
    const professores = linhas.map((l) => ({ nome: l.nome, email: l.email, codigo_pessoa: l.codigo_pessoa }));
    const r = await api('/professores-autorizados/importar', { method: 'POST', body: { professores } });
    let msg = `${r.criados} adicionado(s), ${r.ignorados} ignorado(s) (já existiam).`;
    if (r.erros && r.erros.length) msg += ` ${r.erros.length} linha(s) com erro: ` + r.erros.map((e) => `linha ${e.linha} (${e.motivo})`).join('; ');
    PucarUI.alerta('alertaProf', msg, r.erros && r.erros.length ? 'warning' : 'success');
    document.getElementById('csvImport').value = '';
    carregarProf();
  } catch (err) { PucarUI.alerta('alertaProf', err.message); }
}

async function excluirProfMassa() {
  PucarUI.limparAlerta('alertaProf');
  const file = document.getElementById('csvDelete').files[0];
  if (!file) return PucarUI.alerta('alertaProf', 'Selecione um arquivo CSV para excluir em massa.');
  if (!confirm('Excluir todos os professores cujos e-mails estão no arquivo?')) return;
  try {
    const linhas = await lerCsv(file);
    const emails = linhas.map((l) => l.email).filter(Boolean);
    const r = await api('/professores-autorizados/remover-massa', { method: 'POST', body: { emails } });
    PucarUI.alerta('alertaProf', `${r.removidos} removido(s), ${r.naoEncontrados} não encontrado(s).`, 'success');
    document.getElementById('csvDelete').value = '';
    carregarProf();
  } catch (err) { PucarUI.alerta('alertaProf', err.message); }
}

function baixarModelo(e) {
  e.preventDefault();
  const conteudo = 'nome,email,codigo_pessoa\nFernanda Oliveira,fernanda.oliveira@sga.pucminas.br,PROF001\nMarcos Silva,marcos.silva@sga.pucminas.br,PROF002\n';
  PucarUI.baixarArquivo('modelo-professores.csv', conteudo, 'text/csv');
}

/* ---------- Dominios institucionais ---------- */
async function carregarDominios() {
  try {
    const { dominios, padrao } = await api('/dominios');
    const c = document.getElementById('listaDominios');
    if (!dominios.length) {
      c.innerHTML = `<div class="card card-pucar p-3 text-muted small">Nenhum domínio cadastrado. Usando o padrão: <strong>${PucarUI.esc(padrao)}</strong></div>`;
      return;
    }
    c.innerHTML = dominios.map((d) => `
      <div class="card card-pucar p-3 d-flex flex-row justify-content-between align-items-center">
        <strong>${PucarUI.esc(d.dominio)}</strong>
        <button class="btn btn-sm btn-remover" onclick="removerDominio(${d.id})">Excluir</button>
      </div>`).join('');
  } catch (err) { PucarUI.alerta('alerta', err.message); }
}

async function criarDominio(e) {
  e.preventDefault();
  const body = { dominio: document.getElementById('dDominio').value.trim() };
  try {
    await api('/dominios', { method: 'POST', body });
    e.target.reset();
    PucarUI.alerta('alerta', 'Domínio adicionado.', 'success');
    carregarDominios();
  } catch (err) { PucarUI.alerta('alerta', err.message); }
}

async function removerDominio(id) {
  if (!confirm('Remover este domínio?')) return;
  try { await api('/dominios/' + id, { method: 'DELETE' }); carregarDominios(); }
  catch (err) { PucarUI.alerta('alerta', err.message); }
}
