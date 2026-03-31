import { router, publicProcedure } from "../_core/trpc";
import { z } from "zod";
import {
  buscarPorCpfCnpj,
  buscarPorNomeProdutor,
  buscarPropriedadesIntegrado,
} from "../integracao-dados-reais";

export const dadosReaisRouter = router({
  /**
   * Busca propriedades rurais por CPF/CNPJ
   */
  buscarPorCpf: publicProcedure
    .input(z.object({ cpfCnpj: z.string().min(11) }))
    .query(async ({ input }) => {
      return await buscarPorCpfCnpj(input.cpfCnpj);
    }),

  /**
   * Busca propriedades rurais por nome do produtor
   */
  buscarPorNome: publicProcedure
    .input(z.object({ nome: z.string().min(3), municipio: z.string().optional() }))
    .query(async ({ input }) => {
      return await buscarPorNomeProdutor(input.nome, input.municipio || "Itarumã");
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
});
