// Funções de apoio para os testes com Selenium WebDriver.
const fs = require('fs');
const path = require('path');
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const { PORTA } = require('./ambiente');

const BASE = `http://localhost:${PORTA}`;
const ESPERA = 10000;
// Pausa entre as ações (em ms). Use PAUSA_MS=700 para gravar o vídeo em ritmo visível.
const PAUSA = Number(process.env.PAUSA_MS || 0);
const PASTA_EVIDENCIAS = path.join(__dirname, '..', 'evidencias');

const pausa = (ms = PAUSA) => (ms ? new Promise((ok) => setTimeout(ok, ms)) : Promise.resolve());

async function abrirNavegador() {
  const opcoes = new chrome.Options()
    .addArguments('--window-size=1280,900', '--lang=pt-BR', '--disable-features=PasswordLeakDetection,PasswordCheck')
    // Desliga o gerenciador de senhas do Chrome: o aviso de "senha vazada" que ele
    // mostra para senhas de teste (ex.: admin123) rouba o foco da página.
    .setUserPreferences({
      credentials_enable_service: false,
      'profile.password_manager_enabled': false,
      'profile.password_manager_leak_detection': false,
    });
  if (process.env.HEADLESS === 'true') opcoes.addArguments('--headless=new');
  return new Builder().forBrowser('chrome').setChromeOptions(opcoes).build();
}

// Abre uma página do PuCar sem nenhuma sessão salva.
// A sessão é apagada a partir do arquivo CSS (mesmo endereço, mas sem JavaScript),
// porque as telas do PuCar redirecionam sozinhas quando já existe um login salvo.
async function abrirSemSessao(driver, pagina = '/') {
  await driver.get(BASE + '/css/styles.css');
  await driver.executeScript('localStorage.clear()');
  await driver.get(BASE + pagina);
  await pausa();
}

async function digitar(driver, id, texto) {
  const campo = await driver.wait(until.elementLocated(By.id(id)), ESPERA);
  await campo.clear();
  await campo.sendKeys(texto);
  const valor = await campo.getAttribute('value');
  if (valor !== texto) throw new Error(`O campo "${id}" ficou com "${valor}" em vez de "${texto}".`);
  await pausa();
}

async function clicar(driver, seletor) {
  const el = await driver.wait(until.elementLocated(seletor), ESPERA);
  await driver.wait(until.elementIsEnabled(el), ESPERA);
  await driver.executeScript('arguments[0].scrollIntoView({block: "center"})', el);
  await el.click();
  await pausa();
}

async function fazerLogin(driver, email, senha) {
  await abrirSemSessao(driver, '/');
  await digitar(driver, 'email', email);
  await digitar(driver, 'senha', senha);
  await clicar(driver, By.css('#formLogin button[type=submit]'));
  try {
    await driver.wait(until.urlContains('/pages/'), ESPERA);
  } catch (e) {
    const alerta = await driver.findElements(By.css('#alerta .alert'));
    const mensagem = alerta.length ? await alerta[0].getText() : '(nenhuma mensagem na tela)';
    throw new Error(`Login de ${email} não entrou no sistema. Mensagem na tela: ${mensagem}`);
  }
  await pausa();
}

// Espera aparecer um alerta Bootstrap dentro do container e devolve o texto dele.
async function textoDoAlerta(driver, containerId = 'alerta') {
  const alerta = await driver.wait(until.elementLocated(By.css(`#${containerId} .alert`)), ESPERA);
  await driver.wait(until.elementIsVisible(alerta), ESPERA);
  return (await alerta.getText()).trim();
}

// Espera um texto aparecer dentro de um elemento (ex.: a lista de veículos).
async function esperarTexto(driver, seletor, texto) {
  const el = await driver.wait(until.elementLocated(seletor), ESPERA);
  await driver.wait(async () => (await el.getText()).includes(texto), ESPERA,
    `O texto "${texto}" não apareceu em ${seletor}`);
  return el.getText();
}

// Tira um print da tela, salvo em tests/funcionais/evidencias/<nome>.png
async function salvarEvidencia(driver, nome) {
  await pausa(Math.max(PAUSA, 300));
  fs.mkdirSync(PASTA_EVIDENCIAS, { recursive: true });
  fs.writeFileSync(path.join(PASTA_EVIDENCIAS, `${nome}.png`), await driver.takeScreenshot(), 'base64');
}

// Chamada direta à API, usada só para preparar dados de um teste.
async function chamarApi(caminho, { method = 'GET', body, token } = {}) {
  const r = await fetch(BASE + '/api' + caminho, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, dados: await r.json() };
}

module.exports = {
  By, until, BASE, abrirNavegador, abrirSemSessao, digitar, clicar, fazerLogin,
  textoDoAlerta, esperarTexto, salvarEvidencia, chamarApi, pausa,
};
