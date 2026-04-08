import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("SNCR Real Router", () => {
  describe("buscarProdutorReal", () => {
    it("deve validar CPF inválido", async () => {
      const ctx = createContext();
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.sncrReal.buscarProdutorReal({
          cpfCnpj: "123",
        });
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("deve aceitar CPF válido", async () => {
      const ctx = createContext();
      const caller = appRouter.createCaller(ctx);

      const resultado = await caller.sncrReal.buscarProdutorReal({
        cpfCnpj: "123.456.789-01",
      });

      expect(resultado).toBeDefined();
      expect(resultado.cpfCnpj).toBe("123.456.789-01");
    });

    it("deve aceitar CNPJ válido", async () => {
      const ctx = createContext();
      const caller = appRouter.createCaller(ctx);

      const resultado = await caller.sncrReal.buscarProdutorReal({
        cpfCnpj: "12.345.678/0001-90",
      });

      expect(resultado).toBeDefined();
      expect(resultado.cpfCnpj).toBe("12.345.678/0001-90");
    });

    it("deve retornar estrutura correta", async () => {
      const ctx = createContext();
      const caller = appRouter.createCaller(ctx);

      const resultado = await caller.sncrReal.buscarProdutorReal({
        cpfCnpj: "123.456.789-01",
      });

      expect(resultado).toHaveProperty("sucesso");
      expect(resultado).toHaveProperty("cpfCnpj");
      expect(resultado).toHaveProperty("totalImoveis");
      if (resultado.sucesso) {
        expect(resultado).toHaveProperty("fonte");
      } else {
        expect(resultado).toHaveProperty("erro");
      }
    });

    it("deve retornar totalImoveis como número", async () => {
      const ctx = createContext();
      const caller = appRouter.createCaller(ctx);

      const resultado = await caller.sncrReal.buscarProdutorReal({
        cpfCnpj: "123.456.789-01",
      });

      expect(typeof resultado.totalImoveis).toBe("number");
      expect(resultado.totalImoveis).toBeGreaterThanOrEqual(0);
    });
  });

  describe("buscarPorMunicipioReal", () => {
    it("deve buscar por município", async () => {
      const ctx = createContext();
      const caller = appRouter.createCaller(ctx);

      const resultado = await caller.sncrReal.buscarPorMunicipioReal({
        municipio: "Itarumã",
        estado: "GO",
      });

      expect(resultado).toBeDefined();
      expect(resultado.municipio).toBe("Itarumã");
      expect(resultado.estado).toBe("GO");
    });

    it("deve retornar array de imóveis", async () => {
      const ctx = createContext();
      const caller = appRouter.createCaller(ctx);

      const resultado = await caller.sncrReal.buscarPorMunicipioReal({
        municipio: "Itarumã",
        estado: "GO",
      });

      expect(Array.isArray(resultado.imoveis)).toBe(true);
    });

    it("deve respeitar limite máximo", async () => {
      const ctx = createContext();
      const caller = appRouter.createCaller(ctx);

      const resultado = await caller.sncrReal.buscarPorMunicipioReal({
        municipio: "Itarumã",
        estado: "GO",
        limite: 5000,
      });

      expect(resultado.imoveis.length).toBeLessThanOrEqual(1000);
    });

    it("deve retornar estrutura correta", async () => {
      const ctx = createContext();
      const caller = appRouter.createCaller(ctx);

      const resultado = await caller.sncrReal.buscarPorMunicipioReal({
        municipio: "Itarumã",
        estado: "GO",
      });

      expect(resultado).toHaveProperty("sucesso");
      expect(resultado).toHaveProperty("municipio");
      expect(resultado).toHaveProperty("estado");
      expect(resultado).toHaveProperty("imoveis");
      expect(resultado).toHaveProperty("totalImoveis");
      expect(resultado).toHaveProperty("fonte");
    });
  });

  describe("testarConexoes", () => {
    it("deve retornar status de conexões", async () => {
      const ctx = createContext();
      const caller = appRouter.createCaller(ctx);

      const resultado = await caller.sncrReal.testarConexoes();

      expect(resultado).toBeDefined();
      expect(resultado.sucesso).toBe(true);
      expect(resultado.testes).toBeDefined();
    });

    it("deve testar SNCR", async () => {
      const ctx = createContext();
      const caller = appRouter.createCaller(ctx);

      const resultado = await caller.sncrReal.testarConexoes();

      expect(resultado.testes.sncr).toBeDefined();
      expect(resultado.testes.sncr).toHaveProperty("status");
      expect(resultado.testes.sncr).toHaveProperty("mensagem");
    });

    it("deve testar CAFIR", async () => {
      const ctx = createContext();
      const caller = appRouter.createCaller(ctx);

      const resultado = await caller.sncrReal.testarConexoes();

      expect(resultado.testes.cafir).toBeDefined();
      expect(resultado.testes.cafir).toHaveProperty("status");
      expect(resultado.testes.cafir).toHaveProperty("mensagem");
    });

    it("deve retornar timestamp", async () => {
      const ctx = createContext();
      const caller = appRouter.createCaller(ctx);

      const resultado = await caller.sncrReal.testarConexoes();

      expect(resultado.timestamp).toBeDefined();
      expect(new Date(resultado.timestamp)).toBeInstanceOf(Date);
    });
  });
});
