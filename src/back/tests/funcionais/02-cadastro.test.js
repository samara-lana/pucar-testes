// CT-FA03 e CT-FA04: cadastro de aluno pela tela de cadastro.
const { By, until, abrirNavegador, abrirSemSessao, digitar, clicar, textoDoAlerta, salvarEvidencia } = require('./suporte/navegador');

let driver;
beforeAll(async () => { driver = await abrirNavegador(); });
afterAll(async () => { if (driver) await driver.quit(); });

async function preencherCadastro(dados) {
  await abrirSemSessao(driver, '/pages/cadastro.html');
  await digitar(driver, 'nome', dados.nome);
  await digitar(driver, 'email', dados.email);
  await digitar(driver, 'cpf', dados.cpf);
  await digitar(driver, 'telefone', dados.telefone);
  await digitar(driver, 'senha', dados.senha);
  await clicar(driver, By.css('#formCadastro button[type=submit]'));
}

describe('Cadastro de aluno', () => {
  test('CT-FA03 - Cadastro de aluno com e-mail institucional entra direto no sistema', async () => {
    await preencherCadastro({
      nome: 'Maria Souza', email: 'maria.souza@sga.pucminas.br',
      cpf: '111.444.777-35', telefone: '(31) 98888-7777', senha: 'maria123',
    });

    await driver.wait(until.urlContains('/pages/vagas.html'), 10000);
    const usuario = await driver.executeScript('return JSON.parse(localStorage.getItem("pucar_usuario"))');
    expect(usuario).toMatchObject({ nome: 'Maria Souza', email: 'maria.souza@sga.pucminas.br', tipo: 'aluno' });
    await salvarEvidencia(driver, 'CT-FA03');
  });

  test('CT-FA04 - Cadastro de aluno com e-mail fora do domínio institucional é recusado', async () => {
    await preencherCadastro({
      nome: 'Pedro Lima', email: 'pedro.lima@gmail.com',
      cpf: '529.982.247-25', telefone: '(31) 97777-6666', senha: 'pedro123',
    });

    expect(await textoDoAlerta(driver)).toBe('O e-mail de aluno deve ser institucional (@sga.pucminas.br).');
    expect(await driver.getCurrentUrl()).toContain('/pages/cadastro.html');
    await salvarEvidencia(driver, 'CT-FA04');
  });
});
