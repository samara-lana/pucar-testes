const { LogAuditoria } = require('../models');

// Registra uma operacao critica no log de auditoria (RNF-008).
// Nunca derruba a requisicao principal em caso de falha no log.
async function registrarLog(usuarioId, acao, detalhe) {
  try {
    await LogAuditoria.create({ usuarioId: usuarioId || null, acao, detalhe });
  } catch (e) {
    console.error('Falha ao gravar log de auditoria:', e.message);
  }
}

module.exports = { registrarLog };
