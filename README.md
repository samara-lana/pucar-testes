# PuCar: testes e refatoração

Trabalho final da disciplina **Teste e Manutenção de Software** (PUC Minas Contagem, 2º semestre de 2026).

O sistema testado é o **PuCar**, Trabalho Interdisciplinar do 1º semestre de 2026: um sistema web de gestão do estacionamento universitário (front-end em HTML, CSS, Bootstrap e JavaScript; back-end em Node.js, Express e Sequelize; banco MySQL). Este repositório tem uma cópia do código do TI, as suítes de testes e as refatorações.

## O que tem aqui

| Item | Onde |
|---|---|
| 10 testes de unidade (Jest), CT-U01 a CT-U10 | [`src/back/tests/unitarios`](src/back/tests/unitarios) |
| 10 testes funcionais automatizados (Selenium WebDriver), CT-FA01 a CT-FA10 | [`src/back/tests/funcionais`](src/back/tests/funcionais) |
| Prints gerados pelos testes funcionais | [`src/back/tests/funcionais/evidencias`](src/back/tests/funcionais/evidencias) |
| Prints do código antes e depois das 4 refatorações | [`docs/refatoracoes`](docs/refatoracoes) |
| Prints da execução das suítes | [`docs/execucao`](docs/execucao) |

Os 10 testes funcionais manuais (CT-FM01 a CT-FM10), o relatório de defeitos e a descrição das refatorações estão no plano de testes entregue no Canvas.

Cada refatoração está em um commit separado, então dá para ver o antes e o depois também pelo histórico.

## Como rodar

Pré-requisitos: Node.js 18 ou mais novo, MySQL ou MariaDB rodando (por exemplo, o do XAMPP) e Google Chrome.

```bash
cd src/back
npm install
```

### Testes

```bash
npm run test:unitarios            # testes de unidade (não precisa de banco)
npm run test:funcionais           # testes com Selenium, com o Chrome aparecendo na tela
npm run test:funcionais:headless  # os mesmos testes sem abrir a janela do Chrome
npm run test:funcionais:video     # com uma pausa entre as ações, para gravar
npm test                          # as duas suítes
```

A suíte funcional prepara o ambiente sozinha: apaga e recria o banco `pucar_testes`, roda o seed e sobe o servidor na porta 3100. Se o MySQL tiver usuário ou senha diferentes de `root` sem senha, crie o arquivo `src/back/.env` a partir do `.env.example`.

Resultado atual: 10 de 10 testes de unidade e 9 de 10 testes funcionais passando. O **CT-FA07 falha de propósito**: ele mostra um defeito da tela da portaria, em que a mensagem "Entrada registrada" some logo depois de aparecer (DEF-01 no relatório de defeitos).

### Sistema

```bash
cd src/back
cp .env.example .env   # ajuste DB_NAME, DB_USER e DB_PASS
npm run seed           # cria as tabelas e os usuários de exemplo
npm start              # http://localhost:3000
```

Usuários do seed: `aluno@sga.pucminas.br` / `aluno123`, `porteiro@sga.pucminas.br` / `porteiro123` e o admin definido em `ADMIN_EMAIL` / `ADMIN_SENHA` no `.env`.

## Origem do código

Cópia da branch `main` do repositório do TI, `ICEI-PUC-Minas-PCO-ADS-TI/2026-1-p3-tidai-pucar` (commit `9f4bfbf`). A única mudança antes dos testes foi trocar a chave `JWT_SECRET` do `.env.example` por um texto de exemplo.
