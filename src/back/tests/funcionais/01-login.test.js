// CT-FA01 e CT-FA02: login com e-mail e senha.
const { By, abrirNavegador, abrirSemSessao, digitar, clicar, fazerLogin, textoDoAlerta, esperarTexto, salvarEvidencia } = require('./suporte/navegador');

let driver;
beforeAll(async () => { driver = await abrirNavegador(); });
afterAll(async () => { if (driver) await driver.quit(); });

describe('Login', () => {
  test('CT-FA01 - Login com credenciais válidas leva o aluno para a tela de vagas', async () => {
    await fazerLogin(driver, 'aluno@sga.pucminas.br', 'aluno123');

    expect(await driver.getCurrentUrl()).toContain('/pages/vagas.html');
    await esperarTexto(driver, By.id('lista'), 'Estacionamento 1 - Portaria Principal');
    await salvarEvidencia(driver, 'CT-FA01');
  });

  test('CT-FA02 - Login com senha incorreta mostra mensagem de erro e não entra no sistema', async () => {
    await abrirSemSessao(driver, '/');
    await digitar(driver, 'email', 'aluno@sga.pucminas.br');
    await digitar(driver, 'senha', 'senhaErrada1');
    await clicar(driver, By.css('#formLogin button[type=submit]'));

    expect(await textoDoAlerta(driver)).toBe('E-mail ou senha incorretos.');
    expect(await driver.getCurrentUrl()).not.toContain('/pages/');
    await salvarEvidencia(driver, 'CT-FA02');
  });
});
