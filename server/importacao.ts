import { getDb } from "./db";
import { produtores, propriedadesRurais, registrosItr, benfeitoriasDeclaradas, impostoRendaRural } from "../drizzle/schema";
import { eq } from "drizzle-orm";

/**
 * Tipos de importação suportados
 */
export type TipoImportacao = "incra" | "itr" | "imposto_renda" | "benfeitorias" | "satelite";

/**
 * Interface para dados de importação
 */
export interface DadosImportacao {
  tipo: TipoImportacao;
  dados: any[];
  dataImportacao: Date;
  usuario: string;
  fonte: string;
}

/**
 * Interface para resultado de importação
 */
export interface ResultadoImportacao {
  sucesso: boolean;
  totalProcessado: number;
  totalInserido: number;
  totalAtualizado: number;
  erros: ErroImportacao[];
  avisos: string[];
  dataImportacao: Date;
}

/**
 * Interface para erro de importação
 */
export interface ErroImportacao {
  linha: number;
  campo: string;
  valor: string;
  mensagem: string;
}

/**
 * Validar dados de importação
 */
export function validarDados(tipo: TipoImportacao, dados: any[]): {
  validos: any[];
  erros: ErroImportacao[];
} {
  const validos: any[] = [];
  const erros: ErroImportacao[] = [];

  dados.forEach((row, index) => {
    const errosLinha: ErroImportacao[] = [];

    switch (tipo) {
      case "incra":
        errosLinha.push(...validarIncra(row, index + 1));
        break;
      case "itr":
        errosLinha.push(...validarItr(row, index + 1));
        break;
      case "imposto_renda":
        errosLinha.push(...validarImpostoRenda(row, index + 1));
        break;
      case "benfeitorias":
        errosLinha.push(...validarBenfeitorias(row, index + 1));
        break;
    }

    if (errosLinha.length === 0) {
      validos.push(row);
    } else {
      erros.push(...errosLinha);
    }
  });

  return { validos, erros };
}

/**
 * Validar dados do INCRA (propriedades rurais)
 */
function validarIncra(row: any, linha: number): ErroImportacao[] {
  const erros: ErroImportacao[] = [];

  // Validar matrícula
  if (!row.matricula || typeof row.matricula !== "string") {
    erros.push({
      linha,
      campo: "matricula",
      valor: row.matricula,
      mensagem: "Matrícula é obrigatória e deve ser texto",
    });
  }

  // Validar nome
  if (!row.nome || typeof row.nome !== "string") {
    erros.push({
      linha,
      campo: "nome",
      valor: row.nome,
      mensagem: "Nome da propriedade é obrigatório",
    });
  }

  // Validar área
  const area = parseFloat(row.areaTotalHectares);
  if (isNaN(area) || area <= 0 || area > 100000) {
    erros.push({
      linha,
      campo: "areaTotalHectares",
      valor: row.areaTotalHectares,
      mensagem: "Área deve ser um número entre 0 e 100000 hectares",
    });
  }

  // Validar coordenadas
  if (row.latitude) {
    const lat = parseFloat(row.latitude);
    if (isNaN(lat) || lat < -90 || lat > 90) {
      erros.push({
        linha,
        campo: "latitude",
        valor: row.latitude,
        mensagem: "Latitude inválida (deve estar entre -90 e 90)",
      });
    }
  }

  if (row.longitude) {
    const lon = parseFloat(row.longitude);
    if (isNaN(lon) || lon < -180 || lon > 180) {
      erros.push({
        linha,
        campo: "longitude",
        valor: row.longitude,
        mensagem: "Longitude inválida (deve estar entre -180 e 180)",
      });
    }
  }

  // Validar município
  if (!row.municipio || typeof row.municipio !== "string") {
    erros.push({
      linha,
      campo: "municipio",
      valor: row.municipio,
      mensagem: "Município é obrigatório",
    });
  }

  // Validar estado
  if (!row.estado || row.estado.length !== 2) {
    erros.push({
      linha,
      campo: "estado",
      valor: row.estado,
      mensagem: "Estado deve ser uma sigla de 2 caracteres (ex: GO)",
    });
  }

  return erros;
}

/**
 * Validar dados de ITR
 */
