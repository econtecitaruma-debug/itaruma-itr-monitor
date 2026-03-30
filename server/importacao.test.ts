import { describe, it, expect } from "vitest";
import {
  validarDados,
  type TipoImportacao,
  type ErroImportacao,
} from "./importacao";

describe("Importação de Dados", () => {
  describe("Validação de Dados INCRA", () => {
    it("deve validar dados corretos do INCRA", () => {
      const dados = [
        {
          matricula: "123456-GO",
          nome: "Fazenda Santa Maria",
          areaTotalHectares: 500,
          latitude: -18.5,
          longitude: -48.3,
          municipio: "Itarumã",
          estado: "GO",
        },
      ];

      const { validos, erros } = validarDados("incra", dados);
      expect(validos.length).toBe(1);
      expect(erros.length).toBe(0);
    });

    it("deve rejeitar dados com área inválida", () => {
      const dados = [
        {
          matricula: "123456-GO",
          nome: "Fazenda",
          areaTotalHectares: -100, // Inválido
          municipio: "Itarumã",
          estado: "GO",
        },
      ];

      const { validos, erros } = validarDados("incra", dados);
      expect(validos.length).toBe(0);
      expect(erros.length).toBeGreaterThan(0);
      expect(erros[0].campo).toBe("areaTotalHectares");
    });

    it("deve rejeitar dados com coordenadas inválidas", () => {
      const dados = [
        {
          matricula: "123456-GO",
          nome: "Fazenda",
          areaTotalHectares: 500,
          latitude: 95, // Inválido (> 90)
          longitude: -48.3,
          municipio: "Itarumã",
          estado: "GO",
        },
      ];

      const { validos, erros } = validarDados("incra", dados);
      expect(validos.length).toBe(0);
      expect(erros.some((e) => e.campo === "latitude")).toBe(true);
    });

    it("deve aceitar dados sem coordenadas opcionais", () => {
      const dados = [
        {
          matricula: "123456-GO",
          nome: "Fazenda",
          areaTotalHectares: 500,
          municipio: "Itarumã",
          estado: "GO",
        },
      ];

      const { validos, erros } = validarDados("incra", dados);
      expect(validos.length).toBe(1);
      expect(erros.length).toBe(0);
    });
  });

  describe("Validação de Dados ITR", () => {
    it("deve validar dados corretos de ITR", () => {
      const dados = [
        {
          propriedadeId: 1,
          ano: 2024,
          vtnHectare: 5000,
          areaTotalDeclarada: 500,
          aliquota: 0.03,
          valorItrPago: 7500,
        },
      ];

      const { validos, erros } = validarDados("itr", dados);
      expect(validos.length).toBe(1);
      expect(erros.length).toBe(0);
    });

    it("deve rejeitar ITR com VTN negativa", () => {
      const dados = [
        {
          propriedadeId: 1,
          ano: 2024,
          vtnHectare: -5000, // Inválido
          areaTotalDeclarada: 500,
          aliquota: 0.03,
          valorItrPago: 7500,
        },
      ];

      const { validos, erros } = validarDados("itr", dados);
      expect(validos.length).toBe(0);
      expect(erros.some((e) => e.campo === "vtnHectare")).toBe(true);
    });

    it("deve rejeitar ITR com alíquota fora do intervalo", () => {
      const dados = [
        {
          propriedadeId: 1,
          ano: 2024,
          vtnHectare: 5000,
          areaTotalDeclarada: 500,
          aliquota: 150, // Inválido (> 100)
          valorItrPago: 7500,
        },
      ];

      const { validos, erros } = validarDados("itr", dados);
      expect(validos.length).toBe(0);
      expect(erros.some((e) => e.campo === "aliquota")).toBe(true);
    });

    it("deve rejeitar ITR com ano inválido", () => {
      const dados = [
        {
          propriedadeId: 1,
          ano: 1800, // Inválido (< 1900)
          vtnHectare: 5000,
          areaTotalDeclarada: 500,
          aliquota: 0.03,
          valorItrPago: 7500,
        },
      ];

      const { validos, erros } = validarDados("itr", dados);
      expect(validos.length).toBe(0);
      expect(erros.some((e) => e.campo === "ano")).toBe(true);
    });
  });

  describe("Validação de Dados de Imposto de Renda", () => {
    it("deve validar dados corretos de Imposto de Renda", () => {
      const dados = [
        {
          produtorId: 1,
          ano: 2024,
          rendaBruta: 250000,
          benfeitoriasValor: 50000,
        },
      ];

      const { validos, erros } = validarDados("imposto_renda", dados);
      expect(validos.length).toBe(1);
      expect(erros.length).toBe(0);
    });

    it("deve rejeitar Imposto de Renda com renda negativa", () => {
      const dados = [
        {
          produtorId: 1,
          ano: 2024,
          rendaBruta: -250000, // Inválido
          benfeitoriasValor: 50000,
        },
      ];

      const { validos, erros } = validarDados("imposto_renda", dados);
      expect(validos.length).toBe(0);
      expect(erros.some((e) => e.campo === "rendaBruta")).toBe(true);
    });

    it("deve aceitar Imposto de Renda sem benfeitorias", () => {
      const dados = [
        {
          produtorId: 1,
          ano: 2024,
          rendaBruta: 250000,
        },
      ];

      const { validos, erros } = validarDados("imposto_renda", dados);
      expect(validos.length).toBe(1);
      expect(erros.length).toBe(0);
    });
  });

  describe("Validação de Dados de Benfeitorias", () => {
    it("deve validar dados corretos de Benfeitorias", () => {
      const dados = [
        {
          propriedadeId: 1,
          ano: 2024,
          tipo: "casa",
          descricao: "Casa principal",
          valor: 150000,
        },
      ];

      const { validos, erros } = validarDados("benfeitorias", dados);
      expect(validos.length).toBe(1);
      expect(erros.length).toBe(0);
    });

    it("deve rejeitar Benfeitorias com valor negativo", () => {
      const dados = [
        {
          propriedadeId: 1,
          ano: 2024,
          tipo: "casa",
          valor: -150000, // Inválido
        },
      ];

      const { validos, erros } = validarDados("benfeitorias", dados);
      expect(validos.length).toBe(0);
      expect(erros.some((e) => e.campo === "valor")).toBe(true);
    });

    it("deve aceitar Benfeitorias sem descrição", () => {
      const dados = [
        {
          propriedadeId: 1,
          ano: 2024,
          tipo: "poço",
          valor: 50000,
        },
      ];

      const { validos, erros } = validarDados("benfeitorias", dados);
      expect(validos.length).toBe(1);
      expect(erros.length).toBe(0);
    });
  });

  describe("Processamento em Lote", () => {
    it("deve processar múltiplos registros e separar válidos de inválidos", () => {
      const dados = [
        {
          matricula: "123456-GO",
          nome: "Fazenda 1",
          areaTotalHectares: 500,
          municipio: "Itarumã",
          estado: "GO",
        },
        {
          matricula: "654321-GO",
          nome: "Fazenda 2",
          areaTotalHectares: -100, // Inválido
          municipio: "Itarumã",
          estado: "GO",
        },
        {
          matricula: "789012-GO",
          nome: "Fazenda 3",
          areaTotalHectares: 750,
          municipio: "Itarumã",
          estado: "GO",
        },
      ];

      const { validos, erros } = validarDados("incra", dados);
      expect(validos.length).toBe(2);
      expect(erros.length).toBeGreaterThan(0);
    });

    it("deve manter referência de linha nos erros", () => {
      const dados = [
        {
          matricula: "123456-GO",
          nome: "Fazenda 1",
          areaTotalHectares: 500,
          municipio: "Itarumã",
          estado: "GO",
        },
        {
          matricula: "654321-GO",
          nome: "Fazenda 2",
          areaTotalHectares: -100, // Inválido na linha 2
          municipio: "Itarumã",
          estado: "GO",
        },
      ];

      const { erros } = validarDados("incra", dados);
      expect(erros.some((e) => e.linha === 2)).toBe(true);
    });
  });

  describe("Mensagens de Erro", () => {
    it("deve fornecer mensagens de erro descritivas", () => {
      const dados = [
        {
          matricula: "123456-GO",
          nome: "Fazenda",
          areaTotalHectares: 150000, // Muito grande
          municipio: "Itarumã",
          estado: "GO",
        },
      ];

      const { erros } = validarDados("incra", dados);
      expect(erros.length).toBeGreaterThan(0);
      expect(erros[0].mensagem).toBeTruthy();
      expect(erros[0].mensagem.length).toBeGreaterThan(0);
    });

    it("deve incluir valor problemático na mensagem de erro", () => {
      const dados = [
        {
          matricula: "123456-GO",
          nome: "Fazenda",
          areaTotalHectares: -100,
          municipio: "Itarumã",
          estado: "GO",
        },
      ];

      const { erros } = validarDados("incra", dados);
      expect(erros[0].valor).toBe(-100);
    });
  });

  describe("Casos Extremos", () => {
    it("deve lidar com array vazio", () => {
      const { validos, erros } = validarDados("incra", []);
      expect(validos.length).toBe(0);
      expect(erros.length).toBe(0);
    });

    it("deve lidar com valores nulos", () => {
      const dados = [
        {
          matricula: null,
          nome: "Fazenda",
          areaTotalHectares: 500,
          municipio: "Itarumã",
          estado: "GO",
        },
      ];

      const { validos, erros } = validarDados("incra", dados);
      expect(validos.length).toBe(0);
      expect(erros.length).toBeGreaterThan(0);
    });

    it("deve lidar com valores undefined", () => {
      const dados = [
        {
          matricula: "123456-GO",
          nome: undefined,
          areaTotalHectares: 500,
          municipio: "Itarumã",
          estado: "GO",
        },
      ];

      const { validos, erros } = validarDados("incra", dados);
      expect(validos.length).toBe(0);
      expect(erros.length).toBeGreaterThan(0);
    });

    it("deve lidar com valores de tipo incorreto", () => {
      const dados = [
        {
          matricula: "123456-GO",
          nome: "Fazenda",
          areaTotalHectares: "abc", // String inválida em vez de número
          municipio: "Itarumã",
          estado: "GO",
        },
      ];

      const { validos, erros } = validarDados("incra", dados);
      expect(validos.length).toBe(0);
      expect(erros.length).toBeGreaterThan(0);
    });
  });
});
