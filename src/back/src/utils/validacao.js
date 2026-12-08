// Validacoes compartilhadas de CPF, telefone e senha (RNF de integridade dos dados).

function soDigitos(valor) {
  return String(valor == null ? '' : valor).replace(/\D/g, '');
}

// CPF valido: 11 digitos com os dois digitos verificadores corretos.
function validarCpf(cpf) {
  const c = soDigitos(cpf);
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
  let soma = 0;
  for (let i = 0; i < 9; i++) soma += Number(c[i]) * (10 - i);
  let dig = (soma * 10) % 11;
  if (dig === 10) dig = 0;
  if (dig !== Number(c[9])) return false;
  soma = 0;
  for (let i = 0; i < 10; i++) soma += Number(c[i]) * (11 - i);
  dig = (soma * 10) % 11;
  if (dig === 10) dig = 0;
  return dig === Number(c[10]);
}

// Telefone brasileiro: DDD + numero, totalizando 10 (fixo) ou 11 (celular) digitos.
function validarTelefone(telefone) {
  const t = soDigitos(telefone);
  return t.length === 10 || t.length === 11;
}

// Senha: ao menos 6 caracteres, com pelo menos uma letra e um numero.
function validarSenha(senha) {
  return typeof senha === 'string' && senha.length >= 6 && /[A-Za-z]/.test(senha) && /\d/.test(senha);
}

const MSG = {
  cpf: 'CPF invalido. Use o formato 000.000.000-00.',
  telefone: 'Telefone invalido. Informe DDD + numero, ex: (31) 99999-9999.',
  senha: 'A senha deve ter no minimo 6 caracteres, com letras e numeros.',
};

module.exports = { soDigitos, validarCpf, validarTelefone, validarSenha, MSG };
