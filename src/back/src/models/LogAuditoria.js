const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Log de auditoria das operacoes criticas (RNF-008): cadastro, edicao,
// exclusao e liberacao de acesso.
const LogAuditoria = sequelize.define('LogAuditoria', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  usuarioId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  acao: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  detalhe: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'logs_auditoria',
  timestamps: true,
  updatedAt: false,
});

module.exports = LogAuditoria;
