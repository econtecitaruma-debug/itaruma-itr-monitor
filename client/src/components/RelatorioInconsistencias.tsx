import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle, TrendingDown, TrendingUp, Download } from "lucide-react";
import { exportarRelatorioPDF } from "@/lib/exportarPDF";
import { useState } from "react";

interface Inconsistencia {
  tipo: string;
  descricao: string;
  severidade: "critica" | "alta" | "media" | "baixa";
  detalhes?: Record<string, any>;
}

interface RelatorioInconsistenciasProps {
  inconsistencias: Inconsistencia[];
  scoreRisco: number;
  dadosPDF?: Record<string, any>;
  dadosSistema?: Record<string, any>;
}

export function RelatorioInconsistencias({
  inconsistencias,
  scoreRisco,
  dadosPDF,
  dadosSistema,
}: RelatorioInconsistenciasProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExportarPDF = async () => {
    setIsExporting(true);
    try {
      const resultado = await exportarRelatorioPDF({
        scoreRisco,
        inconsistencias,
        dadosPDF,
        dadosSistema,
      });

      if (resultado.sucesso) {
        // Toast de sucesso (você pode adicionar um toast aqui)
        console.log("PDF exportado com sucesso:", resultado.nomeArquivo);
      }
    } catch (erro) {
      console.error("Erro ao exportar PDF:", erro);
    } finally {
      setIsExporting(false);
    }
  };
  const getSeveridadeColor = (severidade: string) => {
    switch (severidade) {
      case "critica":
        return "bg-red-100 text-red-800 border-red-300";
      case "alta":
        return "bg-orange-100 text-orange-800 border-orange-300";
      case "media":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "baixa":
        return "bg-blue-100 text-blue-800 border-blue-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const getSeveridadeBgColor = (severidade: string) => {
    switch (severidade) {
      case "critica":
        return "bg-red-50 border-l-4 border-red-500";
      case "alta":
        return "bg-orange-50 border-l-4 border-orange-500";
      case "media":
        return "bg-yellow-50 border-l-4 border-yellow-500";
      case "baixa":
        return "bg-blue-50 border-l-4 border-blue-500";
      default:
        return "bg-gray-50 border-l-4 border-gray-500";
    }
  };

  const getRiscoStatus = (score: number) => {
    if (score >= 75) return { label: "Crítico", color: "text-red-600", bg: "bg-red-50" };
    if (score >= 50) return { label: "Alto", color: "text-orange-600", bg: "bg-orange-50" };
    if (score >= 25) return { label: "Médio", color: "text-yellow-600", bg: "bg-yellow-50" };
    return { label: "Baixo", color: "text-green-600", bg: "bg-green-50" };
  };

  const risco = getRiscoStatus(scoreRisco);

  return (
    <div className="space-y-6">
      {/* Score de Risco */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Score de Risco Geral</span>
            <div className="flex items-center gap-3">
              <Badge className={`text-lg px-4 py-2 ${risco.color} ${risco.bg}`}>
                {risco.label}: {scoreRisco}%
              </Badge>
              <Button
                size="sm"
                variant="outline"
                onClick={handleExportarPDF}
                disabled={isExporting}
                className="gap-2"
              >
                <Download className="h-4 w-4" />
                {isExporting ? "Exportando..." : "Exportar PDF"}
              </Button>
            </div>
          </CardTitle>
          <CardDescription>
            Análise baseada em comparação entre dados do PDF e sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Barra de Progresso */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-600">Nível de Risco</span>
                <span className="font-semibold">{scoreRisco}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    scoreRisco >= 75
                      ? "bg-red-500"
                      : scoreRisco >= 50
                        ? "bg-orange-500"
                        : scoreRisco >= 25
                          ? "bg-yellow-500"
                          : "bg-green-500"
                  }`}
                  style={{ width: `${scoreRisco}%` }}
                />
              </div>
            </div>

            {/* Legenda */}
            <div className="grid grid-cols-4 gap-2 text-xs">
              <div className="text-center">
                <div className="w-4 h-4 bg-green-500 rounded mx-auto mb-1"></div>
                <span className="text-slate-600">Baixo (0-24%)</span>
              </div>
              <div className="text-center">
                <div className="w-4 h-4 bg-yellow-500 rounded mx-auto mb-1"></div>
                <span className="text-slate-600">Médio (25-49%)</span>
              </div>
              <div className="text-center">
                <div className="w-4 h-4 bg-orange-500 rounded mx-auto mb-1"></div>
                <span className="text-slate-600">Alto (50-74%)</span>
              </div>
              <div className="text-center">
                <div className="w-4 h-4 bg-red-500 rounded mx-auto mb-1"></div>
                <span className="text-slate-600">Crítico (75-100%)</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Inconsistências */}
      {inconsistencias.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              Inconsistências Detectadas ({inconsistencias.length})
            </CardTitle>
            <CardDescription>
              Diferenças encontradas entre os dados do PDF e o sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {inconsistencias.map((inc, idx) => (
                <div key={idx} className={`rounded-lg p-4 ${getSeveridadeBgColor(inc.severidade)}`}>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex-1">
                      <p className="font-semibold text-slate-900">{inc.tipo}</p>
                      <p className="text-sm text-slate-700 mt-1">{inc.descricao}</p>
                    </div>
                    <Badge className={getSeveridadeColor(inc.severidade)}>
                      {inc.severidade}
                    </Badge>
                  </div>

                  {/* Detalhes */}
                  {inc.detalhes && Object.keys(inc.detalhes).length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-300">
                      <p className="text-xs font-semibold text-slate-600 mb-2">Detalhes:</p>
                      <div className="grid gap-2 text-xs">
                        {Object.entries(inc.detalhes).map(([key, value]) => (
                          <div key={key} className="flex justify-between">
                            <span className="text-slate-600 capitalize">{key}:</span>
                            <span className="font-semibold text-slate-900">
                              {typeof value === "number" ? value.toLocaleString("pt-BR") : String(value)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            ✅ Nenhuma inconsistência detectada. Os dados do PDF estão alinhados com o sistema.
          </AlertDescription>
        </Alert>
      )}

      {/* Comparação de Dados */}
      {(dadosPDF || dadosSistema) && (
        <Card>
          <CardHeader>
            <CardTitle>Comparação de Dados</CardTitle>
            <CardDescription>
              Dados extraídos do PDF vs dados do sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-slate-50">
                    <th className="text-left py-2 px-3 font-semibold">Campo</th>
                    <th className="text-left py-2 px-3 font-semibold">PDF</th>
                    <th className="text-left py-2 px-3 font-semibold">Sistema</th>
                    <th className="text-left py-2 px-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {dadosPDF &&
                    Object.entries(dadosPDF).map(([key, pdfValue]) => {
                      const sysValue = dadosSistema?.[key];
                      const match = pdfValue === sysValue;

                      return (
                        <tr key={key} className="border-b hover:bg-slate-50">
                          <td className="py-2 px-3 font-semibold text-slate-900 capitalize">
                            {key.replace(/_/g, " ")}
                          </td>
                          <td className="py-2 px-3 text-slate-700">
                            {typeof pdfValue === "number"
                              ? pdfValue.toLocaleString("pt-BR")
                              : String(pdfValue)}
                          </td>
                          <td className="py-2 px-3 text-slate-700">
                            {typeof sysValue === "number"
                              ? sysValue.toLocaleString("pt-BR")
                              : String(sysValue)}
                          </td>
                          <td className="py-2 px-3">
                            {match ? (
                              <Badge className="bg-green-100 text-green-800">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                OK
                              </Badge>
                            ) : (
                              <Badge className="bg-red-100 text-red-800">
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                Diferença
                              </Badge>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recomendações */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-blue-900">Recomendações</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-blue-900">
            {scoreRisco >= 75 && (
              <li className="flex gap-2">
                <span className="font-bold">•</span>
                <span>
                  <strong>Crítico:</strong> Recomenda-se análise imediata por especialista fiscal
                </span>
              </li>
            )}
            {scoreRisco >= 50 && scoreRisco < 75 && (
              <li className="flex gap-2">
                <span className="font-bold">•</span>
                <span>
                  <strong>Alto:</strong> Recomenda-se revisão detalhada dos dados e documentação
                </span>
              </li>
            )}
            {scoreRisco >= 25 && scoreRisco < 50 && (
              <li className="flex gap-2">
                <span className="font-bold">•</span>
                <span>
                  <strong>Médio:</strong> Recomenda-se monitoramento e validação dos dados
                </span>
              </li>
            )}
            {scoreRisco < 25 && (
              <li className="flex gap-2">
                <span className="font-bold">•</span>
                <span>
                  <strong>Baixo:</strong> Dados parecem estar em conformidade. Continue monitorando.
                </span>
              </li>
            )}
            <li className="flex gap-2">
              <span className="font-bold">•</span>
              <span>Mantenha registros de todas as análises para auditoria</span>
            </li>
            <li className="flex gap-2">
              <span className="font-bold">•</span>
              <span>Atualize os dados do sistema conforme necessário</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
