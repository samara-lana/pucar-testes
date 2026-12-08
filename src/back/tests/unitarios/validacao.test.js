// Testes unitários das validações de CPF, telefone e senha (src/utils/validacao.js).
const { validarCpf, validarTelefone, validarSenha } = require('../../src/utils/validacao');

describe('Validações de dados do usuário', () => {
  test('CT-U01 - validarCpf aceita CPF válido com e sem máscara', () => {
    expect(validarCpf('529.982.247-25')).toBe(true);
    expect(validarCpf('52998224725')).toBe(true);
    expect(validarCpf('111.444.777-35')).toBe(true);
  });

  test('CT-U02 - validarCpf rejeita CPF inválido', () => {
    expect(validarCpf('529.982.247-24')).toBe(false); // dígito verificador errado
    expect(validarCpf('111.111.111-11')).toBe(false); // todos os dígitos iguais
    expect(validarCpf('123.456.789')).toBe(false); // menos de 11 dígitos
    expect(validarCpf('')).toBe(false);
    expect(validarCpf(null)).toBe(false);
  });

  test('CT-U03 - validarTelefone aceita fixo (10 dígitos) e celular (11) e rejeita o resto', () => {
    expect(validarTelefone('(31) 3333-4444')).toBe(true);
    expect(validarTelefone('(31) 99999-8888')).toBe(true);
    expect(validarTelefone('99999-8888')).toBe(false); // sem DDD
    expect(validarTelefone('(31) 99999-88889')).toBe(false); // dígito a mais
    expect(validarTelefone('')).toBe(false);
  });

  test('CT-U04 - validarSenha exige 6 caracteres com letra e número', () => {
    expect(validarSenha('abc123')).toBe(true);
    expect(validarSenha('ab12')).toBe(false); // curta demais
    expect(validarSenha('abcdef')).toBe(false); // sem número
    expect(validarSenha('123456')).toBe(false); // sem letra
    expect(validarSenha(123456)).toBe(false); // não é texto
  });
});
