const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Codigo de uso unico enviado por e-mail para o login sem senha (passwordless).
const CodigoLogin = sequelize.define('CodigoLogin', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  codigo: {
    type: DataTypes.STRING(6),
    allowNull: false,
  },
  expira_em: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  usado: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
}, {
  tableName: 'codigos_login',
  timestamps: true,
});

module.exports = CodigoLogin;
