const { Sequelize } = require('sequelize');
require('dotenv').config();

// Conexao com o MySQL usando Sequelize.
// As credenciais vem do arquivo .env (veja .env.example).
const sequelize = new Sequelize(
  process.env.DB_NAME || 'pucar',
  process.env.DB_USER || 'root',
  process.env.DB_PASS || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false,
    define: {
      // mantem os nomes das tabelas como definimos (sem pluralizacao automatica estranha)
      freezeTableName: false,
      underscored: false,
    },
  }
);

module.exports = sequelize;
