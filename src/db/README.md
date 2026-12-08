# Scripts SQL

`pucar.sql` contém o modelo físico do banco (MySQL): criação das tabelas e alguns
dados de exemplo (estacionamentos e professores autorizados).

Em produção, o banco do PuCar fica hospedado no TiDB Cloud, que é compatível com o
MySQL. As tabelas em produção são criadas pelo próprio Sequelize, então este script
serve principalmente como modelo físico e para quem quiser montar um banco local.

## Uso

```bash
mysql -u root -p < pucar.sql
```

> O backend também cria as tabelas automaticamente via Sequelize (`sequelize.sync`)
> na primeira execução, então este script é opcional: serve como modelo físico
> e para quem preferir criar o banco manualmente.

## Tabelas

- `usuarios` — alunos, professores, porteiros e admin (campo `tipo`).
- `veiculos` — placa (PK), tipo, modelo, cor, apelido, dono.
- `estacionamentos` — capacidade/ocupação por carro e moto, flag `somente_professores`.
- `registros` — entradas e saídas (histórico), inclusive de visitantes.
- `professores_autorizados` — lista que valida o cadastro de professores.
- `codigos_login` — códigos de login por e-mail.
- `logs_auditoria` — auditoria de operações críticas (RNF-008).