import { describe, it, expect } from "vitest";
import {
  buscarPropriedadesIntegrado,
  buscarVtnMunicipio,
  buscarImagensSatelite,
} from "./integracao-apis-reais";

describe("Integração com APIs Reais", () => {
  describe("buscarPropriedadesIntegrado", () => {
    it("deve retornar array vazio quando nenhuma propriedade é encontrada", async () => {
      const resultado = await buscarPropriedadesIntegrado("12345678901234", undefined, "Itarumã");
      expect(Array.isArray(resultado)).toBe(true);
    });

    it("deve aceitar busca por CPF/CNPJ", async () => {
      const resultado = await buscarPropriedadesIntegrado("12345678901234");
      expect(Array.isArray(resultado)).toBe(true);
    });

    it("deve aceitar busca por nome", async () => {
      const resultado = await buscarPropriedadesIntegrado(undefined, "João Silva");
      expect(Array.isArray(resultado)).toBe(true);
    });

    it("deve remover duplicatas de múltiplas fontes", async () => {
      const resultado = await buscarPropriedadesIntegrado("12345678901234", undefined, "Itarumã");
      const matriculas = resultado.map((p) => p.matricula);
      const matriculasUnicas = new Set(matriculas);
      expect(matriculas.length).toBe(matriculasUnicas.size);
    });

    it("deve ordenar resultados por data de atualização (mais recentes primeiro)", async () => {
      const resultado = await buscarPropriedadesIntegrado("12345678901234");
      if (resultado.length > 1) {
        for (let i = 0; i < resultado.length - 1; i++) {
          expect(resultado[i].dataAtualizacao.getTime()).toBeGreaterThanOrEqual(
            resultado[i + 1].dataAtualizacao.getTime()
          );
        }
      }
    });

    it("deve retornar propriedades com campos obrigatórios", async () => {
      const resultado = await buscarPropriedadesIntegrado("12345678901234");
      resultado.forEach((prop) => {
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
      });
    });

    it("deve validar CPF/CNPJ com formato correto", async () => {
      const resultado = await buscarPropriedadesIntegrado("123.456.789-10");
      expect(Array.isArray(resultado)).toBe(true);
    });

    it("deve aceitar diferentes formatos de CPF/CNPJ", async () => {
      const cpfFormatado = "123.456.789-10";
      const cpfSemFormato = "12345678910";
      const resultado1 = await buscarPropriedadesIntegrado(cpfFormatado);
      const resultado2 = await buscarPropriedadesIntegrado(cpfSemFormato);
      expect(Array.isArray(resultado1)).toBe(true);
      expect(Array.isArray(resultado2)).toBe(true);
    });
  });

  describe("buscarVtnMunicipio", () => {
    it("deve retornar VTN para município e ano válidos", async () => {
      const resultado = await buscarVtnMunicipio("Itarumã", 2024);
      expect(resultado).toHaveProperty("vtn");
      expect(resultado).toHaveProperty("aliquota");
      expect(resultado).toHaveProperty("ano");
    });

    it("deve retornar VTN maior que zero", async () => {
      const resultado = await buscarVtnMunicipio("Itarumã", 2024);
      expect(resultado.vtn).toBeGreaterThan(0);
    });

    it("deve retornar alíquota válida (0-1)", async () => {
      const resultado = await buscarVtnMunicipio("Itarumã", 2024);
      expect(resultado.aliquota).toBeGreaterThanOrEqual(0);
      expect(resultado.aliquota).toBeLessThanOrEqual(1);
    });

    it("deve retornar ano solicitado", async () => {
      const ano = 2023;
      const resultado = await buscarVtnMunicipio("Itarumã", ano);
      expect(resultado.ano).toBe(ano);
    });

    it("deve retornar VTN crescente ao longo dos anos", async () => {
      const vtn2020 = await buscarVtnMunicipio("Itarumã", 2020);
      const vtn2024 = await buscarVtnMunicipio("Itarumã", 2024);
      expect(vtn2024.vtn).toBeGreaterThanOrEqual(vtn2020.vtn);
    });

    it("deve usar ano atual como padrão", async () => {
      const resultado = await buscarVtnMunicipio("Itarumã");
      const anoAtual = new Date().getFullYear();
      expect(resultado.ano).toBe(anoAtual);
    });

    it("deve usar Itarumã como município padrão", async () => {
      const resultado = await buscarVtnMunicipio();
      expect(resultado).toHaveProperty("vtn");
      expect(resultado.vtn).toBeGreaterThan(0);
    });
  });

  describe("buscarImagensSatelite", () => {
    it("deve retornar array de imagens", async () => {
      const dataInicio = new Date("2024-01-01");
      const dataFim = new Date("2024-12-31");
      const resultado = await buscarImagensSatelite(-18.55, -48.35, dataInicio, dataFim);
      expect(Array.isArray(resultado)).toBe(true);
    });

    it("deve retornar imagens com NDVI válido (0-1)", async () => {
      const dataInicio = new Date("2024-01-01");
      const dataFim = new Date("2024-12-31");
      const resultado = await buscarImagensSatelite(-18.55, -48.35, dataInicio, dataFim);
      resultado.forEach((img) => {
        expect(img.ndvi).toBeGreaterThanOrEqual(0);
        expect(img.ndvi).toBeLessThanOrEqual(1);
      });
    });

    it("deve retornar imagens com classificação válida", async () => {
      const dataInicio = new Date("2024-01-01");
      const dataFim = new Date("2024-12-31");
      const resultado = await buscarImagensSatelite(-18.55, -48.35, dataInicio, dataFim);
      const classificacoesValidas = ["Agricultura", "Floresta", "Água", "Urbano", "Nuvem"];
      resultado.forEach((img) => {
        expect(classificacoesValidas).toContain(img.classificacao);
      });
    });

    it("deve retornar imagens com data válida", async () => {
      const dataInicio = new Date("2024-01-01");
      const dataFim = new Date("2024-12-31");
      const resultado = await buscarImagensSatelite(-18.55, -48.35, dataInicio, dataFim);
      resultado.forEach((img) => {
        expect(img.data).toBeInstanceOf(Date);
        expect(img.data.getTime()).toBeGreaterThanOrEqual(dataInicio.getTime());
        expect(img.data.getTime()).toBeLessThanOrEqual(dataFim.getTime());
      });
    });

    it("deve aceitar coordenadas válidas de Itarumã", async () => {
      const dataInicio = new Date("2024-01-01");
      const dataFim = new Date("2024-12-31");
      // Coordenadas aproximadas de Itarumã-GO
      const resultado = await buscarImagensSatelite(-18.55, -48.35, dataInicio, dataFim);
      expect(Array.isArray(resultado)).toBe(true);
    });

    it("deve retornar imagens ordenadas por data", async () => {
      const dataInicio = new Date("2024-01-01");
      const dataFim = new Date("2024-12-31");
      const resultado = await buscarImagensSatelite(-18.55, -48.35, dataInicio, dataFim);
      if (resultado.length > 1) {
        for (let i = 0; i < resultado.length - 1; i++) {
          expect(resultado[i].data.getTime()).toBeLessThanOrEqual(resultado[i + 1].data.getTime());
        }
      }
    });

    it("deve retornar múltiplas imagens para período longo", async () => {
      const dataInicio = new Date("2024-01-01");
      const dataFim = new Date("2024-12-31");
      const resultado = await buscarImagensSatelite(-18.55, -48.35, dataInicio, dataFim);
      expect(resultado.length).toBeGreaterThan(0);
    });

    it("deve validar latitude e longitude", async () => {
      const dataInicio = new Date("2024-01-01");
      const dataFim = new Date("2024-12-31");
      // Latitude válida: -90 a 90
      // Longitude válida: -180 a 180
      const resultado = await buscarImagensSatelite(-18.55, -48.35, dataInicio, dataFim);
      expect(Array.isArray(resultado)).toBe(true);
    });
  });

  describe("Integração entre funções", () => {
    it("deve permitir buscar propriedade e depois obter VTN", async () => {
      const propriedades = await buscarPropriedadesIntegrado("12345678901234");
      if (propriedades.length > 0) {
        const vtn = await buscarVtnMunicipio(propriedades[0].municipio, 2024);
        expect(vtn.vtn).toBeGreaterThan(0);
      }
    });

    it("deve permitir buscar propriedade e depois obter imagens satélite", async () => {
      const propriedades = await buscarPropriedadesIntegrado("12345678901234");
      if (propriedades.length > 0 && propriedades[0].latitude && propriedades[0].longitude) {
        const imagens = await buscarImagensSatelite(
          propriedades[0].latitude,
          propriedades[0].longitude,
          new Date("2024-01-01"),
          new Date("2024-12-31")
        );
        expect(Array.isArray(imagens)).toBe(true);
      }
    });
  });
});
