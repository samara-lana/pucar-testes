const sequelize = require('../config/database');
const Usuario = require('./Usuario');
const Veiculo = require('./Veiculo');
const Estacionamento = require('./Estacionamento');
const Registro = require('./Registro');
const ProfessorAutorizado = require('./ProfessorAutorizado');
const CodigoLogin = require('./CodigoLogin');
const LogAuditoria = require('./LogAuditoria');
const Dominio = require('./Dominio');

// ----- Associacoes -----

// Um usuario possui varios veiculos
Usuario.hasMany(Veiculo, { foreignKey: 'usuarioId', as: 'veiculos', onDelete: 'CASCADE' });
Veiculo.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'dono' });

// Um usuario aparece em varios registros (como dono do veiculo)
Usuario.hasMany(Registro, { foreignKey: 'usuarioId', as: 'registros' });
Registro.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' });

// O porteiro que efetuou o registro
Usuario.hasMany(Registro, { foreignKey: 'porteiroId', as: 'registrosFeitos' });
Registro.belongsTo(Usuario, { foreignKey: 'porteiroId', as: 'porteiro' });

// Um estacionamento tem varios registros
Estacionamento.hasMany(Registro, { foreignKey: 'estacionamentoId', as: 'registros' });
Registro.belongsTo(Estacionamento, { foreignKey: 'estacionamentoId', as: 'estacionamento' });

// Logs de auditoria opcionalmente ligados a um usuario
Usuario.hasMany(LogAuditoria, { foreignKey: 'usuarioId', as: 'logs' });
LogAuditoria.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' });

module.exports = {
  sequelize,
  Usuario,
  Veiculo,
  Estacionamento,
  Registro,
  ProfessorAutorizado,
  CodigoLogin,
  LogAuditoria,
  Dominio,
};
