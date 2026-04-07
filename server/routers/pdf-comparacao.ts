import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { extrairDadosITRPDF, compararDadosITR } from "../pdf-extrator";
import { getDb } from "../db";
import { eq } from "drizzle-orm";
import { registrosItr } from "../../drizzle/schema";

export const pdfComparacaoRouter = router({
  // Comparação automática com dados da propriedade
  compararAutomatico: protectedProcedure
    .input(
      z.object({
        filePath: z.string().describe("Caminho do arquivo PDF no servidor"),
        propriedadeId: z.number().describe("ID da propriedade para comparação"),
        ano: z.number().optional().describe("Ano da declaração (opcional, usa mais recente se não informado)"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Extrair dados do PDF
        const dadosPDF = await extrairDadosITRPDF(input.filePath);

        // Buscar dados da propriedade no banco
        const db = await getDb();
        if (!db) {
          throw new Error("Banco de dados não disponível");
        }

        // Se ano não foi informado, buscar o mais recente
        let query = db
          .select()
          .from(registrosItr)
          .where(eq(registrosItr.propriedadeId, input.propriedadeId));

        if (input.ano) {
          query = db
            .select()
            .from(registrosItr)
            .where(
              eq(registrosItr.propriedadeId, input.propriedadeId)
            );
        }

        const registros = await query.orderBy(registrosItr.ano);

        if (registros.length === 0) {
          return {
            sucesso: false,
            erro: "Nenhum registro de ITR encontrado para esta propriedade",
            dadosPDF,
          };
        }

        // Usar o ano especificado ou o mais recente
        let registro = registros[registros.length - 1];
        if (input.ano) {
          const registroAno = registros.find(r => r.ano === input.ano);
          if (registroAno) {
            registro = registroAno;
          }
        }

        // Comparar dados
        const comparacao = compararDadosITR(dadosPDF, {
          cpfCnpj: "00000000000000",
          area: parseFloat(registro.areaTotalDeclarada),
          vtn: parseFloat(registro.vtnHectare),
          aliquota: parseFloat(registro.aliquota),
          valorITR: parseFloat(registro.valorItrPago || "0"),
          benfeitorias: 0,
        });

        // Score de risco já está calculado na comparação
        const scoreRisco = comparacao.scoreRisco || 0;

        return {
          sucesso: true,
          dadosPDF,
          dadosSistema: {
            ano: registro.ano,
            vtn: parseFloat(registro.vtnHectare),
            area: parseFloat(registro.areaTotalDeclarada),
            aliquota: parseFloat(registro.aliquota),
            valorITR: parseFloat(registro.valorItrPago || "0"),
          },
          comparacao,
          scoreRisco,
          conformidade: scoreRisco === 0,
          alertas: comparacao.alertas || [],
        };
      } catch (error) {
        console.error("[PDF] Erro ao processar comparação automática:", error);
        return {
          sucesso: false,
          erro: `Erro ao processar PDF: ${error}`,
        };
      }
    }),
  // Comparação automática com dados da propriedade (NOVO)
  // Upload e extração de dados do PDF
  extrairDadosPDF: protectedProcedure
    .input(
      z.object({
        filePath: z.string().describe("Caminho do arquivo PDF no servidor"),
        propriedadeId: z.number().describe("ID da propriedade para comparação"),
        ano: z.number().describe("Ano da declaração de ITR"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Extrair dados do PDF
        const dadosPDF = await extrairDadosITRPDF(input.filePath);

        // Buscar dados do sistema
        const db = await getDb();
        if (!db) {
          throw new Error("Banco de dados não disponível");
        }

        const registroITR = await db
          .select()
          .from(registrosItr)
          .where(
            eq(registrosItr.propriedadeId, input.propriedadeId)
          )
          .limit(1);

        if (registroITR.length === 0) {
          return {
            sucesso: false,
            erro: "Nenhum registro de ITR encontrado para esta propriedade",
            dadosPDF,
          };
        }

        const registro = registroITR[0];

        // Comparar dados
        const comparacao = compararDadosITR(dadosPDF, {
          cpfCnpj: "00000000000000",
          area: parseFloat(registro.areaTotalDeclarada),
          vtn: parseFloat(registro.vtnHectare),
          aliquota: parseFloat(registro.aliquota),
          valorITR: parseFloat(registro.valorItrPago),
          benfeitorias: 0,
        });

        return {
          sucesso: true,
          dadosPDF,
          comparacao,
        };
      } catch (error) {
        console.error("[PDF] Erro ao processar:", error);
        return {
          sucesso: false,
          erro: `Erro ao processar PDF: ${error}`,
        };
      }
    }),

  // Comparar dados do PDF com sistema
  compararDados: protectedProcedure
    .input(
      z.object({
        dadosPDF: z.object({
          cpfCnpj: z.string().optional(),
          area: z.number().optional(),
          areaTributavel: z.number().optional(),
          vtn: z.number().optional(),
          aliquota: z.number().optional(),
          valorITR: z.number().optional(),
          benfeitorias: z.number().optional(),
        }),
        dadosSistema: z.object({
          cpfCnpj: z.string(),
          area: z.number(),
          areaTributavel: z.number().optional(),
          vtn: z.number(),
          aliquota: z.number(),
          valorITR: z.number(),
          benfeitorias: z.number(),
        }),
      })
    )
    .query(({ input }) => {
      try {
        const comparacao = compararDadosITR(input.dadosPDF, input.dadosSistema);
        return {
          sucesso: true,
          comparacao,
        };
      } catch (error) {
        console.error("[PDF] Erro ao comparar:", error);
        return {
          sucesso: false,
          erro: `Erro ao comparar dados: ${error}`,
        };
      }
    }),
});
