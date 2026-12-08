const nodemailer = require('nodemailer');

// Cria o transporte SMTP a partir do .env. Se nao houver SMTP_USER configurado,
// retorna null e o codigo sera apenas exibido no console (modo desenvolvimento).
let transporter = null;
function getTransporter() {
  if (transporter !== null) return transporter;
  if (!process.env.SMTP_USER || !process.env.SMTP_HOST) {
    transporter = false; // marca como "sem SMTP"
    return null;
  }
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: String(process.env.SMTP_SECURE) === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  return transporter;
}

// Envia o codigo de login. Em ambiente sem SMTP, loga no console para teste.
async function enviarCodigoLogin(email, codigo) {
  const t = getTransporter();
  function modoConsole(motivo) {
    console.log('\n==============================================');
    console.log(`[PuCar] Codigo de login para ${email}: ${codigo}`);
    console.log(`(${motivo} - exibindo no console)`);
    console.log('==============================================\n');
    return { enviado: false, modo: 'console' };
  }
  if (!t) {
    return modoConsole('SMTP nao configurado');
  }
  try {
    await t.sendMail({
      from: process.env.SMTP_FROM || 'PuCar <nao-responda@pucar.com>',
      to: email,
      subject: 'Seu codigo de acesso PuCar',
      text: `Seu codigo de acesso e: ${codigo}. Ele expira em 10 minutos.`,
      html: `<p>Seu codigo de acesso ao <strong>PuCar</strong> e:</p>
             <h2 style="color:#00A19D">${codigo}</h2>
             <p>Ele expira em 10 minutos. Se voce nao solicitou, ignore este e-mail.</p>`,
    });
    return { enviado: true, modo: 'email' };
  } catch (e) {
    // Falha no envio (credenciais SMTP invalidas, rede, etc.) nao deve derrubar o login por codigo.
    console.error('[PuCar] Falha ao enviar e-mail:', e.message);
    return modoConsole('falha no envio de e-mail');
  }
}

module.exports = { enviarCodigoLogin };
