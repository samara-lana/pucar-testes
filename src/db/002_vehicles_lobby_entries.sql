-- ============================================================
-- Seed PuCar
-- ============================================================
-- Executado automaticamente na primeira inicializacao do
-- container MySQL (docker-entrypoint-initdb.d).
-- ============================================================

CREATE TABLE IF NOT EXISTS estacionamentos (
  id          INT             AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(60)     NOT NULL,
  vagasCarro  INT             NOT NULL DEFAULT 0,
  vagasMoto   INT             NOT NULL DEFAULT 0,
  createdAt   DATETIME        NOT NULL,
  updatedAt   DATETIME        NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS usuarios (
  id          INT             AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(120)    NOT NULL,
  email       VARCHAR(120)    NOT NULL UNIQUE,
  senha       VARCHAR(255)    NOT NULL,
  cpf         VARCHAR(11)     NOT NULL UNIQUE,
  tipo        ENUM('aluno','professor','porteiro','admin') NOT NULL DEFAULT 'aluno',
  telefone    VARCHAR(20)     NULL,
  createdAt   DATETIME        NOT NULL,
  updatedAt   DATETIME        NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS veiculos (
  id          INT             AUTO_INCREMENT PRIMARY KEY,
  placa       VARCHAR(8)      NOT NULL UNIQUE,
  modelo      VARCHAR(60)     NOT NULL,
  cor         VARCHAR(30)     NOT NULL,
  tipo        ENUM('Carro','Moto') NOT NULL DEFAULT 'Carro',
  apelido     VARCHAR(60)     NULL,
  usuarioId   INT             NOT NULL,
  createdAt   DATETIME        NOT NULL,
  updatedAt   DATETIME        NOT NULL,
  FOREIGN KEY (usuarioId) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS registros (
  id                  INT             AUTO_INCREMENT PRIMARY KEY,
  usuarioId           INT             NULL,
  porteiroId          INT             NULL,
  estacionamentoId    INT             NOT NULL,
  placa               VARCHAR(8)      NOT NULL,
  entrada             DATETIME        NOT NULL,
  saida               DATETIME        NULL,
  status              ENUM('ativo','finalizado') NOT NULL DEFAULT 'ativo',
  visitanteNome       VARCHAR(120)    NULL,
  visitanteDocumento  VARCHAR(20)     NULL,
  createdAt           DATETIME        NOT NULL,
  updatedAt           DATETIME        NOT NULL,
  FOREIGN KEY (usuarioId)        REFERENCES usuarios(id),
  FOREIGN KEY (porteiroId)       REFERENCES usuarios(id),
  FOREIGN KEY (estacionamentoId) REFERENCES estacionamentos(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Estacionamentos
INSERT IGNORE INTO estacionamentos (id, nome, vagasCarro, vagasMoto, createdAt, updatedAt) VALUES
(1, 'Estacionamento Principal', 50, 10, NOW(), NOW()),
(2, 'Estacionamento Anexo',     30,  5, NOW(), NOW()),
(3, 'Estacionamento Visitantes', 15,  0, NOW(), NOW());

-- Usuarios
INSERT IGNORE INTO usuarios (id, nome, email, senha, cpf, tipo, telefone, createdAt, updatedAt) VALUES
(1, 'Carlos Aluno',    'carlos@pucminas.br',  '$2a$10$dummyhashplaceholder', '11111111111', 'aluno',    '31999990001', NOW(), NOW()),
(2, 'Maria Porteira',  'maria@pucminas.br',  '$2a$10$dummyhashplaceholder', '22222222222', 'porteiro', '31999990002', NOW(), NOW());

-- Veiculos
INSERT IGNORE INTO veiculos (id, placa, modelo, cor, tipo, apelido, usuarioId, createdAt, updatedAt) VALUES
(1, 'ABC1A01', 'Fiat Uno',  'Branco',   'Carro', 'Meu Uno',  1, NOW(), NOW()),
(2, 'XYZ2B02', 'Honda CG', 'Vermelha', 'Moto',  'CGzinha',  1, NOW(), NOW());

-- Registros
INSERT IGNORE INTO registros (id, usuarioId, porteiroId, estacionamentoId, placa, entrada, saida, status, visitanteNome, visitanteDocumento, createdAt, updatedAt) VALUES
(1, 1, 2, 1, 'ABC1A01', '2026-06-10 08:15:00', '2026-06-10 12:30:00', 'finalizado', NULL, NULL, NOW(), NOW()),
(2, 1, 2, 1, 'XYZ2B02', '2026-06-10 09:00:00', '2026-06-10 11:45:00', 'finalizado', NULL, NULL, NOW(), NOW()),
(3, 1, 2, 1, 'ABC1A01', '2026-06-11 07:50:00', NULL,                  'ativo',      NULL, NULL, NOW(), NOW()),
(4, NULL, 2, 3, 'VIS3C03', '2026-06-11 10:00:00', '2026-06-11 11:20:00', 'finalizado', 'Joao Visitante',   'RG123456',  NOW(), NOW()),
(5, NULL, 2, 3, 'VIS4D04', '2026-06-11 14:00:00', NULL,                  'ativo',      'Maria Visitante', 'CPF987654', NOW(), NOW());
