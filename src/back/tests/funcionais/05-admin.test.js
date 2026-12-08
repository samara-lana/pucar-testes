// CT-FA10: administrador cadastra um novo estacionamento.
const { By, abrirNavegador, digitar, clicar, fazerLogin, textoDoAlerta, esperarTexto, salvarEvidencia } = require('./suporte/navegador');

let driver;
beforeAll(async () => { driver = await abrirNavegador(); });
afterAll(async () => { if (driver) await driver.quit(); });

describe('Painel administrativo', () => {
  test('CT-FA10 - Administrador cadastra um novo estacionamento e ele aparece na lista', async () => {
    await fazerLogin(driver, 'admin@sga.pucminas.br', 'admin123');
    expect(await driver.getCurrentUrl()).toContain('/pages/admin.html');

    await digitar(driver, 'eNome', 'Estacionamento 3 - Teatro');
    await digitar(driver, 'ePortaria', '3');
    await digitar(driver, 'eCarros', '30');
    await digitar(driver, 'eMotos', '10');
    await clicar(driver, By.css('#formEst button'));

    expect(await textoDoAlerta(driver)).toBe('Estacionamento criado.');
    const lista = await esperarTexto(driver, By.id('listaEst'), 'Estacionamento 3 - Teatro');
    expect(lista).toContain('Portaria 3');
    await salvarEvidencia(driver, 'CT-FA10');
  });
});
