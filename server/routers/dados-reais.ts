import { router, publicProcedure } from "../_core/trpc";
import { z } from "zod";
import {
  buscarPropriedadesIntegrado,
  buscarVtnMunicipio,
  buscarImagensSatelite as obterImagensSateliteAPI,
} from "../integracao-apis-reais";

export const dadosReaisRouter = router({
  /**
   * Busca propriedades rurais por CPF/CNPJ
   */
  buscarPorCpf: publicProcedure
    .input(z.object({ cpfCnpj: z.string().min(11) }))
    .query(async ({ input }) => {
      return await buscarPropriedadesIntegrado(input.cpfCnpj, undefined, "Itarumã");
    }),

  /**
   * Busca propriedades rurais por nome do produtor
   */
  buscarPorNome: publicProcedure
    .input(z.object({ nome: z.string().min(3), municipio: z.string().optional() }))
    .query(async ({ input }) => {
      return await buscarPropriedadesIntegrado(undefined, input.nome, input.municipio || "Itarumã");
    }),

  /**
   * Busca integrada em múltiplas fontes
   */
  buscarIntegrado: publicProcedure
    .input(
      z.object({
        cpfCnpj: z.string().optional(),
        nome: z.string().optional(),
        municipio: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      return await buscarPropriedadesIntegrado(
        input.cpfCnpj,
        input.nome,
        input.municipio || "Itarumã"
      );
    }),
  /**
   * Buscar VTN por município
   */
  buscarVtn: publicProcedure
    .input(z.object({ municipio: z.string().optional(), ano: z.number().optional() }))
    .query(async ({ input }) => {
      return await buscarVtnMunicipio(input.municipio || "Itarumã", input.ano || new Date().getFullYear());
    }),

  /**
   * Buscar imagens satélite
   */
  obterImagensSatelite: publicProcedure
    .input(z.object({
      latitude: z.number(),
      longitude: z.number(),
      dataInicio: z.date(),
      dataFim: z.date(),
    }))
    .query(async ({ input }) => {
      return await obterImagensSateliteAPI(
        input.latitude,
        input.longitude,
        input.dataInicio,
        input.dataFim
      );
    }),
});
