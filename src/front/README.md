# Front-end PuCar

Site web responsivo em HTML + CSS + Bootstrap 5 + JavaScript puro (sem framework).
Mobile-first, seguindo o template e a paleta da documentação
(`#00A19D`, `#B0E6E6`, `#212121`, `#FF383C`).

O site está publicado em **https://pucar-app-80572.azurewebsites.net**.

## Como rodar

O front é servido pelo backend. Para rodar localmente durante o desenvolvimento,
suba o servidor em `src/back` (`npm start`) e acesse `http://localhost:3000`.
Não precisa de build.

## Páginas

| Arquivo | Função | Quem usa |
|---|---|---|
| `index.html` | Login (e-mail + senha) | todos |
| `pages/codigo.html` | Login por código enviado por e-mail | todos |
| `pages/cadastro.html` | Cadastro (aluno / professor) | aluno, professor |
| `pages/vagas.html` | Vagas disponíveis em tempo real | todos |
| `pages/meus-dados.html` | Perfil + lista de veículos | aluno, professor |
| `pages/veiculo.html` | Cadastro/edição de veículo | aluno, professor |
| `pages/historico.html` | Histórico de entradas/saídas | todos (aluno vê o próprio) |
| `pages/portaria.html` | Buscar placa, registrar entrada/saída e visitante | porteiro, admin |
| `pages/admin.html` | Estacionamentos, usuários e professores autorizados | admin |

## Organização

```
css/styles.css   estilos e paleta
js/api.js        sessão (token JWT) + chamadas à API
js/ui.js         header, footer (grid de ícones) e guarda de papel
js/*.js          script específico de cada página
assets/logo.png  logotipo
```
