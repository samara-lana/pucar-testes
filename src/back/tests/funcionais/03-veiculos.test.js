// CT-FA05 e CT-FA06: cadastro de veículo pelo aluno.
const { By, until, abrirNavegador, digitar, clicar, fazerLogin, textoDoAlerta, esperarTexto, salvarEvidencia } = require('./suporte/navegador');

let driver;
beforeAll(async () => { driver = await abrirNavegador(); });
afterAll(async () => { if (driver) await driver.quit(); });

async function cadastrarVeiculo({ placa, tipo, modelo, cor, apelido }) {
  await clicar(driver, By.css('a[href="meus-dados.html"]')); // menu "Meus Dados"
  await clicar(driver, By.css('a[href="veiculo.html"]')); // botão "+ Veículo"
  await digitar(driver, 'placa', placa);
  await driver.findElement(By.css(`#tipo option[value="${tipo}"]`)).click();
  await digitar(driver, 'modelo', modelo);
  await digitar(driver, 'cor', cor);
  await digitar(driver, 'apelido', apelido);
  await clicar(driver, By.css('#formVeiculo button[type=submit]'));
}

describe('Veículos do aluno', () => {
  test('CT-FA05 - Aluno cadastra um veículo e ele aparece em Meus Dados', async () => {
    await fazerLogin(driver, 'aluno@sga.pucminas.br', 'aluno123');
    await cadastrarVeiculo({ placa: 'RFT2B45', tipo: 'moto', modelo: 'CG 160', cor: 'Vermelha', apelido: 'Moto do Joao' });

    await driver.wait(until.urlContains('/pages/meus-dados.html'), 10000);
    const lista = await esperarTexto(driver, By.id('veiculos'), 'RFT2B45');
    expect(lista).toContain('AKI5M30'); // o carro que já existia continua na lista
    await salvarEvidencia(driver, 'CT-FA05');
  });

  test('CT-FA06 - Cadastro de placa que já existe é recusado', async () => {
    await fazerLogin(driver, 'aluno@sga.pucminas.br', 'aluno123');
    await cadastrarVeiculo({ placa: 'AKI5M30', tipo: 'carro', modelo: 'Gol', cor: 'Branco', apelido: 'Repetido' });

    expect(await textoDoAlerta(driver)).toBe('Esta placa ja esta cadastrada.');
    expect(await driver.getCurrentUrl()).toContain('/pages/veiculo.html');
    await salvarEvidencia(driver, 'CT-FA06');
  });
});
