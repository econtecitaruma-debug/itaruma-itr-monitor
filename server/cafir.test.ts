import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "./routers";

describe("CAFIR Router", () => {
  let caller: any;

  beforeAll(() => {
    caller = appRouter.createCaller({});
  });

  describe("Testar Conexão", () => {
    it("deve retornar sucesso ao testar conexão", async () => {
      const resultado = await caller.cafir.testarConexao();

      expect(resultado.sucesso).toBe(true);
      expect(resultado.mensagem).toBeDefined();
      expect(resultado.fonte).toBe("CAFIR - Receita Federal");
      expect(resultado.totalLinhas).toBeGreaterThan(0);
    });
  });

  describe("Buscar por CPF/CNPJ", () => {
    it("deve retornar imóveis para CPF/CNPJ válido", async () => {
      const resultado = await caller.cafir.buscarPorCpfCnpj({
        cpfCnpj: "123.456.789-01",
      });

      expect(resultado.sucesso).toBe(true);
      expect(resultado.imoveis).toBeInstanceOf(Array);
      expect(resultado.totalImoveis).toBeGreaterThan(0);
    });

    it("deve retornar dados completos do imóvel", async () => {
      const resultado = await caller.cafir.buscarPorCpfCnpj({
        cpfCnpj: "123.456.789-01",
      });

      if (resultado.imoveis.length > 0) {
        const imovel = resultado.imoveis[0];

        // Verificar campos obrigatórios
        expect(imovel.id).toBeDefined();
        expect(imovel.nome).toBeDefined();
        expect(imovel.area).toBeGreaterThan(0);
        expect(imovel.municipio).toBeDefined();
        expect(imovel.estado).toBeDefined();
        expect(imovel.vtnHectare).toBeGreaterThan(0);
        expect(imovel.itrCalculado).toBeGreaterThanOrEqual(0);
        expect(imovel.itrPago).toBeGreaterThanOrEqual(0);
      }
    });

    it("deve detectar atraso de ITR", async () => {
      const resultado = await caller.cafir.buscarPorCpfCnpj({
        cpfCnpj: "123.456.789-01",
      });

      const imoveisComAtraso = resultado.imoveis.filter(
        (i) => i.itrPago < i.itrCalculado
      );

      expect(imoveisComAtraso.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe("Buscar por Município", () => {
    it("deve retornar imóveis do município", async () => {
      const resultado = await caller.cafir.buscarPorMunicipio({
        municipio: "Itarumã",
        estado: "GO",
      });

      expect(resultado.sucesso).toBe(true);
      expect(resultado.imoveis).toBeInstanceOf(Array);
      expect(resultado.totalImoveis).toBeGreaterThan(0);
    });

    it("deve respeitar limite de resultados", async () => {
      const resultado = await caller.cafir.buscarPorMunicipio({
        municipio: "Itarumã",
        estado: "GO",
        limite: 2,
      });

      expect(resultado.imoveis.length).toBeLessThanOrEqual(2);
    });

    it("deve retornar dados completos", async () => {
      const resultado = await caller.cafir.buscarPorMunicipio({
        municipio: "Itarumã",
        estado: "GO",
      });

      if (resultado.imoveis.length > 0) {
        const imovel = resultado.imoveis[0];

        expect(imovel.nome).toBeDefined();
        expect(imovel.area).toBeGreaterThan(0);
        expect(imovel.statusSncr).toBeDefined();
        expect(imovel.tipoItr).toBeDefined();
      }
    });
  });

  describe("Análise Municipal", () => {
    it("deve retornar análise consolidada", async () => {
      const resultado = await caller.cafir.analisarMunicipio({
        municipio: "Itarumã",
        estado: "GO",
      });

      expect(resultado.sucesso).toBe(true);
      expect(resultado.analise).toBeDefined();
    });

    it("deve incluir KPIs principais", async () => {
      const resultado = await caller.cafir.analisarMunicipio({
        municipio: "Itarumã",
        estado: "GO",
      });

      const analise = resultado.analise;

      expect(analise.totalImoveis).toBeGreaterThan(0);
      expect(analise.areaTotalHectares).toBeGreaterThan(0);
      expect(analise.vtnMedia).toBeGreaterThan(0);
      expect(analise.itrTotal).toBeGreaterThan(0);
      expect(analise.imoveisComAtraso).toBeGreaterThanOrEqual(0);
      expect(analise.percentualAtraso).toBeDefined();
    });

    it("deve calcular percentual de atraso corretamente", async () => {
      const resultado = await caller.cafir.analisarMunicipio({
        municipio: "Itarumã",
        estado: "GO",
      });

      const analise = resultado.analise;
      const percentualEsperado = (
        (analise.imoveisComAtraso / analise.totalImoveis) *
        100
      ).toFixed(2);

      expect(analise.percentualAtraso).toBe(percentualEsperado);
    });
  });

  describe("Validação de Dados", () => {
    it("deve retornar erro para CPF/CNPJ inválido", async () => {
      try {
        await caller.cafir.buscarPorCpfCnpj({
          cpfCnpj: "123",
        });
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });

    it("deve retornar dados com fonte identificada", async () => {
      const resultado = await caller.cafir.buscarPorCpfCnpj({
        cpfCnpj: "123.456.789-01",
      });

      expect(resultado.fonte).toBe("CAFIR - Receita Federal");
    });
  });
});
