import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  validarDados,
  importarIncra,
  importarItr,
  importarImpostoRenda,
  importarBenfeitorias,
  type TipoImportacao,
  type ResultadoImportacao,
} from "../importacao";
import { TRPCError } from "@trpc/server";

/**
 * Router para gerenciar importações de dados
 */
export const importacaoRouter = router({
  /**
   * Validar dados antes de importar
   */
  validar: protectedProcedure
    .input(
      z.object({
        tipo: z.union([z.literal("incra"), z.literal("itr"), z.literal("imposto_renda"), z.literal("benfeitorias")]),
        dados: z.array(z.any()),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Apenas admin pode importar
      if (ctx.user?.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Apenas administradores podem importar dados",
        });
      }

      const { validos, erros } = validarDados(input.tipo, input.dados);

      return {
        validos,
        erros,
        totalValidos: validos.length,
        totalErros: erros.length,
        percentualValido: input.dados.length > 0 ? (validos.length / input.dados.length) * 100 : 0,
      };
    }),

  /**
   * Importar dados do INCRA
   */
  importarIncra: protectedProcedure
    .input(
      z.object({
        dados: z.array(
          z.object({
            matricula: z.string(),
            nome: z.string(),
            areaTotalHectares: z.number(),
            latitude: z.number().optional(),
            longitude: z.number().optional(),
            municipio: z.string(),
            estado: z.string(),
            produtorId: z.number().optional(),
          })
        ),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Apenas administradores podem importar dados",
        });
      }

      try {
        const resultado = await importarIncra(input.dados);
        return resultado;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Erro ao importar dados INCRA: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
        });
      }
    }),

  /**
   * Importar dados de ITR
   */
  importarItr: protectedProcedure
    .input(
      z.object({
        dados: z.array(
          z.object({
            propriedadeId: z.number(),
            ano: z.number(),
            vtnHectare: z.number(),
            areaTotalDeclarada: z.number(),
            aliquota: z.number(),
            valorItrPago: z.number(),
            dataDeclaracao: z.string().optional(),
          })
        ),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Apenas administradores podem importar dados",
        });
      }

      try {
        const resultado = await importarItr(input.dados);
        return resultado;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Erro ao importar dados ITR: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
        });
      }
    }),

  /**
   * Importar dados de Imposto de Renda
   */
  importarImpostoRenda: protectedProcedure
    .input(
      z.object({
        dados: z.array(
          z.object({
            produtorId: z.number(),
            ano: z.number(),
            rendaBruta: z.number(),
            benfeitoriasValor: z.number().optional(),
            dataDeclaracao: z.string().optional(),
          })
        ),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Apenas administradores podem importar dados",
        });
      }

      try {
        const resultado = await importarImpostoRenda(input.dados);
        return resultado;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Erro ao importar dados de Imposto de Renda: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
        });
      }
    }),

  /**
   * Importar dados de Benfeitorias
   */
  importarBenfeitorias: protectedProcedure
    .input(
      z.object({
        dados: z.array(
          z.object({
            propriedadeId: z.number(),
            ano: z.number(),
            tipo: z.string(),
            descricao: z.string().optional(),
            valor: z.number(),
            dataDeclaracao: z.string().optional(),
          })
        ),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Apenas administradores podem importar dados",
        });
      }

      try {
        const resultado = await importarBenfeitorias(input.dados);
        return resultado;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Erro ao importar dados de Benfeitorias: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
        });
      }
    }),

  /**
   * Obter instruções de importação
   */
  getInstrucoes: protectedProcedure.query(() => {
    return {
      incra: {
        descricao: "Importar propriedades rurais do INCRA",
        campos: [
          "matricula (obrigatório)",
          "nome (obrigatório)",
          "areaTotalHectares (obrigatório)",
          "latitude (opcional)",
          "longitude (opcional)",
          "municipio (obrigatório)",
          "estado (obrigatório, ex: GO)",
          "produtorId (opcional)",
        ],
        exemplo: {
          matricula: "123456-GO",
          nome: "Fazenda Santa Maria",
          areaTotalHectares: 500,
          latitude: -18.5,
          longitude: -48.3,
          municipio: "Itarumã",
          estado: "GO",
          produtorId: 1,
        },
      },
      itr: {
        descricao: "Importar dados de ITR",
        campos: [
          "propriedadeId (obrigatório)",
          "ano (obrigatório)",
          "vtnHectare (obrigatório)",
          "areaTotalDeclarada (obrigatório)",
          "aliquota (obrigatório, 0-100)",
          "valorItrPago (obrigatório)",
          "dataDeclaracao (opcional, formato YYYY-MM-DD)",
        ],
        exemplo: {
          propriedadeId: 1,
          ano: 2024,
          vtnHectare: 5000,
          areaTotalDeclarada: 500,
          aliquota: 0.03,
          valorItrPago: 7500,
          dataDeclaracao: "2024-05-15",
        },
      },
      imposto_renda: {
        descricao: "Importar dados de Imposto de Renda Rural",
        campos: [
          "produtorId (obrigatório)",
          "ano (obrigatório)",
          "rendaBruta (obrigatório)",
          "benfeitoriasValor (opcional)",
          "dataDeclaracao (opcional, formato YYYY-MM-DD)",
        ],
        exemplo: {
          produtorId: 1,
          ano: 2024,
          rendaBruta: 250000,
          benfeitoriasValor: 50000,
          dataDeclaracao: "2024-05-31",
        },
      },
      benfeitorias: {
        descricao: "Importar benfeitorias declaradas",
        campos: [
          "propriedadeId (obrigatório)",
          "ano (obrigatório)",
          "tipo (obrigatório, ex: casa, galpão, poço)",
          "descricao (opcional)",
          "valor (obrigatório)",
          "dataDeclaracao (opcional, formato YYYY-MM-DD)",
        ],
        exemplo: {
          propriedadeId: 1,
          ano: 2024,
          tipo: "casa",
          descricao: "Casa principal de alvenaria",
          valor: 150000,
          dataDeclaracao: "2024-05-15",
        },
      },
    };
  }),
});
