// CT-FA07, CT-FA08 e CT-FA09: operação da portaria (entrada, saída e visitante).
const { By, abrirNavegador, digitar, clicar, fazerLogin, textoDoAlerta, esperarTexto, salvarEvidencia, chamarApi, pausa } = require('./suporte/navegador');

let driver;
beforeAll(async () => { driver = await abrirNavegador(); });
afterAll(async () => { if (driver) await driver.quit(); });

// Número de vagas de carro livres mostrado no topo da tela da portaria.
async function vagasDeCarroLivres() {
  const numero = await driver.findElement(By.css('#ocupacao .vaga-numero'));
  return Number(await numero.getText());
}

async function buscarPlaca(placa) {
  await digitar(driver, 'placa', placa);
  await clicar(driver, By.id('btnBuscar'));
}

describe('Portaria', () => {
  test('CT-FA07 - Porteiro registra a entrada de um veículo cadastrado e a vaga é ocupada', async () => {
    await fazerLogin(driver, 'porteiro@sga.pucminas.br', 'porteiro123');
    expect(await driver.getCurrentUrl()).toContain('/pages/portaria.html');
    await esperarOcupacaoCarregar();
    const antes = await vagasDeCarroLivres();

    await buscarPlaca('AKI5M30');
    await clicar(driver, By.id('btnEntrada'));

    // A vaga é ocupada e o veículo passa a aparecer como "No pátio"
    await driver.wait(async () => (await vagasDeCarroLivres()) === antes - 1, 10000);
    await esperarTexto(driver, By.id('resultado'), 'No pátio desde');
    await pausa(1000);
    await driver.executeScript('window.scrollTo(0, 0)'); // o alerta fica no topo da tela
    await salvarEvidencia(driver, 'CT-FA07');

    // O porteiro precisa ver a confirmação de que a entrada foi registrada
    const mensagem = await driver.findElement(By.id('alerta')).getText();
    expect(mensagem).toBe('Entrada registrada para AKI5M30.');
  });

  test('CT-FA08 - Porteiro registra a saída do veículo e a vaga é liberada', async () => {
    // Pré-condição: o veículo AKI5M30 precisa estar no pátio.
    const { dados: login } = await chamarApi('/auth/login', { method: 'POST', body: { email: 'porteiro@sga.pucminas.br', senha: 'porteiro123' } });
    const { dados: busca } = await chamarApi('/registros/placa/AKI5M30', { token: login.token });
    if (!busca.registroAtivo) {
      await chamarApi('/registros/entrada', { method: 'POST', token: login.token, body: { placa: 'AKI5M30', estacionamentoId: 1 } });
    }

    await fazerLogin(driver, 'porteiro@sga.pucminas.br', 'porteiro123');
    await esperarOcupacaoCarregar();
    const antes = await vagasDeCarroLivres();

    await buscarPlaca('AKI5M30');
    await clicar(driver, By.id('btnSaida'));

    expect(await textoDoAlerta(driver)).toBe('Saída registrada para AKI5M30.');
    await driver.wait(async () => (await vagasDeCarroLivres()) === antes + 1, 10000);
    await salvarEvidencia(driver, 'CT-FA08');
  });

  test('CT-FA09 - Porteiro registra a entrada de um visitante sem cadastro', async () => {
    await fazerLogin(driver, 'porteiro@sga.pucminas.br', 'porteiro123');
    await esperarOcupacaoCarregar();
    const antes = await vagasDeCarroLivres();

    await digitar(driver, 'vPlaca', 'VIS1T23');
    await digitar(driver, 'vNome', 'Carlos Visitante');
    await digitar(driver, 'vTelefone', '(31) 98888-1111');
    await clicar(driver, By.css('#formVisitante button[type=submit]'));

    expect(await textoDoAlerta(driver, 'alertaVisitante')).toBe('Entrada de visitante registrada para VIS1T23.');
    await driver.wait(async () => (await vagasDeCarroLivres()) === antes - 1, 10000);
    await salvarEvidencia(driver, 'CT-FA09');
  });
});

// Espera o painel de ocupação carregar antes de ler os números.
async function esperarOcupacaoCarregar() {
  await driver.wait(async () => (await driver.findElements(By.css('#ocupacao .vaga-numero'))).length > 0, 10000);
}
