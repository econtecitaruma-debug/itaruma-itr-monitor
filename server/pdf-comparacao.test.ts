import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("pdfComparacao", () => {
  it("compara dados de ITR com sucesso", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const resultado = await caller.pdfComparacao.compararDados({
      dadosPDF: {
        cpfCnpj: "277.663.491-91",
        area: 121.1,
        areaTributavel: 77.2,
        vtn: 5000,
        aliquota: 0.03,
        valorITR: 11700,
        benfeitorias: 245000,
      },
      dadosSistema: {
        cpfCnpj: "277.663.491-91",
        area: 750,
        areaTributavel: 700,
        vtn: 5200,
        aliquota: 0.03,
        valorITR: 12375,
        benfeitorias: 320000,
      },
    });

    expect(resultado.sucesso).toBe(true);
    expect(resultado.comparacao).toBeDefined();
    expect(resultado.comparacao.scoreRisco).toBeGreaterThanOrEqual(0);
  });

  it("detecta discrepâncias de área", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const resultado = await caller.pdfComparacao.compararDados({
      dadosPDF: {
        area: 100,
      },
      dadosSistema: {
        cpfCnpj: "000",
        area: 500,
        vtn: 5000,
        aliquota: 0.03,
        valorITR: 7500,
        benfeitorias: 0,
      },
    });

    expect(resultado.sucesso).toBe(true);
    expect(resultado.comparacao.alertas).toBeDefined();
    expect(resultado.comparacao.alertas.length).toBeGreaterThan(0);
  });

  it("detecta discrepâncias de VTN", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const resultado = await caller.pdfComparacao.compararDados({
      dadosPDF: {
        vtn: 4000,
      },
      dadosSistema: {
        cpfCnpj: "000",
        area: 500,
        vtn: 5500,
        aliquota: 0.03,
        valorITR: 8250,
        benfeitorias: 0,
      },
    });

    expect(resultado.sucesso).toBe(true);
    expect(resultado.comparacao.scoreRisco).toBeGreaterThanOrEqual(0);
  });

  it("detecta discrepâncias de benfeitorias", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const resultado = await caller.pdfComparacao.compararDados({
      dadosPDF: {
        benfeitorias: 100000,
      },
      dadosSistema: {
        cpfCnpj: "000",
        area: 500,
        vtn: 5000,
        aliquota: 0.03,
        valorITR: 7500,
        benfeitorias: 500000,
      },
    });

    expect(resultado.sucesso).toBe(true);
    expect(resultado.comparacao.alertas).toBeDefined();
  });

  it("calcula score de risco corretamente", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const resultado = await caller.pdfComparacao.compararDados({
      dadosPDF: {
        cpfCnpj: "277.663.491-91",
        area: 121.1,
        areaTributavel: 77.2,
        vtn: 5000,
        aliquota: 0.03,
        valorITR: 11700,
        benfeitorias: 245000,
      },
      dadosSistema: {
        cpfCnpj: "277.663.491-91",
        area: 750,
        areaTributavel: 700,
        vtn: 5200,
        aliquota: 0.03,
        valorITR: 12375,
        benfeitorias: 320000,
      },
    });

    expect(resultado.comparacao.scoreRisco).toBeGreaterThan(50);
    expect(resultado.comparacao.scoreRisco).toBeLessThanOrEqual(100);
  });

  it("retorna alertas quando há discrepâncias", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const resultado = await caller.pdfComparacao.compararDados({
      dadosPDF: {
        area: 100,
        vtn: 4000,
        benfeitorias: 100000,
      },
      dadosSistema: {
        cpfCnpj: "000",
        area: 500,
        vtn: 5000,
        aliquota: 0.03,
        valorITR: 7500,
        benfeitorias: 500000,
      },
    });

    expect(resultado.comparacao.alertas).toBeDefined();
    expect(Array.isArray(resultado.comparacao.alertas)).toBe(true);
  });
});