function validarItr(row: any, linha: number): ErroImportacao[] {
  const erros: ErroImportacao[] = [];

  // Validar ano
  const ano = parseInt(row.ano);
  if (isNaN(ano) || ano < 1900 || ano > new Date().getFullYear()) {
    erros.push({
      linha,
      campo: "ano",
      valor: row.ano,
      mensagem: `Ano inválido (deve estar entre 1900 e ${new Date().getFullYear()})`,
    });
  }

  // Validar VTN
  const vtn = parseFloat(row.vtnHectare);
  if (isNaN(vtn) || vtn <= 0) {
    erros.push({
      linha,
      campo: "vtnHectare",
      valor: row.vtnHectare,
      mensagem: "VTN deve ser um número positivo",
    });
  }

  // Validar área
  const area = parseFloat(row.areaTotalDeclarada);
  if (isNaN(area) || area <= 0) {
    erros.push({
      linha,
      campo: "areaTotalDeclarada",
      valor: row.areaTotalDeclarada,
      mensagem: "Área deve ser um número positivo",
    });
  }

  // Validar alíquota
  const aliquota = parseFloat(row.aliquota);
  if (isNaN(aliquota) || aliquota < 0 || aliquota > 100) {
    erros.push({
      linha,
      campo: "aliquota",
      valor: row.aliquota,
      mensagem: "Alíquota deve estar entre 0 e 100",
    });
  }

  // Validar valor ITR
  const valorItr = parseFloat(row.valorItrPago);
  if (isNaN(valorItr) || valorItr < 0) {
    erros.push({
      linha,
      campo: "valorItrPago",
      valor: row.valorItrPago,
      mensagem: "Valor ITR deve ser um número não-negativo",
    });
  }

  return erros;
}

/**
 * Validar dados de Imposto de Renda
 */
function validarImpostoRenda(row: any, linha: number): ErroImportacao[] {
  const erros: ErroImportacao[] = [];

  // Validar ano
  const ano = parseInt(row.ano);
  if (isNaN(ano) || ano < 1900 || ano > new Date().getFullYear()) {
    erros.push({
      linha,
      campo: "ano",
      valor: row.ano,
      mensagem: `Ano inválido`,
    });
  }

  // Validar renda bruta
  const rendaBruta = parseFloat(row.rendaBruta);
  if (isNaN(rendaBruta) || rendaBruta < 0) {
    erros.push({
      linha,
      campo: "rendaBruta",
      valor: row.rendaBruta,
      mensagem: "Renda bruta deve ser um número não-negativo",
    });
  }

  return erros;
}

/**
 * Validar dados de Benfeitorias
 */
function validarBenfeitorias(row: any, linha: number): ErroImportacao[] {
  const erros: ErroImportacao[] = [];

  // Validar ano
  const ano = parseInt(row.ano);
  if (isNaN(ano) || ano < 1900 || ano > new Date().getFullYear()) {
    erros.push({
      linha,
      campo: "ano",
      valor: row.ano,
      mensagem: `Ano inválido`,
    });
  }

  // Validar tipo
  if (!row.tipo || typeof row.tipo !== "string") {
    erros.push({
      linha,
      campo: "tipo",
      valor: row.tipo,
      mensagem: "Tipo de benfeitoria é obrigatório",
    });
  }

  // Validar valor
  const valor = parseFloat(row.valor);
  if (isNaN(valor) || valor < 0) {
    erros.push({
      linha,
      campo: "valor",
      valor: row.valor,
      mensagem: "Valor deve ser um número não-negativo",
    });
  }

  return erros;
}

/**
 * Importar dados do INCRA (propriedades rurais)
 */
