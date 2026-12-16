# Execução dos testes

[← Documentação do projeto](../README.md) · [Testes unitários](testes-unitarios.md) · [Testes funcionais](testes-funcionais.md) · [Refatorações](../refatoracoes/README.md)

## Ambiente e pré-requisitos

| Componente | Finalidade |
| :--- | :--- |
| Node.js 22 ou superior compatível com as dependências | Executar o back-end e os testes. O Selenium WebDriver 4.51.0, fixado no [package-lock.json](../../src/back/package-lock.json), declara Node.js >= 22. |
| npm | Instalar dependências a partir do lockfile e executar scripts. |
| MySQL ou MariaDB local | Persistência dos testes funcionais. A suíte unitária não depende de um banco real. |
| Google Chrome | Navegador utilizado pelo Selenium WebDriver. |
| Jest 29.7.0 | Executor das duas suítes de testes. |

### Preparação

Na raiz do repositório:

```bash
cd src/back
npm ci
```

Para a suíte funcional, configure o MySQL de teste. Se as credenciais padrão (`root` sem senha, `localhost:3306`) não se aplicarem, copie o [arquivo .env.example](../../src/back/.env.example) para `.env` e ajuste as variáveis `DB_HOST`, `DB_PORT`, `DB_USER` e `DB_PASS`. Não versione o arquivo com credenciais.

> [!WARNING]
> O setup funcional executa `DROP DATABASE IF EXISTS` e recria o banco escolhido por `BANCO_TESTE` (padrão: `pucar_testes`). Use exclusivamente um servidor e um banco descartáveis, separados de produção e de dados que precisem ser preservados. Não aponte `BANCO_TESTE` para um banco existente com informações importantes.

## Comandos

Execute a partir de `src/back`:

| Comando | Execução |
| :--- | :--- |
| `npm run test:unitarios` | Executa os testes unitários com Jest, sem banco real. |
| `npm run test:funcionais` | Executa os testes Selenium com interface do Chrome. |
| `npm run test:funcionais:headless` | Executa a mesma suíte funcional sem janela visível. |
| `npm run test:funcionais:video` | Executa com uma pausa de 700 ms entre ações, permitindo gravação externa. Não gera vídeo automaticamente. |
| `npm test` | Executa as suítes unitária e funcional em sequência; a segunda só inicia se a primeira passar. |

Os scripts estão definidos no [package.json](../../src/back/package.json).

### Ciclo de execução funcional

1. O [setup global](../../src/back/tests/funcionais/suporte/setup.js) prepara o [ambiente](../../src/back/tests/funcionais/suporte/ambiente.js).
2. O banco de testes é recriado, o seed é executado e o servidor sobe na porta `3100` por padrão.
3. A suíte executa um arquivo por vez, na ordem numérica dos arquivos, conforme [configuração do Jest](../../src/back/jest.funcionais.config.js) e [sequenciador](../../src/back/tests/funcionais/suporte/ordem.js).
4. O Selenium interage com as páginas, verifica resultados e grava capturas de tela na [pasta de evidências](../../src/back/tests/funcionais/evidencias).
5. O [teardown global](../../src/back/tests/funcionais/suporte/teardown.js) encerra o servidor de teste; o banco permanece no ambiente até a próxima preparação.

Os testes descrevem o comportamento esperado, e o resultado deve ser interpretado com base nas asserções do Jest, não apenas na existência de uma captura de tela.

## Resultado das suítes

| Indicador | Unitários | Funcionais | Total |
| :--- | ---: | ---: | ---: |
| Arquivos de teste | 5 | 5 | 10 |
| Suítes aprovadas | 5 | 4 | 9 |
| Suítes reprovadas | 0 | 1 | 1 |
| Casos executados | 10 | 10 | 20 |
| Casos aprovados | 10 | 9 | 19 |
| Casos reprovados | 0 | 1 | 1 |
| Taxa de aprovação | 100% | 90% | 95% |
| Tempo registrado | 2,605 s | 26,302 s | — |

*Fonte: capturas de terminal abaixo. Os tempos são os de uma execução registrada, não benchmarks de desempenho.*

### Testes unitários — 10/10 aprovados

![Terminal Jest com dez casos unitários aprovados em cinco suítes](execucao-unitarios.png)

**Evidência:** CT-U01 a CT-U10 aprovados. Veja a [matriz de casos unitários](testes-unitarios.md).

### Testes funcionais — 9/10 aprovados

![Terminal Selenium e Jest com nove casos aprovados e CT-FA07 reprovado](execucao-funcionais.png)

**Evidência:** CT-FA07 falhou na verificação da mensagem de confirmação da entrada. Os demais nove casos foram aprovados. Consulte a [matriz funcional e o DEF-01](testes-funcionais.md#defeito-def-01--confirmação-de-entrada).

## Interpretação e limites

- A reprovação do CT-FA07 é mantida intencionalmente para reproduzir o defeito conhecido; a suíte retorna falha quando a asserção não é atendida.
- As capturas funcionais podem ser sobrescritas em novas execuções, pois o arquivo de evidência utiliza o mesmo ID de caso.
- Os resultados se referem aos 20 casos automatizados registrados, não à totalidade das funcionalidades, dos requisitos não funcionais ou da cobertura de código.
- Uma execução sem a falha conhecida deve ser confirmada por nova execução após correção do defeito, sem excluir ou enfraquecer a asserção.
