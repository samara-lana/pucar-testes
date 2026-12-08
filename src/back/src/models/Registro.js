const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Representa a entidade "Historico": cada registro e uma entrada de veiculo,
// finalizada quando ha a saida. Atende usuarios cadastrados e visitantes
// (cujos dados sao guardados inline, pois visitante nao tem conta).
const Registro = sequelize.define('Registro', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  estacionamentoId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  data: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  horario_entrada: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  horario_saida: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  tipo_veiculo: {
    type: DataTypes.ENUM('carro', 'moto'),
    allowNull: false,
  },
  placa: {
    type: DataTypes.STRING(10),
    allowNull: false,
  },
  usuarioId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  is_visitante: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
  visitante_nome: { type: DataTypes.STRING, allowNull: true },
  visitante_cpf: { type: DataTypes.STRING(14), allowNull: true },
  visitante_email: { type: DataTypes.STRING, allowNull: true },
  visitante_telefone: { type: DataTypes.STRING, allowNull: true },
  porteiroId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('ativo', 'finalizado'),
    allowNull: false,
    defaultValue: 'ativo',
  },
}, {
  tableName: 'registros',
  timestamps: true,
});

module.exports = Registro;