export async function importarIncra(dados: any[]): Promise<ResultadoImportacao> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { validos, erros } = validarDados("incra", dados);
  let totalInserido = 0;
  let totalAtualizado = 0;

  for (const row of validos) {
    try {
      const existente = await db
        .select()
        .from(propriedadesRurais)
        .where(eq(propriedadesRurais.matricula, row.matricula))
        .limit(1);

      if (existente.length > 0) {
        // Atualizar
        await db
          .update(propriedadesRurais)
          .set({
            nome: row.nome,
            areaTotalHectares: row.areaTotalHectares.toString(),
            latitude: row.latitude ? row.latitude.toString() : null,
            longitude: row.longitude ? row.longitude.toString() : null,
            municipio: row.municipio,
            estado: row.estado,
          })
          .where(eq(propriedadesRurais.matricula, row.matricula));
        totalAtualizado++;
      } else {
        // Inserir (requer produtor existente)
        if (row.produtorId) {
        await db.insert(propriedadesRurais).values({
            produtorId: row.produtorId,
            matricula: row.matricula,
            nome: row.nome,
            areaTotalHectares: row.areaTotalHectares.toString(),
            latitude: row.latitude ? row.latitude.toString() : null,
            longitude: row.longitude ? row.longitude.toString() : null,
            municipio: row.municipio,
            estado: row.estado,
          });
          totalInserido++;
        }
      }
    } catch (error) {
      erros.push({
        linha: 0,
        campo: "geral",
        valor: JSON.stringify(row),
        mensagem: `Erro ao processar: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
      });
    }
  }

  return {
    sucesso: erros.length === 0,
    totalProcessado: dados.length,
    totalInserido,
    totalAtualizado,
    erros,
    avisos: [],
    dataImportacao: new Date(),
  };
}

/**
 * Importar dados de ITR
 */
export async function importarItr(dados: any[]): Promise<ResultadoImportacao> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { validos, erros } = validarDados("itr", dados);
  let totalInserido = 0;
  let totalAtualizado = 0;

  for (const row of validos) {
    try {
      const existente = await db
        .select()
        .from(registrosItr)
        .where(eq(registrosItr.propriedadeId, row.propriedadeId))
        .limit(1);

      if (existente.length > 0) {
        // Atualizar
        await db
          .update(registrosItr)
          .set({
            vtnHectare: row.vtnHectare.toString(),
            areaTotalDeclarada: row.areaTotalDeclarada.toString(),
            aliquota: row.aliquota.toString(),
            valorItrPago: row.valorItrPago.toString(),
          })
          .where(eq(registrosItr.propriedadeId, row.propriedadeId));
        totalAtualizado++;
      } else {
        // Inserir
        await db.insert(registrosItr).values({
          propriedadeId: row.propriedadeId,
          ano: parseInt(row.ano),
          vtnHectare: row.vtnHectare.toString(),
          areaTotalDeclarada: row.areaTotalDeclarada.toString(),
          aliquota: row.aliquota.toString(),
          valorItrPago: row.valorItrPago.toString(),
          dataDeclaracao: row.dataDeclaracao ? new Date(row.dataDeclaracao) : null,
        });
        totalInserido++;
      }
    } catch (error) {
      erros.push({
        linha: 0,
        campo: "geral",
        valor: JSON.stringify(row),
        mensagem: `Erro ao processar: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
      });
    }
  }

  return {
    sucesso: erros.length === 0,
    totalProcessado: dados.length,
    totalInserido,
    totalAtualizado,
    erros,
    avisos: [],
    dataImportacao: new Date(),
  };
}

/**
 * Importar dados de Imposto de Renda
 */
export async function importarImpostoRenda(dados: any[]): Promise<ResultadoImportacao> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { validos, erros } = validarDados("imposto_renda", dados);
  let totalInserido = 0;
  let totalAtualizado = 0;

  for (const row of validos) {
    try {
      const existente = await db
        .select()
        .from(impostoRendaRural)
        .where(eq(impostoRendaRural.produtorId, row.produtorId))
        .limit(1);

      if (existente.length > 0) {
        // Atualizar
        await db
          .update(impostoRendaRural)
          .set({
            rendaBruta: row.rendaBruta.toString(),
            benfeitoriasValor: row.benfeitoriasValor ? row.benfeitoriasValor.toString() : null,
          })
          .where(eq(impostoRendaRural.produtorId, row.produtorId));
        totalAtualizado++;
      } else {
        // Inserir
        await db.insert(impostoRendaRural).values({
          ano: parseInt(row.ano),
          produtorId: row.produtorId,
          rendaBruta: row.rendaBruta.toString(),
          benfeitoriasValor: row.benfeitoriasValor ? row.benfeitoriasValor.toString() : undefined,
          dataDeclaracao: row.dataDeclaracao ? new Date(row.dataDeclaracao) : undefined,
        });
        totalInserido++;
      }
    } catch (error) {
      erros.push({
        linha: 0,
        campo: "geral",
        valor: JSON.stringify(row),
        mensagem: `Erro ao processar: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
      });
    }
  }

  return {
    sucesso: erros.length === 0,
    totalProcessado: dados.length,
    totalInserido,
    totalAtualizado,
    erros,
    avisos: [],
    dataImportacao: new Date(),
  };
}

/**
 * Importar dados de Benfeitorias
 */
export async function importarBenfeitorias(dados: any[]): Promise<ResultadoImportacao> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { validos, erros } = validarDados("benfeitorias", dados);
  let totalInserido = 0;

  for (const row of validos) {
    try {
      await db.insert(benfeitoriasDeclaradas).values({
        propriedadeId: row.propriedadeId,
        ano: parseInt(row.ano),
        tipo: row.tipo,
        descricao: row.descricao || null,
        valor: row.valor.toString(),
        dataDeclaracao: row.dataDeclaracao ? new Date(row.dataDeclaracao) : null,
      });
      totalInserido++;
    } catch (error) {
      erros.push({
        linha: 0,
        campo: "geral",
        valor: JSON.stringify(row),
        mensagem: `Erro ao processar: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
      });
    }
  }

  return {
    sucesso: erros.length === 0,
    totalProcessado: dados.length,
    totalInserido,
    totalAtualizado: 0,
    erros,
    avisos: [],
    dataImportacao: new Date(),
  };
}
