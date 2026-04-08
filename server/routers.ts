import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { importacaoRouter } from "./routers/importacao";
import { dadosReaisRouter } from "./routers/dados-reais";
import { pdfComparacaoRouter } from "./routers/pdf-comparacao";
import { govBrOAuthRouter } from "./routers/gov-br-oauth";
import { govBrSearchRouter } from "./routers/gov-br-search";
import { govBrRealApisRouter } from "./routers/gov-br-real-apis";
import { cafirRouter } from "./routers/cafir";
import { sncrRealRouter } from "./routers/sncr-real";
import { produtoresReaisRouter } from "./routers/produtores-reais";
import { sncrConsultaRouter } from "./routers/sncr-consulta";

import {
  searchProdutores,
  getProdutorById,
  getPropriedadesByProdutor,
  getPropriedadeById,
  getHistoricoItr,
  getBenfeitoriasDeclaradas,
  getHistoricoImpostoRenda,
  getImagensSatelite,
  getAlertasPropriedade,
  getAllAlertas,
  getDb,
} from "./db";
import { produtores, propriedadesRurais, registrosItr, alertasInconsistencia } from "../drizzle/schema";
import { eq } from "drizzle-orm";

export const appRouter = router({
  system: systemRouter,
  importacao: importacaoRouter,
  dadosReais: dadosReaisRouter,
  pdfComparacao: pdfComparacaoRouter,
  govBrOAuth: govBrOAuthRouter,
  govBrSearch: govBrSearchRouter,
  govBrRealApis: govBrRealApisRouter,
  cafir: cafirRouter,
  sncrReal: sncrRealRouter,
  produtoresReais: produtoresReaisRouter,
  sncrConsulta: sncrConsultaRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Produtores
  produtores: router({
    search: publicProcedure
      .input(z.object({ query: z.string().min(1) }))
      .query(async ({ input }) => {
        return await searchProdutores(input.query);
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getProdutorById(input.id);
      }),

    getPropriedades: publicProcedure
      .input(z.object({ produtorId: z.number() }))
      .query(async ({ input }) => {
        return await getPropriedadesByProdutor(input.produtorId);
      }),
  }),

  // Propriedades Rurais
  propriedades: router({
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getPropriedadeById(input.id);
      }),

    getHistoricoItr: publicProcedure
      .input(z.object({ propriedadeId: z.number() }))
      .query(async ({ input }) => {
        return await getHistoricoItr(input.propriedadeId);
      }),

    getBenfeitorias: publicProcedure
      .input(z.object({ propriedadeId: z.number() }))
      .query(async ({ input }) => {
        return await getBenfeitoriasDeclaradas(input.propriedadeId);
      }),

    getImagensSatelite: publicProcedure
      .input(z.object({ propriedadeId: z.number() }))
      .query(async ({ input }) => {
        return await getImagensSatelite(input.propriedadeId);
      }),
  }),

  // Imposto de Renda
  impostoRenda: router({
    getHistorico: publicProcedure
      .input(z.object({ produtorId: z.number() }))
      .query(async ({ input }) => {
        return await getHistoricoImpostoRenda(input.produtorId);
      }),
  }),

  // Análise e Cruzamento de Dados
  analise: router({
    cruzarDados: publicProcedure
      .input(z.object({
        propriedadeId: z.number(),
        ano: z.number(),
      }))
      .query(async ({ input }) => {
        const propriedade = await getPropriedadeById(input.propriedadeId);
        if (!propriedade) {
          throw new Error("Propriedade não encontrada");
        }

        const historicoItr = await getHistoricoItr(input.propriedadeId);
        const registroAno = historicoItr.find(r => r.ano === input.ano);

        const benfeitorias = await getBenfeitoriasDeclaradas(input.propriedadeId);
        const imagens = await getImagensSatelite(input.propriedadeId);
        const produtor = await getProdutorById(propriedade.produtorId);
        const impostoRenda = await getHistoricoImpostoRenda(propriedade.produtorId);
        const impostoRendaAno = impostoRenda.find(r => r.ano === input.ano);

        const inconsistencias = [];
        let scoreRisco = 0;

        // Análise 1: Discrepância de Área
        if (registroAno && imagens.length > 0) {
          const ultimaImagem = imagens[0];
          const discrepancia = Math.abs(
            Number(registroAno.areaTotalDeclarada) - Number(propriedade.areaTotalHectares)
          );

          if (discrepancia > 5) {
            inconsistencias.push({
              tipo: "discrepancia_area",
              descricao: `Discrepância de ${discrepancia.toFixed(2)} hectares entre área declarada no ITR (${registroAno.areaTotalDeclarada}ha) e área da propriedade (${propriedade.areaTotalHectares}ha)`,
              severidade: discrepancia > 20 ? "alta" : "media",
              evidencia: ultimaImagem.classificacaoUsoSolo,
            });
            scoreRisco += discrepancia > 20 ? 30 : 15;
          }
        }

        // Análise 2: Benfeitorias Elevadas
        const totalBenfeitorias = benfeitorias
          .filter(b => b.ano === input.ano)
          .reduce((sum, b) => sum + Number(b.valor), 0);

        if (totalBenfeitorias > 100000) {
          inconsistencias.push({
            tipo: "benfeitorias_elevadas",
            descricao: `Benfeitorias declaradas: R$ ${totalBenfeitorias.toLocaleString("pt-BR")}`,
            severidade: totalBenfeitorias > 500000 ? "alta" : "media",
            valor: totalBenfeitorias,
          });
          scoreRisco += totalBenfeitorias > 500000 ? 25 : 10;
        }

        // Análise 3: Aumento de Benfeitorias Correlacionado com VTN
        if (registroAno && historicoItr.length > 1) {
          const anoAnterior = historicoItr.find(r => r.ano === input.ano - 1);
          if (anoAnterior) {
            const vtnAumento = Number(registroAno.vtnHectare) - Number(anoAnterior.vtnHectare);
            const benfeitoriasAnoAnterior = benfeitorias
              .filter(b => b.ano === input.ano - 1)
              .reduce((sum, b) => sum + Number(b.valor), 0);

            const benfeitoriasAumento = totalBenfeitorias - benfeitoriasAnoAnterior;

            if (vtnAumento > 0 && benfeitoriasAumento > 50000) {
              inconsistencias.push({
                tipo: "benfeitorias_apos_vtn_aumento",
                descricao: `Aumento de benfeitorias (R$ ${benfeitoriasAumento.toLocaleString("pt-BR")}) após aumento de VTN (R$ ${vtnAumento.toFixed(2)}/ha). Possível tentativa de reduzir ITR.`,
                severidade: "critica",
                vtnAumento,
                benfeitoriasAumento,
              });
              scoreRisco += 40;
            }
          }
        }

        // Análise 4: Inconsistência entre Imposto de Renda e ITR
        if (impostoRendaAno && registroAno) {
          const rendaBruta = Number(impostoRendaAno.rendaBruta);
          const valorItr = Number(registroAno.valorItrPago);

          // Se renda bruta é muito alta mas ITR é baixo, pode indicar fraude
          if (rendaBruta > 500000 && valorItr < 5000) {
            inconsistencias.push({
              tipo: "inconsistencia_renda_itr",
              descricao: `Renda bruta declarada (R$ ${rendaBruta.toLocaleString("pt-BR")}) muito superior ao ITR pago (R$ ${valorItr.toLocaleString("pt-BR")})`,
              severidade: "alta",
              rendaBruta,
              valorItr,
            });
            scoreRisco += 25;
          }
        }

        // Análise 5: NDVI Baixo (Possível Subutilização)
        if (imagens.length > 0) {
          const ultimaImagem = imagens[0];
          if (ultimaImagem.ndviMedia && Number(ultimaImagem.ndviMedia) < 0.2) {
            inconsistencias.push({
              tipo: "ndvi_baixo",
              descricao: `NDVI baixo (${ultimaImagem.ndviMedia}) indica possível subutilização da propriedade`,
              severidade: "media",
              ndvi: ultimaImagem.ndviMedia,
            });
            scoreRisco += 10;
          }
        }

        return {
          propriedade,
          produtor,
          registroAno,
          impostoRendaAno,
          benfeitorias: benfeitorias.filter(b => b.ano === input.ano),
          imagens,
          inconsistencias,
          scoreRisco: Math.min(scoreRisco, 100),
        };
      }),

    comparativoTemporal: publicProcedure
      .input(z.object({
        propriedadeId: z.number(),
        anosRetorno: z.number().default(5),
      }))
      .query(async ({ input }) => {
        const historicoItr = await getHistoricoItr(input.propriedadeId);
        const benfeitorias = await getBenfeitoriasDeclaradas(input.propriedadeId);

        const dados = historicoItr
          .slice(0, input.anosRetorno)
          .map(itr => ({
            ano: itr.ano,
            vtn: Number(itr.vtnHectare),
            area: Number(itr.areaTotalDeclarada),
            aliquota: Number(itr.aliquota),
            valorItr: Number(itr.valorItrPago),
            benfeitorias: benfeitorias
              .filter(b => b.ano === itr.ano)
              .reduce((sum, b) => sum + Number(b.valor), 0),
          }));

        return dados;
      }),
  }),

  // Alertas
  alertas: router({
    getPropriedade: publicProcedure
      .input(z.object({ propriedadeId: z.number() }))
      .query(async ({ input }) => {
        return await getAlertasPropriedade(input.propriedadeId);
      }),

    getAll: publicProcedure
      .input(z.object({
        status: z.enum(["novo", "em_analise", "resolvido", "falso_positivo"]).optional(),
        severidade: z.enum(["baixa", "media", "alta", "critica"]).optional(),
      }))
      .query(async ({ input }) => {
        return await getAllAlertas(input.status, input.severidade);
      }),

    criar: protectedProcedure
      .input(z.object({
        propriedadeId: z.number(),
        tipoAlerta: z.string(),
        descricao: z.string(),
        severidade: z.enum(["baixa", "media", "alta", "critica"]),
        scoreRisco: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const values: any = {
          propriedadeId: input.propriedadeId,
          tipoAlerta: input.tipoAlerta,
          descricao: input.descricao,
          severidade: input.severidade,
          status: "novo",
        };
        
        if (input.scoreRisco) {
          values.scoreRisco = Number(input.scoreRisco);
        }

        await db.insert(alertasInconsistencia).values([values]);

        return { success: true };
      }),

    atualizar: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["novo", "em_analise", "resolvido", "falso_positivo"]).optional(),
        notas: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const updates: any = {};
        if (input.status) updates.status = input.status;
        if (input.notas) updates.notas = input.notas;
        if (input.status === "resolvido") updates.resolvidoEm = new Date();

        await db.update(alertasInconsistencia)
          .set(updates)
          .where(eq(alertasInconsistencia.id, input.id));

        return { success: true };
      }),
  }),

  // Dashboard
  dashboard: router({
    resumo: publicProcedure.query(async () => {
      const db = await getDb();
      if (!db) return { totalProdutores: 0, totalPropriedades: 0, alertasCriticos: 0 };

      // Contar totais
      const [produtoresResult] = await db.select().from(produtores).limit(1);
      const [propriedadesResult] = await db.select().from(propriedadesRurais).limit(1);
      const alertasCriticos = await getAllAlertas("novo", "critica");

      return {
        totalProdutores: 0, // Será contado no frontend
        totalPropriedades: 0, // Será contado no frontend
        alertasCriticos: alertasCriticos.length,
      };
    }),

    alertasRecentes: publicProcedure
      .input(z.object({ limite: z.number().default(10) }))
      .query(async ({ input }) => {
        const alertas = await getAllAlertas();
        return alertas.slice(0, input.limite);
      }),
  }),
});

export type AppRouter = typeof appRouter;
