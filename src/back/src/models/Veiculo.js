const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Veiculo vinculado a um usuario. A placa e a chave primaria,
// garantindo que nao exista placa duplicada (RF-010).
const Veiculo = sequelize.define('Veiculo', {
  placa: {
    type: DataTypes.STRING(10),
    primaryKey: true,
  },
  tipo: {
    type: DataTypes.ENUM('carro', 'moto'),
    allowNull: false,
    defaultValue: 'carro',
  },
  modelo: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  cor: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  apelido: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  usuarioId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  tableName: 'veiculos',
  timestamps: true,
});

module.exports = Veiculo;
