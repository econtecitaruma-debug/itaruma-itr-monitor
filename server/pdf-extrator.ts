import { promises as fs } from 'fs';

export interface DadosITRPDF {
  cpfCnpj?: string;
  proprietario?: string;
  municipio?: string;
  area?: number;
  vtn?: number;
  aliquota?: number;
  valorITR?: number;
  ano?: number;
  benfeitorias?: number;
  dataDeclaracao?: string;
  matricula?: string;
  areaTributavel?: number;
  areaPreservacao?: number;
  areaReservaLegal?: number;
}

/**
 * Extrai dados de ITR de um arquivo PDF usando pdftotext
 * @param filePath Caminho do arquivo PDF
 * @returns Dados extraídos do ITR
 */
export async function extrairDadosITRPDF(filePath: string): Promise<DadosITRPDF> {
  try {
    // Usar pdftotext para extrair texto
    const { execSync } = require('child_process');
    const texto = execSync(`pdftotext "${filePath}" -`, { encoding: 'utf-8' });

    const dados: DadosITRPDF = {};

    // CPF/CNPJ - Procura por padrão CPF ou CNPJ
    const cpfMatch = texto.match(/CPF[:\s]+(\d{3}\.?\d{3}\.?\d{3}-?\d{2})/i);
    if (cpfMatch) {
      dados.cpfCnpj = cpfMatch[1].replace(/\D/g, '');
    }

    // Proprietário - Procura por "Nome da Pessoa Física:" ou "Razão Social:"
    const proprietarioMatch = texto.match(/(?:Nome da Pessoa Física|Razão Social)[:\s]+([^\n]+)/i);
    if (proprietarioMatch) {
      dados.proprietario = proprietarioMatch[1].trim();
    }

    // Município
    const municipioMatch = texto.match(/Município[:\s]+([A-Z\s]+)/i);
    if (municipioMatch) {
      dados.municipio = municipioMatch[1].trim();
    }

    // Área Total do Imóvel
    const areaMatch = texto.match(/Área Total do Imóvel[:\s]+(\d+[.,]\d+)\s*ha/i);
    if (areaMatch) {
      dados.area = parseFloat(areaMatch[1].replace(',', '.'));
    }

    // Área Tributável
    const areaTributavelMatch = texto.match(/Área Tributável[:\s]+(\d+[.,]\d+)/i);
    if (areaTributavelMatch) {
      dados.areaTributavel = parseFloat(areaTributavelMatch[1].replace(',', '.'));
    }

    // Área de Preservação Permanente
    const areaPreservacaoMatch = texto.match(/Área de Preservação Permanente[:\s]+(\d+[.,]\d+)/i);
    if (areaPreservacaoMatch) {
      dados.areaPreservacao = parseFloat(areaPreservacaoMatch[1].replace(',', '.'));
    }

    // Área de Reserva Legal
    const areaReservaMatch = texto.match(/Área de Reserva Legal[:\s]+(\d+[.,]\d+)/i);
    if (areaReservaMatch) {
      dados.areaReservaLegal = parseFloat(areaReservaMatch[1].replace(',', '.'));
    }

    // VTN (Valor da Terra Nua) - Procura em diferentes formatos
    const vtnMatch = texto.match(/VTN[:\s]+R\$\s*(\d+[.,]\d+)/i) ||
                     texto.match(/Valor da Terra Nua[:\s]+R\$\s*(\d+[.,]\d+)/i);
    if (vtnMatch) {
      dados.vtn = parseFloat(vtnMatch[1].replace(',', '.'));
    }

    // Alíquota
    const aliquotaMatch = texto.match(/Alíquota[:\s]+(\d+[.,]\d+)%/i);
    if (aliquotaMatch) {
      dados.aliquota = parseFloat(aliquotaMatch[1].replace(',', '.'));
    }

    // Valor do ITR
    const valorITRMatch = texto.match(/Valor do ITR[:\s]+R\$\s*(\d+[.,]\d+)/i) ||
                          texto.match(/ITR a Recolher[:\s]+R\$\s*(\d+[.,]\d+)/i);
    if (valorITRMatch) {
      dados.valorITR = parseFloat(valorITRMatch[1].replace(',', '.'));
    }

    // Exercício/Ano
    const anoMatch = texto.match(/Exercício[:\s]+(\d{4})/i) ||
                     texto.match(/EXERCÍCIO\s+(\d{4})/);
    if (anoMatch) {
      dados.ano = parseInt(anoMatch[1]);
    }

    // Benfeitorias
    const benfeitoriasMatch = texto.match(/Benfeitorias[:\s]+R\$\s*(\d+[.,]\d+)/i);
    if (benfeitoriasMatch) {
      dados.benfeitorias = parseFloat(benfeitoriasMatch[1].replace(',', '.'));
    }

    // Data de Declaração
    const dataMatch = texto.match(/Data\/Hora Entrega[:\s]+(\d{2}\/\d{2}\/\d{4})/i) ||
                      texto.match(/Data[:\s]+(\d{2}\/\d{2}\/\d{4})/i);
    if (dataMatch) {
      dados.dataDeclaracao = dataMatch[1];
    }

    // Matrícula/Código do Imóvel
    const matriculaMatch = texto.match(/Código do Imóvel no INCRA[:\s]+([^\n]+)/i) ||
                           texto.match(/Matrícula[:\s]+([^\n]+)/i);
    if (matriculaMatch) {
      dados.matricula = matriculaMatch[1].trim();
    }

    return dados;
  } catch (error) {
    console.error('[PDF] Erro ao extrair dados:', error);
    throw new Error(`Erro ao processar PDF: ${error}`);
  }
}

