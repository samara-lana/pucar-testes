// Componentes compartilhados: header, footer com grid de icones, guarda de papel
// e utilitarios de tela. Cada pagina chama PucarUI.init({...}).

const NAV = {
  // itens do footer por papel; cada item: id, rotulo, icone (emoji), href
  aluno: [
    { id: 'vagas', rotulo: 'Vagas', icone: '🅿️', href: 'vagas.html' },
    { id: 'dados', rotulo: 'Meus Dados', icone: '👤', href: 'meus-dados.html' },
    { id: 'historico', rotulo: 'Histórico', icone: '📄', href: 'historico.html' },
  ],
  professor: [
    { id: 'vagas', rotulo: 'Vagas', icone: '🅿️', href: 'vagas.html' },
    { id: 'dados', rotulo: 'Meus Dados', icone: '👤', href: 'meus-dados.html' },
    { id: 'historico', rotulo: 'Histórico', icone: '📄', href: 'historico.html' },
  ],
  porteiro: [
    { id: 'vagas', rotulo: 'Vagas', icone: '🅿️', href: 'vagas.html' },
    { id: 'portaria', rotulo: 'Portaria', icone: '🚗', href: 'portaria.html' },
    { id: 'historico', rotulo: 'Histórico', icone: '📄', href: 'historico.html' },
  ],
  admin: [
    { id: 'vagas', rotulo: 'Vagas', icone: '🅿️', href: 'vagas.html' },
    { id: 'admin', rotulo: 'Painel', icone: '🛠️', href: 'admin.html' },
    { id: 'portaria', rotulo: 'Portaria', icone: '🚗', href: 'portaria.html' },
    { id: 'historico', rotulo: 'Histórico', icone: '📄', href: 'historico.html' },
  ],
};

const PucarUI = {
  // Inicializa uma pagina interna (com header/footer).
  init({ titulo, papeis, ativo, voltar = true } = {}) {
    if (!Sessao.logado()) {
      window.location.href = '/index.html';
      return false;
    }
    const u = Sessao.usuario;
    if (papeis && !papeis.includes(u.tipo)) {
      // sem permissao para esta tela: manda para a tela inicial do papel
      window.location.href = PucarUI.telaInicial(u.tipo);
      return false;
    }
    this.renderHeader(titulo, voltar);
    this.renderFooter(u.tipo, ativo);
    return true;
  },

  telaInicial(tipo) {
    if (tipo === 'porteiro') return 'portaria.html';
    if (tipo === 'admin') return 'admin.html';
    return 'vagas.html';
  },

  renderHeader(titulo, voltar) {
    const el = document.getElementById('header');
    if (!el) return;
    el.className = 'pucar-header';
    el.innerHTML = `
      ${voltar ? '<button class="voltar" title="Voltar" onclick="history.back()">&larr;</button>' : ''}
      <h1>${this.esc(titulo)}</h1>
      <button class="logout" id="btnLogout">Sair</button>
    `;
    document.getElementById('btnLogout').onclick = () => {
      Sessao.limpar();
      window.location.href = '/index.html';
    };
  },

  renderFooter(tipo, ativo) {
    const el = document.getElementById('footer');
    if (!el) return;
    const itens = NAV[tipo] || NAV.aluno;
    el.className = 'pucar-footer';
    el.innerHTML = itens.map((i) => `
      <a href="${i.href}" class="${i.id === ativo ? 'ativo' : ''}">
        <span class="icone">${i.icone}</span>${i.rotulo}
      </a>`).join('');
  },

  // Mostra um alerta Bootstrap dentro de um container.
  alerta(containerId, mensagem, tipo = 'danger') {
    const c = document.getElementById(containerId);
    if (!c) return;
    c.innerHTML = `<div class="alert alert-${tipo} alerta-pucar py-2">${this.esc(mensagem)}</div>`;
    if (tipo === 'success') setTimeout(() => { c.innerHTML = ''; }, 4000);
  },

  limparAlerta(containerId) {
    const c = document.getElementById(containerId);
    if (c) c.innerHTML = '';
  },

  esc(txt) {
    return String(txt == null ? '' : txt)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  },

  // Formata data/hora ISO para exibicao.
  hora(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
  },

  // ----- Validacoes (espelham as regras do backend) -----
  soDigitos(v) { return String(v == null ? '' : v).replace(/\D/g, ''); },

  validarCpf(cpf) {
    const c = this.soDigitos(cpf);
    if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
    let soma = 0;
    for (let i = 0; i < 9; i++) soma += Number(c[i]) * (10 - i);
    let dig = (soma * 10) % 11; if (dig === 10) dig = 0;
    if (dig !== Number(c[9])) return false;
    soma = 0;
    for (let i = 0; i < 10; i++) soma += Number(c[i]) * (11 - i);
    dig = (soma * 10) % 11; if (dig === 10) dig = 0;
    return dig === Number(c[10]);
  },

  validarTelefone(tel) {
    const t = this.soDigitos(tel);
    return t.length === 10 || t.length === 11;
  },

  validarSenha(senha) {
    return typeof senha === 'string' && senha.length >= 6 && /[A-Za-z]/.test(senha) && /\d/.test(senha);
  },

  MSG_VALIDACAO: {
    cpf: 'CPF inválido. Use o formato 000.000.000-00.',
    telefone: 'Telefone inválido. Informe DDD + número, ex: (31) 99999-9999.',
    senha: 'A senha deve ter no mínimo 6 caracteres, com letras e números.',
  },

  // Dispara o download de um arquivo gerado no navegador.
  baixarArquivo(nome, conteudo, mime = 'text/plain') {
    const blob = new Blob(['﻿' + conteudo], { type: mime + ';charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },
};
