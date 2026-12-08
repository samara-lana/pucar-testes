# Back-end PuCar

API REST e servidor do PuCar, feito em Node.js com Express e Sequelize. Além de
expor a API em `/api`, este mesmo servidor entrega o front-end estático que fica
em `../front`.

O sistema está publicado em **https://pucar-app-80572.azurewebsites.net**, com o
banco de dados MySQL hospedado no TiDB Cloud.

## Estrutura

```
server.js               ponto de entrada (sobe o Express e conecta no banco)
src/config/database.js  conexao do Sequelize (le as variaveis de ambiente)
src/models              models do Sequelize
src/controllers         regras de cada recurso
src/routes              definicao das rotas da API
src/middleware          autenticacao (JWT) e controle de papel
src/services            envio de e-mail (codigo de login)
src/seed.js             popula o banco com dados iniciais
```

## Configuração

As credenciais e os segredos vêm de variáveis de ambiente. No ambiente de produção
ficam nas configurações do Azure App Service; no ambiente local, em um arquivo `.env`
criado a partir de `.env.example`:

- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME`: conexão com o banco
- `DB_SSL`: use `true` para conexões em nuvem (TiDB, Azure), que exigem SSL
- `JWT_SECRET`, `JWT_EXPIRES`: assinatura e validade do token de login
- `DOMINIO_INSTITUCIONAL`: domínio aceito no cadastro de alunos
- `SMTP_*`: envio do código de login por e-mail (opcional; sem isso, o código aparece no console)

## Execução local (desenvolvimento)

Para rodar uma cópia local durante o desenvolvimento, é preciso ter um banco MySQL
acessível e as variáveis configuradas no `.env`:

```bash
npm install
npm run seed   # cria admin, porteiro, estacionamentos e dados de teste
npm start      # sobe em http://localhost:3000
```
