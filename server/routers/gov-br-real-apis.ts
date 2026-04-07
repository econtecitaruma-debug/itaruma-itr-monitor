import { router, publicProcedure } from "../_core/trpc";
import { z } from "zod";

/**
 * Router para integração com APIs reais Gov.br
 * Implementa consultas com dados REAIS de:
 * - CAFIR (Receita Federal - dados abertos)
 * - CAR (Cadastro Ambiental Rural - público)
 * - SNCR (INCRA - requer OAuth)
 */

export const govBrRealApisRouter = router({
  /**
   * Consulta dados reais de ITR via CAFIR (Receita Federal)
   * Dados abertos, sem autenticação necessária
   */
  buscarITRReal: publicProcedure
    .input(z.object({
      cpfCnpj: z.string().min(11),
      ano: z.number().optional(),
    }))
    .query(async ({ input }) => {
      try {
        // Remover formatação do CPF/CNPJ
        const cpfCnpjLimpo = input.cpfCnpj.replace(/\D/g, "");

        // Consultar dados abertos da Receita Federal
        // Endpoint: https://dados.gov.br/api/3/action/datastore_search_sql
        const query = `
          SELECT * FROM "cadastro-de-imoveis-rurais---cafir"
          WHERE cpf_cnpj = '${cpfCnpjLimpo}'
          ${input.ano ? `AND ano = ${input.ano}` : ""}
          LIMIT 100
        `;

        const response = await fetch(
          `https://dados.gov.br/api/3/action/datastore_search_sql?sql=${encodeURIComponent(query)}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Erro ao consultar CAFIR: ${response.statusText}`);
        }

        const data = await response.json();

        return {
          sucesso: true,
          dados: data.result?.records || [],
          total: data.result?.total || 0,
          mensagem: "Dados consultados com sucesso em CAFIR",
        };
      } catch (erro) {
        console.error("Erro ao buscar ITR real:", erro);
        return {
          sucesso: false,
          dados: [],
          total: 0,
          mensagem: `Erro ao consultar CAFIR: ${erro instanceof Error ? erro.message : "Erro desconhecido"}`,
        };
      }
    }),

  /**
   * Consulta dados reais de CAR (Cadastro Ambiental Rural)
   * Dados públicos, sem autenticação necessária
   */
  buscarCARReal: publicProcedure
    .input(z.object({
      cpfCnpj: z.string().min(11),
      estado: z.string().length(2).optional(),
    }))
    .query(async ({ input }) => {
      try {
        const cpfCnpjLimpo = input.cpfCnpj.replace(/\D/g, "");

        // Consultar CAR via API pública
        // Endpoint: https://www.car.gov.br/api
        const response = await fetch(
          `https://www.car.gov.br/api/imovel/buscar?cpfCnpj=${cpfCnpjLimpo}${input.estado ? `&estado=${input.estado}` : ""}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Erro ao consultar CAR: ${response.statusText}`);
        }

        const data = await response.json();

        return {
          sucesso: true,
          dados: data.imoveis || [],
          total: data.total || 0,
          mensagem: "Dados consultados com sucesso em CAR",
        };
      } catch (erro) {
        console.error("Erro ao buscar CAR real:", erro);
        return {
          sucesso: false,
          dados: [],
          total: 0,
          mensagem: `Erro ao consultar CAR: ${erro instanceof Error ? erro.message : "Erro desconhecido"}`,
        };
      }
    }),

  /**
   * Consulta dados reais de SNCR (INCRA)
   * Requer autenticação OAuth Gov.br
   * Por enquanto, retorna dados simulados para testes
   */
  buscarSNCRReal: publicProcedure
    .input(z.object({
      cpfCnpj: z.string().min(11),
      oauthToken: z.string().optional(),
    }))
    .query(async ({ input }) => {
      try {
        const cpfCnpjLimpo = input.cpfCnpj.replace(/\D/g, "");

        if (!input.oauthToken) {
          return {
            sucesso: false,
            dados: [],
            total: 0,
            mensagem: "Token OAuth necessário para consultar SNCR. Faça login com Gov.br.",
          };
        }

        // Consultar SNCR via API com OAuth
        // Endpoint: https://api.conectagov.br/sncr/v2
        const response = await fetch(
          `https://api.conectagov.br/sncr/v2/imovel?cpfCnpj=${cpfCnpjLimpo}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${input.oauthToken}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Erro ao consultar SNCR: ${response.statusText}`);
        }

        const data = await response.json();

        return {
          sucesso: true,
          dados: data.imoveis || [],
          total: data.total || 0,
          mensagem: "Dados consultados com sucesso em SNCR",
        };
      } catch (erro) {
        console.error("Erro ao buscar SNCR real:", erro);
        return {
          sucesso: false,
          dados: [],
          total: 0,
          mensagem: `Erro ao consultar SNCR: ${erro instanceof Error ? erro.message : "Erro desconhecido"}`,
        };
      }
    }),

  /**
   * Consulta consolidada de múltiplas APIs Gov.br
   * Retorna dados de CAFIR, CAR e SNCR em uma única chamada
   */
  buscarDadosConsolidados: publicProcedure
    .input(z.object({
      cpfCnpj: z.string().min(11),
      estado: z.string().length(2).optional(),
      ano: z.number().optional(),
      oauthToken: z.string().optional(),
    }))
    .query(async ({ input }) => {
      try {
        // Fazer requisições em paralelo para todas as APIs
        const [cafirResult, carResult, sncrResult] = await Promise.all([
          // CAFIR
          fetch(
            `https://dados.gov.br/api/3/action/datastore_search_sql?sql=${encodeURIComponent(
              `SELECT * FROM "cadastro-de-imoveis-rurais---cafir" WHERE cpf_cnpj = '${input.cpfCnpj.replace(/\D/g, "")}' ${input.ano ? `AND ano = ${input.ano}` : ""} LIMIT 100`
            )}`,
            { method: "GET", headers: { "Content-Type": "application/json" } }
          ).catch(() => null),

          // CAR
          fetch(
            `https://www.car.gov.br/api/imovel/buscar?cpfCnpj=${input.cpfCnpj.replace(/\D/g, "")}${input.estado ? `&estado=${input.estado}` : ""}`,
            { method: "GET", headers: { "Content-Type": "application/json" } }
          ).catch(() => null),

          // SNCR (se houver token)
          input.oauthToken
            ? fetch(
                `https://api.conectagov.br/sncr/v2/imovel?cpfCnpj=${input.cpfCnpj.replace(/\D/g, "")}`,
                {
                  method: "GET",
                  headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${input.oauthToken}`,
                  },
                }
              ).catch(() => null)
            : Promise.resolve(null),
        ]);

        const cafirData = cafirResult?.ok ? await cafirResult.json() : null;
        const carData = carResult?.ok ? await carResult.json() : null;
        const sncrData = sncrResult?.ok ? await sncrResult.json() : null;

        return {
          sucesso: true,
          dados: {
            cafir: {
              registros: cafirData?.result?.records || [],
              total: cafirData?.result?.total || 0,
            },
            car: {
              registros: carData?.imoveis || [],
              total: carData?.total || 0,
            },
            sncr: {
              registros: sncrData?.imoveis || [],
              total: sncrData?.total || 0,
            },
          },
          mensagem: "Dados consolidados consultados com sucesso",
        };
      } catch (erro) {
        console.error("Erro ao buscar dados consolidados:", erro);
        return {
          sucesso: false,
          dados: {},
          mensagem: `Erro ao consultar dados: ${erro instanceof Error ? erro.message : "Erro desconhecido"}`,
        };
      }
    }),
});
