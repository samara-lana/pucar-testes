const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Dominios de e-mail institucionais aceitos no cadastro de alunos.
// Configuravel pelo admin para tornar o sistema reutilizavel por outras instituicoes.
const Dominio = sequelize.define('Dominio', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  dominio: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
}, {
  tableName: 'dominios',
  timestamps: true,
});

module.exports = Dominio;
