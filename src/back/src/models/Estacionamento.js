const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Representa a entidade "Vaga" do modelo conceitual: cada estacionamento/portaria
// tem capacidade e ocupacao separadas para carros e motos.
// somente_professores liga a regra do Estacionamento 2 (exclusivo de professores).
const Estacionamento = sequelize.define('Estacionamento', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nome: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  numero_portaria: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  capacidade_carros: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  capacidade_motos: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  ocupacao_carros: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  ocupacao_motos: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  somente_professores: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
}, {
  tableName: 'estacionamentos',
  timestamps: true,
});

module.exports = Estacionamento;
