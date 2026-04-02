import { z } from 'zod';
import { protectedProcedure, publicProcedure, router } from '../_core/trpc';
import {
  autenticarGovBR,
  consultarDadosCompletos,
  consultarINCRA,
  consultarPrefeitura,
  consultarReceitaFederal,
  validarCredenciais,
  CredenciaisGovBR,
} from '../govbr-integracao';

export const govbrRouter = router({
  /**
   * Validar credenciais gov.br
   */
  validarCredenciais: publicProcedure
    .input(
      z.object({
        cpfCnpj: z.string().min(11, 'CPF/CNPJ inválido'),
        senha: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
        tipo: z.enum(['produtor', 'gestor', 'prefeitura']),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const credenciais: CredenciaisGovBR = {
          cpfCnpj: input.cpfCnpj,
          senha: input.senha,
          tipo: input.tipo,
        };

        const valido = await validarCredenciais(credenciais);

        return {
          sucesso: valido,
          mensagem: valido ? 'Credenciais válidas' : 'Credenciais inválidas',
        };
      } catch (error) {
        return {
          sucesso: false,
          mensagem: `Erro ao validar credenciais: ${error}`,
        };
      }
    }),

  /**
   * Consultar dados da Receita Federal (ITR e Imposto de Renda)
   */
  consultarReceitaFederal: publicProcedure
    .input(
      z.object({
        cpfCnpj: z.string(),
        senha: z.string(),
        tipo: z.enum(['produtor', 'gestor', 'prefeitura']),
      })
    )
    .query(async ({ input }) => {
      try {
        const credenciais: CredenciaisGovBR = {
          cpfCnpj: input.cpfCnpj,
          senha: input.senha,
          tipo: input.tipo,
        };

        const token = await autenticarGovBR(credenciais);
        const dados = await consultarReceitaFederal(token, input.cpfCnpj);

        return {
          sucesso: true,
          dados,
        };
      } catch (error) {
        return {
          sucesso: false,
          erro: `${error}`,
          dados: null,
        };
      }
    }),

  /**
   * Consultar propriedades no INCRA
   */
  consultarINCRA: publicProcedure
    .input(
      z.object({
        cpfCnpj: z.string(),
        senha: z.string(),
        tipo: z.enum(['produtor', 'gestor', 'prefeitura']),
        municipio: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      try {
        const credenciais: CredenciaisGovBR = {
          cpfCnpj: input.cpfCnpj,
          senha: input.senha,
          tipo: input.tipo,
        };

        const token = await autenticarGovBR(credenciais);
        const propriedades = await consultarINCRA(token, input.cpfCnpj, input.municipio);

        return {
          sucesso: true,
          dados: propriedades,
        };
      } catch (error) {
        return {
          sucesso: false,
          erro: `${error}`,
          dados: [],
        };
      }
    }),

  /**
   * Consultar VTN e dados cadastrais na Prefeitura
   */
  consultarPrefeitura: publicProcedure
    .input(
      z.object({
        municipio: z.string(),
        cpfCnpj: z.string().optional(),
        senha: z.string(),
        tipo: z.enum(['produtor', 'gestor', 'prefeitura']),
      })
    )
    .query(async ({ input }) => {
      try {
        const credenciais: CredenciaisGovBR = {
          cpfCnpj: input.cpfCnpj || '',
          senha: input.senha,
          tipo: input.tipo,
        };

        const token = await autenticarGovBR(credenciais);
        const dados = await consultarPrefeitura(token, input.municipio, input.cpfCnpj);

        return {
          sucesso: true,
          dados,
        };
      } catch (error) {
        return {
          sucesso: false,
          erro: `${error}`,
          dados: null,
        };
      }
    }),

  /**
   * Consulta integrada: Receita Federal + INCRA + Prefeitura
   */
  consultarDadosCompletos: publicProcedure
    .input(
      z.object({
        cpfCnpj: z.string(),
        senha: z.string(),
        tipo: z.enum(['produtor', 'gestor', 'prefeitura']),
        municipio: z.string().optional().default('Itarumã'),
      })
    )
    .query(async ({ input }) => {
      try {
        const credenciais: CredenciaisGovBR = {
          cpfCnpj: input.cpfCnpj,
          senha: input.senha,
          tipo: input.tipo,
        };

        const dados = await consultarDadosCompletos(credenciais, input.municipio);

        return {
          sucesso: true,
          dados,
          mensagem: 'Dados consultados com sucesso em gov.br',
        };
      } catch (error) {
        return {
          sucesso: false,
          erro: `${error}`,
          dados: null,
          mensagem: 'Erro ao consultar dados em gov.br',
        };
      }
    }),
});
