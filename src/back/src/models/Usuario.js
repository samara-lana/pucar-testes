const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Usuario do sistema. tipo define o nivel de permissao (RNF-003):
// aluno/professor = consulta, porteiro = operacional, admin = secretaria.
const Usuario = sequelize.define('Usuario', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nome: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: { isEmail: true },
  },
  senha: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  cpf: {
    type: DataTypes.STRING(14),
    allowNull: true,
  },
  telefone: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  tipo: {
    type: DataTypes.ENUM('aluno', 'professor', 'porteiro', 'admin'),
    allowNull: false,
    defaultValue: 'aluno',
  },
  codigo_pessoa: {
    type: DataTypes.STRING,
    allowNull: true,
  },
}, {
  tableName: 'usuarios',
  timestamps: true,
});

module.exports = Usuario;
