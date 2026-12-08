// Validacoes compartilhadas de CPF, telefone e senha (RNF de integridade dos dados).

function soDigitos(valor) {
  return String(valor == null ? '' : valor).replace(/\D/g, '');
}

// Calcula um digito verificador do CPF a partir dos primeiros `quantidade` digitos
// (9 para o primeiro digito, 10 para o segundo). Os pesos vao de quantidade+1 ate 2.
function digitoVerificador(digitos, quantidade) {
  let soma = 0;
  for (let i = 0; i < quantidade; i++) soma += Number(digitos[i]) * (quantidade + 1 - i);
  const resto = (soma * 10) % 11;
  return resto === 10 ? 0 : resto;
}

// CPF valido: 11 digitos com os dois digitos verificadores corretos.
function validarCpf(cpf) {
  const c = soDigitos(cpf);
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
  return digitoVerificador(c, 9) === Number(c[9])
    && digitoVerificador(c, 10) === Number(c[10]);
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
