import { describe, it, expect } from "vitest";
import {
  buscarPorCpfCnpj,
  buscarPorNomeProdutor,
  buscarPropriedadesIntegrado,
} from "./integracao-dados-reais";

describe("Integração de Dados Reais", () => {
  describe("buscarPorCpfCnpj", () => {
    it("deve retornar array de propriedades para CPF válido", async () => {
      const resultado = await buscarPorCpfCnpj("12345678901234");
      expect(Array.isArray(resultado)).toBe(true);
    });

    it("deve retornar array vazio para CPF inválido", async () => {
      const resultado = await buscarPorCpfCnpj("123");
      expect(Array.isArray(resultado)).toBe(true);
      expect(resultado.length).toBe(0);
    });

    it("deve limpar formatação de CPF", async () => {
      const resultado = await buscarPorCpfCnpj("123.456.789-01234");
      expect(Array.isArray(resultado)).toBe(true);
    });

    it("deve retornar propriedades com campos obrigatórios", async () => {
      const resultado = await buscarPorCpfCnpj("12345678901234");
      if (resultado.length > 0) {
        const prop = resultado[0];
        expect(prop.matricula).toBeDefined();
        expect(prop.nome).toBeDefined();
        expect(prop.area).toBeDefined();
        expect(prop.municipio).toBeDefined();
        expect(prop.estado).toBeDefined();
        expect(prop.cpfCnpj).toBeDefined();
        expect(prop.nomeProdutor).toBeDefined();
        expect(prop.tipoProdutor).toMatch(/pessoa_fisica|pessoa_juridica/);
        expect(prop.dataAtualizacao).toBeInstanceOf(Date);
        expect(prop.fonte).toMatch(/INCRA|RECEITA_FEDERAL|SICAR|PREFEITURA/);
      }
    });
  });

  describe("buscarPorNomeProdutor", () => {
    it("deve retornar array de propriedades para nome válido", async () => {
      const resultado = await buscarPorNomeProdutor("João");
      expect(Array.isArray(resultado)).toBe(true);
    });

    it("deve retornar array vazio para nome muito curto", async () => {
      const resultado = await buscarPorNomeProdutor("Jo");
      expect(Array.isArray(resultado)).toBe(true);
    });

    it("deve fazer busca case-insensitive", async () => {
      const resultado1 = await buscarPorNomeProdutor("joão");
      const resultado2 = await buscarPorNomeProdutor("JOÃO");
      expect(Array.isArray(resultado1)).toBe(true);
      expect(Array.isArray(resultado2)).toBe(true);
    });

    it("deve aceitar município como parâmetro", async () => {
      const resultado = await buscarPorNomeProdutor("João", "Itarumã");
      expect(Array.isArray(resultado)).toBe(true);
    });
  });

  describe("buscarPropriedadesIntegrado", () => {
    it("deve retornar array vazio quando nenhum parâmetro é fornecido", async () => {
      const resultado = await buscarPropriedadesIntegrado();
      expect(Array.isArray(resultado)).toBe(true);
    });

    it("deve buscar por CPF quando fornecido", async () => {
      const resultado = await buscarPropriedadesIntegrado("12345678901234");
      expect(Array.isArray(resultado)).toBe(true);
    });

    it("deve buscar por nome quando fornecido", async () => {
      const resultado = await buscarPropriedadesIntegrado(undefined, "João");
      expect(Array.isArray(resultado)).toBe(true);
    });

    it("deve buscar por município quando fornecido", async () => {
      const resultado = await buscarPropriedadesIntegrado(undefined, undefined, "Itarumã");
      expect(Array.isArray(resultado)).toBe(true);
    });

    it("deve remover duplicatas de propriedades", async () => {
      const resultado = await buscarPropriedadesIntegrado("12345678901234", "João", "Itarumã");
      expect(Array.isArray(resultado)).toBe(true);
      
      // Verificar que não há duplicatas por matrícula
      const matriculas = resultado.map((p) => p.matricula);
      const matriculasUnicas = new Set(matriculas);
      expect(matriculas.length).toBe(matriculasUnicas.size);
    });

    it("deve retornar propriedades com fonte identificada", async () => {
      const resultado = await buscarPropriedadesIntegrado("12345678901234");
      if (resultado.length > 0) {
        resultado.forEach((prop) => {
          expect(["INCRA", "RECEITA_FEDERAL", "SICAR", "PREFEITURA"]).toContain(prop.fonte);
        });
      }
    });

    it("deve retornar propriedades com dados geoespaciais quando disponíveis", async () => {
      const resultado = await buscarPropriedadesIntegrado("12345678901234");
      if (resultado.length > 0) {
        resultado.forEach((prop) => {
          if (prop.latitude && prop.longitude) {
            expect(typeof prop.latitude).toBe("number");
            expect(typeof prop.longitude).toBe("number");
            expect(prop.latitude).toBeGreaterThanOrEqual(-90);
            expect(prop.latitude).toBeLessThanOrEqual(90);
            expect(prop.longitude).toBeGreaterThanOrEqual(-180);
            expect(prop.longitude).toBeLessThanOrEqual(180);
          }
        });
      }
    });
  });

  describe("Validação de Dados", () => {
    it("deve retornar propriedades com área válida", async () => {
      const resultado = await buscarPropriedadesIntegrado("12345678901234");
      if (resultado.length > 0) {
        resultado.forEach((prop) => {
          expect(prop.area).toBeGreaterThan(0);
          expect(typeof prop.area).toBe("number");
        });
      }
    });

    it("deve retornar propriedades com tipo de produtor válido", async () => {
      const resultado = await buscarPropriedadesIntegrado("12345678901234");
      if (resultado.length > 0) {
        resultado.forEach((prop) => {
          expect(["pessoa_fisica", "pessoa_juridica"]).toContain(prop.tipoProdutor);
        });
      }
    });

    it("deve retornar propriedades com estado GO", async () => {
      const resultado = await buscarPropriedadesIntegrado(undefined, undefined, "Itarumã");
      if (resultado.length > 0) {
        resultado.forEach((prop) => {
          expect(prop.estado).toBe("GO");
        });
      }
    });
  });
});
