import jsPDF from "jspdf";
import html2canvas from "html2canvas";

interface DadosRelatorio {
  propriedade?: {
    nome: string;
    municipio: string;
    estado: string;
    areaTotalHectares: number;
    coordenadas?: string;
  };
  scoreRisco: number;
  inconsistencias: Array<{
    tipo: string;
    descricao: string;
    severidade: "critica" | "alta" | "media" | "baixa";
    detalhes?: Record<string, any>;
  }>;
  dadosPDF?: Record<string, any>;
  dadosSistema?: Record<string, any>;
  dataAnalise?: Date;
}

export async function exportarRelatorioPDF(dados: DadosRelatorio) {
  try {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 15;
    const contentWidth = pageWidth - 2 * margin;
    let yPosition = margin;

    // Função auxiliar para adicionar texto com quebra de linha
    const addText = (
      text: string,
      fontSize: number = 12,
      fontStyle: "normal" | "bold" = "normal",
      color: [number, number, number] = [0, 0, 0]
    ) => {
      doc.setFontSize(fontSize);
      doc.setTextColor(color[0], color[1], color[2]);
      if (fontStyle === "bold") {
        doc.setFont(undefined as any, "bold");
      } else {
        doc.setFont(undefined as any, "normal");
      }

      const lines = doc.splitTextToSize(text, contentWidth);
      doc.text(lines as any, margin, yPosition as number);
      yPosition += lines.length * (fontSize / 2.5) + 2;
    };

    // Função para verificar se precisa de nova página
    const verificarPagina = (altura: number = 20) => {
      if (yPosition + altura > pageHeight - margin) {
        doc.addPage();
        yPosition = margin;
      }
    };

    // ===== CABEÇALHO =====
    doc.setFillColor(25, 118, 210); // Azul
    doc.rect(0, 0, pageWidth, 30, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont(undefined as any, "bold");
    doc.text("Relatório de Análise de ITR", margin, 15);

    doc.setFontSize(10);
    doc.setFont(undefined as any, "normal");
    doc.text(`Data: ${new Date().toLocaleDateString("pt-BR")}`, margin, 23 as number, { maxWidth: contentWidth } as any);

    yPosition = 40;

    // Calcular scoreColor e scoreLabel antes de usar
    const scoreColor =
      dados.scoreRisco >= 75
        ? [211, 47, 47] // Vermelho - Critico
        : dados.scoreRisco >= 50
          ? [251, 140, 0] // Laranja - Alto
          : dados.scoreRisco >= 25
            ? [253, 193, 5] // Amarelo - Medio
            : [56, 142, 60]; // Verde - Baixo

    const scoreLabel =
      dados.scoreRisco >= 75
        ? "CRITICO"
        : dados.scoreRisco >= 50
          ? "ALTO"
          : dados.scoreRisco >= 25
            ? "MEDIO"
            : "BAIXO";

    // ===== RESUMO EXECUTIVO =====
    verificarPagina(80);
    
    // Fundo do resumo executivo
    doc.setFillColor(240, 248, 255); // Azul claro
    doc.rect(margin - 2, yPosition - 2, contentWidth + 4, 75, "F");
    
    // Borda do resumo
    doc.setDrawColor(25, 118, 210);
    doc.setLineWidth(1);
    doc.rect(margin - 2, yPosition - 2, contentWidth + 4, 75);
    
    addText("RESUMO EXECUTIVO", 13, "bold", [25, 118, 210]);
    
    // Linha de separação
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, yPosition + 2, pageWidth - margin, yPosition + 2);
    yPosition += 5;
    
    // Grid de indicadores (2 colunas)
    const indicadorX1 = margin + 5;
    const indicadorX2 = margin + contentWidth / 2 + 5;
    const indicadorWidth = contentWidth / 2 - 15;
    let indicadorY = yPosition;
    
    // Indicador 1: Score de Risco
    doc.setFillColor(scoreColor[0], scoreColor[1], scoreColor[2]);
    doc.rect(indicadorX1, indicadorY, 30, 15, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont(undefined as any, "bold");
    doc.text(`${dados.scoreRisco}%`, indicadorX1 + 15, indicadorY + 10 as number, { align: "center" } as any);
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(9);
    doc.setFont(undefined as any, "normal");
    doc.text(`Nível: ${scoreLabel}`, indicadorX1 + 35, indicadorY + 6 as number);
    doc.text(`Risco: ${scoreLabel}`, indicadorX1 + 35, indicadorY + 12 as number);
    
    // Indicador 2: Total de Inconsistências
    const totalInconsistencias = dados.inconsistencias.length;
    const criticas = dados.inconsistencias.filter(i => i.severidade === "critica").length;
    const altas = dados.inconsistencias.filter(i => i.severidade === "alta").length;
    
    doc.setFillColor(251, 140, 0);
    doc.rect(indicadorX2, indicadorY, 30, 15, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont(undefined as any, "bold");
    doc.text(`${totalInconsistencias}`, indicadorX2 + 15, indicadorY + 10 as number, { align: "center" } as any);
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(9);
    doc.setFont(undefined as any, "normal");
    doc.text("Inconsistências", indicadorX2 + 35, indicadorY + 6 as number);
    doc.text(`Críticas: ${criticas} | Altas: ${altas}`, indicadorX2 + 35, indicadorY + 12 as number);
    
    indicadorY += 20;
    
    // Indicador 3: Status da Análise
    const statusAnalise = totalInconsistencias === 0 ? "✓ Conforme" : "⚠ Requer Atenção";
    const statusColor = totalInconsistencias === 0 ? [56, 142, 60] : [211, 47, 47];
    
    doc.setFillColor(statusColor[0], statusColor[1], statusColor[2]);
    doc.rect(indicadorX1, indicadorY, 30, 15, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont(undefined as any, "bold");
    doc.text(statusAnalise.charAt(0), indicadorX1 + 15, indicadorY + 10 as number, { align: "center" } as any);
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(9);
    doc.setFont(undefined as any, "normal");
    doc.text("Status da", indicadorX1 + 35, indicadorY + 6 as number);
    doc.text("Análise", indicadorX1 + 35, indicadorY + 12 as number);
    
    // Indicador 4: Data da Análise
    const dataAnalise = dados.dataAnalise ? new Date(dados.dataAnalise).toLocaleDateString("pt-BR") : new Date().toLocaleDateString("pt-BR");
    
    doc.setFillColor(100, 150, 200);
    doc.rect(indicadorX2, indicadorY, 30, 15, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont(undefined as any, "bold");
    doc.text(dataAnalise, indicadorX2 + 15, indicadorY + 10 as number, { align: "center" } as any);
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(9);
    doc.setFont(undefined as any, "normal");
    doc.text("Data da", indicadorX2 + 35, indicadorY + 6 as number);
    doc.text("Análise", indicadorX2 + 35, indicadorY + 12 as number);
    
    yPosition += 40;
    yPosition += 10; // Espaço após resumo

    // ===== INFORMAÇÕES DA PROPRIEDADE =====
    if (dados.propriedade) {
      verificarPagina(30);
      addText("INFORMAÇÕES DA PROPRIEDADE", 14, "bold", [25, 118, 210]);

      const propriedade = dados.propriedade;
      addText(`Nome: ${propriedade.nome}`, 11);
      addText(
        `Localização: ${propriedade.municipio}, ${propriedade.estado}`,
        11
      );
      addText(`Área Total: ${propriedade.areaTotalHectares.toFixed(2)} ha`, 11);
      if (propriedade.coordenadas) {
        addText(`Coordenadas: ${propriedade.coordenadas}`, 11);
      }
      yPosition += 5;
    }

    // ===== SCORE DE RISCO =====
    verificarPagina(25);
    addText("SCORE DE RISCO", 14, "bold", [25, 118, 210]);
    // scoreColor e scoreLabel já foram definidos no resumo executivo

    doc.setFillColor(scoreColor[0], scoreColor[1], scoreColor[2]);
    doc.rect(margin, yPosition, 50, 15, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont(undefined as any, "bold");
    doc.text(`${dados.scoreRisco}%`, margin + 25, yPosition + 11 as number, {
      align: "center",
      maxWidth: 40,
    } as any);

    doc.setTextColor(scoreColor[0], scoreColor[1], scoreColor[2]);
    doc.setFontSize(11);
    doc.setFont(undefined as any, "bold");
    doc.text(`${scoreLabel}`, margin + 60, yPosition + 11 as number, { maxWidth: 40 } as any);

    yPosition += 20;

    // ===== INCONSISTÊNCIAS =====
    verificarPagina(25);
    addText(
      `INCONSISTÊNCIAS DETECTADAS (${dados.inconsistencias.length})`,
      14,
      "bold",
      [25, 118, 210]
    );

    if (dados.inconsistencias.length === 0) {
      addText("✓ Nenhuma inconsistência detectada", 11, "normal", [56, 142, 60]);
      yPosition += 5;
    } else {
      dados.inconsistencias.forEach((inc, idx) => {
        verificarPagina(20);

        const severidadeColor =
          inc.severidade === "critica"
            ? [211, 47, 47]
            : inc.severidade === "alta"
              ? [251, 140, 0]
              : inc.severidade === "media"
                ? [253, 193, 5]
                : [33, 150, 243];

        // Número da inconsistência
        doc.setFillColor(severidadeColor[0], severidadeColor[1], severidadeColor[2]);
        doc.rect(margin, yPosition, 8, 8, "F");

        doc.setTextColor(severidadeColor[0], severidadeColor[1], severidadeColor[2]);
        doc.setFontSize(10);
        doc.setFont(undefined as any, "bold");
        doc.text(`${idx + 1}. ${inc.tipo.toUpperCase()}`, margin + 12, yPosition + 6 as number, { maxWidth: contentWidth - 12 } as any);

        yPosition += 10;

        // Descrição
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(9);
        doc.setFont(undefined as any, "normal");
        const descLines = doc.splitTextToSize(inc.descricao, contentWidth - 10);
        doc.text(descLines as any, margin + 5, yPosition as number, { maxWidth: contentWidth - 10 } as any);
        yPosition += descLines.length * 4 + 2;

        // Severidade
        doc.setTextColor(severidadeColor[0], severidadeColor[1], severidadeColor[2]);
        doc.setFontSize(8);
        doc.setFont(undefined as any, "bold");
        doc.text(`Severidade: ${inc.severidade.toUpperCase()}`, margin + 5, yPosition as number, { maxWidth: contentWidth - 10 } as any);
        yPosition += 5;
      });
    }

    // ===== COMPARAÇÃO DE DADOS =====
    if (dados.dadosPDF && dados.dadosSistema) {
      verificarPagina(25);
      addText("COMPARAÇÃO DE DADOS", 14, "bold", [25, 118, 210]);

      const dadosPDF = dados.dadosPDF;
      const dadosSistema = dados.dadosSistema;

      const campos = Object.keys(dadosPDF).slice(0, 5); // Primeiros 5 campos

      campos.forEach((campo) => {
        verificarPagina(8);

        const pdfValue = dadosPDF[campo];
        const sysValue = dadosSistema[campo];
        const match = pdfValue === sysValue;

        const statusColor = match ? [56, 142, 60] : [211, 47, 47]; // Verde ou Vermelho
        const statusText = match ? "✓ OK" : "✗ Diferença";

        doc.setTextColor(0, 0, 0);
        doc.setFontSize(9);
        doc.setFont(undefined as any, "bold");
        doc.text(`${campo.replace(/_/g, " ")}:`, margin, yPosition as number, { maxWidth: contentWidth - 40 } as any);

        doc.setFontSize(8);
        doc.setFont(undefined as any, "normal");
        doc.text(`PDF: ${String(pdfValue)}`, margin + 5, yPosition + 4 as number, { maxWidth: contentWidth - 45 } as any);
        doc.text(`Sistema: ${String(sysValue)}`, margin + 5, yPosition + 7 as number, { maxWidth: contentWidth - 45 } as any);

        doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
        doc.setFontSize(8);
        doc.setFont(undefined as any, "bold");
        doc.text(statusText, margin + contentWidth - 20, yPosition + 5.5 as number, { maxWidth: 20 } as any);

        yPosition += 12;
      });
    }

      // ===== RODÉ =====
    doc.setTextColor(128, 128, 128);
    doc.setFontSize(8);
    doc.setFont(undefined as any, "normal");
    doc.text(
      `Relatório gerado automaticamente pelo Itarumã ITR Monitor em ${new Date().toLocaleString("pt-BR")}`,
      margin,
      pageHeight - 10 as number,
      { align: "left", maxWidth: contentWidth } as any
    );

    // Salvar PDF
    const nomePropriedade = dados.propriedade?.nome?.replace(/\s+/g, "_") || "Propriedade";
    const nomeArquivo = `Relatorio_ITR_${nomePropriedade}_${new Date().toISOString().split("T")[0]}.pdf`;
    doc.save(nomeArquivo);

    return { sucesso: true, nomeArquivo };
  } catch (erro) {
    console.error("Erro ao gerar PDF:", erro);
    return { sucesso: false, erro: String(erro) };
  }
}

// Função alternativa para exportar como HTML (para visualização antes de PDF)
export async function exportarRelatorioHTML(dados: DadosRelatorio): Promise<string> {
  let html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Relatório de ITR</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
        .header { background-color: #1976d2; color: white; padding: 20px; border-radius: 5px; margin-bottom: 20px; }
        .header h1 { margin: 0; font-size: 24px; }
        .header p { margin: 5px 0 0 0; font-size: 12px; }
        .section { margin-bottom: 20px; }
        .section h2 { color: #1976d2; border-bottom: 2px solid #1976d2; padding-bottom: 10px; }
        .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
        .score-box { 
          display: inline-block; 
          padding: 15px 30px; 
          border-radius: 5px; 
          color: white; 
          font-size: 24px; 
          font-weight: bold;
          margin: 10px 0;
        }
        .score-critico { background-color: #d32f2f; }
        .score-alto { background-color: #fb8c00; }
        .score-medio { background-color: #fdc105; color: #333; }
        .score-baixo { background-color: #388e3c; }
        .inconsistencia { 
          border-left: 4px solid #d32f2f; 
          padding: 10px; 
          margin: 10px 0; 
          background-color: #f5f5f5;
        }
        .inconsistencia.alta { border-left-color: #fb8c00; }
        .inconsistencia.media { border-left-color: #fdc105; }
        .inconsistencia.baixa { border-left-color: #1976d2; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background-color: #f5f5f5; font-weight: bold; }
        .ok { color: #388e3c; }
        .diferenca { color: #d32f2f; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Relatório de Análise de ITR</h1>
        <p>Data: ${new Date().toLocaleDateString("pt-BR")}</p>
      </div>
  `;

  // Informações da propriedade
  if (dados.propriedade) {
    html += `
      <div class="section">
        <h2>Informações da Propriedade</h2>
        <div class="info-row">
          <span><strong>Nome:</strong> ${dados.propriedade?.nome || "N/A"}</span>
          <span><strong>Localização:</strong> ${dados.propriedade?.municipio || "N/A"}, ${dados.propriedade?.estado || "N/A"}</span>
        </div>
        <div class="info-row">
          <span><strong>Área Total:</strong> ${dados.propriedade?.areaTotalHectares?.toFixed(2) || "N/A"} ha</span>
          ${dados.propriedade?.coordenadas ? `<span><strong>Coordenadas:</strong> ${dados.propriedade.coordenadas}</span>` : ""}
        </div>
      </div>
    `;
  }

  // Score de Risco
  const scoreClass =
    dados.scoreRisco >= 75
      ? "score-critico"
      : dados.scoreRisco >= 50
        ? "score-alto"
        : dados.scoreRisco >= 25
          ? "score-medio"
          : "score-baixo";

  const scoreLabel =
    dados.scoreRisco >= 75
      ? "CRÍTICO"
      : dados.scoreRisco >= 50
        ? "ALTO"
        : dados.scoreRisco >= 25
          ? "MÉDIO"
          : "BAIXO";

  html += `
    <div class="section">
      <h2>Score de Risco</h2>
      <div class="score-box ${scoreClass}">${dados.scoreRisco}% - ${scoreLabel}</div>
    </div>
  `;

  // Inconsistências
  html += `
    <div class="section">
      <h2>Inconsistências Detectadas (${dados.inconsistencias.length})</h2>
  `;

  if (dados.inconsistencias.length === 0) {
    html += `<p style="color: #388e3c;">✓ Nenhuma inconsistência detectada</p>`;
  } else {
    dados.inconsistencias.forEach((inc) => {
      html += `
        <div class="inconsistencia ${inc.severidade}">
          <strong>${inc.tipo}</strong> <span style="float: right; color: #666;">${inc.severidade}</span>
          <p>${inc.descricao}</p>
      `;
      if (inc.detalhes) {
        html += `<small><strong>Detalhes:</strong> ${JSON.stringify(inc.detalhes)}</small>`;
      }
      html += `</div>`;
    });
  }

  html += `</div>`;

  // Comparação de dados
  if (dados.dadosPDF && dados.dadosSistema) {
    html += `
      <div class="section">
        <h2>Comparação de Dados</h2>
        <table>
          <thead>
            <tr>
              <th>Campo</th>
              <th>PDF</th>
              <th>Sistema</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
    `;

    Object.entries(dados.dadosPDF || {}).forEach(([key, pdfValue]) => {
      const sysValue = dados.dadosSistema?.[key] ?? "N/A";
      const match = pdfValue === sysValue;

      html += `
        <tr>
          <td>${key.replace(/_/g, " ")}</td>
          <td>${String(pdfValue ?? "N/A")}</td>
          <td>${String(sysValue ?? "N/A")}</td>
          <td class="${match ? "ok" : "diferenca"}">${match ? "✓ OK" : "✗ Diferença"}</td>
        </tr>
      `;
    });

    html += `
          </tbody>
        </table>
      </div>
    `;
  }

  html += `
    </body>
    </html>
  `;

  return html;
}