/**
 * Compara dados do PDF com dados do sistema
 */
export interface ComparacaoITR {
  cpfCnpj: { pdf?: string; sistema: string; diferenca: boolean };
  area: { pdf?: number; sistema: number; diferenca: boolean; percentual: number };
  areaTributavel: { pdf?: number; sistema: number; diferenca: boolean; percentual: number };
  vtn: { pdf?: number; sistema: number; diferenca: boolean; percentual: number };
  aliquota: { pdf?: number; sistema: number; diferenca: boolean };
  valorITR: { pdf?: number; sistema: number; diferenca: boolean; percentual: number };
  benfeitorias: { pdf?: number; sistema: number; diferenca: boolean; percentual: number };
  alertas: string[];
  scoreRisco: number; // 0-100
}

export function compararDadosITR(
  dadosPDF: DadosITRPDF,
  dadosSistema: {
    cpfCnpj: string;
    area: number;
    areaTributavel?: number;
    vtn: number;
    aliquota: number;
    valorITR: number;
    benfeitorias: number;
  }
): ComparacaoITR {
  const alertas: string[] = [];
  let scoreRisco = 0;

  // Comparar CPF/CNPJ
  const cpfDiferente = !!(dadosPDF.cpfCnpj && dadosPDF.cpfCnpj !== dadosSistema.cpfCnpj);
  if (cpfDiferente) {
    alertas.push('🚨 CPF/CNPJ diferente entre PDF e sistema');
    scoreRisco += 20;
  }

  // Comparar Área Total
  const areaDiferenca = dadosPDF.area ? Math.abs(dadosPDF.area - dadosSistema.area) : 0;
  const areaPercentual = dadosSistema.area > 0 ? (areaDiferenca / dadosSistema.area) * 100 : 0;
  const areaDiferente = areaPercentual > 2; // Tolerância de 2%
  if (areaDiferente && dadosPDF.area) {
    alertas.push(`⚠️ Área diferente: ${dadosPDF.area} ha (PDF) vs ${dadosSistema.area} ha (Sistema) - ${areaPercentual.toFixed(2)}% de diferença`);
    scoreRisco += 10;
  }

  // Comparar Área Tributável
  const areaTributavelDiferenca = dadosPDF.areaTributavel && dadosSistema.areaTributavel 
    ? Math.abs(dadosPDF.areaTributavel - dadosSistema.areaTributavel) 
    : 0;
  const areaTributavelPercentual = dadosSistema.areaTributavel && dadosSistema.areaTributavel > 0 
    ? (areaTributavelDiferenca / dadosSistema.areaTributavel) * 100 
    : 0;
  const areaTributavelDiferente = areaTributavelPercentual > 3;
  if (areaTributavelDiferente && dadosPDF.areaTributavel && dadosSistema.areaTributavel) {
    alertas.push(`⚠️ Área Tributável diferente: ${dadosPDF.areaTributavel} ha (PDF) vs ${dadosSistema.areaTributavel} ha (Sistema)`);
    scoreRisco += 15;
  }

  // Comparar VTN
  const vtnDiferenca = dadosPDF.vtn ? Math.abs(dadosPDF.vtn - dadosSistema.vtn) : 0;
  const vtnPercentual = dadosSistema.vtn > 0 ? (vtnDiferenca / dadosSistema.vtn) * 100 : 0;
  const vtnDiferente = vtnPercentual > 2;
  if (vtnDiferente && dadosPDF.vtn) {
    alertas.push(`ℹ️ VTN diferente: R$ ${dadosPDF.vtn} (PDF) vs R$ ${dadosSistema.vtn} (Sistema) - ${vtnPercentual.toFixed(2)}% de diferença`);
  }

  // Comparar Alíquota
  const aliquotaDiferente = dadosPDF.aliquota ? Math.abs(dadosPDF.aliquota - dadosSistema.aliquota) > 0.01 : false;
  if (aliquotaDiferente) {
    alertas.push(`⚠️ Alíquota diferente: ${dadosPDF.aliquota}% (PDF) vs ${dadosSistema.aliquota}% (Sistema)`);
    scoreRisco += 15;
  }

  // Comparar Valor do ITR
  const itrDiferenca = dadosPDF.valorITR ? Math.abs(dadosPDF.valorITR - dadosSistema.valorITR) : 0;
  const itrPercentual = dadosSistema.valorITR > 0 ? (itrDiferenca / dadosSistema.valorITR) * 100 : 0;
  const itrDiferente = itrPercentual > 3; // Tolerância de 3%
  if (itrDiferente && dadosPDF.valorITR) {
    alertas.push(`🚨 Valor do ITR diferente: R$ ${dadosPDF.valorITR} (PDF) vs R$ ${dadosSistema.valorITR} (Sistema) - ${itrPercentual.toFixed(2)}% de diferença`);
    scoreRisco += 25;
  }

  // Comparar Benfeitorias
  const benfeitoriaDiferenca = dadosPDF.benfeitorias ? Math.abs(dadosPDF.benfeitorias - dadosSistema.benfeitorias) : 0;
  const benfeitoriaPercentual = dadosSistema.benfeitorias > 0 ? (benfeitoriaDiferenca / dadosSistema.benfeitorias) * 100 : 0;
  const benfeitoriaDiferente = benfeitoriaPercentual > 5; // Tolerância de 5%
  if (benfeitoriaDiferente && dadosPDF.benfeitorias) {
    alertas.push(`⚠️ Benfeitorias diferentes: R$ ${dadosPDF.benfeitorias} (PDF) vs R$ ${dadosSistema.benfeitorias} (Sistema) - ${benfeitoriaPercentual.toFixed(2)}% de diferença`);
    scoreRisco += 20;
  }

  // Limitar score de risco entre 0 e 100
  scoreRisco = Math.min(scoreRisco, 100);

  return {
    cpfCnpj: {
      pdf: dadosPDF.cpfCnpj,
      sistema: dadosSistema.cpfCnpj,
      diferenca: cpfDiferente,
    },
    area: {
      pdf: dadosPDF.area,
      sistema: dadosSistema.area,
      diferenca: areaDiferente,
      percentual: areaPercentual,
    },
    areaTributavel: {
      pdf: dadosPDF.areaTributavel,
      sistema: dadosSistema.areaTributavel || 0,
      diferenca: areaTributavelDiferente,
      percentual: areaTributavelPercentual,
    },
    vtn: {
      pdf: dadosPDF.vtn,
      sistema: dadosSistema.vtn,
      diferenca: vtnDiferente,
      percentual: vtnPercentual,
    },
    aliquota: {
      pdf: dadosPDF.aliquota,
      sistema: dadosSistema.aliquota,
      diferenca: aliquotaDiferente,
    },
    valorITR: {
      pdf: dadosPDF.valorITR,
      sistema: dadosSistema.valorITR,
      diferenca: itrDiferente,
      percentual: itrPercentual,
    },
    benfeitorias: {
      pdf: dadosPDF.benfeitorias,
      sistema: dadosSistema.benfeitorias,
      diferenca: benfeitoriaDiferente,
      percentual: benfeitoriaPercentual,
    },
    alertas,
    scoreRisco,
  };
}
