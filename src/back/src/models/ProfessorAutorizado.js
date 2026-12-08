const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Lista de professores autorizados a se cadastrar. O auto-cadastro de professor
// so e concluido se o e-mail e o codigo de pessoa baterem com um registro aqui.
const ProfessorAutorizado = sequelize.define('ProfessorAutorizado', {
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
  },
  codigo_pessoa: {
    type: DataTypes.STRING,
    allowNull: false,
  },
}, {
  tableName: 'professores_autorizados',
  timestamps: true,
});

module.exports = ProfessorAutorizado;
