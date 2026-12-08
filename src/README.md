# Código do projeto

O código-fonte do PuCar está organizado em três partes:

- [Front-end](front): site web em HTML, CSS, Bootstrap e JavaScript
- [Back-end](back): API e servidor em Node.js (Express + Sequelize)
- [Scripts SQL](db): modelo físico do banco de dados


## Site publicado

O sistema está hospedado no Azure App Service (uma aplicação Node.js que serve o front-end e a API), com o banco de dados no TiDB Cloud. Pode ser acessado em:

**https://pucar-app-80572.azurewebsites.net**

## Histórico de versões

### [1.0.0] - 19/06/2026
#### Adicionado
- Primeira versão funcional do PuCar, com autenticação (login por senha e por código enviado por e-mail), cadastro de alunos e professores, gerenciamento de veículos, configuração de estacionamentos e vagas, registros de entrada e saída na portaria (inclusive de visitantes), histórico de acessos e painel administrativo.

### [1.1.0] - 24/06/2026
#### Adicionado
- Publicação da aplicação no Azure App Service, com o banco de dados hospedado no TiDB Cloud.
#### Atualizado
- Padronização dos usuários de teste no domínio @sga.pucminas.br.
- Atualização da documentação (arquitetura da solução, metodologia e READMEs) com as informações de hospedagem.
