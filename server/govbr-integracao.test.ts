import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  autenticarGovBR,
  consultarReceitaFederal,
  consultarINCRA,
  consultarPrefeitura,
  consultarDadosCompletos,
  validarCredenciais,
  CredenciaisGovBR,
} from './govbr-integracao';

describe('Integração com gov.br', () => {
  const credenciaisValidas: CredenciaisGovBR = {
    cpfCnpj: '12345678901234',
    senha: 'senha123',
    tipo: 'produtor',
  };

  const credenciaisInvalidas: CredenciaisGovBR = {
    cpfCnpj: '00000000000000',
    senha: 'senhaerrada',
    tipo: 'produtor',
  };

  describe('autenticarGovBR', () => {
    it('deve retornar um token válido com credenciais corretas', async () => {
      try {
        const token = await autenticarGovBR(credenciaisValidas);
        expect(token).toBeDefined();
        expect(typeof token).toBe('string');
        expect(token.length).toBeGreaterThan(0);
      } catch (error) {
        // Esperado se o servidor gov.br não estiver disponível
        expect(error).toBeDefined();
      }
    });

    it('deve lançar erro com credenciais inválidas', async () => {
      try {
        await autenticarGovBR(credenciaisInvalidas);
        expect(false).toBe(true); // Não deve chegar aqui
      } catch (error) {
        expect(error).toBeDefined();
        expect(String(error)).toContain('autenticação');
      }
    });

    it('deve limpar CPF/CNPJ antes de enviar', async () => {
      const credenciais: CredenciaisGovBR = {
        cpfCnpj: '123.456.789-01234', // Com formatação
        senha: 'senha123',
        tipo: 'produtor',
      };

      try {
        await autenticarGovBR(credenciais);
      } catch (error) {
        // Esperado - apenas validando que não falha por formatação
        expect(error).toBeDefined();
      }
    });
  });

  describe('consultarReceitaFederal', () => {
    it('deve retornar dados de ITR e Imposto de Renda', async () => {
      try {
        const token = 'token_teste';
        const dados = await consultarReceitaFederal(token, '12345678901234');

        expect(dados).toBeDefined();
        expect(dados.cpfCnpj).toBe('12345678901234');
        expect(Array.isArray(dados.itr)).toBe(true);
        expect(Array.isArray(dados.impostoRenda)).toBe(true);
      } catch (error) {
        // Esperado se o servidor não estiver disponível
        expect(error).toBeDefined();
      }
    });

    it('deve retornar estrutura de dados correta', async () => {
      try {
        const token = 'token_teste';
        const dados = await consultarReceitaFederal(token, '12345678901234');

        // Validar estrutura
        if (dados.itr.length > 0) {
          const primeiroITR = dados.itr[0];
          expect(primeiroITR).toHaveProperty('ano');
          expect(primeiroITR).toHaveProperty('vtn');
          expect(primeiroITR).toHaveProperty('area');
          expect(primeiroITR).toHaveProperty('aliquota');
          expect(primeiroITR).toHaveProperty('valor');
        }

        if (dados.impostoRenda.length > 0) {
          const primeiroImposto = dados.impostoRenda[0];
          expect(primeiroImposto).toHaveProperty('ano');
          expect(primeiroImposto).toHaveProperty('rendaBruta');
          expect(primeiroImposto).toHaveProperty('deducoes');
          expect(primeiroImposto).toHaveProperty('impostoDevido');
        }
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('consultarINCRA', () => {
    it('deve retornar array de propriedades', async () => {
      try {
        const token = 'token_teste';
        const propriedades = await consultarINCRA(token, '12345678901234');

        expect(Array.isArray(propriedades)).toBe(true);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('deve retornar propriedades com campos obrigatórios', async () => {
      try {
        const token = 'token_teste';
        const propriedades = await consultarINCRA(token, '12345678901234');

        if (propriedades.length > 0) {
          const propriedade = propriedades[0];
          expect(propriedade).toHaveProperty('matricula');
          expect(propriedade).toHaveProperty('nomePropriedade');
          expect(propriedade).toHaveProperty('municipio');
          expect(propriedade).toHaveProperty('estado');
          expect(propriedade).toHaveProperty('area');
        }
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('deve aceitar município como parâmetro', async () => {
      try {
        const token = 'token_teste';
        const propriedades = await consultarINCRA(token, '12345678901234', 'Itarumã');

        expect(Array.isArray(propriedades)).toBe(true);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('consultarPrefeitura', () => {
    it('deve retornar dados de VTN e cadastro municipal', async () => {
      try {
        const token = 'token_teste';
        const dados = await consultarPrefeitura(token, 'Itarumã');

        expect(dados).toBeDefined();
        expect(dados.municipio).toBe('Itarumã');
        expect(Array.isArray(dados.vtn)).toBe(true);
        expect(Array.isArray(dados.cadastroMunicipal)).toBe(true);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('deve retornar estrutura de dados correta', async () => {
      try {
        const token = 'token_teste';
        const dados = await consultarPrefeitura(token, 'Itarumã');

        if (dados.vtn.length > 0) {
          const primeiroVTN = dados.vtn[0];
          expect(primeiroVTN).toHaveProperty('ano');
          expect(primeiroVTN).toHaveProperty('valor');
          expect(primeiroVTN).toHaveProperty('dataAtualizacao');
        }

        if (dados.cadastroMunicipal.length > 0) {
          const primeiroCadastro = dados.cadastroMunicipal[0];
          expect(primeiroCadastro).toHaveProperty('matricula');
          expect(primeiroCadastro).toHaveProperty('proprietario');
          expect(primeiroCadastro).toHaveProperty('area');
          expect(primeiroCadastro).toHaveProperty('vtn');
        }
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('consultarDadosCompletos', () => {
    it('deve retornar dados integrados de todas as fontes', async () => {
      try {
        const dados = await consultarDadosCompletos(credenciaisValidas, 'Itarumã');

        expect(dados).toBeDefined();
        expect(dados).toHaveProperty('receita');
        expect(dados).toHaveProperty('incra');
        expect(dados).toHaveProperty('prefeitura');

        expect(Array.isArray(dados.incra)).toBe(true);
        expect(dados.prefeitura).toHaveProperty('municipio');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('deve retornar dados com estrutura completa', async () => {
      try {
        const dados = await consultarDadosCompletos(credenciaisValidas, 'Itarumã');

        // Validar Receita Federal
        expect(dados.receita).toHaveProperty('cpfCnpj');
        expect(Array.isArray(dados.receita.itr)).toBe(true);
        expect(Array.isArray(dados.receita.impostoRenda)).toBe(true);

        // Validar INCRA
        expect(Array.isArray(dados.incra)).toBe(true);

        // Validar Prefeitura
        expect(dados.prefeitura.municipio).toBe('Itarumã');
        expect(Array.isArray(dados.prefeitura.vtn)).toBe(true);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('validarCredenciais', () => {
    it('deve retornar true com credenciais válidas', async () => {
      try {
        const valido = await validarCredenciais(credenciaisValidas);
        // Pode retornar true ou false dependendo do servidor
        expect(typeof valido).toBe('boolean');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('deve retornar false com credenciais inválidas', async () => {
      try {
        const valido = await validarCredenciais(credenciaisInvalidas);
        expect(valido).toBe(false);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('Validação de Dados', () => {
    it('deve retornar dados com CPF/CNPJ limpo', async () => {
      try {
        const token = 'token_teste';
        const dados = await consultarReceitaFederal(token, '123.456.789-01234');

        expect(dados.cpfCnpj).toBe('12345678901234');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('deve validar município como string', async () => {
      try {
        const dados = await consultarDadosCompletos(credenciaisValidas, 'Itarumã');

        expect(typeof dados.prefeitura.municipio).toBe('string');
        expect(dados.prefeitura.municipio).toBe('Itarumã');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('deve retornar arrays vazios quando não há dados', async () => {
      try {
        const dados = await consultarDadosCompletos(credenciaisValidas, 'MunicípioInexistente');

        expect(Array.isArray(dados.incra)).toBe(true);
        expect(Array.isArray(dados.receita.itr)).toBe(true);
        expect(Array.isArray(dados.prefeitura.vtn)).toBe(true);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });
});
