
-- PuCar - Script de criacao do banco (MySQL)
-- Modelo derivado do modelo conceitual (Usuario, Veiculo, Vaga, Historico).
-- Obs.: o backend tambem cria estas tabelas automaticamente via Sequelize
-- (sequelize.sync). Este script serve como modelo fisico e para uso manual.


CREATE DATABASE IF NOT EXISTS pucar CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pucar;

--  Usuarios 
CREATE TABLE IF NOT EXISTS usuarios (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nome          VARCHAR(255) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  senha         VARCHAR(255) NOT NULL,
  cpf           VARCHAR(14),
  telefone      VARCHAR(255),
  tipo          ENUM('aluno','professor','porteiro','admin') NOT NULL DEFAULT 'aluno',
  codigo_pessoa VARCHAR(255),
  createdAt     DATETIME NOT NULL,
  updatedAt     DATETIME NOT NULL
);

--  Veiculos (placa e a chave primaria: impede duplicidade - RF-010) 
CREATE TABLE IF NOT EXISTS veiculos (
  placa     VARCHAR(10) PRIMARY KEY,
  tipo      ENUM('carro','moto') NOT NULL DEFAULT 'carro',
  modelo    VARCHAR(255),
  cor       VARCHAR(255),
  apelido   VARCHAR(255),
  usuarioId INT NOT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  CONSTRAINT fk_veiculo_usuario FOREIGN KEY (usuarioId) REFERENCES usuarios(id) ON DELETE CASCADE
);

--  Estacionamentos (entidade Vaga do modelo conceitual) 
CREATE TABLE IF NOT EXISTS estacionamentos (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  nome                VARCHAR(255) NOT NULL,
  numero_portaria     INT NOT NULL,
  capacidade_carros   INT NOT NULL DEFAULT 0,
  capacidade_motos    INT NOT NULL DEFAULT 0,
  ocupacao_carros     INT NOT NULL DEFAULT 0,
  ocupacao_motos      INT NOT NULL DEFAULT 0,
  somente_professores TINYINT(1) NOT NULL DEFAULT 0,
  createdAt           DATETIME NOT NULL,
  updatedAt           DATETIME NOT NULL
);

--  Registros (entidade Historico: entradas e saidas) 
CREATE TABLE IF NOT EXISTS registros (
  id                 INT AUTO_INCREMENT PRIMARY KEY,
  estacionamentoId   INT NOT NULL,
  data               DATE NOT NULL,
  horario_entrada    DATETIME NOT NULL,
  horario_saida      DATETIME,
  tipo_veiculo       ENUM('carro','moto') NOT NULL,
  placa              VARCHAR(10) NOT NULL,
  usuarioId          INT,
  is_visitante       TINYINT(1) NOT NULL DEFAULT 0,
  visitante_nome     VARCHAR(255),
  visitante_cpf      VARCHAR(14),
  visitante_email    VARCHAR(255),
  visitante_telefone VARCHAR(255),
  porteiroId         INT,
  status             ENUM('ativo','finalizado') NOT NULL DEFAULT 'ativo',
  createdAt          DATETIME NOT NULL,
  updatedAt          DATETIME NOT NULL,
  CONSTRAINT fk_reg_estac FOREIGN KEY (estacionamentoId) REFERENCES estacionamentos(id),
  CONSTRAINT fk_reg_usuario FOREIGN KEY (usuarioId) REFERENCES usuarios(id),
  CONSTRAINT fk_reg_porteiro FOREIGN KEY (porteiroId) REFERENCES usuarios(id)
);

--  Professores autorizados (validacao do cadastro de professor) 
CREATE TABLE IF NOT EXISTS professores_autorizados (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nome          VARCHAR(255) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  codigo_pessoa VARCHAR(255) NOT NULL,
  createdAt     DATETIME NOT NULL,
  updatedAt     DATETIME NOT NULL
);

--  Codigos de login (login sem senha por e-mail) 
CREATE TABLE IF NOT EXISTS codigos_login (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  email     VARCHAR(255) NOT NULL,
  codigo    VARCHAR(6) NOT NULL,
  expira_em DATETIME NOT NULL,
  usado     TINYINT(1) NOT NULL DEFAULT 0,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL
);

--  Logs de auditoria (RNF-008) 
CREATE TABLE IF NOT EXISTS logs_auditoria (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  usuarioId INT,
  acao      VARCHAR(255) NOT NULL,
  detalhe   TEXT,
  createdAt DATETIME NOT NULL,
  CONSTRAINT fk_log_usuario FOREIGN KEY (usuarioId) REFERENCES usuarios(id)
);


-- Dados de exemplo (as senhas reais sao geradas com hash pelo
-- comando `npm run seed`; os INSERTs abaixo sao apenas ilustrativos).

INSERT INTO estacionamentos (nome, numero_portaria, capacidade_carros, capacidade_motos, somente_professores, createdAt, updatedAt)
VALUES
  ('Estacionamento 1 - Portaria Principal', 1, 120, 40, 0, NOW(), NOW()),
  ('Estacionamento 2 - Exclusivo Professores', 2, 50, 15, 1, NOW(), NOW());

INSERT INTO professores_autorizados (nome, email, codigo_pessoa, createdAt, updatedAt)
VALUES
  ('Fernanda Oliveira', 'fernanda.oliveira@pucminas.br', 'PROF001', NOW(), NOW()),
  ('Marcos Silva', 'marcos.silva@pucminas.br', 'PROF002', NOW(), NOW());
